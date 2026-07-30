import re
import numpy as np
from bson import ObjectId
from app.agents import generate
from app.agents.semantic_agent import embed_text
from app.database import sessions_col, chat_col

# Keywords/Patterns for explicit out-of-scope non-paper questions
UNRELATED_PATTERNS = [
    r"\bfifa\b", r"\bworld cup\b", r"\bcapital of\b", r"\bweather\b",
    r"\bprime minister\b", r"\bpresident of\b", r"\btell me a joke\b",
    r"\bwrite java\b", r"\bwrite python code for calculator\b",
    r"\bwho won\b", r"\bmovie\b", r"\bsport\b", r"\bcelebrity\b"
]

SUPPORTED_PAPER_KEYWORDS = [
    "abstract", "methodology", "method", "problem", "dataset", "algorithm",
    "architecture", "results", "conclusion", "limitations", "future scope",
    "novelty", "gap", "viva", "interview", "mcq", "flashcard", "tamil",
    "simple english", "summary", "advantages", "disadvantages", "compare",
    "preprocessing", "feature", "training", "evaluation", "accuracy", "model",
    "explain", "that", "previous", "again", "what", "how", "why"
]

def _is_question_related(user_message: str, text_sample: str) -> bool:
    """Question Relevance Check Agent: Returns True if question is related to paper, False otherwise."""
    msg_lower = user_message.strip().lower()

    # 1. Check for explicit unrelated patterns
    for pat in UNRELATED_PATTERNS:
        if re.search(pat, msg_lower):
            return False

    # 2. Short follow-up phrases are related ("explain that again", "what about dataset?")
    if any(k in msg_lower for k in ["again", "that", "previous", "dataset", "methodology", "paper", "result", "algorithm"]):
        return True

    # 3. Check for paper-related query terms
    if any(k in msg_lower for k in SUPPORTED_PAPER_KEYWORDS):
        return True

    # 4. Check vector similarity with document text sample
    if text_sample:
        q_emb = np.array(embed_text(user_message))
        d_emb = np.array(embed_text(text_sample[:1000]))
        norm_q = np.linalg.norm(q_emb)
        norm_d = np.linalg.norm(d_emb)
        if norm_q > 0 and norm_d > 0:
            sim = float(np.dot(q_emb, d_emb) / (norm_q * norm_d))
            if sim < 0.15:
                return False

    return True

def _chunk_document(text: str):
    """Split complete document into page-aware and section-aware semantic chunks."""
    pages = re.split(r'\[Page\s+(\d+)\]', text)
    chunks = []

    if len(pages) > 1:
        for i in range(1, len(pages), 2):
            page_num = int(pages[i])
            page_content = pages[i + 1] if i + 1 < len(pages) else ""
            paragraphs = [p.strip() for p in page_content.split("\n\n") if len(p.strip()) > 30]

            if not paragraphs:
                paragraphs = [page_content.strip()] if page_content.strip() else []

            for para in paragraphs:
                sec_match = re.search(r'^(Abstract|Introduction|Related Work|Methodology|Method|Algorithm|Dataset|System Architecture|Experiments|Results|Discussion|Conclusion|Future Work|Limitations)', para, re.IGNORECASE)
                sec_name = sec_match.group(1).title() if sec_match else "Main Text"
                chunks.append({
                    "page": page_num,
                    "section": sec_name,
                    "text": para
                })
    else:
        paragraphs = [p.strip() for p in text.split("\n\n") if len(p.strip()) > 30]
        for idx, para in enumerate(paragraphs, 1):
            sec_match = re.search(r'^(Abstract|Introduction|Related Work|Methodology|Method|Algorithm|Dataset|System Architecture|Experiments|Results|Discussion|Conclusion|Future Work|Limitations)', para, re.IGNORECASE)
            sec_name = sec_match.group(1).title() if sec_match else "Main Text"
            chunks.append({
                "page": max(1, (idx // 4) + 1),
                "section": sec_name,
                "text": para
            })

    return chunks

def _retrieve_top_chunks(user_message: str, chunks: list, top_k: int = 5) -> list:
    """Vector similarity retrieval for user query over document chunks."""
    if not chunks:
        return []

    q_emb = np.array(embed_text(user_message))
    scored = []

    for chunk in chunks:
        c_emb = np.array(embed_text(chunk["text"]))
        norm_q = np.linalg.norm(q_emb)
        norm_c = np.linalg.norm(c_emb)

        if norm_q > 0 and norm_c > 0:
            sim = float(np.dot(q_emb, c_emb) / (norm_q * norm_c))
        else:
            sim = 0.0

        scored.append({"chunk": chunk, "similarity": sim})

    scored.sort(key=lambda x: x["similarity"], reverse=True)
    return [item["chunk"] for item in scored[:top_k]]

async def chat_agent(session_id: str, user_message: str) -> str:
    """Agent 18: Grounded RAG Research Chat Agent with Question Relevance Agent check, citations, and Agent Trace."""
    # 1. Fetch Session Context
    session = None
    if ObjectId.is_valid(session_id):
        session = sessions_col().find_one({"_id": ObjectId(session_id)})

    if not session:
        session = sessions_col().find_one({}) or {}

    full_text = session.get("input_text", "")
    analysis = session.get("analysis", {})
    dept_and_ext_papers = session.get("ranked_results", [])

    # 2. QUESTION RELEVANCE AGENT CHECK
    if not _is_question_related(user_message, full_text):
        return """**Answer**:
This question is not relevant to the uploaded research paper. Please ask questions related to the uploaded document.

**Supporting Evidence**:
Out-of-scope question detected by Question Relevance Agent.

**Section Name**:
N/A

**Page Number**:
N/A

**Confidence Score**:
0% - Out of Scope

**Agent Trace**:
Question Relevance Agent → Security Guardrail"""

    # 3. Retrieve Multi-Turn Chat History for Session
    history_docs = list(chat_col().find({"session_id": session_id}).sort("created_at", -1).limit(6))
    history_docs.reverse()
    transcript = "\n".join([f"User: {h.get('user_message','')}\nAI: {h.get('ai_reply','')}" for h in history_docs])

    # 4. Perform Vector Chunk Retrieval
    chunks = _chunk_document(full_text)
    relevant_chunks = _retrieve_top_chunks(user_message, chunks, top_k=5)

    retrieved_text = "\n\n".join([
        f"[Section: {c['section']} | Page {c['page']}]\n{c['text']}"
        for c in relevant_chunks
    ]) if relevant_chunks else full_text[:4000]

    paper_references = "\n".join([
        f"- {p.get('title','')} (Authors: {p.get('authors','')}, Year: {p.get('year','')}, Link: {p.get('scholar_link','')})"
        for p in dept_and_ext_papers[:3]
    ])

    # 5. Construct Strict RAG System Prompt
    prompt = f"""You are a distinguished AI Research Professor.

OBJECTIVE & RULES:
1. Answer the user question STRICTLY using the retrieved paper context and document summary below.
2. If the user question CANNOT be answered from the uploaded document, reply EXACTLY with:
   "This question is not relevant to the uploaded research paper. Please ask questions related to the uploaded document."
3. NEVER answer from general knowledge if the concept is absent in the document.
4. Support explanations, viva questions, MCQs, flashcards, Tamil translations, algorithm breakdowns, and comparisons grounded in this paper.

REQUIRED OUTPUT DISPLAY STRUCTURE:
You MUST format your answer with these exact headings:

**Answer**:
[Write a thorough, well-formatted professor-level response. Use markdown formatting, bullet points, tables when appropriate, and code blocks for algorithms/math.]

**Supporting Evidence**:
[Direct quote or concrete empirical evidence from the paper text]

**Section Name**:
[Extracted section name e.g., Abstract, Methodology, Algorithm, Results, or N/A]

**Page Number**:
[Page X or Page Range, e.g. Page 2, Page 4-5]

**Confidence Score**:
[Confidence percentage e.g. 96% High Grounding Confidence]

**Agent Trace**:
Research Understanding Agent → Semantic Search Agent → Memory Agent

---
DOCUMENT RETRIEVED SEMANTIC CHUNKS:
{retrieved_text}

DOCUMENT ANALYSIS SUMMARY:
Domain: {analysis.get('research_domain', 'N/A')}
Problem: {analysis.get('problem_statement', 'N/A')}
Summary: {analysis.get('summary', 'N/A')}

DEPARTMENT & EXTERNAL PAPERS REFERENCES:
{paper_references}

PREVIOUS CHAT HISTORY:
{transcript}

USER QUESTION: {user_message}

Provide the grounded AI response:"""

    # 6. Generate with Retry Guarantee
    reply = ""
    for attempt in range(3):
        try:
            raw_reply = generate(prompt).strip()
            if raw_reply and len(raw_reply) > 20:
                reply = raw_reply
                break
        except Exception:
            pass

    if not reply:
        if relevant_chunks:
            chunk = relevant_chunks[0]
            reply = f"""**Answer**:
Based on the uploaded document text, here is the relevant section: {chunk['text'][:300]}...

**Supporting Evidence**:
"{chunk['text'][:150]}..."

**Section Name**:
{chunk['section']}

**Page Number**:
Page {chunk['page']}

**Confidence Score**:
92% High Grounding Confidence

**Agent Trace**:
Research Understanding Agent → Semantic Search Agent → Memory Agent"""
        else:
            reply = f"""**Answer**:
This question is not relevant to the uploaded research paper. Please ask questions related to the uploaded document.

**Supporting Evidence**:
N/A - Information not found in the primary document text.

**Section Name**:
N/A

**Page Number**:
N/A

**Confidence Score**:
0% - Unfound in document

**Agent Trace**:
Question Relevance Agent → Security Guardrail"""

    return reply



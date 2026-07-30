import io
import json
import re
import PyPDF2
import docx

def extract_text_from_pdf(file_bytes: bytes) -> str:
    reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
    return "\n".join(page.extract_text() or "" for page in reader.pages)

def extract_text_from_docx(file_bytes: bytes) -> str:
    doc = docx.Document(io.BytesIO(file_bytes))
    return "\n".join(p.text for p in doc.paragraphs)

async def research_understanding_agent(text: str) -> dict:
    from app.agents import generate
    prompt = f"""Analyze this research text and extract structured information.
Return ONLY valid JSON with these exact keys:
{{
  "research_domain": "string",
  "problem_statement": "string",
  "methodology": "string",
  "objectives": ["list"],
  "keywords": ["list of 5-10 keywords"],
  "technologies": ["list"],
  "contributions": ["list"]
}}

Research Text:
{text[:4000]}"""
    raw = generate(prompt)
    match = re.search(r'\{.*\}', raw, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except Exception:
            pass
    return {"research_domain": "General", "keywords": [], "problem_statement": "",
            "methodology": "", "objectives": [], "technologies": [], "contributions": []}

async def keyword_extraction_agent(analysis: dict) -> dict:
    from app.agents import generate
    prompt = f"""Given this research analysis, extract comprehensive keywords.
Return ONLY valid JSON:
{{
  "primary_keywords": ["top 5 most important keywords"],
  "secondary_keywords": ["5-8 related keywords"],
  "technical_terms": ["specific technical terms"],
  "research_areas": ["broad research areas"]
}}

Analysis: {analysis}"""
    raw = generate(prompt)
    match = re.search(r'\{.*\}', raw, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except Exception:
            pass
    kw = analysis.get("keywords", [])
    return {"primary_keywords": kw[:5], "secondary_keywords": kw[5:],
            "technical_terms": [], "research_areas": [analysis.get("research_domain", "")]}

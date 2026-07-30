import json
import re
from app.agents import generate

async def interactive_learning_agent(pub_title: str, pub_abstract: str, mode: str) -> dict:
    """Generate interactive study material (flashcards, quiz, viva, presentation, notes)."""
    prompt = f"""Generate interactive study material for this research paper.
Title: {pub_title}
Abstract: {pub_abstract}
Requested Mode: {mode} (flashcards, quiz, viva, presentation, notes)

Return ONLY valid JSON:
If mode == 'flashcards':
{{ "flashcards": [ {{"front": "Question/Term", "back": "Answer/Definition"}} ] }}

If mode == 'quiz':
{{ "quiz": [ {{"question": "Q", "options": ["A", "B", "C", "D"], "answer": "Option letter or text", "explanation": "Why"}} ] }}

If mode == 'viva':
{{ "viva_questions": [ {{"question": "Viva Question", "answer": "Model Examiner Answer"}} ] }}

If mode == 'presentation':
{{ "presentation_points": ["Slide 1 point", "Slide 2 point", "Slide 3 point"] }}

If mode == 'notes':
{{ "research_notes": "Structured summary notes in markdown format" }}
"""
    raw = generate(prompt)
    match = re.search(r'\{.*\}', raw, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except Exception:
            pass

    if mode == "flashcards":
        return {"flashcards": [{"front": f"What is the main topic of {pub_title}?", "back": pub_abstract[:150] + "..."}]}
    elif mode == "quiz":
        return {"quiz": [{"question": f"What domain does {pub_title} address?", "options": ["Computer Science", "Biology", "Physics", "Chemistry"], "answer": "Computer Science", "explanation": "The paper focuses on AI/CS algorithms."}]}
    elif mode == "viva":
        return {"viva_questions": [{"question": "What is the primary contribution of this research?", "answer": f"The main contribution is {pub_title}."}]}
    elif mode == "presentation":
        return {"presentation_points": [f"Overview: {pub_title}", "Methodology & Architecture", "Key Findings & Results"]}
    return {"research_notes": f"# Research Notes: {pub_title}\n\n## Abstract\n{pub_abstract}"}

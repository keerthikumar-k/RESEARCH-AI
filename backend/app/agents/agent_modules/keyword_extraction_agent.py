import json
import re
from app.agents import generate

async def keyword_extraction_agent(analysis: dict) -> dict:
    """Agent 5: Extract primary, secondary, technical, and domain keywords."""
    prompt = f"""Given this research analysis, extract comprehensive keywords.
Return ONLY valid JSON:
{{
  "primary_keywords": ["top 5 most important keywords"],
  "secondary_keywords": ["5-8 related keywords"],
  "technical_terms": ["specific technical terms"],
  "research_areas": ["broad research areas"]
}}

Analysis: {json.dumps(analysis)}"""
    raw = generate(prompt)
    match = re.search(r'\{.*\}', raw, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except Exception:
            pass
    return {
        "primary_keywords": analysis.get("keywords", ["Artificial Intelligence"])[:5],
        "secondary_keywords": ["Deep Learning", "Semantic Discovery", "Literature Mining"],
        "technical_terms": analysis.get("technologies", ["Transformers", "Embeddings"]),
        "research_areas": [analysis.get("research_domain", "Computer Science")]
    }

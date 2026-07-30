import json
import re
from app.agents import generate

async def research_gap_agent(analysis: dict, top_pubs: list) -> dict:
    """Agent 12: Identify open research gaps and recommended future directions."""
    titles = [p["publication"].get("title") for p in top_pubs[:3] if "publication" in p]
    prompt = f"""Identify open research gaps and future directions for this research topic.
Topic: {analysis.get('research_domain')}
Problem: {analysis.get('problem_statement')}
Top Related Papers: {titles}

Return ONLY valid JSON:
{{
  "research_gap": "string describing the key open problem or unaddressed gap",
  "future_directions": ["list of 2-3 recommended next steps"]
}}"""
    raw = generate(prompt)
    match = re.search(r'\{.*\}', raw, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except Exception:
            pass
    return {
        "research_gap": "Limited evaluation on real-world heterogeneous datasets and cross-domain generalization.",
        "future_directions": [
            "Extend cross-domain transfer learning across institutional repositories",
            "Incorporate dynamic real-time citation graphs into similarity metrics"
        ]
    }

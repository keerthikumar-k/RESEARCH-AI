import json
import re
from app.agents import generate

async def explanation_agent(query_analysis: dict, publication: dict) -> dict:
    """Agent 14: Generate multi-faceted explanation for paper recommendations."""
    domain = query_analysis.get("research_domain", "this field")
    title = publication.get("title", "")
    abstract = publication.get("abstract", "")
    
    prompt = f"""Provide a multi-faceted explanation for recommending this paper relative to the user's research topic.
User Topic: {domain}
User Problem: {query_analysis.get('problem_statement')}

Recommended Paper Title: {title}
Recommended Paper Abstract: {abstract}

Return ONLY valid JSON:
{{
  "simple_explanation": "1-2 simple sentences explaining the paper to a beginner",
  "technical_explanation": "1-2 technical sentences for an expert",
  "research_contribution": "Key contribution of this paper",
  "why_it_matches": "Why this paper aligns with the user's research",
  "how_it_differs": "How this paper differs or offers a distinct angle",
  "possible_future_work": "Future research direction building on this paper"
}}"""
    raw = generate(prompt)
    match = re.search(r'\{.*\}', raw, re.DOTALL)
    if match:
        try:
            return json.loads(match.group())
        except Exception:
            pass

    return {
        "simple_explanation": f"This paper is a strong match because it explores core ideas in {domain}.",
        "technical_explanation": f"High semantic vector alignment in {domain} methodology and technical key terms.",
        "research_contribution": f"Demonstrates advanced empirical results in {title}.",
        "why_it_matches": f"Shares technical domain keywords and problem scope in {domain}.",
        "how_it_differs": "Focuses on specific experimental benchmarks and dataset evaluations.",
        "possible_future_work": "Extend evaluation to broader real-world institutional repositories."
    }

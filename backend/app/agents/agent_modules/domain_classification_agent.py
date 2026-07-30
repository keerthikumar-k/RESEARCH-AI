import json
import re
from app.agents import generate

async def domain_classification_agent(analysis: dict) -> str:
    """Agent 6: Classify top-level academic domain and discipline."""
    prompt = f"""Classify the primary academic research domain for this paper summary.
Summary: {analysis.get('summary')}
Keywords: {analysis.get('keywords')}

Return ONLY the single domain name (e.g. Computer Science, Medical Imaging, Computational Biology, Data Science)."""
    domain = generate(prompt).strip()
    clean_domain = re.sub(r'[^a-zA-Z0-9\s\&-]', '', domain)
    return clean_domain if len(clean_domain) > 3 else "Computer Science & Artificial Intelligence"

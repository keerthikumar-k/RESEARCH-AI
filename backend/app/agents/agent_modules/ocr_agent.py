import re

def ocr_agent(text: str) -> str:
    """Agent 3: Clean, normalize, and fix spacing in extracted document text."""
    cleaned = re.sub(r'\s+', ' ', text or "").strip()
    return cleaned

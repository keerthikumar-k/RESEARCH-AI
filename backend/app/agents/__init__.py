import httpx
from app.config import settings

XAI_GROK_API_URL = "https://api.x.ai/v1/chat/completions"

def generate(prompt: str) -> str:
    """Generate text completion using official xAI Grok API (base URL: https://api.x.ai/v1)."""
    api_key = settings.effective_xai_key
    if not api_key:
        return ""

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": settings.GROK_MODEL or "grok-2-latest",
        "messages": [
            {"role": "system", "content": "You are xAI Grok Research Assistant. Provide accurate, page-grounded academic research synthesis without hallucination."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.2
    }

    try:
        with httpx.Client(timeout=15.0) as client:
            response = client.post(XAI_GROK_API_URL, headers=headers, json=payload)
            if response.status_code == 200:
                data = response.json()
                choices = data.get("choices", [])
                if choices:
                    return (choices[0].get("message", {}).get("content") or "").strip()
    except Exception:
        pass

    return ""

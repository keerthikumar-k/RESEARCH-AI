from app.agents import generate

async def translation_agent(text: str, target_language: str) -> str:
    """Agent 20: Translate text explanation into requested language."""
    if target_language.lower() in ["english", "en"]:
        return text

    prompt = f"""Translate this academic research text accurately into {target_language}.
Preserve technical terminology where appropriate.

Text:
{text}"""
    translated = generate(prompt).strip()
    return translated if translated else text

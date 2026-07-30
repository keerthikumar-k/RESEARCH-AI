from app.agents.semantic_agent import embed_text

def embedding_agent(text: str) -> list[float]:
    """Agent 7: Compute dense 384-dimensional vector embedding."""
    return embed_text(text)

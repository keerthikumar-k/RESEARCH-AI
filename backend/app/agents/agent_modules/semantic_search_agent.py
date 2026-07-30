from app.agents.semantic_agent import semantic_search

def semantic_search_agent(query_text: str, n_results: int = 10) -> list[dict]:
    """Agent 8: Perform vector search against local vector index."""
    return semantic_search(query_text, n_results=n_results)

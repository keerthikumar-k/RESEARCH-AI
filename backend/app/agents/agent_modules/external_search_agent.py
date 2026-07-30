from app.services.external_academic import fetch_multi_source_academic_papers

async def external_search_agent(query_text: str, count: int = 5) -> list[dict]:
    """Agent 11: Multi-source external search (arXiv, OpenAlex, Crossref, PubMed, CORE, DOAJ)."""
    return await fetch_multi_source_academic_papers(query_text, count=count)

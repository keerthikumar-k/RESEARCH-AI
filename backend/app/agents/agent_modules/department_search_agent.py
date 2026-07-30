from app.config import settings
from app.agents.agent_modules.semantic_search_agent import semantic_search_agent

DEPT_SCHOLAR_URL = f"https://scholar.google.co.in/citations?user={settings.SCHOLAR_USER_ID}"

def department_search_agent(query_text: str, n_results: int = 15) -> list[dict]:
    """Agent 10: Search departmental publications index."""
    hits = semantic_search_agent(query_text, n_results=n_results)
    for hit in hits:
        hit["dept_scholar_url"] = DEPT_SCHOLAR_URL
    return hits

from app.config import settings

DEPT_SCHOLAR_URL = f"https://scholar.google.co.in/citations?user={settings.SCHOLAR_USER_ID}"

def student_recommendation_agent(
    ranked_results: list,
    ai_suggestions: list,
    session_id: str,
    analysis: dict,
    gap_res: dict,
    novelty_res: dict
) -> dict:
    """Agent 18: Construct student dashboard recommendation response payload."""
    return {
        "session_id": session_id,
        "research_domain": analysis.get("research_domain", "Computer Science"),
        "problem_statement": analysis.get("problem_statement", ""),
        "summary": analysis.get("summary", ""),
        "keywords": analysis.get("keywords", []),
        "primary_keywords": analysis.get("keywords", [])[:5],
        "novelty": novelty_res,
        "research_gap": gap_res.get("research_gap", ""),
        "future_directions": gap_res.get("future_directions", []),
        "recommendations": ranked_results,
        "ai_suggestions": ai_suggestions,
        "dept_scholar_url": DEPT_SCHOLAR_URL
    }

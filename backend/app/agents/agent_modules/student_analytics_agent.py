from app.database import sessions_col, bookmarks_col

def student_analytics_agent(user_id: str) -> dict:
    """Agent 22: Compute student dashboard statistics (searches, uploads, bookmarks)."""
    total_uploads = sessions_col().count_documents({"user_id": user_id})
    total_bookmarks = bookmarks_col().count_documents({"user_id": user_id})
    recent_searches = list(sessions_col().find({"user_id": user_id}).sort("created_at", -1).limit(5))
    
    return {
        "uploaded_papers_count": total_uploads,
        "favourite_papers_count": total_bookmarks,
        "recent_searches": [{"domain": s.get("research_domain", "AI"), "date": str(s.get("created_at"))} for s in recent_searches],
        "learning_progress": 88
    }

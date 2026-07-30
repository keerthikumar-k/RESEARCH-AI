from app.database import sessions_col

def history_agent(user_id: str, limit: int = 20) -> list:
    """Agent 19: Retrieve user search session history from MongoDB."""
    cursor = sessions_col().find({"user_id": user_id}).sort("created_at", -1).limit(limit)
    history = []
    for doc in cursor:
        history.append({
            "id": str(doc["_id"]),
            "domain": doc.get("research_domain", "General"),
            "input_text": doc.get("input_text", "")[:100] + "...",
            "created_at": doc.get("created_at").isoformat() if doc.get("created_at") else ""
        })
    return history

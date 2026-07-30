from app.database import chat_col, sessions_col
from bson import ObjectId

def memory_agent(session_id: str, limit: int = 10) -> dict:
    """Agent 25: Multi-turn conversational memory and session text buffer."""
    session = None
    if ObjectId.is_valid(session_id):
        session = sessions_col().find_one({"_id": ObjectId(session_id)})
    
    turns = list(chat_col().find({"session_id": session_id}).sort("created_at", 1).limit(limit))
    formatted_turns = []
    for t in turns:
        formatted_turns.append(f"User: {t.get('user_message')}\nAI: {t.get('ai_reply')}")
    
    return {
        "session_context": session,
        "history_transcript": "\n\n".join(formatted_turns)
    }

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from bson import ObjectId

from app.auth import require_role, get_current_user
from app.agents.supervisor import supervisor_agent
from app.agents.agents_20 import upload_agent, history_agent
from app.agents import generate
from app.database import sessions_col, bookmarks_col, publications_col, chat_col

router = APIRouter(prefix="/api/research", tags=["research"])

class ChatRequest(BaseModel):
    session_id: str
    message: str

class BookmarkRequest(BaseModel):
    publication_id: str

@router.post("/analyze")
async def analyze(
    abstract: str = Form(None),
    file: UploadFile = File(None),
    current_user: dict = Depends(require_role("student", "faculty", "admin"))
):
    content_bytes = None
    filename = None
    if file:
        content_bytes = await file.read()
        filename = file.filename
        if not (filename.endswith(".pdf") or filename.endswith(".docx") or filename.endswith(".txt")):
            raise HTTPException(status_code=400, detail="Only PDF, DOCX, and TXT files are supported")

    text = upload_agent(content_bytes, filename, abstract)

    if len(text.strip()) < 30:
        raise HTTPException(status_code=400, detail="Text too short for analysis (minimum 30 characters required)")

    result = await supervisor_agent(text, str(current_user["_id"]))
    return result

@router.get("/history")
def history(current_user: dict = Depends(require_role("student", "faculty", "admin"))):
    return history_agent(str(current_user["_id"]))

@router.get("/session/{session_id}")
async def get_session_detail(session_id: str, current_user: dict = Depends(get_current_user)):
    """Reopen a previous research analysis session from history."""
    if not ObjectId.is_valid(session_id):
        raise HTTPException(status_code=400, detail="Invalid session ID")
    
    session = sessions_col().find_one({"_id": ObjectId(session_id)})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Run supervisor agent on saved input text to reconstruct full session payload
    text = session.get("input_text", "")
    result = await supervisor_agent(text, str(current_user["_id"]))
    result["session_id"] = session_id
    return result

@router.post("/chat")
async def research_chat(req: ChatRequest, current_user: dict = Depends(get_current_user)):
    from app.agents.agents_20 import chat_agent
    reply = await chat_agent(req.session_id, req.message)

    chat_col().insert_one({
        "session_id": req.session_id,
        "user_id": str(current_user["_id"]),
        "user_message": req.message,
        "ai_reply": reply,
        "created_at": datetime.utcnow()
    })

    return {"reply": reply}


@router.get("/bookmarks")
def get_bookmarks(current_user: dict = Depends(get_current_user)):
    user_id = str(current_user["_id"])
    b_list = list(bookmarks_col().find({"user_id": user_id}))
    pub_ids = [ObjectId(b["publication_id"]) for b in b_list if ObjectId.is_valid(b["publication_id"])]
    pubs = list(publications_col().find({"_id": {"$in": pub_ids}}))
    out = []
    for p in pubs:
        p["id"] = str(p.pop("_id"))
        out.append(p)
    return out

@router.post("/bookmarks", status_code=201)
def add_bookmark(req: BookmarkRequest, current_user: dict = Depends(get_current_user)):
    user_id = str(current_user["_id"])
    existing = bookmarks_col().find_one({"user_id": user_id, "publication_id": req.publication_id})
    if not existing:
        bookmarks_col().insert_one({
            "user_id": user_id,
            "publication_id": req.publication_id,
            "created_at": datetime.utcnow()
        })
    return {"message": "Bookmarked successfully"}

@router.delete("/bookmarks/{pub_id}", status_code=204)
def remove_bookmark(pub_id: str, current_user: dict = Depends(get_current_user)):
    user_id = str(current_user["_id"])
    bookmarks_col().delete_one({"user_id": user_id, "publication_id": pub_id})

class LearnRequest(BaseModel):
    title: str
    abstract: str
    mode: str = "flashcards"  # flashcards, quiz, viva, presentation, notes

@router.post("/learn")
async def generate_study_material(req: LearnRequest, current_user: dict = Depends(get_current_user)):
    from app.agents.agents_20 import interactive_learning_agent
    res = await interactive_learning_agent(req.title, req.abstract, req.mode)
    return res

class TranslateRequest(BaseModel):
    text: str
    target_language: str
    section_name: Optional[str] = "Summary"

@router.post("/translate")
async def translate_text(req: TranslateRequest, current_user: dict = Depends(get_current_user)):
    from app.agents.agents_20 import translation_agent
    translated = await translation_agent(req.text, req.target_language)
    return {
        "original_text": req.text,
        "translated_text": translated,
        "target_language": req.target_language,
        "section_name": req.section_name
    }




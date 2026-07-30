from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.database import publications_col, sessions_col, recommendations_col
from app.auth import require_role, get_current_user
from app.agents.scholar_agent import fetch_and_store_publications, extract_scholar_user_id
from app.config import settings
from datetime import datetime
from bson import ObjectId

router = APIRouter(prefix="/api/faculty", tags=["faculty"])

class ScholarSyncRequest(BaseModel):
    scholar_url: Optional[str] = None
    scholar_user_id: Optional[str] = None

def pub_to_dict(p: dict) -> dict:
    p["id"] = str(p.pop("_id"))
    return p

class PublicationCreate(BaseModel):
    title: str
    authors: str = ""
    year: Optional[int] = None
    journal: Optional[str] = None
    abstract: Optional[str] = None
    doi: Optional[str] = None
    scholar_link: Optional[str] = None
    citation_count: int = 0

class PublicationUpdate(BaseModel):
    title: Optional[str] = None
    authors: Optional[str] = None
    year: Optional[int] = None
    journal: Optional[str] = None
    abstract: Optional[str] = None
    doi: Optional[str] = None
    scholar_link: Optional[str] = None
    citation_count: Optional[int] = None
    is_approved: Optional[bool] = None

@router.get("/publications")
def list_publications(_: dict = Depends(require_role("faculty", "admin"))):
    pubs = list(publications_col().find().sort("year", -1))
    return [pub_to_dict(p) for p in pubs]

@router.post("/publications", status_code=201)
def create_publication(data: PublicationCreate, _: dict = Depends(require_role("faculty", "admin"))):
    from app.agents.semantic_agent import index_publication, embed_text
    chroma_id = f"pub_manual_{abs(hash(data.title)) % 100000}"
    doc = {**data.dict(), "is_approved": True, "chroma_id": chroma_id, "created_at": datetime.utcnow()}
    result = publications_col().insert_one(doc)
    pub = publications_col().find_one({"_id": result.inserted_id})
    index_text = f"{pub['title']} {pub.get('authors','')} {pub.get('abstract','')} {pub.get('journal','')}"
    index_publication(chroma_id, index_text, {"pub_id": str(pub["_id"]), "title": pub["title"], "year": pub.get("year") or 0})
    return pub_to_dict(pub)

@router.patch("/publications/{pub_id}")
def update_publication(pub_id: str, data: PublicationUpdate, _: dict = Depends(require_role("faculty", "admin"))):
    updates = {k: v for k, v in data.dict().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    updates["updated_at"] = datetime.utcnow()
    publications_col().update_one({"_id": ObjectId(pub_id)}, {"$set": updates})
    pub = publications_col().find_one({"_id": ObjectId(pub_id)})
    return pub_to_dict(pub)

@router.delete("/publications/{pub_id}", status_code=204)
def delete_publication(pub_id: str, _: dict = Depends(require_role("faculty", "admin"))):
    publications_col().delete_one({"_id": ObjectId(pub_id)})

@router.post("/sync-scholar")
def sync_scholar(req: ScholarSyncRequest, _: dict = Depends(require_role("faculty", "admin"))):
    user_id = None
    if req.scholar_url:
        user_id = extract_scholar_user_id(req.scholar_url)
        if not user_id:
            raise HTTPException(status_code=400, detail="Could not extract Scholar user ID from the provided URL")
    user_id = user_id or req.scholar_user_id or settings.SCHOLAR_USER_ID
    count = fetch_and_store_publications(user_id)
    return {
        "message": "Scholar sync completed",
        "imported_publications": count,
        "scholar_user_id": user_id,
    }

@router.post("/publications/{pub_id}/view")
def track_view(pub_id: str, current_user: dict = Depends(get_current_user)):
    publications_col().update_one(
        {"_id": ObjectId(pub_id)},
        {"$inc": {"view_count": 1}, "$addToSet": {"viewed_by": str(current_user["_id"])}}
    )
    pub = publications_col().find_one({"_id": ObjectId(pub_id)}, {"view_count": 1, "viewed_by": 1})
    return {"view_count": pub.get("view_count", 0), "unique_visitors": len(pub.get("viewed_by", []))}

@router.get("/analytics")
def analytics(_: dict = Depends(require_role("faculty", "admin"))):
    from app.agents.agents_20 import faculty_analytics_agent, department_analytics_agent
    f_stats = faculty_analytics_agent()
    d_stats = department_analytics_agent()
    
    total_searches = d_stats["total_searches"]
    top_cited = list(publications_col().find({}, {"title": 1, "citation_count": 1, "view_count": 1, "viewed_by": 1}).sort("citation_count", -1).limit(5))
    most_viewed = list(publications_col().find({"view_count": {"$gt": 0}}, {"title": 1, "view_count": 1, "viewed_by": 1}).sort("view_count", -1).limit(5))
    total_views = sum(p.get("view_count", 0) for p in publications_col().find({}, {"view_count": 1}))

    return {
        "total_publications": f_stats["total_publications"],
        "total_citations": f_stats["total_citations"],
        "h_index": f_stats["h_index"],
        "i10_index": f_stats["i10_index"],
        "total_searches": total_searches,
        "total_views": total_views,
        "publication_timeline": f_stats["publication_timeline"],
        "top_cited": [{"title": p.get("title"), "citations": p.get("citation_count", 0), "views": p.get("view_count", 0), "unique_visitors": len(p.get("viewed_by", []))} for p in top_cited],
        "most_viewed": [{"title": p.get("title"), "views": p.get("view_count", 0), "unique_visitors": len(p.get("viewed_by", []))} for p in most_viewed],
        "most_bookmarked": d_stats["most_bookmarked"],
        "popular_domains": d_stats["popular_domains"]
    }


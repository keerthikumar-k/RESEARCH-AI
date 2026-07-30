import json
import os
from datetime import datetime
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import auth, research, faculty
from app.database import create_indexes, publications_col
from app.agents.semantic_agent import index_publication

app = FastAPI(title="ResearchConnect AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(research.router)
app.include_router(faculty.router)

@app.on_event("startup")
def startup():
    try:
        create_indexes()
    except Exception:
        pass

    try:
        from app.database import users_col
        from app.auth import hash_password
        if users_col().count_documents({"email": "student@university.edu"}) == 0:
            users_col().insert_one({
                "name": "Alex Morgan",
                "email": "student@university.edu",
                "hashed_password": hash_password("password123"),
                "role": "student",
                "is_active": True,
                "created_at": datetime.utcnow()
            })
        if users_col().count_documents({"email": "faculty@university.edu"}) == 0:
            users_col().insert_one({
                "name": "Dr. Sarah Jenkins",
                "email": "faculty@university.edu",
                "hashed_password": hash_password("password123"),
                "role": "faculty",
                "is_active": True,
                "created_at": datetime.utcnow()
            })
    except Exception:
        pass

    try:
        if publications_col().count_documents({}) == 0:
            seed_path = os.path.join(os.path.dirname(__file__), "data", "department_publications_seed.json")
            if os.path.exists(seed_path):
                with open(seed_path, "r", encoding="utf-8") as handle:
                    seeds = json.load(handle)
                for seed in seeds:
                    chroma_id = f"pub_seed_{abs(hash(seed['title'])) % 100000}"
                    doc = {
                        **seed,
                        "chroma_id": chroma_id,
                        "created_at": datetime.utcnow(),
                    }
                    res = publications_col().insert_one(doc)
                    index_text = f"{seed['title']} {seed.get('authors','')} {seed.get('abstract','')} {seed.get('journal','')}"
                    index_publication(
                        chroma_id,
                        index_text,
                        {"pub_id": str(res.inserted_id), "title": seed["title"], "year": seed.get("year") or 0}
                    )
    except Exception:
        pass

@app.get("/health")
def health():
    return {"status": "ok"}


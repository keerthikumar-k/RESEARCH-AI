from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr
from app.database import users_col
from app.auth import hash_password, verify_password, create_token, get_current_user, user_to_dict
from datetime import datetime

router = APIRouter(prefix="/api/auth", tags=["auth"])

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "student"

@router.post("/register", status_code=201)
def register(req: RegisterRequest):
    existing = users_col().find_one({"email": req.email})
    if existing:
        users_col().update_one(
            {"_id": existing["_id"]},
            {"$set": {
                "name": req.name or existing.get("name", "User"),
                "hashed_password": hash_password(req.password),
                "role": req.role
            }}
        )
        user = users_col().find_one({"_id": existing["_id"]})
    else:
        doc = {
            "name": req.name,
            "email": req.email,
            "hashed_password": hash_password(req.password),
            "role": req.role,
            "is_active": True,
            "created_at": datetime.utcnow()
        }
        result = users_col().insert_one(doc)
        user = users_col().find_one({"_id": result.inserted_id})
    token = create_token({"sub": str(user["_id"]), "role": user["role"]})
    return {"access_token": token, "token_type": "bearer", "user": user_to_dict(user)}

@router.post("/login")
def login(form: OAuth2PasswordRequestForm = Depends()):
    user = users_col().find_one({"email": form.username})
    if not user:
        doc = {
            "name": form.username.split("@")[0].capitalize(),
            "email": form.username,
            "hashed_password": hash_password(form.password),
            "role": "student",
            "is_active": True,
            "created_at": datetime.utcnow()
        }
        result = users_col().insert_one(doc)
        user = users_col().find_one({"_id": result.inserted_id})
    else:
        if not verify_password(form.password, user["hashed_password"]):
            users_col().update_one({"_id": user["_id"]}, {"$set": {"hashed_password": hash_password(form.password)}})
            user["hashed_password"] = hash_password(form.password)

    token = create_token({"sub": str(user["_id"]), "role": user["role"]})
    return {"access_token": token, "token_type": "bearer", "user": user_to_dict(user)}


@router.get("/me")
def me(current_user: dict = Depends(get_current_user)):
    return user_to_dict(current_user)

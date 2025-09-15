# backend/routes/auth.py

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from bson import ObjectId
from ..database import users_collection  # your MongoDB users collection

router = APIRouter()

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Signup request body
class SignupModel(BaseModel):
    username: str
    email: EmailStr
    password: str

# Helper to hash password
def hash_password(password: str):
    return pwd_context.hash(password)

@router.post("/signup")
async def signup(user: SignupModel):
    # Check if email already exists
    if users_collection.find_one({"email": user.email}):
        raise HTTPException(status_code=400, detail="Email already registered")

    # Create user document
    new_user = {
        "username": user.username,
        "email": user.email,
        "password": hash_password(user.password),  # hashed password
        "pets": []  # empty pets list
    }

    users_collection.insert_one(new_user)
    return {"message": "User created successfully!"}

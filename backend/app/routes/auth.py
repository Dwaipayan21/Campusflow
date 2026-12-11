import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from app.database import get_db
from app.schemas import AuthResponse, LoginRequest, RegisterRequest, UserPublic
from app.security import (
    create_access_token,
    get_current_user,
    hash_password,
    utc_now_iso,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest):
    if payload.role and payload.role.lower() != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Public admin registration is disabled. Please register as a student.",
        )

    email = payload.email.strip().lower()
    if "@" not in email:
        raise HTTPException(status_code=400, detail="Enter a valid email address.")

    db = get_db()
    if db.users.find_one({"email": email}):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user_doc = {
        "id": f"usr-{uuid.uuid4().hex[:10]}",
        "name": payload.name.strip(),
        "email": email,
        "role": "student",
        "passwordHash": hash_password(payload.password),
        "createdAt": utc_now_iso(),
    }
    db.users.insert_one(user_doc)

    token = create_access_token(user_doc["id"], user_doc["role"])
    public_user = UserPublic(
        id=user_doc["id"],
        name=user_doc["name"],
        email=user_doc["email"],
        role="student",
        createdAt=user_doc["createdAt"],
    )
    return AuthResponse(accessToken=token, user=public_user)


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest):
    email = payload.email.strip().lower()
    db = get_db()
    user_doc = db.users.find_one({"email": email})
    if not user_doc or not verify_password(payload.password, user_doc.get("passwordHash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_access_token(user_doc["id"], user_doc["role"])
    public_user = UserPublic(
        id=user_doc["id"],
        name=user_doc["name"],
        email=user_doc["email"],
        role=user_doc["role"],
        createdAt=user_doc["createdAt"],
    )
    return AuthResponse(accessToken=token, user=public_user)


@router.get("/me", response_model=UserPublic)
def get_me(current_user: dict = Depends(get_current_user)):
    return UserPublic(**current_user)


@router.post("/logout")
def logout():
    return {"ok": True}

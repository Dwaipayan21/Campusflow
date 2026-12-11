from typing import Optional
from pymongo.database import Database
from app.config import settings
from app.database import get_db
from app.security import hash_password, utc_now_iso


def seed_demo_users(db: Optional[Database] = None) -> None:
    """Create development admin and student accounts if SEED_DEMO_USERS is enabled."""
    if not settings.SEED_DEMO_USERS:
        return

    target = db if db is not None else get_db()
    now = utc_now_iso()

    demo_accounts = [
        {
            "id": "usr-admin-1",
            "name": "Meera Nair",
            "email": settings.DEMO_ADMIN_EMAIL.strip().lower(),
            "role": "admin",
            "password": settings.DEMO_ADMIN_PASSWORD,
        },
        {
            "id": "usr-student-1",
            "name": "Aarav Sharma",
            "email": settings.DEMO_STUDENT_EMAIL.strip().lower(),
            "role": "student",
            "password": settings.DEMO_STUDENT_PASSWORD,
        },
    ]

    for acc in demo_accounts:
        existing = target.users.find_one({"email": acc["email"]})
        if not existing:
            target.users.insert_one(
                {
                    "id": acc["id"],
                    "name": acc["name"],
                    "email": acc["email"],
                    "role": acc["role"],
                    "passwordHash": hash_password(acc["password"]),
                    "createdAt": now,
                }
            )

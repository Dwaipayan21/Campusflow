from typing import Optional
from pymongo import MongoClient, ASCENDING, DESCENDING
from pymongo.database import Database
from app.config import settings

_client: Optional[MongoClient] = None
_db_override: Optional[Database] = None


class MongoConfigurationError(RuntimeError):
    """Raised when MONGODB_URL is missing or still contains placeholder values."""


def set_database_override(db: Optional[Database]) -> None:
    """Allow automated tests to inject a test/mock database cleanly."""
    global _db_override
    _db_override = db


def validate_mongo_config() -> str:
    url = settings.MONGODB_URL.strip()
    if not url:
        raise MongoConfigurationError(
            "MONGODB_URL is not set. Add your MongoDB Atlas connection string to backend/.env."
        )
    if "<username>" in url or "<password>" in url or "<cluster-url>" in url:
        raise MongoConfigurationError(
            "MONGODB_URL still contains placeholder values (<username>, <password>, or <cluster-url>). "
            "Replace them with your real MongoDB Atlas credentials in backend/.env."
        )
    return url


def get_client() -> MongoClient:
    global _client
    if _client is None:
        url = validate_mongo_config()
        _client = MongoClient(url, serverSelectionTimeoutMS=5000)
    return _client


def get_db() -> Database:
    if _db_override is not None:
        return _db_override
    return get_client()[settings.MONGODB_DATABASE]


def check_mongo_connection() -> tuple[bool, str]:
    """Verify MongoDB Atlas connectivity and return (is_connected, status_message)."""
    try:
        db = get_db()
        db.command("ping")
        return True, f"Connected to MongoDB database '{settings.MONGODB_DATABASE}'."
    except MongoConfigurationError as exc:
        return False, str(exc)
    except Exception as exc:
        return False, f"Unable to connect to MongoDB Atlas: {exc}"


def ensure_indexes(db=None):
    """Create essential MongoDB indexes for fast lookups and uniqueness."""
    target = db if db is not None else get_db()
    target.users.create_index([("email", ASCENDING)], unique=True)
    target.users.create_index([("id", ASCENDING)], unique=True)

    target.complaints.create_index([("id", ASCENDING)], unique=True)
    target.complaints.create_index([("studentId", ASCENDING), ("createdAt", DESCENDING)])
    target.complaints.create_index([("incidentId", ASCENDING)])

    target.incidents.create_index([("id", ASCENDING)], unique=True)
    target.incidents.create_index([("status", ASCENDING), ("updatedAt", DESCENDING)])
    target.incidents.create_index([("category", ASCENDING), ("status", ASCENDING)])

    target.ai_decisions.create_index([("id", ASCENDING)], unique=True)
    target.ai_decisions.create_index([("incidentId", ASCENDING)])

    target.notifications.create_index([("id", ASCENDING)], unique=True)
    target.notifications.create_index([("userId", ASCENDING), ("createdAt", DESCENDING)])


def close_client() -> None:
    global _client
    if _client is not None:
        _client.close()
        _client = None

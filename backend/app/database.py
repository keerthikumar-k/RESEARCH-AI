from pymongo import MongoClient
from pymongo.database import Database
from pymongo.collection import Collection

from app.config import settings

try:
    _client = MongoClient(settings.MONGODB_URL, serverSelectionTimeoutMS=1000)
    _client.admin.command('ping')
    print("Connected to MongoDB Atlas cluster.")
except Exception as e:
    print(f"MongoDB Atlas unavailable, using in-memory mongomock database.")
    import mongomock
    _client = mongomock.MongoClient()

_db: Database = _client[settings.MONGODB_DB]



def users_col() -> Collection:
    return _db["users"]


def publications_col() -> Collection:
    return _db["publications"]


def sessions_col() -> Collection:
    return _db["search_sessions"]


def recommendations_col() -> Collection:
    return _db["recommendations"]


def bookmarks_col() -> Collection:
    return _db["bookmarks"]


def chat_col() -> Collection:
    return _db["chat_messages"]


def create_indexes() -> None:
    users_col().create_index("email", unique=True)
    publications_col().create_index([("title", 1)])
    sessions_col().create_index([("created_at", 1)])
    recommendations_col().create_index([("created_at", 1)])
    bookmarks_col().create_index([("user_id", 1), ("publication_id", 1)], unique=True)
    chat_col().create_index([("session_id", 1), ("created_at", 1)])


def reset_storage_for_tests() -> None:
    users_col().delete_many({})
    publications_col().delete_many({})
    sessions_col().delete_many({})
    recommendations_col().delete_many({})
    bookmarks_col().delete_many({})
    chat_col().delete_many({})
    try:
        from app.agents.semantic_agent import clear_vector_store
        clear_vector_store()
    except Exception:
        pass



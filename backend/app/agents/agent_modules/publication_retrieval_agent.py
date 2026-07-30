from bson import ObjectId
from app.database import publications_col

def publication_retrieval_agent(chroma_id: str) -> dict | None:
    """Agent 9: Retrieve full publication document from MongoDB database."""
    pub = publications_col().find_one({"chroma_id": chroma_id})
    if not pub and ObjectId.is_valid(chroma_id):
        pub = publications_col().find_one({"_id": ObjectId(chroma_id)})
    return pub

import time
from scholarly import scholarly
from app.database import publications_col
from app.agents.semantic_agent import index_publication
from app.config import settings
from datetime import datetime
from urllib.parse import urlparse, parse_qs


def extract_scholar_user_id(value: str | None) -> str | None:
    if not value:
        return None
    value = value.strip()
    if "scholar.google" in value:
        try:
            parsed = urlparse(value)
            params = parse_qs(parsed.query)
            for key in ("user", "user_id", "author"):
                if params.get(key):
                    return params[key][0]
        except Exception:
            return None
        return None
    return value


def fetch_and_store_publications(scholar_user_id: str | None = None) -> int:
    user_id = extract_scholar_user_id(scholar_user_id) or settings.SCHOLAR_USER_ID
    try:
        author = scholarly.search_author_id(user_id)
        author = scholarly.fill(author, sections=["publications"])
    except Exception as e:
        raise RuntimeError(f"Failed to fetch Google Scholar profile: {e}")

    count = 0
    for pub_stub in author.get("publications", []):
        try:
            pub_data = scholarly.fill(pub_stub)
            bib = pub_data.get("bib", {})
            title = bib.get("title", "")
            if not title:
                continue

            existing = publications_col().find_one({"title": title, "source_scholar_user_id": user_id})
            if existing:
                publications_col().update_one(
                    {"title": title, "source_scholar_user_id": user_id},
                    {"$set": {"citation_count": pub_data.get("num_citations", existing.get("citation_count", 0))}}
                )
                continue

            authors = bib.get("author", "")
            year_raw = bib.get("pub_year", None)
            year = int(year_raw) if year_raw and str(year_raw).isdigit() else None
            journal = bib.get("journal", bib.get("booktitle", bib.get("venue", "")))
            abstract = bib.get("abstract", "")
            scholar_link = f"https://scholar.google.com/scholar?q={title.replace(' ', '+')}"
            citation_count = pub_data.get("num_citations", 0)
            chroma_id = f"pub_{count}_{abs(hash(title)) % 100000}"

            doc = {
                "title": title,
                "authors": authors,
                "year": year,
                "journal": journal,
                "abstract": abstract,
                "scholar_link": scholar_link,
                "citation_count": citation_count,
                "chroma_id": chroma_id,
                "source_scholar_user_id": user_id,
                "is_approved": True,
                "created_at": datetime.utcnow(),
            }
            result = publications_col().insert_one(doc)

            index_text = f"{title} {authors} {abstract} {journal}"
            index_publication(
                chroma_id,
                index_text,
                {"pub_id": str(result.inserted_id), "title": title, "year": year or 0},
            )
            count += 1
            time.sleep(0.5)
        except Exception:
            continue
    return count

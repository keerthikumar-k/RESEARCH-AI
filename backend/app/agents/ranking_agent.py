from app.database import publications_col


def ranking_agent(hits: list) -> list:
    ranked = []
    for hit in hits:
        pub = publications_col().find_one({"chroma_id": hit["chroma_id"], "is_approved": True})
        if not pub:
            continue
        sim = hit["similarity"]
        citation_score = min((pub.get("citation_count") or 0) / 500, 1.0)
        year = pub.get("year") or 0
        recency_score = max(0, (year - 2000) / 24) if year else 0
        text_overlap = 1.0 if any(term.lower() in (pub.get("abstract") or "").lower() for term in (pub.get("title") or "").lower().split()) else 0.6
        final_score = (sim * 0.55) + (citation_score * 0.2) + (recency_score * 0.15) + (text_overlap * 0.1)
        ranked.append({"publication": pub, "similarity_score": round(sim, 4), "final_score": round(final_score, 4)})
    ranked.sort(key=lambda x: x["final_score"], reverse=True)
    return ranked[:10]


async def explanation_agent(query_analysis: dict, publication: dict) -> str:
    domain = query_analysis.get("research_domain", "") or "this domain"
    title = publication.get("title", "")
    abstract = publication.get("abstract") or ""
    keywords = query_analysis.get("keywords", []) or []
    if title and any(keyword.lower() in abstract.lower() for keyword in keywords if keyword):
        return f"Recommended because this paper shares strong topical overlap with your research on {domain}."
    return f"Recommended because this paper aligns closely with your research focus in {domain}."

from .publication_retrieval_agent import publication_retrieval_agent

def ranking_agent(hits: list) -> list:
    """Agent 10: Compute composite score (similarity 55%, citations 20%, recency 15%, overlap 10%)."""
    ranked = []
    for hit in hits:
        pub = publication_retrieval_agent(hit["chroma_id"])
        if not pub:
            continue
        sim = hit["similarity"]
        citation_score = min((pub.get("citation_count") or 0) / 500, 1.0)
        year = pub.get("year") or 0
        recency_score = max(0, (year - 2000) / 26) if year else 0
        text_overlap = 1.0 if any(term.lower() in (pub.get("abstract") or "").lower() for term in (pub.get("title") or "").lower().split()) else 0.6
        final_score = (sim * 0.55) + (citation_score * 0.2) + (recency_score * 0.15) + (text_overlap * 0.1)
        ranked.append({
            "publication": pub,
            "similarity_score": round(sim, 4),
            "final_score": round(final_score, 4)
        })
    ranked.sort(key=lambda x: x["final_score"], reverse=True)
    return ranked[:10]

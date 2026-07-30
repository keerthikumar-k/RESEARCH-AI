from app.database import sessions_col, publications_col

def department_analytics_agent() -> dict:
    """Agent 17: Calculate department search volume, top domains, and publication stats."""
    total_searches = sessions_col().count_documents({})
    recent_sessions = list(sessions_col().find().sort("created_at", -1).limit(50))
    domain_counts = {}
    for s in recent_sessions:
        d = s.get("research_domain", "Computer Science")
        domain_counts[d] = domain_counts.get(d, 0) + 1

    top_domains = [{"domain": k, "count": v} for k, v in sorted(domain_counts.items(), key=lambda x: x[1], reverse=True)[:5]]
    total_indexed = publications_col().count_documents({})

    return {
        "total_searches": total_searches,
        "total_indexed_publications": total_indexed,
        "popular_domains": top_domains
    }

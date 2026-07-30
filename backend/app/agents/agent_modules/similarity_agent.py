def similarity_agent(sim_score: float) -> int:
    """Agent 15: Compute exact similarity match percentage (0-100%)."""
    return int(round(max(0.0, min(1.0, sim_score)) * 100))

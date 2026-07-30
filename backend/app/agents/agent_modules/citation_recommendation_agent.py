from app.agents.reference_agent import reference_generator_agent

def citation_recommendation_agent(pub: dict) -> dict:
    """Agent 13: Generate 5 reference citation standards."""
    return reference_generator_agent(pub)

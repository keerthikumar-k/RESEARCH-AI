"""
25 AI Agents Module Package
Each agent is separated into its own dedicated python module.
"""

from .upload_agent import upload_agent
from .ocr_agent import ocr_agent
from .pdf_parsing_agent import pdf_parsing_agent
from .research_understanding_agent import research_understanding_agent
from .keyword_extraction_agent import keyword_extraction_agent
from .domain_classification_agent import domain_classification_agent
from .embedding_agent import embedding_agent
from .semantic_search_agent import semantic_search_agent
from .department_search_agent import department_search_agent
from .external_search_agent import external_search_agent
from .publication_retrieval_agent import publication_retrieval_agent
from .ranking_agent import ranking_agent
from .novelty_agent import novelty_agent
from .research_gap_agent import research_gap_agent
from .citation_recommendation_agent import citation_recommendation_agent
from .explanation_agent import explanation_agent
from .similarity_agent import similarity_agent
from .chat_agent import chat_agent
from .translation_agent import translation_agent
from .faculty_analytics_agent import faculty_analytics_agent
from .student_analytics_agent import student_analytics_agent
from .department_analytics_agent import department_analytics_agent
from .student_recommendation_agent import student_recommendation_agent
from .history_agent import history_agent
from .notification_agent import notification_agent
from .memory_agent import memory_agent
from .interactive_learning_agent import interactive_learning_agent

__all__ = [
    "upload_agent",
    "ocr_agent",
    "pdf_parsing_agent",
    "research_understanding_agent",
    "keyword_extraction_agent",
    "domain_classification_agent",
    "embedding_agent",
    "semantic_search_agent",
    "department_search_agent",
    "external_search_agent",
    "publication_retrieval_agent",
    "ranking_agent",
    "novelty_agent",
    "research_gap_agent",
    "citation_recommendation_agent",
    "explanation_agent",
    "similarity_agent",
    "chat_agent",
    "translation_agent",
    "faculty_analytics_agent",
    "student_analytics_agent",
    "department_analytics_agent",
    "student_recommendation_agent",
    "history_agent",
    "notification_agent",
    "memory_agent",
    "interactive_learning_agent",
]

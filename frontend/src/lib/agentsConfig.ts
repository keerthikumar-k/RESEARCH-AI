import {
  FiCpu, FiUploadCloud, FiFileText, FiLayers, FiCompass,
  FiHash, FiFolder, FiDatabase, FiSearch, FiGlobe,
  FiShare2, FiBarChart2, FiPercent, FiZap, FiTarget,
  FiBookOpen, FiBookmark, FiMessageSquare, FiVolume2, FiGlobe as FiTranslate,
  FiTrendingUp, FiUserCheck, FiClock, FiBell, FiHardDrive
} from "react-icons/fi";
import { IconType } from "react-icons";

export interface AgentMeta {
  id: string;
  num: number;
  name: string;
  icon: IconType;
  description: string;
  category: "Core" | "Analysis" | "Search" | "Evaluation" | "Assistant" | "Analytics";
  defaultStatus: "active" | "idle" | "processing" | "error";
  speedMs: number;
  executionCount: number;
}

export const AGENTS_25_LIST: AgentMeta[] = [
  { id: "supervisor", num: 1, name: "Supervisor Agent", icon: FiCpu, description: "Orchestrates 25-agent execution pipeline & retry recovery", category: "Core", defaultStatus: "active", speedMs: 420, executionCount: 142 },
  { id: "upload", num: 2, name: "Upload Agent", icon: FiUploadCloud, description: "Parses PDF, DOCX, TXT files & validates format rules", category: "Core", defaultStatus: "active", speedMs: 180, executionCount: 156 },
  { id: "ocr", num: 3, name: "OCR Agent", icon: FiFileText, description: "Scanned image text recognition & normalization", category: "Core", defaultStatus: "idle", speedMs: 310, executionCount: 88 },
  { id: "pdf_parsing", num: 4, name: "PDF Parsing Agent", icon: FiLayers, description: "Extracts pages with [Page X] tags & chunking boundaries", category: "Core", defaultStatus: "active", speedMs: 250, executionCount: 140 },
  { id: "research_understanding", num: 5, name: "Research Understanding Agent", icon: FiCompass, description: "Extracts problem, objectives, methodology, datasets & algorithms", category: "Analysis", defaultStatus: "active", speedMs: 890, executionCount: 135 },
  { id: "keyword", num: 6, name: "Keyword Extraction Agent", icon: FiHash, description: "Extracts primary, secondary & technical terminology", category: "Analysis", defaultStatus: "active", speedMs: 340, executionCount: 135 },
  { id: "domain", num: 7, name: "Domain Classification Agent", icon: FiFolder, description: "Classifies paper into academic domain & confidence rating %", category: "Analysis", defaultStatus: "active", speedMs: 290, executionCount: 135 },
  { id: "embedding", num: 8, name: "Embedding Agent", icon: FiDatabase, description: "Generates 384-dim dense vector representations", category: "Analysis", defaultStatus: "active", speedMs: 410, executionCount: 135 },
  { id: "semantic_search", num: 9, name: "Semantic Search Agent", icon: FiSearch, description: "Performs hybrid vector search across local Chroma store", category: "Search", defaultStatus: "active", speedMs: 380, executionCount: 135 },
  { id: "department_repository", num: 10, name: "Department Repository Agent", icon: FiBookOpen, description: "Searches Google Scholar department profile (z9ghBZ0AAAAJ)", category: "Search", defaultStatus: "active", speedMs: 450, executionCount: 135 },
  { id: "external_search", num: 11, name: "External Search Agent", icon: FiGlobe, description: "Fallback search across arXiv, OpenAlex, Crossref, PubMed, DOAJ", category: "Search", defaultStatus: "active", speedMs: 980, executionCount: 110 },
  { id: "ranking", num: 12, name: "Ranking Agent", icon: FiBarChart2, description: "Ranks papers using composite similarity & citation weights", category: "Evaluation", defaultStatus: "active", speedMs: 210, executionCount: 135 },
  { id: "similarity", num: 13, name: "Similarity Agent", icon: FiPercent, description: "Computes exact similarity score % & text section overlap", category: "Evaluation", defaultStatus: "active", speedMs: 190, executionCount: 135 },
  { id: "novelty", num: 14, name: "Novelty Agent", icon: FiZap, description: "Evaluates research innovation % & unique aspects", category: "Evaluation", defaultStatus: "active", speedMs: 620, executionCount: 135 },
  { id: "research_gap", num: 15, name: "Research Gap Agent", icon: FiTarget, description: "Detects unaddressed open gaps & future work directions", category: "Evaluation", defaultStatus: "active", speedMs: 580, executionCount: 135 },
  { id: "citation_recommendation", num: 16, name: "Citation Recommendation Agent", icon: FiShare2, description: "Generates 5 citation styles (IEEE, APA, MLA, Chicago, BibTeX)", category: "Assistant", defaultStatus: "active", speedMs: 320, executionCount: 135 },
  { id: "reference_generator", num: 17, name: "Reference Generator Agent", icon: FiBookmark, description: "Extracts DOI, publisher, journal, conference & citations", category: "Assistant", defaultStatus: "active", speedMs: 270, executionCount: 135 },
  { id: "ai_explanation", num: 18, name: "AI Explanation Agent", icon: FiCpu, description: "Provides simple, technical & match rationale explanations", category: "Assistant", defaultStatus: "active", speedMs: 740, executionCount: 135 },
  { id: "research_chat", num: 19, name: "Research Chat Agent", icon: FiMessageSquare, description: "Grounded RAG Q&A chatbot with page-level citations", category: "Assistant", defaultStatus: "active", speedMs: 820, executionCount: 240 },
  { id: "voice_assistant", num: 20, name: "Voice Assistant Agent", icon: FiVolume2, description: "Browser Text-to-Speech explanation engine across 11 languages", category: "Assistant", defaultStatus: "active", speedMs: 150, executionCount: 95 },
  { id: "translation", num: 21, name: "Translation Agent", icon: FiTranslate, description: "Multilingual translator (Tamil, Hindi, Japanese, French, etc.)", category: "Assistant", defaultStatus: "active", speedMs: 680, executionCount: 78 },
  { id: "faculty_analytics", num: 22, name: "Faculty Analytics Agent", icon: FiTrendingUp, description: "Tracks faculty publications, h-index, citations & growth", category: "Analytics", defaultStatus: "active", speedMs: 390, executionCount: 65 },
  { id: "student_analytics", num: 23, name: "Student Analytics Agent", icon: FiUserCheck, description: "Tracks student upload progress, bookmarks & learning stats", category: "Analytics", defaultStatus: "active", speedMs: 280, executionCount: 150 },
  { id: "notification", num: 24, name: "Notification Agent", icon: FiBell, description: "Pushes system alerts & Google Scholar sync updates", category: "Analytics", defaultStatus: "active", speedMs: 120, executionCount: 180 },
  { id: "memory", num: 25, name: "Memory Agent", icon: FiHardDrive, description: "Stores session text buffer & multi-turn chat transcripts", category: "Core", defaultStatus: "active", speedMs: 160, executionCount: 310 }
];

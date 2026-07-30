"use client";
import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useDropzone } from "react-dropzone";
import {
  FiBookOpen, FiUpload, FiFileText, FiLogOut, FiSearch, FiX,
  FiUser, FiClock, FiExternalLink, FiTrendingUp, FiBookmark,
  FiMessageSquare, FiZap, FiTarget, FiCompass, FiAward
} from "react-icons/fi";
import { useAuthStore } from "@/store/auth";
import api from "@/lib/api";
import RecommendationCard from "@/components/RecommendationCard";
import KeywordBadge from "@/components/KeywordBadge";
import AgentProgress from "@/components/AgentProgress";
import ResearchChat from "@/components/ResearchChat";
import AgentWorkspaceView from "@/components/AgentWorkspaceView";
import { AGENTS_25_LIST } from "@/lib/agentsConfig";

interface Recommendation {
  id: string | number; title: string; authors: string; year: number; journal: string;
  abstract: string; doi: string; scholar_link: string; citation_count: number;
  similarity_score: number; similarity_percentage?: number; final_score: number;
  explanation: string; is_ai_suggestion?: boolean;
  references: { ieee: string; apa: string; mla: string; chicago: string; bibtex: string };
}

interface Novelty {
  novelty_score: number;
  novel_aspects: string[];
  uniqueness_rating: string;
}

interface Result {
  session_id: string;
  research_domain: string;
  problem_statement: string;
  summary?: string;
  keywords: string[];
  primary_keywords: string[];
  novelty?: Novelty;
  research_gap?: string;
  future_directions?: string[];
  recommendations: Recommendation[];
  dept_scholar_url: string;
}

interface HistoryItem { id: string; domain: string; created_at: string; }

const AGENTS = [
  "Supervisor Agent (Pipeline Orchestration)",
  "Upload & OCR Text Extractor Agent",
  "Research Understanding & Summary Agent",
  "Keyword & Domain Classification Agent",
  "Semantic Embedding & Vector Search Agent",
  "Ranking & Similarity Calculation Agent",
  "Novelty & Research Gap Detection Agent",
  "Citation & Explanation Generator Agent"
];

const DEPT_SCHOLAR_FULL_URL = "https://scholar.google.co.in/citations?hl=en&view_op=list_works&gmla=ACrTK9VIhAljUG7oOc6z5acK_1D7naF9wshkYAG47PlBem5osoYWqcLvqpagSvhPM2JK0buG_kBSwUrGucjAfQ&user=z9ghBZ0AAAAJ";

export default function DashboardPage() {
  const { user, token, logout, hydrate } = useAuthStore();
  const router = useRouter();
  const [abstract, setAbstract] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [agentStep, setAgentStep] = useState(-1);
  const [result, setResult] = useState<Result | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [bookmarks, setBookmarks] = useState<Recommendation[]>([]);
  const [activeTab, setActiveTab] = useState<"upload" | "results" | "bookmarks" | "history">("upload");
  const [lastAnalyzedLabel, setLastAnalyzedLabel] = useState<string>("");
  const [showChat, setShowChat] = useState(false);

  // Accessibility modes
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);

  useEffect(() => { hydrate(); }, []);
  useEffect(() => {
    if (!token) { router.push("/login"); return; }
    if (user && user.role !== "student") router.push("/faculty");
  }, [token, user]);

  useEffect(() => {
    if (token) {
      fetchHistory();
      fetchBookmarks();
    }
  }, [token]);

  const fetchHistory = async () => {
    try {
      const { data } = await api.get<HistoryItem[]>("/api/research/history");
      setHistory(data);
    } catch {
      setHistory([]);
    }
  };

  const fetchBookmarks = async () => {
    try {
      const { data } = await api.get<Recommendation[]>("/api/research/bookmarks");
      setBookmarks(data);
    } catch {
      setBookmarks([]);
    }
  };

  const onDrop = useCallback((files: File[]) => {
    if (files[0]) { setFile(files[0]); setAbstract(""); }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "text/plain": [".txt"]
    },
    maxFiles: 1
  });

  const simulateAgents = async () => {
    for (let i = 0; i < AGENTS.length; i++) {
      setAgentStep(i);
      await new Promise((resolve) => setTimeout(resolve, 220));
    }
  };

  const handleAnalyze = async () => {
    if (!abstract.trim() && !file) {
      toast.error("Please upload a PDF/DOCX/TXT file or paste research text");
      return;
    }

    setLoading(true);
    setResult(null);
    setAgentStep(0);
    await simulateAgents();

    try {
      const formData = new FormData();
      if (file) {
        formData.append("file", file);
        setLastAnalyzedLabel(file.name);
      } else {
        formData.append("abstract", abstract);
        setLastAnalyzedLabel(abstract.slice(0, 60) || "Pasted abstract");
      }

      const { data } = await api.post<Result>("/api/research/analyze", formData);
      setResult(data);
      setActiveTab("results");
      await fetchHistory();
      toast.success(`Found ${data.recommendations.length} multi-source publications!`);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Analysis failed");
    } finally {
      setLoading(false);
      setAgentStep(-1);
    }
  };

  const reopenSession = async (sessionId: string) => {
    setLoading(true);
    try {
      const { data } = await api.get<Result>(`/api/research/session/${sessionId}`);
      setResult(data);
      setActiveTab("results");
      toast.success("Previous session analysis reopened!");
    } catch {
      toast.error("Failed to reopen session");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => { logout(); router.push("/"); };


  const navItems = [
    { id: "upload", icon: FiUpload, label: "New Analysis" },
    { id: "results", icon: FiSearch, label: "Results & Discovery", disabled: !result },
    { id: "bookmarks", icon: FiBookmark, label: "Favourites", count: bookmarks.length },
    { id: "history", icon: FiClock, label: "History", count: history.length },
  ];

  return (
    <div className={`min-h-screen bg-gray-950 ${highContrast ? "bg-black text-white contrast-125" : ""} ${largeText ? "text-lg font-medium" : ""}`}>
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-green-950/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-green-900/10 rounded-full blur-3xl" />
      </div>

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 glass border-r border-white/5 z-20 flex flex-col">
        <div className="p-5 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-green-600 to-green-800 rounded-xl flex items-center justify-center shadow-lg shadow-green-900/50">
              <FiBookOpen className="text-white text-sm" />
            </div>
            <div>
              <div className="font-bold text-sm text-white">ResearchConnect</div>
              <div className="text-xs text-green-400">AI Multi-Source Platform</div>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <nav className="space-y-1">
            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider px-2 mb-1">Main Workspace</div>
            {navItems.map(({ id, icon: Icon, label, disabled, count }) => (
              <button key={id} onClick={() => !disabled && setActiveTab(id as any)} disabled={disabled}
                className={`sidebar-link ${activeTab === id ? "sidebar-link-active" : "sidebar-link-inactive"} disabled:opacity-30 disabled:cursor-not-allowed`}>
                <Icon className="text-base flex-shrink-0" />
                <span>{label}</span>
                {typeof count === "number" && count > 0 && (
                  <span className="ml-auto text-xs bg-green-900/50 text-green-400 px-1.5 py-0.5 rounded-full">{count}</span>
                )}
              </button>
            ))}
          </nav>

          {/* 25 AI AGENTS SIDEBAR WORKSPACE */}
          <div className="space-y-1 pt-2 border-t border-white/5">
            <div className="flex items-center justify-between px-2 mb-1">
              <span className="text-[10px] text-green-400 font-bold uppercase tracking-wider">AI Agents (25)</span>
              <span className="text-[10px] bg-green-900/40 text-green-300 px-1.5 py-0.5 rounded border border-green-800 font-mono">🟢 Live</span>
            </div>
            {AGENTS_25_LIST.map((agent) => {
              const Icon = agent.icon;
              const isSelected = activeTab === agent.id;
              return (
                <button key={agent.id} onClick={() => setActiveTab(agent.id as any)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs transition-all ${isSelected ? "bg-green-800/60 text-white font-semibold border border-green-700/50 shadow-md" : "text-gray-400 hover:text-gray-200 hover:bg-white/5"}`}>
                  <Icon className={`text-sm flex-shrink-0 ${isSelected ? "text-green-300" : "text-gray-500"}`} />
                  <span className="truncate flex-1 text-left">{agent.name}</span>
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse flex-shrink-0" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Accessibility Controls */}
        <div className="px-4 pb-3 space-y-1.5">
          <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Accessibility Controls</div>
          <div className="flex gap-2">
            <button onClick={() => setHighContrast(!highContrast)}
              className={`flex-1 py-1 px-2 rounded-lg text-[10px] border transition-all ${highContrast ? "bg-green-700 text-white border-green-600 font-bold" : "bg-white/5 border-white/10 text-gray-400"}`}>
              {highContrast ? "High Contrast ON" : "High Contrast"}
            </button>
            <button onClick={() => setLargeText(!largeText)}
              className={`flex-1 py-1 px-2 rounded-lg text-[10px] border transition-all ${largeText ? "bg-green-700 text-white border-green-600 font-bold" : "bg-white/5 border-white/10 text-gray-400"}`}>
              {largeText ? "Large Text ON" : "Large Text"}
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        {result && (
          <div className="px-4 pb-4">
            <div className="glass-green rounded-xl p-3">
              <div className="text-xs text-gray-500 mb-1 flex items-center gap-1"><FiTrendingUp className="text-green-500" />Active Analysis</div>
              <div className="text-xs text-green-400 font-medium truncate">{result.research_domain}</div>
              <div className="text-xs text-gray-400 mt-1 flex justify-between">
                <span>Novelty: {result.novelty?.novelty_score || 85}%</span>
                <span>{result.recommendations.length} papers</span>
              </div>
            </div>
          </div>
        )}

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-green-900/50 rounded-full flex items-center justify-center border border-green-700/40">
              <FiUser className="text-green-400 text-sm" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-white truncate">{user?.name}</div>
              <div className="text-xs text-gray-500 truncate">{user?.email}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gray-500 hover:text-red-400 hover:bg-red-900/10 transition-all">
            <FiLogOut /><span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <main className="ml-64 min-h-screen relative z-10">
        <AnimatePresence mode="wait">

          {/* Upload Tab */}
          {activeTab === "upload" && (
            <motion.div key="upload" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-8 max-w-3xl">
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Institutional Research Analysis</h1>
                <p className="text-gray-400 text-sm">Upload your research draft (PDF, DOCX, TXT) or paste an abstract for 20-Agent AI analysis.</p>
              </div>

              <div {...getRootProps()} className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all mb-6 ${isDragActive ? "border-green-500 bg-green-900/20" : "border-white/10 hover:border-green-700/50 hover:bg-white/2"}`}>
                <input {...getInputProps()} />
                {file ? (
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-12 h-12 bg-green-900/40 rounded-xl flex items-center justify-center border border-green-700/40">
                      <FiFileText className="text-green-400 text-xl" />
                    </div>
                    <div className="text-left">
                      <div className="text-white font-medium">{file.name}</div>
                      <div className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); setFile(null); }} className="ml-4 text-gray-500 hover:text-red-400 transition-colors">
                      <FiX />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-green-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-green-800/40">
                      <FiUpload className="text-green-400 text-2xl" />
                    </div>
                    <p className="text-white font-medium mb-1">Drop PDF, DOCX, or TXT file here</p>
                    <p className="text-gray-500 text-sm">or click to browse files</p>
                  </>
                )}
              </div>

              <div className="flex items-center gap-4 mb-6">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-gray-600 text-sm">or paste text</span>
                <div className="flex-1 h-px bg-white/10" />
              </div>

              <textarea value={abstract} onChange={(e) => { setAbstract(e.target.value); setFile(null); }}
                placeholder="Paste your research paper title, abstract, methodology, or full text here..."
                className="input-field min-h-[160px] resize-none mb-6" />

              {loading && <AgentProgress agents={AGENTS} currentStep={agentStep} />}

              <button onClick={handleAnalyze} disabled={loading || (!abstract.trim() && !file)}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 text-base disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? (
                  <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /><span>Running 20 AI Agents...</span></>
                ) : (
                  <><FiZap /><span>Execute AI Discovery Engine</span></>
                )}
              </button>
            </motion.div>
          )}

          {/* Results Tab */}
          {activeTab === "results" && result && (
            <motion.div key="results" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-8">
              
              {/* Top Banner with Google Scholar Integration */}
              <div className="glass-green rounded-2xl p-5 border border-green-700/40 mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-900/60 rounded-xl flex items-center justify-center border border-green-700/50">
                    <FiBookOpen className="text-white text-lg" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">Target Department Publication Catalogue</h2>
                    <p className="text-xs text-green-300">Google Scholar Profile ID: z9ghBZ0AAAAJ · Multi-Source Verified</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <a href={DEPT_SCHOLAR_FULL_URL} target="_blank" rel="noopener noreferrer"
                    className="btn-primary text-xs py-2.5 px-4 flex items-center gap-2 shadow-lg">
                    <FiExternalLink /><span>Open Department Google Scholar Profile</span>
                  </a>
                  <button onClick={() => setShowChat(true)} className="btn-ghost text-xs py-2.5 px-3 flex items-center gap-1.5">
                    <FiMessageSquare /><span>Floating Chat Drawer</span>
                  </button>
                </div>
              </div>

              {/* Main 2-Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left Column (7/12): Insights & Recommendations */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* Research Domain, Novelty, & Gaps Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Domain & Keywords */}
                    <div className="glass-green rounded-2xl p-5 border border-green-800/30">
                      <div className="flex items-center gap-2 text-xs text-gray-400 uppercase font-semibold mb-2">
                        <FiCompass className="text-green-400" /> Research Domain
                      </div>
                      <div className="text-lg font-bold text-white mb-2">{result.research_domain}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {result.primary_keywords?.slice(0, 4).map((kw) => <KeywordBadge key={kw} keyword={kw} />)}
                      </div>
                    </div>

                    {/* Novelty Score */}
                    <div className="glass rounded-2xl p-5 border border-green-800/20">
                      <div className="flex items-center justify-between mb-1">
                        <span className="flex items-center gap-1 text-xs text-gray-400 uppercase font-semibold">
                          <FiZap className="text-yellow-400" /> Novelty Rating
                        </span>
                        <span className="text-[10px] bg-yellow-900/40 text-yellow-400 px-2 py-0.5 rounded-full border border-yellow-700/40 font-semibold">
                          {result.novelty?.uniqueness_rating || "High"}
                        </span>
                      </div>
                      <div className="text-2xl font-extrabold text-white mb-1">
                        {result.novelty?.novelty_score || 85}<span className="text-xs font-normal text-gray-500">%</span>
                      </div>
                      <div className="text-xs text-gray-400 line-clamp-2">
                        ✨ {result.novelty?.novel_aspects?.[0] || "Advanced semantic discovery methodology."}
                      </div>
                    </div>
                  </div>

                  {/* Research Gap */}
                  <div className="glass rounded-2xl p-4 border border-green-800/20">
                    <div className="flex items-center gap-2 text-xs text-gray-400 uppercase font-semibold mb-1">
                      <FiTarget className="text-green-400" /> Open Research Gap
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed mb-2">
                      {result.research_gap || "Identified need for extended multi-institutional benchmark evaluation."}
                    </p>
                    {result.future_directions && result.future_directions.length > 0 && (
                      <div className="text-xs text-green-400 font-medium">
                        🚀 Future Work: {result.future_directions[0]}
                      </div>
                    )}
                  </div>

                  {/* Recommendations List */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-xl font-bold text-white">Recommended Publications</h2>
                      <span className="text-xs text-gray-400">
                        <span className="text-green-400 font-semibold">{result.recommendations.length}</span> papers
                      </span>
                    </div>

                    {result.recommendations.length > 0 ? (
                      <div className="space-y-4">
                        {result.recommendations.map((rec, i) => (
                          <motion.div key={rec.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                            <RecommendationCard
                              rec={rec}
                              rank={i + 1}
                              isBookmarked={bookmarks.some((b) => String(b.id) === String(rec.id))}
                              onBookmarkToggle={fetchBookmarks}
                            />
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="card text-center py-12 mb-6">
                        <FiSearch className="text-gray-600 text-4xl mx-auto mb-3" />
                        <p className="text-gray-500">Searching External Academic Sources...</p>
                      </div>
                    )}
                  </div>

                </div>

                {/* Right Column (5/12): Live AI Chatbot Panel on Right Side */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="glass rounded-2xl p-5 border border-green-800/30 shadow-2xl sticky top-8 min-h-[580px] flex flex-col">
                    <div className="flex items-center gap-2.5 mb-3 pb-3 border-b border-white/5">
                      <div className="w-8 h-8 bg-green-900/60 rounded-xl flex items-center justify-center border border-green-700/50">
                        <FiMessageSquare className="text-green-400 text-sm" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">Ask AI Research Assistant</div>
                        <div className="text-xs text-green-300">Live Q&A Chatbot</div>
                      </div>
                    </div>
                    <div className="flex-1">
                      <ResearchChat sessionId={String(result.session_id)} embedded={true} />
                    </div>
                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {/* Bookmarks Tab */}
          {activeTab === "bookmarks" && (
            <motion.div key="bookmarks" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-8">
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Saved / Bookmarked Papers</h1>
                <p className="text-gray-500">Your personal repository of saved departmental publications</p>
              </div>
              {bookmarks.length === 0 ? (
                <div className="card text-center py-16">
                  <FiBookmark className="text-gray-600 text-4xl mx-auto mb-3" />
                  <p className="text-gray-500">No bookmarked papers yet.</p>
                  <p className="text-xs text-gray-600 mt-1">Click the bookmark icon on any recommendation to save it here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookmarks.map((rec, i) => (
                    <RecommendationCard key={rec.id} rec={rec} rank={i + 1} isBookmarked={true} onBookmarkToggle={fetchBookmarks} />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* History Tab */}
          {activeTab === "history" && (
            <motion.div key="history" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-8 max-w-3xl">
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Search History</h1>
                <p className="text-gray-500">Your previous research discovery sessions</p>
              </div>
              {history.length === 0 ? (
                <div className="card text-center py-16">
                  <FiClock className="text-gray-600 text-4xl mx-auto mb-3" />
                  <p className="text-gray-500">No previous analysis history.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map((h, i) => (
                    <motion.div key={h.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                      onClick={() => reopenSession(h.id)}
                      className="card hover:border-green-600 transition-all flex items-center justify-between cursor-pointer group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-green-900/30 group-hover:bg-green-800/50 rounded-xl flex items-center justify-center flex-shrink-0 border border-green-800/30 transition-all">
                          <FiSearch className="text-green-400 text-sm" />
                        </div>
                        <div>
                          <div className="text-white font-medium group-hover:text-green-300 transition-colors">{h.domain || "Computer Science & AI"}</div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            {new Date(h.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                          </div>
                        </div>
                      </div>
                      <span className="badge bg-green-900/30 border-green-800/30 text-green-400 group-hover:bg-green-800 group-hover:text-white transition-all">Reopen Analysis ➔</span>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Agent Dedicated Workspace View */}
          {AGENTS_25_LIST.some((a) => a.id === activeTab) && (
            <motion.div key={activeTab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-8 max-w-6xl">
              <AgentWorkspaceView
                agent={AGENTS_25_LIST.find((a) => a.id === activeTab)!}
                result={result}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Floating Drawer AI Chat */}
      {showChat && result && (
        <ResearchChat sessionId={String(result.session_id)} onClose={() => setShowChat(false)} />
      )}
    </div>
  );
}


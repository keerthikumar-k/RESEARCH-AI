"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { FiExternalLink, FiCopy, FiChevronDown, FiChevronUp, FiAward, FiCalendar, FiUsers, FiBookOpen, FiBookmark, FiVolume2, FiLayers, FiGlobe } from "react-icons/fi";
import api from "@/lib/api";
import VoiceAIPlayer from "@/components/VoiceAIPlayer";
import InteractiveLearningModal from "@/components/InteractiveLearningModal";

interface ExplanationObj {
  simple_explanation?: string;
  technical_explanation?: string;
  research_contribution?: string;
  why_it_matches?: string;
  how_it_differs?: string;
  possible_future_work?: string;
}

interface Rec {
  id: string | number; title: string; authors: string; year: number; journal: string;
  abstract: string; doi: string; scholar_link: string; citation_count: number;
  similarity_score: number; final_score: number;
  explanation: string | ExplanationObj;
  references: { ieee: string; apa: string; mla: string; chicago: string; bibtex: string };
  source_website?: string;
  is_external?: boolean;
}

export default function RecommendationCard({ rec, rank, isBookmarked = false, onBookmarkToggle }: { rec: Rec; rank: number; isBookmarked?: boolean; onBookmarkToggle?: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [bookmarked, setBookmarked] = useState(isBookmarked);
  const [showVoice, setShowVoice] = useState(false);
  const [showStudy, setShowStudy] = useState(false);
  const [refFormat, setRefFormat] = useState<"ieee" | "apa" | "mla" | "chicago" | "bibtex">("ieee");

  const copyRef = () => { navigator.clipboard.writeText(rec.references ? rec.references[refFormat] : ""); toast.success("Citation copied!"); };

  const toggleBookmark = async () => {
    try {
      if (bookmarked) {
        await api.delete(`/api/research/bookmarks/${rec.id}`);
        setBookmarked(false);
        toast.success("Bookmark removed");
      } else {
        await api.post("/api/research/bookmarks", { publication_id: String(rec.id) });
        setBookmarked(true);
        toast.success("Paper bookmarked!");
      }
      if (onBookmarkToggle) onBookmarkToggle();
    } catch {
      toast.error("Failed to update bookmark");
    }
  };

  const score = Math.max(0, Math.min(100, (rec.similarity_score || 0) * 100));
  const scoreColor = score >= 70 ? "text-green-400" : score >= 40 ? "text-yellow-400" : "text-gray-400";
  const scoreBg = score >= 70 ? "bg-green-900/30 border-green-800/40" : score >= 40 ? "bg-yellow-900/20 border-yellow-800/30" : "bg-gray-800/30 border-gray-700/30";
  const scoreBar = score >= 70 ? "bg-green-500" : score >= 40 ? "bg-yellow-500" : "bg-gray-500";

  const explStr = typeof rec.explanation === "object"
    ? (rec.explanation.simple_explanation || rec.explanation.technical_explanation || "High domain and methodology alignment.")
    : rec.explanation;

  const voiceSummary = typeof rec.explanation === "object"
    ? `Summary: ${rec.abstract.slice(0, 200)}. Reason for recommendation: ${rec.explanation.why_it_matches || explStr}`
    : `Summary: ${rec.abstract.slice(0, 200)}. Reason: ${explStr}`;

  return (
    <div className="glass rounded-2xl overflow-hidden hover:border-green-800/30 transition-all duration-300">
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-green-900/40 border border-green-800/30 flex items-center justify-center">
            <span className="text-green-400 font-bold text-sm">#{rank}</span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-white font-semibold leading-snug line-clamp-2">{rec.title}</h3>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${rec.is_external ? "bg-blue-900/30 text-blue-400 border-blue-700/40" : "bg-green-900/30 text-green-400 border-green-700/40"}`}>
                    {rec.source_website || "Department Repository"}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={toggleBookmark} title={bookmarked ? "Remove Bookmark" : "Bookmark Paper"}
                  className={`p-2 rounded-xl border transition-all ${bookmarked ? "bg-green-900/50 border-green-600 text-green-400" : "bg-white/5 border-white/10 text-gray-400 hover:text-white"}`}>
                  <FiBookmark className={bookmarked ? "fill-green-400" : ""} />
                </button>
                <div className={`flex-shrink-0 flex flex-col items-center px-2.5 py-1.5 rounded-xl border ${scoreBg}`}>
                  <span className={`text-sm font-bold ${scoreColor}`}>{score.toFixed(0)}%</span>
                  <div className="w-10 h-1 bg-white/10 rounded-full mt-1">
                    <div className={`h-full rounded-full ${scoreBar}`} style={{ width: `${score}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mb-3">
              {rec.authors && <span className="flex items-center gap-1"><FiUsers className="text-gray-600" />{rec.authors.split(",").slice(0, 2).join(", ")}{rec.authors.split(",").length > 2 ? " et al." : ""}</span>}
              {rec.year && <span className="flex items-center gap-1"><FiCalendar className="text-gray-600" />{rec.year}</span>}
              {rec.journal && <span className="flex items-center gap-1"><FiBookOpen className="text-gray-600" />{rec.journal}</span>}
              {rec.citation_count > 0 && <span className="flex items-center gap-1"><FiAward className="text-gray-600" />{rec.citation_count} citations</span>}
            </div>

            <div className="glass-green rounded-xl px-3 py-2 text-xs text-green-300 mb-3">
              💡 {explStr}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button onClick={() => setShowVoice(true)} className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5">
                <FiVolume2 /><span>Voice AI Speak</span>
              </button>

              <button onClick={() => setShowStudy(true)} className="btn-ghost text-xs py-1.5 px-3 flex items-center gap-1.5">
                <FiLayers /><span>Flashcards & Study Tools</span>
              </button>

              {rec.scholar_link && (
                <a href={rec.scholar_link} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-green-400 hover:text-green-300 transition-colors">
                  <FiExternalLink />Scholar
                </a>
              )}

              {rec.doi && (
                <a href={`https://doi.org/${rec.doi}`} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-300 transition-colors">
                  <FiExternalLink />DOI
                </a>
              )}

              <button onClick={() => setExpanded(!expanded)}
                className="ml-auto flex items-center gap-1 text-xs text-gray-500 hover:text-gray-300 transition-colors">
                {expanded ? <><FiChevronUp />Less</> : <><FiChevronDown />Details & Citations</>}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Voice AI Audio Player Popup */}
      {showVoice && (
        <VoiceAIPlayer title={rec.title} textSummary={voiceSummary} onClose={() => setShowVoice(false)} />
      )}

      {/* Interactive Learning Tools Modal */}
      {showStudy && (
        <InteractiveLearningModal title={rec.title} abstract={rec.abstract} onClose={() => setShowStudy(false)} />
      )}

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="border-t border-white/5 overflow-hidden">
            <div className="p-5 space-y-4">
              {typeof rec.explanation === "object" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="glass-green rounded-xl p-3">
                    <div className="text-gray-400 font-bold uppercase mb-1">Simple Explanation</div>
                    <div className="text-white">{rec.explanation.simple_explanation}</div>
                  </div>
                  <div className="glass-green rounded-xl p-3">
                    <div className="text-gray-400 font-bold uppercase mb-1">Technical Explanation</div>
                    <div className="text-white">{rec.explanation.technical_explanation}</div>
                  </div>
                  {rec.explanation.why_it_matches && (
                    <div className="glass rounded-xl p-3">
                      <div className="text-green-400 font-bold uppercase mb-1">Why it Matches</div>
                      <div className="text-gray-300">{rec.explanation.why_it_matches}</div>
                    </div>
                  )}
                  {rec.explanation.possible_future_work && (
                    <div className="glass rounded-xl p-3">
                      <div className="text-yellow-400 font-bold uppercase mb-1">Future Scope</div>
                      <div className="text-gray-300">{rec.explanation.possible_future_work}</div>
                    </div>
                  )}
                </div>
              )}

              {rec.abstract && (
                <div>
                  <div className="text-xs text-gray-500 mb-1.5 font-medium uppercase tracking-wide">Abstract</div>
                  <p className="text-sm text-gray-400 leading-relaxed line-clamp-4">{rec.abstract}</p>
                </div>
              )}

              <div>
                <div className="text-xs text-gray-500 mb-2 font-medium uppercase tracking-wide">Citation</div>
                <div className="flex gap-1.5 mb-3 flex-wrap">
                  {(["ieee", "apa", "mla", "chicago", "bibtex"] as const).map((fmt) => (
                    <button key={fmt} onClick={() => setRefFormat(fmt)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium uppercase transition-all ${refFormat === fmt ? "bg-green-700 text-white" : "bg-white/5 text-gray-500 hover:bg-white/10"}`}>
                      {fmt}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <pre className="bg-black/30 rounded-xl p-3 text-xs text-gray-300 whitespace-pre-wrap break-words font-mono leading-relaxed">
                    {rec.references ? rec.references[refFormat] : "No reference generated."}
                  </pre>
                  <button onClick={copyRef}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/5 hover:bg-green-900/40 text-gray-500 hover:text-green-400 transition-all">
                    <FiCopy className="text-xs" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}



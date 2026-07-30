"use client";
import { useState, useEffect } from "react";
import { FiX, FiLayers, FiHelpCircle, FiCheckCircle, FiAward, FiFileText, FiLoader } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "@/lib/api";

interface Flashcard { front: string; back: string; }
interface QuizItem { question: string; options: string[]; answer: string; explanation: string; }
interface VivaItem { question: string; answer: string; }

export default function InteractiveLearningModal({ title, abstract, onClose }: { title: string; abstract: string; onClose: () => void }) {
  const [tab, setTab] = useState<"flashcards" | "quiz" | "viva" | "presentation">("flashcards");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [flippedCard, setFlippedCard] = useState<number | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});

  useEffect(() => {
    fetchStudyData(tab);
  }, [tab]);

  const fetchStudyData = async (selectedTab: string) => {
    setLoading(true);
    setData(null);
    try {
      const res = await api.post("/api/research/learn", { title, abstract, mode: selectedTab });
      setData(res.data);
    } catch {
      toast.error("Failed to generate study material");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="glass rounded-3xl w-full max-w-3xl border border-white/10 overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div>
            <div className="text-xs text-green-400 font-bold uppercase tracking-wider">Interactive Student Tools</div>
            <h2 className="text-xl font-bold text-white line-clamp-1">{title}</h2>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-white transition-colors">
            <FiX className="text-lg" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-white/5 bg-black/20 p-2 gap-2">
          {[
            { id: "flashcards", icon: FiLayers, label: "Flashcards" },
            { id: "quiz", icon: FiHelpCircle, label: "Quiz Mode" },
            { id: "viva", icon: FiAward, label: "Viva Q&A" },
            { id: "presentation", icon: FiFileText, label: "Presentation Points" },
          ].map(({ id, icon: Icon, label }) => (
            <button key={id} onClick={() => setTab(id as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition-all ${tab === id ? "bg-green-800/60 text-white border border-green-700/50 shadow-md" : "text-gray-400 hover:bg-white/5"}`}>
              <Icon /><span>{label}</span>
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="flex-1 p-6 overflow-y-auto">
          {loading ? (
            <div className="py-20 text-center flex flex-col items-center justify-center">
              <FiLoader className="text-green-400 text-3xl animate-spin mb-3" />
              <p className="text-gray-400 text-sm">Grok AI is generating custom {tab}...</p>
            </div>
          ) : data ? (
            <>
              {/* Flashcards View */}
              {tab === "flashcards" && data.flashcards && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.flashcards.map((fc: Flashcard, i: number) => (
                    <div key={i} onClick={() => setFlippedCard(flippedCard === i ? null : i)}
                      className="glass-green rounded-2xl p-6 min-h-[160px] cursor-pointer hover:border-green-600 transition-all flex flex-col justify-between relative group">
                      <div className="text-[10px] text-green-400 font-bold uppercase mb-2">Card #{i + 1} · Click to flip</div>
                      <div className="text-sm font-semibold text-white">
                        {flippedCard === i ? fc.back : fc.front}
                      </div>
                      <div className="text-[10px] text-gray-500 mt-4 text-right">
                        {flippedCard === i ? "Showing Answer" : "Showing Question"}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Quiz View */}
              {tab === "quiz" && data.quiz && (
                <div className="space-y-6">
                  {data.quiz.map((q: QuizItem, i: number) => (
                    <div key={i} className="glass rounded-2xl p-5 border border-white/5">
                      <div className="text-sm font-semibold text-white mb-3">Q{i + 1}: {q.question}</div>
                      <div className="space-y-2 mb-3">
                        {q.options?.map((opt: string, optIdx: number) => (
                          <button key={optIdx} onClick={() => setUserAnswers({ ...userAnswers, [i]: opt })}
                            className={`w-full text-left p-3 rounded-xl text-xs transition-all flex items-center justify-between ${userAnswers[i] === opt ? "bg-green-800/60 border border-green-600 text-white font-medium" : "bg-white/5 text-gray-300 hover:bg-white/10"}`}>
                            <span>{opt}</span>
                            {userAnswers[i] === opt && <FiCheckCircle className="text-green-400" />}
                          </button>
                        ))}
                      </div>
                      {userAnswers[i] && (
                        <div className="glass-green rounded-xl p-3 text-xs text-green-300 border border-green-800/40">
                          💡 <strong>Explanation:</strong> {q.explanation || "Correct response aligned with paper methodologies."}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Viva Q&A View */}
              {tab === "viva" && data.viva_questions && (
                <div className="space-y-4">
                  {data.viva_questions.map((v: VivaItem, i: number) => (
                    <div key={i} className="glass rounded-2xl p-5 border border-green-800/20">
                      <div className="text-xs text-green-400 font-bold uppercase mb-1">Examiner Question #{i + 1}</div>
                      <div className="text-sm font-bold text-white mb-3">"{v.question}"</div>
                      <div className="glass-green rounded-xl p-4 text-xs text-gray-200 border border-green-800/40 leading-relaxed">
                        🎓 <strong>Model Answer:</strong> {v.answer}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Presentation Points View */}
              {tab === "presentation" && data.presentation_points && (
                <div className="space-y-3">
                  <div className="text-xs text-gray-400 mb-2">Key slide bullet points for oral presentation:</div>
                  {data.presentation_points.map((pt: string, i: number) => (
                    <div key={i} className="glass-green rounded-2xl p-4 border border-green-800/30 flex items-start gap-3">
                      <span className="w-6 h-6 rounded-lg bg-green-800 text-green-300 font-bold text-xs flex items-center justify-center flex-shrink-0">{i + 1}</span>
                      <span className="text-xs text-white leading-relaxed font-medium">{pt}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="py-20 text-center text-gray-500">No data generated.</div>
          )}
        </div>
      </div>
    </div>
  );
}

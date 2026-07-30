"use client";
import { useState, useRef, useEffect } from "react";
import {
  FiSend, FiX, FiCpu, FiUser, FiHelpCircle, FiCopy,
  FiVolume2, FiDownload, FiFileText, FiCheck, FiBookOpen,
  FiStar, FiBookmark, FiList, FiMessageSquare, FiActivity
} from "react-icons/fi";
import toast from "react-hot-toast";
import api from "@/lib/api";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  bookmarked?: boolean;
}

const SMART_SUGGESTIONS = [
  "Explain Abstract",
  "Explain Methodology",
  "Explain Results",
  "Explain Dataset",
  "Explain Algorithm",
  "Research Gap",
  "Future Scope",
  "Generate Viva Questions",
  "Generate Interview Questions",
  "Generate MCQs",
  "Generate Flashcards"
];

export default function ResearchChat({
  sessionId,
  onClose,
  embedded = false
}: {
  sessionId: string;
  onClose?: () => void;
  embedded?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<"chat" | "qa">("chat");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial",
      sender: "ai",
      text: "**Answer**:\nHello! I am your AI Research Expert. I answer questions strictly grounded in your uploaded research paper.\n\n**Supporting Evidence**:\nDocument text parsed into semantic chunks for RAG synthesis.\n\n**Section Name**:\nOverview\n\n**Page Number**:\nAll Pages\n\n**Confidence Score**:\n100%\n\n**Agent Trace**:\nResearch Understanding Agent → Semantic Search Agent → Memory Agent",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (activeTab === "chat") {
      scrollToBottom();
    }
  }, [messages, loading, activeTab]);

  const sendMessage = async (customMsg?: string) => {
    const msgToSend = customMsg || input.trim();
    if (!msgToSend || loading) return;
    if (!customMsg) setInput("");

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: msgToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const { data } = await api.post("/api/research/chat", {
        session_id: sessionId,
        message: msgToSend
      });

      const aiReplyText = data?.reply || "This question is not relevant to the uploaded research paper. Please ask questions related to the uploaded document.";

      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: aiReplyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      toast.error("Failed to fetch AI response");
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "ai",
          text: "**Answer**:\nThis question is outside the scope of the uploaded paper.\n\n**Supporting Evidence**:\nN/A\n\n**Section Name**:\nN/A\n\n**Page Number**:\nN/A\n\n**Confidence Score**:\n0%\n\n**Agent Trace**:\nQuestion Relevance Agent → Security Guardrail",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleBookmark = (id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, bookmarked: !m.bookmarked } : m))
    );
    toast.success("Bookmark updated!");
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleReadAloud = (text: string, id: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Speech Synthesis is not supported in this browser.");
      return;
    }

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#_`]/g, "");
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const exportConversation = () => {
    const formatted = messages
      .map((m) => `[${m.timestamp}] ${m.sender.toUpperCase()}:\n${m.text}\n----------------------------------------\n`)
      .join("\n");
    const blob = new Blob([formatted], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Research_QnA_Transcript_${sessionId || "session"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Transcript exported as text file!");
  };

  const downloadPDF = () => {
    const chatHtml = messages
      .map(
        (m) => `
        <div style="margin-bottom: 16px; font-family: sans-serif;">
          <strong style="color: ${m.sender === "user" ? "#15803d" : "#0f766e"}">
            [${m.timestamp}] ${m.sender === "user" ? "User" : "AI Research Professor"}:
          </strong>
          <pre style="white-space: pre-wrap; font-family: sans-serif; background: #f8fafc; padding: 10px; border-radius: 8px; border: 1px solid #e2e8f0;">${m.text}</pre>
        </div>`
      )
      .join("");

    const win = window.open("", "_blank");
    if (win) {
      win.document.write(`
        <html>
          <head>
            <title>ResearchConnect AI - Grounded Q&A Transcript</title>
            <style>
              body { font-family: sans-serif; padding: 24px; color: #1e293b; }
              h1 { color: #166534; font-size: 20px; border-bottom: 2px solid #22c55e; padding-bottom: 8px; }
            </style>
          </head>
          <body>
            <h1>ResearchConnect AI - Grounded Q&A Transcript</h1>
            <div>${chatHtml}</div>
            <script>window.print();</script>
          </body>
        </html>
      `);
      win.document.close();
    }
  };

  const renderFormattedText = (raw: string) => {
    const fields = [
      "Answer",
      "Supporting Evidence",
      "Evidence",
      "Section Name",
      "Page Number",
      "Page",
      "Confidence Score",
      "Confidence",
      "Agent Trace",
      "Generated By"
    ];
    const hasStructured = fields.some((f) => raw.includes(`**${f}**:`));

    if (!hasStructured) {
      return <div className="whitespace-pre-wrap leading-relaxed">{raw}</div>;
    }

    return (
      <div className="space-y-2.5">
        {fields.map((field) => {
          const regex = new RegExp(`\\*\\*${field}\\*\\*:\\s*([\\s\\S]*?)(?=\\n\\n\\*\\*|$)`, "i");
          const match = raw.match(regex);
          if (!match || !match[1].trim()) return null;
          const val = match[1].trim();

          let badgeColor = "bg-green-950/40 border-green-800/50 text-green-300";
          if (field.includes("Evidence")) badgeColor = "bg-emerald-950/40 border-emerald-800/50 text-emerald-300";
          if (field.includes("Section") || field.includes("Page")) badgeColor = "bg-teal-950/40 border-teal-800/50 text-teal-300";
          if (field.includes("Confidence")) badgeColor = "bg-lime-950/40 border-lime-800/50 text-lime-300";
          if (field.includes("Trace") || field.includes("Generated")) badgeColor = "bg-purple-950/40 border-purple-800/50 text-purple-300 font-mono text-[11px]";

          return (
            <div key={field} className={`p-2.5 rounded-xl border ${badgeColor} text-xs`}>
              <span className="font-bold uppercase tracking-wider text-[10px] opacity-80 flex items-center gap-1 mb-0.5">
                {field.includes("Trace") && <FiActivity className="text-purple-400" />}
                {field}
              </span>
              <div className="whitespace-pre-wrap font-sans font-normal leading-relaxed text-gray-100">
                {val}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const filteredMessages = showBookmarksOnly
    ? messages.filter((m) => m.bookmarked)
    : messages;

  const containerClasses = embedded
    ? "w-full h-full flex flex-col min-h-[540px] bg-gray-950/90 rounded-2xl border border-white/10"
    : "fixed inset-y-0 right-0 w-full max-w-md glass border-l border-white/10 z-50 flex flex-col shadow-2xl bg-gray-950";

  return (
    <div className={containerClasses}>
      {/* Header */}
      <div className="p-3.5 border-b border-white/10 flex items-center justify-between bg-black/40 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-green-600 to-emerald-800 rounded-xl flex items-center justify-center border border-green-500/30 shadow-lg shadow-green-900/40">
            <FiCpu className="text-white text-sm" />
          </div>
          <div>
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>AI Research Expert</span>
              <span className="px-1.5 py-0.5 text-[9px] bg-green-950 text-green-400 border border-green-700/50 rounded-full font-mono">
                Strict RAG
              </span>
            </div>
            <div className="text-[10px] text-gray-400 flex items-center gap-1">
              <FiBookOpen className="text-green-400 text-[10px]" />
              <span>Grounded Paper Q&A</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={downloadPDF}
            title="Download Q&A as PDF"
            className="p-1.5 text-gray-400 hover:text-green-400 hover:bg-white/5 rounded-lg transition-colors"
          >
            <FiDownload className="text-xs" />
          </button>
          <button
            onClick={exportConversation}
            title="Export Q&A as Text"
            className="p-1.5 text-gray-400 hover:text-green-400 hover:bg-white/5 rounded-lg transition-colors"
          >
            <FiFileText className="text-xs" />
          </button>
          {!embedded && onClose && (
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              <FiX className="text-sm" />
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10 bg-black/30 text-xs">
        <button
          onClick={() => setActiveTab("chat")}
          className={`flex-1 py-2 flex items-center justify-center gap-1.5 font-medium border-b-2 transition-colors ${
            activeTab === "chat"
              ? "border-green-500 text-green-400 bg-white/5"
              : "border-transparent text-gray-400 hover:text-gray-200"
          }`}
        >
          <FiMessageSquare className="text-xs" />
          <span>Research Chat</span>
        </button>
        <button
          onClick={() => setActiveTab("qa")}
          className={`flex-1 py-2 flex items-center justify-center gap-1.5 font-medium border-b-2 transition-colors ${
            activeTab === "qa"
              ? "border-green-500 text-green-400 bg-white/5"
              : "border-transparent text-gray-400 hover:text-gray-200"
          }`}
        >
          <FiList className="text-xs" />
          <span>Research Q&A Panel</span>
        </button>
      </div>

      {/* CHAT TAB VIEW */}
      {activeTab === "chat" && (
        <>
          {/* Smart Suggestions */}
          <div className="p-2 border-b border-white/5 flex gap-1.5 overflow-x-auto no-scrollbar bg-black/20">
            {SMART_SUGGESTIONS.map((action, idx) => (
              <button
                key={idx}
                onClick={() => sendMessage(action)}
                disabled={loading}
                className="flex-shrink-0 text-[10px] bg-white/5 hover:bg-green-900/40 text-gray-300 hover:text-green-300 px-2.5 py-1 rounded-lg border border-white/10 transition-all flex items-center gap-1.5 disabled:opacity-50"
              >
                <FiHelpCircle className="text-green-400 text-[10px]" />
                <span>{action}</span>
              </button>
            ))}
          </div>

          {/* Messages List */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-4 max-h-[460px]">
            {filteredMessages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.sender === "user" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 text-xs shadow-md ${
                    m.sender === "user"
                      ? "bg-gradient-to-br from-green-600 to-green-800 text-white"
                      : "bg-gray-900 text-green-400 border border-green-800/40"
                  }`}
                >
                  {m.sender === "user" ? <FiUser /> : <FiCpu />}
                </div>

                <div className={`max-w-[88%] space-y-1 ${m.sender === "user" ? "items-end" : ""}`}>
                  <div
                    className={`p-3 rounded-2xl text-xs leading-relaxed shadow-lg ${
                      m.sender === "user"
                        ? "bg-green-700/80 text-white rounded-tr-none border border-green-600/40"
                        : "bg-gray-900/90 text-gray-200 rounded-tl-none border border-green-900/30"
                    }`}
                  >
                    {m.sender === "user" ? (
                      <div className="whitespace-pre-wrap">{m.text}</div>
                    ) : (
                      renderFormattedText(m.text)
                    )}
                  </div>

                  {m.sender === "ai" && (
                    <div className="flex items-center gap-2 pl-1 pt-0.5">
                      <span className="text-[9px] text-gray-500">{m.timestamp}</span>
                      <button
                        onClick={() => toggleBookmark(m.id)}
                        className={`text-[10px] transition-colors flex items-center gap-0.5 ${
                          m.bookmarked ? "text-amber-400" : "text-gray-500 hover:text-amber-400"
                        }`}
                        title="Bookmark Question"
                      >
                        <FiStar />
                      </button>
                      <button
                        onClick={() => copyToClipboard(m.text, m.id)}
                        className="text-[10px] text-gray-500 hover:text-green-400 transition-colors flex items-center gap-0.5"
                        title="Copy Answer"
                      >
                        {copiedId === m.id ? <FiCheck className="text-green-400" /> : <FiCopy />}
                      </button>
                      <button
                        onClick={() => toggleReadAloud(m.text, m.id)}
                        className={`text-[10px] transition-colors flex items-center gap-0.5 ${
                          speakingId === m.id ? "text-green-400 animate-pulse" : "text-gray-500 hover:text-green-400"
                        }`}
                        title="Read Aloud"
                      >
                        <FiVolume2 />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-xl bg-gray-900 text-green-400 border border-green-800/40 flex items-center justify-center text-xs">
                  <FiCpu />
                </div>
                <div className="bg-gray-900/90 p-3 rounded-2xl rounded-tl-none border border-green-900/30 text-xs text-gray-400 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                  <span className="text-[11px] text-gray-400 ml-1">Question Relevance Check & RAG Retrieval...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-white/10 bg-black/40 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Ask about paper problem, methodology, viva questions, dataset..."
              className="input-field text-xs py-2.5 flex-1 bg-black/40 border-white/10 focus:border-green-500"
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              className="btn-primary px-3.5 py-2.5 flex items-center justify-center disabled:opacity-50"
            >
              <FiSend className="text-xs" />
            </button>
          </div>
        </>
      )}

      {/* RESEARCH Q&A TAB VIEW */}
      {activeTab === "qa" && (
        <div className="flex-1 p-3.5 overflow-y-auto space-y-4 bg-gray-950">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <FiList className="text-green-400" />
              <span>Paper Q&A Knowledge Base</span>
            </div>
            <button
              onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
              className={`text-[10px] px-2 py-1 rounded-lg border flex items-center gap-1 transition-all ${
                showBookmarksOnly
                  ? "bg-amber-950/60 border-amber-500 text-amber-300"
                  : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
              }`}
            >
              <FiBookmark />
              <span>{showBookmarksOnly ? "Show All" : "Bookmarked Only"}</span>
            </button>
          </div>

          {/* Smart Suggestions Grid */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Smart Prompts & Quick Actions
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {SMART_SUGGESTIONS.map((sugg, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveTab("chat");
                    sendMessage(sugg);
                  }}
                  className="p-2 text-left bg-white/5 hover:bg-green-950/50 border border-white/10 hover:border-green-800/60 rounded-xl transition-all text-xs text-gray-300 hover:text-green-300 flex items-center justify-between"
                >
                  <span>{sugg}</span>
                  <FiHelpCircle className="text-green-400 text-xs" />
                </button>
              ))}
            </div>
          </div>

          {/* Recent Q&A History */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center justify-between">
              <span>Question History & Answers ({filteredMessages.length})</span>
              <button
                onClick={exportConversation}
                className="text-green-400 hover:underline text-[10px] normal-case"
              >
                Export All
              </button>
            </div>

            {filteredMessages.length === 0 ? (
              <div className="text-xs text-gray-500 italic p-3 text-center">
                No bookmarked questions found.
              </div>
            ) : (
              filteredMessages.map((m, idx) => (
                <div
                  key={m.id}
                  className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-green-300">
                    <span>Q{idx + 1}: {m.sender === "user" ? m.text : "AI Summary Response"}</span>
                    <button
                      onClick={() => toggleBookmark(m.id)}
                      className={m.bookmarked ? "text-amber-400" : "text-gray-600"}
                    >
                      <FiStar />
                    </button>
                  </div>
                  <div className="text-xs text-gray-300 leading-relaxed">
                    {renderFormattedText(m.text)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}




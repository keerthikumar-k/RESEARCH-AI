"use client";
import { useState, useEffect } from "react";
import { FiVolume2, FiPlay, FiPause, FiSquare, FiX, FiGlobe, FiDownload } from "react-icons/fi";
import toast from "react-hot-toast";

const LANGUAGES = [
  { code: "en-US", name: "English" },
  { code: "ta-IN", name: "Tamil (தமிழ்)" },
  { code: "hi-IN", name: "Hindi (हिंदी)" },
  { code: "te-IN", name: "Telugu (తెలుగు)" },
  { code: "kn-IN", name: "Kannada (கன்னட)" },
  { code: "ml-IN", name: "Malayalam (മലയാളം)" },
  { code: "fr-FR", name: "French (Français)" },
  { code: "de-DE", name: "German (Deutsch)" },
  { code: "ja-JP", name: "Japanese (日本語)" },
  { code: "zh-CN", name: "Chinese (中文)" },
  { code: "es-ES", name: "Spanish (Español)" },
];

export default function VoiceAIPlayer({ title = "Audio Summary", textSummary = "", onClose }: { title?: string; textSummary?: string; onClose?: () => void }) {
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rate, setRate] = useState(1.0);
  const [lang, setLang] = useState("en-US");

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speak = () => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      toast.error("Speech Synthesis is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${title}. ${textSummary}`);
    utterance.lang = lang;
    utterance.rate = rate;

    utterance.onend = () => {
      setPlaying(false);
      setPaused(false);
    };

    utterance.onerror = () => {
      setPlaying(false);
      setPaused(false);
      toast.error("Speech playback error");
    };

    window.speechSynthesis.speak(utterance);
    setPlaying(true);
    setPaused(false);
  };

  const pause = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.pause();
      setPaused(true);
    }
  };

  const resume = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.resume();
      setPaused(false);
    }
  };

  const stop = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setPlaying(false);
      setPaused(false);
    }
  };

  const downloadText = () => {
    const blob = new Blob([`Title: ${title}\n\nVoice Summary:\n${textSummary}`], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${title.slice(0, 30)}_summary.txt`;
    link.click();
    toast.success("Voice summary text downloaded!");
  };

  return (
    <div className="fixed bottom-6 right-6 w-96 glass-green rounded-2xl p-5 border border-green-700/50 shadow-2xl z-50 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center justify-between mb-3 border-b border-green-800/40 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-green-800/80 rounded-xl flex items-center justify-center">
            <FiVolume2 className="text-white text-sm animate-pulse" />
          </div>
          <div>
            <div className="text-sm font-bold text-white">Voice AI Assistant</div>
            <div className="text-xs text-green-300">Text-to-Speech Explanation</div>
          </div>
        </div>
        <button onClick={() => { stop(); onClose?.(); }} className="text-gray-400 hover:text-white transition-colors">
          <FiX />
        </button>
      </div>

      <div className="text-xs text-gray-300 line-clamp-2 mb-4 font-medium">{title}</div>

      {/* Language & Rate Selection */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div>
          <label className="block text-[10px] text-gray-400 mb-1 flex items-center gap-1 uppercase font-semibold">
            <FiGlobe className="text-green-400" /> Language
          </label>
          <select value={lang} onChange={(e) => { setLang(e.target.value); if (playing) stop(); }}
            className="w-full bg-black/40 border border-green-800/50 rounded-lg text-xs text-white p-1.5 focus:outline-none">
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} className="bg-gray-900 text-white">{l.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] text-gray-400 mb-1 uppercase font-semibold">Speed ({rate}x)</label>
          <select value={rate} onChange={(e) => setRate(parseFloat(e.target.value))}
            className="w-full bg-black/40 border border-green-800/50 rounded-lg text-xs text-white p-1.5 focus:outline-none">
            <option value={0.75} className="bg-gray-900">0.75x</option>
            <option value={1.0} className="bg-gray-900">1.0x (Normal)</option>
            <option value={1.25} className="bg-gray-900">1.25x</option>
            <option value={1.5} className="bg-gray-900">1.5x</option>
          </select>
        </div>
      </div>

      {/* Audio Controls */}
      <div className="flex items-center gap-2 justify-between bg-black/30 rounded-xl p-2.5 border border-green-800/30">
        {!playing ? (
          <button onClick={speak} className="btn-primary text-xs py-2 px-4 flex-1 flex items-center justify-center gap-1.5">
            <FiPlay /> Speak Paper Rationale
          </button>
        ) : paused ? (
          <button onClick={resume} className="btn-primary text-xs py-2 px-3 flex-1 flex items-center justify-center gap-1">
            <FiPlay /> Resume
          </button>
        ) : (
          <button onClick={pause} className="btn-ghost text-xs py-2 px-3 flex-1 flex items-center justify-center gap-1">
            <FiPause /> Pause
          </button>
        )}

        {playing && (
          <button onClick={stop} className="p-2 rounded-lg bg-red-900/40 text-red-300 hover:bg-red-900/60 transition-all" title="Stop">
            <FiSquare className="text-xs" />
          </button>
        )}

        <button onClick={downloadText} className="p-2 rounded-lg bg-white/5 text-green-400 hover:bg-green-900/30 transition-all" title="Download Audio Text Summary">
          <FiDownload className="text-xs" />
        </button>
      </div>
    </div>
  );
}

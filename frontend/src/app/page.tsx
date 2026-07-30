"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { FiBookOpen, FiZap, FiUsers, FiArrowRight, FiSearch, FiAward, FiCpu, FiDatabase, FiFileText, FiCheckCircle } from "react-icons/fi";

const features = [
  { icon: FiCpu, title: "Multi-Agent AI", desc: "7 specialized AI agents work in parallel to analyze, rank, and explain research relevance." },
  { icon: FiSearch, title: "Semantic Search", desc: "Vector embeddings find conceptually related papers beyond simple keyword matching." },
  { icon: FiAward, title: "Smart Ranking", desc: "Scores papers by similarity (60%), citation count (20%), and recency (20%)." },
  { icon: FiDatabase, title: "Scholar Sync", desc: "Auto-syncs department publications directly from Google Scholar profile." },
  { icon: FiFileText, title: "Reference Generator", desc: "Instantly generate IEEE, APA, MLA, Chicago, and BibTeX citations." },
  { icon: FiUsers, title: "AI Suggestions", desc: "When no department match found, AI suggests relevant papers with Scholar links." },
];

const steps = [
  { step: "01", title: "Upload Your Research", desc: "Paste your abstract or upload a PDF/DOCX file." },
  { step: "02", title: "AI Agents Analyze", desc: "7 agents extract domain, keywords, and semantic meaning." },
  { step: "03", title: "Get Recommendations", desc: "Ranked department papers with explanations and citations." },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-950 overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-green-900/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-green-800/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-green-950/30 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(22,101,52,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(22,101,52,0.03)_1px,transparent_1px)] bg-[size:64px_64px]" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-green-600 to-green-800 rounded-xl flex items-center justify-center shadow-lg shadow-green-900/50">
            <FiBookOpen className="text-white" />
          </div>
          <span className="font-bold text-lg text-white">ResearchConnect <span className="text-green-400">AI</span></span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="btn-ghost text-sm py-2 px-4">Sign In</Link>
          <Link href="/register" className="btn-primary text-sm py-2 px-4 flex items-center gap-1.5">Get Started <FiArrowRight /></Link>
        </div>
      </nav>

      <main className="relative z-10">
        {/* Hero */}
        <section className="flex flex-col items-center justify-center text-center px-6 pt-24 pb-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm text-green-400 mb-8 border border-green-800/40">
              <FiZap className="text-green-400" />
              <span>Powered by Gemini AI + ChromaDB Vector Search</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6">
              Find Relevant<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-green-300 to-green-500">
                Department Research
              </span>
            </h1>
            <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
              Upload your research abstract and our AI agents instantly surface the most semantically relevant departmental publications with citations and explanations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register" className="btn-primary flex items-center gap-2 justify-center text-base py-3.5 px-10">
                Start Researching <FiArrowRight />
              </Link>
              <Link href="/login?role=faculty" className="btn-ghost flex items-center gap-2 justify-center text-base py-3.5 px-10">
                Faculty Portal
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
            className="grid grid-cols-3 gap-6 mt-20 max-w-2xl w-full">
            {[
              { icon: FiBookOpen, label: "Publications Indexed", value: "100+" },
              { icon: FiZap, label: "AI Agents", value: "7" },
              { icon: FiFileText, label: "Citation Formats", value: "5" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="card text-center hover:border-green-800/40 transition-all">
                <div className="w-10 h-10 bg-green-900/40 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Icon className="text-green-400 text-lg" />
                </div>
                <div className="text-3xl font-bold text-white mb-1">{value}</div>
                <div className="text-xs text-gray-500">{label}</div>
              </div>
            ))}
          </motion.div>
        </section>

        {/* How it works */}
        <section className="px-6 py-16 max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
            <h2 className="text-3xl font-bold text-white text-center mb-3">How It Works</h2>
            <p className="text-gray-500 text-center mb-12">Three simple steps to discover relevant research</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {steps.map((s, i) => (
                <div key={s.step} className="relative">
                  <div className="card hover:border-green-800/40 transition-all h-full">
                    <div className="text-5xl font-black text-green-900/60 mb-4">{s.step}</div>
                    <h3 className="font-semibold text-white mb-2">{s.title}</h3>
                    <p className="text-sm text-gray-400">{s.desc}</p>
                  </div>
                  {i < 2 && <div className="hidden md:block absolute top-1/2 -right-3 w-6 h-px bg-green-800/50" />}
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Features */}
        <section className="px-6 py-16 max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
            <h2 className="text-3xl font-bold text-white text-center mb-3">Everything You Need</h2>
            <p className="text-gray-500 text-center mb-12">Built for students and faculty researchers</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {features.map((f) => (
                <div key={f.title} className="glass-green rounded-2xl p-6 hover:border-green-700/50 transition-all group">
                  <div className="w-10 h-10 bg-green-900/50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-800/50 transition-all">
                    <f.icon className="text-green-400 text-lg" />
                  </div>
                  <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* CTA */}
        <section className="px-6 py-20 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="max-w-2xl mx-auto glass-green rounded-3xl p-12">
            <FiCheckCircle className="text-green-400 text-4xl mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-white mb-3">Ready to Discover Research?</h2>
            <p className="text-gray-400 mb-8">Join students and faculty using AI to accelerate literature discovery.</p>
            <div className="flex gap-4 justify-center">
              <Link href="/register" className="btn-primary flex items-center gap-2 py-3 px-8">
                Create Free Account <FiArrowRight />
              </Link>
              <Link href="/login" className="btn-ghost py-3 px-8">Sign In</Link>
            </div>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/5 px-8 py-6 flex items-center justify-between text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-green-800 rounded-md flex items-center justify-center">
              <FiBookOpen className="text-white text-xs" />
            </div>
            <span>ResearchConnect AI</span>
          </div>
          <span>Powered by Gemini · ChromaDB · MongoDB</span>
        </footer>
      </main>
    </div>
  );
}

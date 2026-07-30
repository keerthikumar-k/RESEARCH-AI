"use client";
import { motion } from "framer-motion";
import { FiCheck, FiLoader } from "react-icons/fi";

export default function AgentProgress({ agents, currentStep }: { agents: string[]; currentStep: number }) {
  return (
    <div className="glass-green rounded-xl p-4 mb-6">
      <div className="text-xs text-green-400 font-semibold mb-3 uppercase tracking-wide">AI Agents Processing</div>
      <div className="space-y-2">
        {agents.map((agent, i) => (
          <motion.div key={agent} initial={{ opacity: 0.3 }} animate={{ opacity: i <= currentStep ? 1 : 0.3 }}
            className="flex items-center gap-2.5 text-sm">
            <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${i < currentStep ? "bg-green-700" : i === currentStep ? "bg-green-900/50 border border-green-600" : "bg-white/5"}`}>
              {i < currentStep ? <FiCheck className="text-white text-xs" /> : i === currentStep ? <FiLoader className="text-green-400 text-xs animate-spin" /> : null}
            </div>
            <span className={i <= currentStep ? "text-white" : "text-gray-600"}>{agent}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

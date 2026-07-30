"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FiBookOpen, FiMail, FiLock, FiUser, FiArrowRight, FiCheckCircle } from "react-icons/fi";
import api from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/api/auth/register", form);
      setAuth(data.user, data.access_token);
      toast.success("Account created successfully!");
      router.push(data.user.role === "student" ? "/dashboard" : "/faculty");
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Registration failed");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-1/3 w-96 h-96 bg-green-900/15 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-green-800/10 rounded-full blur-3xl" />
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="card">
          <div className="flex items-center gap-2.5 mb-8">
            <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-green-800 rounded-xl flex items-center justify-center shadow-lg shadow-green-900/50">
              <FiBookOpen className="text-white" />
            </div>
            <div>
              <span className="font-bold text-white">ResearchConnect <span className="text-green-400">AI</span></span>
              <div className="text-xs text-gray-500">Research Discovery Platform</div>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-white mb-1">Create account</h2>
          <p className="text-gray-500 text-sm mb-8">Join the research discovery platform</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input type="text" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field pl-10" required />
            </div>
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field pl-10" required />
            </div>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input type="password" placeholder="Password (min 8 chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-field pl-10" required minLength={8} />
            </div>

            <div>
              <label className="text-xs text-gray-500 mb-2 block">Account Type</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "student", label: "Student", desc: "Find relevant papers" },
                  { value: "faculty", label: "Faculty", desc: "Manage publications" },
                ].map(({ value, label, desc }) => (
                  <button key={value} type="button" onClick={() => setForm({ ...form, role: value })}
                    className={`py-3 px-4 rounded-xl border text-left transition-all ${form.role === value ? "border-green-600 bg-green-900/30" : "border-white/10 hover:border-white/20"}`}>
                    <div className={`text-sm font-medium flex items-center gap-1.5 ${form.role === value ? "text-green-400" : "text-gray-400"}`}>
                      {form.role === value && <FiCheckCircle className="text-xs" />}{label}
                    </div>
                    <div className="text-xs text-gray-600 mt-0.5">{desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2 py-3">
              {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Create Account</span><FiArrowRight /></>}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-green-400 hover:text-green-300 font-medium">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

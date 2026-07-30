"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  FiBookOpen, FiLogOut, FiRefreshCw, FiEdit2, FiTrash2,
  FiPlus, FiCheck, FiX, FiBarChart2, FiUser, FiAward,
  FiTrendingUp, FiBookmark, FiEye, FiZap
} from "react-icons/fi";
import api from "@/lib/api";
import { useAuthStore } from "@/store/auth";

interface Publication {
  id: string | number; title: string; authors: string; year: number; journal: string;
  abstract: string; doi: string; scholar_link: string; citation_count: number; is_approved: boolean;
}

interface TimelineItem { year: number; count: number; }
interface BookmarkedItem { title: string; bookmarks: number; }

interface Analytics {
  total_publications: number;
  total_citations: number;
  h_index: number;
  i10_index: number;
  total_searches: number;
  total_views: number;
  publication_timeline?: TimelineItem[];
  top_cited: { title: string; citations: number; views?: number }[];
  most_viewed?: { title: string; views: number }[];
  most_bookmarked?: BookmarkedItem[];
  popular_domains: { domain: string; count: number }[];
}

export default function FacultyPage() {
  const { user, token, logout, hydrate } = useAuthStore();
  const router = useRouter();
  const [pubs, setPubs] = useState<Publication[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [activeTab, setActiveTab] = useState<"publications" | "analytics">("publications");
  const [syncing, setSyncing] = useState(false);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [editData, setEditData] = useState<Partial<Publication>>({});
  const [showAdd, setShowAdd] = useState(false);
  const [newPub, setNewPub] = useState({ title: "", authors: "", year: "", journal: "", abstract: "", doi: "", scholar_link: "", citation_count: "0" });
  const [scholarUrl, setScholarUrl] = useState("");

  useEffect(() => { hydrate(); }, []);
  useEffect(() => {
    if (!token) { router.push("/login?role=faculty"); return; }
    if (user && user.role === "student") router.push("/dashboard");
  }, [token, user]);

  useEffect(() => {
    if (token) { fetchPubs(); fetchAnalytics(); }
  }, [token]);

  const fetchPubs = async () => {
    try { const { data } = await api.get("/api/faculty/publications"); setPubs(data); }
    catch { toast.error("Failed to load publications"); }
  };

  const fetchAnalytics = async () => {
    try { const { data } = await api.get("/api/faculty/analytics"); setAnalytics(data); }
    catch { }
  };

  const syncScholar = async () => {
    setSyncing(true);
    try {
      const payload = scholarUrl ? { scholar_url: scholarUrl } : {};
      const { data } = await api.post("/api/faculty/sync-scholar", payload);
      toast.success(`Scholar sync completed (${data.imported_publications} publications synced)`);
      setTimeout(() => { fetchPubs(); fetchAnalytics(); }, 2000);
    } catch {
      toast.error("Sync failed");
    } finally {
      setSyncing(false);
    }
  };

  const saveEdit = async (id: string | number) => {
    try {
      await api.patch(`/api/faculty/publications/${id}`, editData);
      toast.success("Publication updated"); setEditingId(null); fetchPubs();
    } catch { toast.error("Update failed"); }
  };

  const deletePub = async (id: string | number) => {
    if (!confirm("Delete this publication from institutional index?")) return;
    try { await api.delete(`/api/faculty/publications/${id}`); toast.success("Publication deleted"); fetchPubs(); }
    catch { toast.error("Delete failed"); }
  };

  const addPub = async () => {
    try {
      await api.post("/api/faculty/publications", { ...newPub, year: parseInt(newPub.year) || null, citation_count: parseInt(newPub.citation_count) || 0 });
      toast.success("Publication added and indexed in vector store"); setShowAdd(false);
      setNewPub({ title: "", authors: "", year: "", journal: "", abstract: "", doi: "", scholar_link: "", citation_count: "0" });
      fetchPubs(); fetchAnalytics();
    } catch { toast.error("Failed to add publication"); }
  };

  const handleLogout = () => { logout(); router.push("/"); };

  return (
    <div className="min-h-screen bg-gray-950">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-green-950/20 rounded-full blur-3xl" />
      </div>

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 glass border-r border-white/5 z-20 flex flex-col">
        <div className="p-5 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-green-700 rounded-lg flex items-center justify-center">
              <FiBookOpen className="text-white text-sm" />
            </div>
            <div>
              <div className="font-bold text-sm text-white">ResearchConnect</div>
              <div className="text-xs text-green-400">Faculty & Admin Portal</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {[
            { id: "publications", icon: FiBookOpen, label: "Department Index" },
            { id: "analytics", icon: FiBarChart2, label: "Analytics & Insights" },
          ].map(({ id, icon: Icon, label }) => (
            <button key={id} onClick={() => setActiveTab(id as any)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${activeTab === id ? "bg-green-900/40 text-green-400 border border-green-800/40" : "text-gray-500 hover:text-gray-300 hover:bg-white/5"}`}>
              <Icon className="text-base" />{label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-green-900/50 rounded-full flex items-center justify-center border border-green-700/40">
              <FiUser className="text-green-400 text-sm" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-white truncate">{user?.name}</div>
              <div className="text-xs text-gray-500 capitalize">{user?.role}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-500 hover:text-red-400 hover:bg-red-900/10 transition-all">
            <FiLogOut /><span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="ml-64 p-8 relative z-10">

        {/* Publications Tab */}
        {activeTab === "publications" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-white mb-1">Institutional Publication Index</h1>
                <p className="text-gray-400 text-sm">{pubs.length} departmental publications indexed in ChromaDB vector store</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowAdd(true)} className="btn-ghost text-sm py-2 px-4 flex items-center gap-2">
                  <FiPlus />Add Manual Entry
                </button>
                <button onClick={syncScholar} disabled={syncing} className="btn-primary text-sm py-2 px-4 flex items-center gap-2">
                  <FiRefreshCw className={syncing ? "animate-spin" : ""} />
                  {syncing ? "Syncing..." : "Sync Google Scholar"}
                </button>
              </div>
            </div>

            <div className="card mb-6 glass-green border-green-800/30">
              <label className="block text-sm font-medium text-gray-200 mb-2">Department Google Scholar Profile URL / User ID</label>
              <input
                value={scholarUrl}
                onChange={(e) => setScholarUrl(e.target.value)}
                placeholder="https://scholar.google.co.in/citations?user=z9ghBZ0AAAAJ"
                className="input-field"
              />
              <p className="text-xs text-gray-400 mt-2">Default Profile User ID: <code className="text-green-400">z9ghBZ0AAAAJ</code></p>
            </div>

            {/* Add Form */}
            {showAdd && (
              <div className="card mb-6">
                <h3 className="font-semibold text-white mb-4">Add Publication to Index</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { key: "title", placeholder: "Title", span: true },
                    { key: "authors", placeholder: "Authors (comma separated)", span: true },
                    { key: "journal", placeholder: "Journal / Conference" },
                    { key: "year", placeholder: "Publication Year" },
                    { key: "doi", placeholder: "DOI" },
                    { key: "scholar_link", placeholder: "Google Scholar Link" },
                    { key: "citation_count", placeholder: "Citation Count" },
                    { key: "abstract", placeholder: "Abstract", span: true },
                  ].map(({ key, placeholder, span }) => (
                    <div key={key} className={span ? "col-span-2" : ""}>
                      {key === "abstract" ? (
                        <textarea placeholder={placeholder} value={(newPub as any)[key]} onChange={(e) => setNewPub({ ...newPub, [key]: e.target.value })}
                          className="input-field min-h-[80px] resize-none" />
                      ) : (
                        <input placeholder={placeholder} value={(newPub as any)[key]} onChange={(e) => setNewPub({ ...newPub, [key]: e.target.value })}
                          className="input-field" />
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 mt-4">
                  <button onClick={addPub} className="btn-primary text-sm py-2 px-4">Add & Index</button>
                  <button onClick={() => setShowAdd(false)} className="btn-ghost text-sm py-2 px-4">Cancel</button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {pubs.map((pub) => (
                <div key={pub.id} className="card">
                  {editingId === pub.id ? (
                    <div className="space-y-3">
                      <input defaultValue={pub.title} onChange={(e) => setEditData({ ...editData, title: e.target.value })} className="input-field" placeholder="Title" />
                      <div className="grid grid-cols-3 gap-3">
                        <input defaultValue={pub.authors} onChange={(e) => setEditData({ ...editData, authors: e.target.value })} className="input-field" placeholder="Authors" />
                        <input defaultValue={pub.year} type="number" onChange={(e) => setEditData({ ...editData, year: parseInt(e.target.value) })} className="input-field" placeholder="Year" />
                        <input defaultValue={pub.citation_count} type="number" onChange={(e) => setEditData({ ...editData, citation_count: parseInt(e.target.value) })} className="input-field" placeholder="Citations" />
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
                          <input type="checkbox" defaultChecked={pub.is_approved} onChange={(e) => setEditData({ ...editData, is_approved: e.target.checked })} className="accent-green-600" />
                          Approved for Index
                        </label>
                        <div className="ml-auto flex gap-2">
                          <button onClick={() => saveEdit(pub.id)} className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1"><FiCheck />Save</button>
                          <button onClick={() => setEditingId(null)} className="btn-ghost text-xs py-1.5 px-3 flex items-center gap-1"><FiX />Cancel</button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-white font-medium text-sm line-clamp-1">{pub.title}</h3>
                          <span className={`badge ${pub.is_approved ? "bg-green-900/30 border-green-800/30 text-green-400" : "bg-yellow-900/20 border-yellow-800/30 text-yellow-400"}`}>
                            {pub.is_approved ? "Approved" : "Pending"}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          {pub.authors && <span>{pub.authors.split(",").slice(0, 2).join(", ")}</span>}
                          {pub.year && <span>{pub.year}</span>}
                          {pub.journal && <span>{pub.journal}</span>}
                          {pub.citation_count > 0 && <span>{pub.citation_count} citations</span>}
                        </div>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button onClick={() => { setEditingId(pub.id); setEditData({}); }} className="p-2 rounded-lg text-gray-500 hover:text-green-400 hover:bg-green-900/20 transition-all">
                          <FiEdit2 className="text-sm" />
                        </button>
                        <button onClick={() => deletePub(pub.id)} className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-900/20 transition-all">
                          <FiTrash2 className="text-sm" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Analytics Tab */}
        {activeTab === "analytics" && analytics && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="text-3xl font-bold text-white mb-6">Faculty & Department Analytics</h1>

            {/* Metrics Header */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="glass-green rounded-2xl p-5 border border-green-800/30 text-center">
                <div className="text-3xl font-extrabold text-green-400 mb-1">{analytics.total_publications}</div>
                <div className="text-gray-400 text-xs uppercase font-semibold">Total Publications</div>
              </div>
              <div className="glass-green rounded-2xl p-5 border border-green-800/30 text-center">
                <div className="text-3xl font-extrabold text-white mb-1">{analytics.total_citations}</div>
                <div className="text-gray-400 text-xs uppercase font-semibold">Total Citations</div>
              </div>
              <div className="glass rounded-2xl p-5 border border-green-800/20 text-center">
                <div className="text-3xl font-extrabold text-yellow-400 mb-1">{analytics.h_index}</div>
                <div className="text-gray-400 text-xs uppercase font-semibold">h-index</div>
              </div>
              <div className="glass rounded-2xl p-5 border border-green-800/20 text-center">
                <div className="text-3xl font-extrabold text-green-300 mb-1">{analytics.i10_index}</div>
                <div className="text-gray-400 text-xs uppercase font-semibold">i10-index</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              
              {/* Top Cited */}
              <div className="card">
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <FiAward className="text-yellow-400" /> Top Cited Publications
                </h3>
                <div className="space-y-3">
                  {analytics.top_cited?.map((p, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-all">
                      <span className="text-green-400 font-bold text-sm w-5">#{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-white font-medium truncate">{p.title}</div>
                        <div className="text-xs text-gray-500">{p.citations} citations</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Most Bookmarked */}
              <div className="card">
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <FiBookmark className="text-green-400" /> Most Bookmarked by Students
                </h3>
                <div className="space-y-3">
                  {analytics.most_bookmarked && analytics.most_bookmarked.length > 0 ? (
                    analytics.most_bookmarked.map((b, i) => (
                      <div key={i} className="flex items-center justify-between p-2 rounded-xl hover:bg-white/5 transition-all">
                        <span className="text-sm text-white truncate max-w-[80%]">{b.title}</span>
                        <span className="badge bg-green-900/40 text-green-400 border-green-800/40">{b.bookmarks} bookmarks</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-gray-500 py-4 text-center">No paper bookmarks recorded yet.</div>
                  )}
                </div>
              </div>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Popular Domains */}
              <div className="card">
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <FiTrendingUp className="text-green-400" /> Popular Student Search Domains
                </h3>
                <div className="space-y-3">
                  {analytics.popular_domains?.map((d, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-xl hover:bg-white/5 transition-all">
                      <span className="text-sm text-gray-300 font-medium">{d.domain || "Computer Science & AI"}</span>
                      <span className="badge bg-green-900/30 border-green-800/30 text-green-400">{d.count} searches</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Insights & Trend Prediction */}
              <div className="glass-green rounded-2xl p-6 border border-green-800/40">
                <h3 className="font-bold text-white mb-3 flex items-center gap-2 text-base">
                  <FiZap className="text-yellow-400" /> AI Institutional Insights
                </h3>
                <p className="text-xs text-gray-300 leading-relaxed mb-4">
                  Based on recent student searches and indexed publications, top research growth areas include <strong className="text-white">Transformer Architectures for Healthcare</strong> and <strong className="text-white">Graph Neural Networks for Biomedical Discovery</strong>.
                </p>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2 rounded-xl bg-black/30 border border-green-800/30">
                    <span className="text-gray-300">Total Student Searches</span>
                    <span className="font-bold text-white">{analytics.total_searches}</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-black/30 border border-green-800/30">
                    <span className="text-gray-300">Total Platform Paper Views</span>
                    <span className="font-bold text-white">{analytics.total_views}</span>
                  </div>
                </div>
              </div>

            </div>

          </motion.div>
        )}

      </main>
    </div>
  );
}

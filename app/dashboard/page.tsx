"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen, Map, ClipboardList, MessageCircle,
  Upload, TrendingUp, FileText, Zap, Brain,
  BarChart3, Target, Award, ChevronRight
} from "lucide-react";
import { documentsApi, progressApi } from "../../lib/api";
import { useStudyStore } from "../../lib/store";
import { createClient } from "../../lib/supabase";

const QUICK_ACTIONS = [
  { href: "/lpu", icon: <Brain size={20} />, label: "LPU Tutor", color: "#a78bfa", desc: "Lessons & worked answers" },
  { href: "/exam-trends", icon: <BarChart3 size={20} />, label: "Exam Trends", color: "#a78bfa", desc: "Past papers & practice" },
  { href: "/study/summary", icon: <BookOpen size={20} />, label: "Summary", color: "#6c63ff", desc: "Key points + page refs" },
  { href: "/study/flashcards", icon: <FileText size={20} />, label: "Flashcards", color: "#00d2ff", desc: "Flip & memorize" },
  { href: "/study/mindmap", icon: <Map size={20} />, label: "Mind Map", color: "#a855f7", desc: "Visual topic tree" },
  { href: "/study/mcq", icon: <ClipboardList size={20} />, label: "MCQ Test", color: "#ec4899", desc: "Auto-graded test" },
  { href: "/study/theory", icon: <ClipboardList size={20} />, label: "Theory Q&A", color: "#10b981", desc: "Long-form questions" },
  { href: "/study/doubt", icon: <MessageCircle size={20} />, label: "Doubt Solver", color: "#f59e0b", desc: "Ask anything" },
];

export default function DashboardPage() {
  const [docs, setDocs] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [tutor, setTutor] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { setDocuments, selectedDocIds, toggleDocSelection, selectAllDocs, clearSelection } = useStudyStore();
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [docRes, statsRes, tutorRes] = await Promise.allSettled([
        documentsApi.list(),
        progressApi.getStats(),
        progressApi.getTutor(),
      ]);
      if (docRes.status === "fulfilled") {
        setDocs((docRes.value as any).documents || []);
        setDocuments((docRes.value as any).documents || []);
      }
      if (statsRes.status === "fulfilled") setStats(statsRes.value);
      if (tutorRes.status === "fulfilled") setTutor(tutorRes.value);
    } catch {}
    setLoading(false);
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div style={{ padding: "32px 36px", maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: "linear-gradient(135deg, #6c63ff, #a855f7)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem"
          }}>
            🎓
          </div>
          <div>
            <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1.6rem", fontWeight: 700 }}>
              {greeting()}, {user?.user_metadata?.full_name?.split(" ")[0] || "Student"}!
            </h1>
            <p style={{ color: "rgba(240,240,255,0.5)", fontSize: "0.875rem" }}>
              Ready to study smarter today?
            </p>
          </div>
        </div>
      </div>

      {/* Stats cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 32 }}>
        {[
          { label: "Documents", value: stats?.total_documents ?? docs.length, icon: <FileText size={20} />, color: "#6c63ff" },
          { label: "Tests Taken", value: stats?.total_tests ?? 0, icon: <ClipboardList size={20} />, color: "#00d2ff" },
          { label: "Avg Score", value: `${stats?.average_score ?? 0}%`, icon: <BarChart3 size={20} />, color: "#10b981" },
          { label: "Weak Topics", value: tutor?.top_weak_topics?.length ?? 0, icon: <Target size={20} />, color: "#f59e0b" },
        ].map(item => (
          <div key={item.label} className="glass" style={{ padding: "20px 24px", borderRadius: 16 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10,
              background: `${item.color}18`, border: `1px solid ${item.color}30`,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: item.color, marginBottom: 12
            }}>
              {item.icon}
            </div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif" }}>
              {item.value}
            </div>
            <div style={{ fontSize: "0.8rem", color: "rgba(240,240,255,0.5)", marginTop: 2 }}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1.1rem", fontWeight: 700, marginBottom: 16 }}>
          Study Tools
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
          {QUICK_ACTIONS.map(action => (
            <Link key={action.href} href={action.href} style={{ textDecoration: "none" }}>
              <div className="glass glass-hover" style={{ padding: 20, borderRadius: 16, cursor: "pointer" }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: `${action.color}15`, border: `1px solid ${action.color}25`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: action.color, marginBottom: 12
                }}>
                  {action.icon}
                </div>
                <div style={{ fontWeight: 700, fontSize: "0.9rem", marginBottom: 4 }}>{action.label}</div>
                <div style={{ fontSize: "0.75rem", color: "rgba(240,240,255,0.45)" }}>{action.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Documents */}
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1.1rem", fontWeight: 700 }}>
              Your Documents
            </h2>
            <Link href="/upload" style={{
              fontSize: "0.8rem", color: "#6c63ff", textDecoration: "none",
              display: "flex", alignItems: "center", gap: 4
            }}>
              Upload More <ChevronRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 64, borderRadius: 12 }} />)}
            </div>
          ) : docs.length === 0 ? (
            <div className="glass" style={{ padding: 32, borderRadius: 16, textAlign: "center" }}>
              <Upload size={32} style={{ color: "rgba(108,99,255,0.5)", margin: "0 auto 12px" }} />
              <p style={{ color: "rgba(240,240,255,0.4)", fontSize: "0.875rem" }}>
                No documents yet.{" "}
                <Link href="/upload" style={{ color: "#6c63ff" }}>Upload your first one!</Link>
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
                <button onClick={selectAllDocs} style={{
                  padding: "4px 12px", borderRadius: 8, fontSize: "0.75rem",
                  background: "rgba(108,99,255,0.1)", border: "1px solid rgba(108,99,255,0.2)",
                  color: "#6c63ff", cursor: "pointer"
                }}>Select All</button>
                <button onClick={clearSelection} style={{
                  padding: "4px 12px", borderRadius: 8, fontSize: "0.75rem",
                  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                  color: "rgba(240,240,255,0.5)", cursor: "pointer"
                }}>Clear</button>
                {selectedDocIds.length > 0 && (
                  <span className="badge badge-primary">{selectedDocIds.length} selected</span>
                )}
              </div>
              {docs.slice(0, 6).map(doc => (
                <div
                  key={doc.id}
                  onClick={() => toggleDocSelection(doc.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "12px 16px", borderRadius: 12, cursor: "pointer",
                    background: selectedDocIds.includes(doc.id) ? "rgba(108,99,255,0.1)" : "rgba(255,255,255,0.03)",
                    border: `1px solid ${selectedDocIds.includes(doc.id) ? "rgba(108,99,255,0.3)" : "rgba(255,255,255,0.06)"}`,
                    transition: "all 0.2s"
                  }}
                >
                  <div style={{
                    width: 36, height: 36, borderRadius: 8,
                    background: doc.file_type === "pdf" ? "rgba(239,68,68,0.1)" : doc.file_type === "pptx" ? "rgba(245,158,11,0.1)" : "rgba(59,130,246,0.1)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem", flexShrink: 0
                  }}>
                    {doc.file_type === "pdf" ? "📄" : doc.file_type === "pptx" ? "📊" : "📝"}
                  </div>
                  <div style={{ flex: 1, overflow: "hidden" }}>
                    <div style={{ fontWeight: 600, fontSize: "0.875rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {doc.name}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "rgba(240,240,255,0.4)" }}>
                      {doc.page_count} pages · {doc.file_type.toUpperCase()}
                    </div>
                  </div>
                  <div className={`badge ${doc.status === "ready" ? "badge-success" : "badge-warning"}`} style={{ fontSize: "0.7rem" }}>
                    {doc.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Tutor Feedback */}
        <div>
          <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1.1rem", fontWeight: 700, marginBottom: 16 }}>
            AI Tutor Insights
          </h2>
          <div className="glass" style={{
            padding: 24, borderRadius: 16,
            background: "linear-gradient(135deg, rgba(108,99,255,0.06), rgba(168,85,247,0.04))"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: "linear-gradient(135deg, #6c63ff, #a855f7)",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <Brain size={20} color="white" />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>Your AI Tutor</div>
                <div style={{ fontSize: "0.75rem", color: "rgba(240,240,255,0.4)" }}>Personalized recommendations</div>
              </div>
            </div>

            {tutor?.top_weak_topics?.length > 0 ? (
              <>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: "0.8rem", color: "rgba(240,240,255,0.5)", marginBottom: 8 }}>Focus Areas</div>
                  {tutor.top_weak_topics.map((t: string) => (
                    <span key={t} className="badge badge-warning" style={{ marginRight: 6, marginBottom: 6 }}>
                      {t}
                    </span>
                  ))}
                </div>
                {tutor.progress_records?.[0]?.ai_feedback && (
                  <p style={{ fontSize: "0.875rem", color: "rgba(240,240,255,0.7)", lineHeight: 1.6 }}>
                    {tutor.progress_records[0].ai_feedback}
                  </p>
                )}
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <Award size={32} style={{ color: "rgba(108,99,255,0.4)", margin: "0 auto 12px" }} />
                <p style={{ color: "rgba(240,240,255,0.4)", fontSize: "0.875rem" }}>
                  Take a test to get personalized tutor feedback!
                </p>
                <Link href="/study/mcq" style={{
                  display: "inline-flex", alignItems: "center", gap: 6, marginTop: 12,
                  color: "#6c63ff", fontSize: "0.875rem", textDecoration: "none", fontWeight: 600
                }}>
                  <Zap size={14} /> Start MCQ Test
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";
import { useState } from "react";
import { ClipboardList, Loader2, FileText, ChevronDown, ChevronUp } from "lucide-react";
import { studyApi } from "../../../lib/api";
import { useStudyStore } from "../../../lib/store";
import DocSelector from "../../../components/DocSelector";
import ReactMarkdown from "react-markdown";

export default function TheoryPage() {
  const { selectedDocIds } = useStudyStore();
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [topic, setTopic] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const generate = async () => {
    if (!selectedDocIds.length) return;
    setLoading(true); setQuestions([]); setExpandedId(null);
    try {
      const res = await studyApi.theory(selectedDocIds, topic || undefined) as any;
      setQuestions(res.questions || []);
    } catch {
    } finally { setLoading(false); }
  };

  return (
    <div style={{ padding: "32px 36px", maxWidth: 900 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ClipboardList size={20} color="#10b981" />
          </div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1.6rem", fontWeight: 700 }}>Theory Q&A</h1>
        </div>
        <p style={{ color: "rgba(240,240,255,0.5)", fontSize: "0.9rem" }}>Long-form exam questions with model answers and evaluation rubrics.</p>
      </div>

      <DocSelector />

      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <input className="input-glass" placeholder="Optional topic" value={topic} onChange={e=>setTopic(e.target.value)} style={{ flex: 1, padding: "11px 16px" }} />
        <button onClick={generate} disabled={loading} className="neon-btn" style={{ padding: "11px 24px", display: "flex", alignItems: "center", gap: 8 }}>
          {loading ? <><Loader2 size={18} style={{ animation: "spin-slow 1s linear infinite" }} />Generating...</> : "Generate Questions"}
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {questions.map((q, i) => (
          <div key={i} className="glass" style={{ borderRadius: 16, overflow: "hidden" }}>
            <div onClick={() => setExpandedId(expandedId === i ? null : i)} style={{ padding: 24, cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1, paddingRight: 24 }}>
                <div style={{ display: "flex", gap: 12, marginBottom: 8 }}>
                  <span className="badge badge-primary">Q{i+1}</span>
                  <span className="badge" style={{ background: "rgba(255,255,255,0.05)" }}>{q.marks} Marks</span>
                  <span className="badge badge-accent">Page {q.page}</span>
                </div>
                <div style={{ fontSize: "1.1rem", fontWeight: 600, lineHeight: 1.5 }}>{q.question}</div>
              </div>
              <div style={{ color: "rgba(240,240,255,0.4)" }}>{expandedId === i ? <ChevronUp /> : <ChevronDown />}</div>
            </div>

            {expandedId === i && (
              <div style={{ padding: "0 24px 24px", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                <div style={{ marginTop: 24, marginBottom: 16 }}>
                  <h4 style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px", color: "#10b981", marginBottom: 8 }}>Model Answer</h4>
                  <div className="markdown-body" style={{ fontSize: "0.95rem", lineHeight: 1.7, color: "rgba(240,240,255,0.85)" }}>
                    <ReactMarkdown>{q.model_answer}</ReactMarkdown>
                  </div>
                </div>
                <div>
                  <h4 style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px", color: "#00d2ff", marginBottom: 8 }}>Key Points (Rubric)</h4>
                  <ul style={{ paddingLeft: 20, color: "rgba(240,240,255,0.7)", fontSize: "0.9rem" }}>
                    {q.key_points.map((kp: string, idx: number) => <li key={idx} style={{ marginBottom: 4 }}>{kp}</li>)}
                  </ul>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";
import { useState } from "react";
import { BookOpen, Loader2, FileText, RefreshCw, AlertCircle } from "lucide-react";
import { studyApi } from "../../../lib/api";
import { useStudyStore } from "../../../lib/store";
import DocSelector from "../../../components/DocSelector";
import AnimatedMarkdown from "../../../components/AnimatedMarkdown";

export default function SummaryPage() {
  const { selectedDocIds } = useStudyStore();
  const [topic, setTopic] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    if (selectedDocIds.length === 0) { setError("Please select at least one document."); return; }
    setLoading(true); setError(""); setResult(null);
    try {
      const data = await studyApi.summary(selectedDocIds, topic || undefined) as any;
      setResult(data);
    } catch (e: any) {
      setError(e.response?.data?.detail || "Failed to generate summary.");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ padding: "32px 36px", maxWidth: 900 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(108,99,255,0.15)", border: "1px solid rgba(108,99,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <BookOpen size={20} color="#6c63ff" />
          </div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1.6rem", fontWeight: 700 }}>AI Summary</h1>
        </div>
        <p style={{ color: "rgba(240,240,255,0.5)", fontSize: "0.9rem" }}>Get a comprehensive summary with page citations from your study materials.</p>
      </div>

      <DocSelector />

      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <input
          className="input-glass"
          placeholder="Optional: focus on a specific topic (e.g. 'Newton's Laws')"
          value={topic} onChange={e => setTopic(e.target.value)}
          style={{ flex: 1, padding: "11px 16px", fontSize: "0.9rem" }}
        />
        <button onClick={generate} disabled={loading} className="neon-btn" style={{
          padding: "11px 24px", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: 8,
          opacity: loading ? 0.7 : 1, whiteSpace: "nowrap"
        }}>
          {loading ? <><Loader2 size={18} style={{ animation: "spin-slow 1s linear infinite" }} />Generating...</>
            : <><BookOpen size={18} />Generate Summary</>}
        </button>
      </div>

      {error && (
        <div style={{ display: "flex", gap: 8, padding: "12px 16px", borderRadius: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#ef4444", marginBottom: 20, fontSize: "0.875rem" }}>
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />{error}
        </div>
      )}

      {loading && (
        <div className="glass" style={{ padding: 32, borderRadius: 16, textAlign: "center" }}>
          <div style={{ width: 48, height: 48, border: "3px solid rgba(108,99,255,0.2)", borderTop: "3px solid #6c63ff", borderRadius: "50%", animation: "spin-slow 1s linear infinite", margin: "0 auto 16px" }} />
          <p style={{ color: "rgba(240,240,255,0.5)" }}>AI is reading your documents and crafting a summary...</p>
        </div>
      )}

      {result && (
        <div>
          {result.pages_referenced?.length > 0 && (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
              <span style={{ fontSize: "0.8rem", color: "rgba(240,240,255,0.4)", marginRight: 4 }}>Pages referenced:</span>
              {result.pages_referenced.filter(Boolean).sort((a: number, b: number) => a - b).map((p: number) => (
                <span key={p} className="badge badge-accent" style={{ fontSize: "0.72rem" }}>Page {p}</span>
              ))}
            </div>
          )}
          <div className="glass" style={{ padding: "28px 32px", borderRadius: 20 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <FileText size={18} color="#6c63ff" />
                <span style={{ fontWeight: 700, fontSize: "1rem" }}>Summary</span>
              </div>
              <button onClick={generate} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(240,240,255,0.4)", display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem" }}>
                <RefreshCw size={14} />Regenerate
              </button>
            </div>
            <div style={{ lineHeight: 1.8, color: "rgba(240,240,255,0.85)", fontSize: "0.9rem" }} className="w-full">
              <AnimatedMarkdown content={result.summary} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

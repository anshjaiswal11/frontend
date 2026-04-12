"use client";
import { useState } from "react";
import { Map, Loader2, AlertCircle } from "lucide-react";
import { studyApi } from "../../../lib/api";
import { useStudyStore } from "../../../lib/store";
import DocSelector from "../../../components/DocSelector";
import MindMapVis from "../../../components/mindmap/MindMapVis";

export default function MindMapPage() {
  const { selectedDocIds } = useStudyStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!selectedDocIds.length) { setError("Select at least one document."); return; }
    setLoading(true); setError(""); setData(null);
    try {
      const res = await studyApi.mindmap(selectedDocIds) as any;
      setData(res.mindmap);
    } catch {
      setError("Failed to generate mind map.");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ padding: "32px 36px", maxWidth: 1000 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(168,85,247,0.1)", border: "1px solid rgba(168,85,247,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Map size={20} color="#a855f7" />
          </div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1.6rem", fontWeight: 700 }}>Interactive Mind Map</h1>
        </div>
        <p style={{ color: "rgba(240,240,255,0.5)", fontSize: "0.9rem" }}>Visualize concepts and their relationships as a hierarchical map.</p>
      </div>

      <DocSelector />

      <div style={{ marginBottom: 20 }}>
        <button onClick={generate} disabled={loading} className="neon-btn" style={{ padding: "11px 24px", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: 8, opacity: loading ? 0.7 : 1 }}>
          {loading ? <><Loader2 size={18} style={{ animation: "spin-slow 1s linear infinite" }} />Generating Map...</> : <><Map size={18} />Generate Mind Map</>}
        </button>
      </div>

      {error && (
        <div style={{ display: "flex", gap: 8, padding: "12px 16px", borderRadius: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#ef4444", marginBottom: 20, fontSize: "0.875rem" }}>
          <AlertCircle size={16} />{error}
        </div>
      )}

      {loading && (
        <div className="glass" style={{ padding: 40, borderRadius: 20, textAlign: "center" }}>
          <div style={{ width: 48, height: 48, border: "3px solid rgba(168,85,247,0.2)", borderTop: "3px solid #a855f7", borderRadius: "50%", animation: "spin-slow 1s linear infinite", margin: "0 auto 16px" }} />
          <p style={{ color: "rgba(240,240,255,0.5)" }}>Finding relationships in your documents...</p>
        </div>
      )}

      {data && (
        <div className="glass" style={{ padding: 24, borderRadius: 20, background: "rgba(5,5,15,0.6)" }}>
           <MindMapVis data={data} />
        </div>
      )}
    </div>
  );
}

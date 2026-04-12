"use client";
import { useState } from "react";
import { MessageCircle, Loader2, Play } from "lucide-react";
import { askDoubt } from "../../../lib/api";
import { useStudyStore } from "../../../lib/store";
import DocSelector from "../../../components/DocSelector";
import AnimatedMarkdown from "../../../components/AnimatedMarkdown";
import { motion, AnimatePresence } from "framer-motion";

export default function DoubtPage() {
  const { selectedDocIds } = useStudyStore();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const ask = async () => {
    if (!question || !selectedDocIds.length) return;
    setLoading(true); setAnswer("");
    try {
      await askDoubt(question, selectedDocIds, 
        (token) => setAnswer(prev => prev + token),
        () => setLoading(false)
      );
    } catch {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "32px 36px", maxWidth: 900 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <MessageCircle size={20} color="#10b981" />
          </div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1.6rem", fontWeight: 700 }}>Animated Doubt Solver</h1>
        </div>
        <p style={{ color: "rgba(240,240,255,0.5)", fontSize: "0.9rem" }}>Ask any question and watch the AI explain it step-by-step.</p>
      </div>

      <DocSelector />

      <div className="glass" style={{ padding: 24, borderRadius: 16, marginBottom: 32 }}>
        <textarea className="input-glass" style={{ width: "100%", minHeight: 100, padding: 16, marginBottom: 16, resize: "vertical" }} placeholder="Type your doubt here..." value={question} onChange={e=>setQuestion(e.target.value)} />
        <button onClick={ask} disabled={loading} className="neon-btn" style={{ padding: "12px 24px", display: "flex", alignItems: "center", gap: 8 }}>
          {loading ? <><Loader2 size={18} style={{ animation: "spin-slow 1s linear infinite" }} />Thinking...</> : <><Play size={18} />Solve Doubt</>}
        </button>
      </div>

      <AnimatePresence>
        {answer && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass" style={{ padding: 32, borderRadius: 16 }}>
            <div style={{ lineHeight: 1.8, fontSize: "0.95rem" }} className="w-full">
              <AnimatedMarkdown content={answer} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

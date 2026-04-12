"use client";
import { useState } from "react";
import { ClipboardList, Loader2, AlertCircle, CheckCircle, XCircle, ArrowRight } from "lucide-react";
import { studyApi, progressApi } from "../../../lib/api";
import { useStudyStore } from "../../../lib/store";
import DocSelector from "../../../components/DocSelector";

export default function MCQPage() {
  const { selectedDocIds } = useStudyStore();
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [diff, setDiff] = useState("medium");
  const [score, setScore] = useState(0);

  const generate = async () => {
    if (!selectedDocIds.length) { setError("Select at least one document."); return; }
    setLoading(true); setError(""); setQuestions([]); setAnswers({}); setSubmitted(false);
    try {
      const res = await studyApi.mcq(selectedDocIds, 10, diff) as any;
      setQuestions(res.questions || []);
    } catch {
      setError("Failed to generate test.");
    } finally { setLoading(false); }
  };

  const submit = async () => {
    let s = 0;
    const results = questions.map((q, i) => {
      const isCorrect = answers[i] === q.correct;
      if (isCorrect) s++;
      return { topic: q.topic, correct: isCorrect };
    });
    setScore(s);
    setSubmitted(true);
    
    try {
      await progressApi.save({
        document_ids: selectedDocIds,
        test_type: "mcq",
        score: s,
        total: questions.length,
        results
      });
    } catch (e) { console.error("Failed to save progress", e); }
  };

  return (
    <div style={{ padding: "32px 36px", maxWidth: 800 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(236,72,153,0.1)", border: "1px solid rgba(236,72,153,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ClipboardList size={20} color="#ec4899" />
          </div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1.6rem", fontWeight: 700 }}>MCQ Test</h1>
        </div>
      </div>

      <DocSelector />

      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <select className="input-glass" value={diff} onChange={e=>setDiff(e.target.value)} style={{ padding: "11px 16px" }}>
          <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
        </select>
        <button onClick={generate} disabled={loading} className="neon-btn" style={{ padding: "11px 24px", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: 8 }}>
          {loading ? <><Loader2 size={18} style={{ animation: "spin-slow 1s linear infinite" }} />Generating...</> : "Generate Test"}
        </button>
      </div>

      {error && <div style={{ color: "#ef4444", marginBottom: 20 }}>{error}</div>}

      {questions.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24, marginTop: 32 }}>
          {questions.map((q, i) => (
            <div key={i} className="glass" style={{ padding: 24, borderRadius: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                <span style={{ fontWeight: 600, fontSize: "1.05rem" }}>{i + 1}. {q.question}</span>
                <span className="badge badge-primary">{q.topic}</span>
              </div>
              
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {q.options.map((opt: string) => {
                  const letter = opt.charAt(0);
                  const isSelected = answers[i] === letter;
                  const isCorrect = letter === q.correct;
                  let bg = isSelected ? "rgba(108,99,255,0.15)" : "rgba(255,255,255,0.03)";
                  let border = isSelected ? "rgba(108,99,255,0.4)" : "rgba(255,255,255,0.08)";
                  
                  if (submitted) {
                    if (isCorrect) { bg = "rgba(16,185,129,0.15)"; border = "rgba(16,185,129,0.4)"; }
                    else if (isSelected && !isCorrect) { bg = "rgba(239,68,68,0.15)"; border = "rgba(239,68,68,0.4)"; }
                  }

                  return (
                    <div key={opt} onClick={() => !submitted && setAnswers(prev => ({...prev, [i]: letter}))} 
                      style={{ padding: "12px 16px", borderRadius: 10, background: bg, border: `1px solid ${border}`, cursor: submitted ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span>{opt}</span>
                      {submitted && isCorrect && <CheckCircle size={18} color="#10b981" />}
                      {submitted && isSelected && !isCorrect && <XCircle size={18} color="#ef4444" />}
                    </div>
                  );
                })}
              </div>
              
              {submitted && (
                <div style={{ marginTop: 16, padding: 12, borderRadius: 10, background: "rgba(255,255,255,0.03)", fontSize: "0.9rem", color: "rgba(240,240,255,0.7)" }}>
                  <strong>Explanation:</strong> {q.explanation} <span style={{ color: "#00d2ff", marginLeft: 4 }}>(Page {q.page})</span>
                </div>
              )}
            </div>
          ))}

          {!submitted ? (
            <button onClick={submit} className="neon-btn" disabled={Object.keys(answers).length !== questions.length} style={{ padding: "14px", marginTop: 16, opacity: Object.keys(answers).length !== questions.length ? 0.5 : 1 }}>Submit Test</button>
          ) : (
            <div className="glass" style={{ padding: 24, borderRadius: 16, textAlign: "center", background: score > questions.length/2 ? "rgba(16,185,129,0.1)" : "rgba(245,158,11,0.1)" }}>
              <h2 style={{ fontSize: "1.5rem", marginBottom: 8 }}>Test Complete!</h2>
              <p style={{ fontSize: "1.1rem" }}>You scored <strong style={{ color: score > questions.length/2 ? "#10b981" : "#f59e0b" }}>{score} out of {questions.length}</strong> ({(score/questions.length*100).toFixed(0)}%)</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

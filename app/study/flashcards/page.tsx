"use client";
import { useState } from "react";
import { FileText, Loader2, AlertCircle, ChevronLeft, ChevronRight, RotateCcw, Shuffle } from "lucide-react";
import { studyApi } from "../../../lib/api";
import { useStudyStore } from "../../../lib/store";
import DocSelector from "../../../components/DocSelector";

interface Flashcard {
  id: number;
  question: string;
  answer: string;
  page: number;
  difficulty: string;
  topic: string;
}

export default function FlashcardsPage() {
  const { selectedDocIds } = useStudyStore();
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [topic, setTopic] = useState("");

  const generate = async () => {
    if (!selectedDocIds.length) { setError("Select at least one document."); return; }
    setLoading(true); setError(""); setCards([]); setCurrentIdx(0); setFlipped(false);
    try {
      const data = await studyApi.flashcards(selectedDocIds, topic || undefined) as any;
      setCards(data.flashcards || []);
    } catch {
      setError("Failed to generate flashcards.");
    } finally { setLoading(false); }
  };

  const shuffle = () => {
    setCards(prev => [...prev].sort(() => Math.random() - 0.5));
    setCurrentIdx(0); setFlipped(false);
  };

  const card = cards[currentIdx];
  const diffColor = card?.difficulty === "easy" ? "#10b981" : card?.difficulty === "hard" ? "#ef4444" : "#f59e0b";

  return (
    <div style={{ padding: "32px 36px", maxWidth: 800 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(0,210,255,0.1)", border: "1px solid rgba(0,210,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <FileText size={20} color="#00d2ff" />
          </div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1.6rem", fontWeight: 700 }}>Flashcards</h1>
        </div>
        <p style={{ color: "rgba(240,240,255,0.5)", fontSize: "0.9rem" }}>3D flip cards auto-generated from your study material. Click any card to reveal the answer.</p>
      </div>

      <DocSelector />

      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <input className="input-glass" placeholder="Optional: topic focus" value={topic}
          onChange={e => setTopic(e.target.value)} style={{ flex: 1, padding: "11px 16px", fontSize: "0.9rem" }} />
        <button onClick={generate} disabled={loading} className="neon-btn" style={{ padding: "11px 24px", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: 8, opacity: loading ? 0.7 : 1 }}>
          {loading ? <><Loader2 size={18} style={{ animation: "spin-slow 1s linear infinite" }} />Generating...</> : <><FileText size={18} />Generate Cards</>}
        </button>
      </div>

      {error && (
        <div style={{ display: "flex", gap: 8, padding: "12px 16px", borderRadius: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#ef4444", marginBottom: 20, fontSize: "0.875rem" }}>
          <AlertCircle size={16} />{error}
        </div>
      )}

      {loading && (
        <div className="glass" style={{ padding: 40, borderRadius: 20, textAlign: "center" }}>
          <div style={{ width: 48, height: 48, border: "3px solid rgba(0,210,255,0.2)", borderTop: "3px solid #00d2ff", borderRadius: "50%", animation: "spin-slow 1s linear infinite", margin: "0 auto 16px" }} />
          <p style={{ color: "rgba(240,240,255,0.5)" }}>Creating flashcards from your material...</p>
        </div>
      )}

      {cards.length > 0 && (
        <div>
          {/* Progress bar */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <span style={{ fontSize: "0.85rem", color: "rgba(240,240,255,0.5)" }}>
              Card {currentIdx + 1} of {cards.length}
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={shuffle} style={{
                display: "flex", alignItems: "center", gap: 6, padding: "6px 12px",
                borderRadius: 8, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                color: "rgba(240,240,255,0.6)", cursor: "pointer", fontSize: "0.8rem"
              }}>
                <Shuffle size={14} />Shuffle
              </button>
              <button onClick={() => { setCurrentIdx(0); setFlipped(false); }} style={{
                display: "flex", alignItems: "center", gap: 6, padding: "6px 12px",
                borderRadius: 8, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                color: "rgba(240,240,255,0.6)", cursor: "pointer", fontSize: "0.8rem"
              }}>
                <RotateCcw size={14} />Reset
              </button>
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <div className="progress-bar" style={{ height: 4 }}>
              <div className="progress-fill" style={{ width: `${((currentIdx + 1) / cards.length) * 100}%` }} />
            </div>
          </div>

          {/* Flashcard */}
          <div className="flashcard-container" style={{ height: 320, marginBottom: 24 }}
            onClick={() => setFlipped(!flipped)}>
            <div className={`flashcard-inner ${flipped ? "flipped" : ""}`}>
              {/* Front */}
              <div className="flashcard-front glass" style={{
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                padding: "32px 40px", textAlign: "center",
                background: "linear-gradient(135deg, rgba(108,99,255,0.08), rgba(0,210,255,0.05))",
                border: "1px solid rgba(108,99,255,0.2)"
              }}>
                <div className="badge badge-primary" style={{ marginBottom: 20, fontSize: "0.75rem" }}>
                  {card?.topic} · Click to flip
                </div>
                <p style={{ fontSize: "1.1rem", fontWeight: 600, lineHeight: 1.6, color: "#f0f0ff" }}>
                  {card?.question}
                </p>
                {card?.page && (
                  <span className="badge badge-accent" style={{ marginTop: 20, fontSize: "0.72rem" }}>
                    Page {card.page}
                  </span>
                )}
              </div>

              {/* Back */}
              <div className="flashcard-back" style={{
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                padding: "32px 40px", textAlign: "center", borderRadius: 16,
                background: "linear-gradient(135deg, rgba(16,185,129,0.08), rgba(0,210,255,0.05))",
                border: "1px solid rgba(16,185,129,0.2)"
              }}>
                <div style={{ marginBottom: 16 }}>
                  <span className="badge" style={{ background: `${diffColor}18`, color: diffColor, border: `1px solid ${diffColor}30`, fontSize: "0.75rem" }}>
                    {card?.difficulty}
                  </span>
                </div>
                <p style={{ fontSize: "1rem", lineHeight: 1.7, color: "rgba(240,240,255,0.9)" }}>
                  {card?.answer}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
            <button
              onClick={() => { setCurrentIdx(Math.max(0, currentIdx - 1)); setFlipped(false); }}
              disabled={currentIdx === 0}
              style={{
                display: "flex", alignItems: "center", gap: 8, padding: "10px 20px",
                borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)",
                background: "rgba(255,255,255,0.05)", color: currentIdx === 0 ? "rgba(240,240,255,0.2)" : "rgba(240,240,255,0.7)",
                cursor: currentIdx === 0 ? "not-allowed" : "pointer", fontSize: "0.875rem"
              }}
            >
              <ChevronLeft size={18} />Previous
            </button>
            <button onClick={() => setFlipped(!flipped)} style={{
              padding: "10px 24px", borderRadius: 10, border: "1px solid rgba(108,99,255,0.3)",
              background: "rgba(108,99,255,0.1)", color: "#6c63ff", cursor: "pointer", fontSize: "0.875rem", fontWeight: 600
            }}>
              Flip Card
            </button>
            <button
              onClick={() => { setCurrentIdx(Math.min(cards.length - 1, currentIdx + 1)); setFlipped(false); }}
              disabled={currentIdx === cards.length - 1}
              style={{
                display: "flex", alignItems: "center", gap: 8, padding: "10px 20px",
                borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)",
                background: "rgba(255,255,255,0.05)", color: currentIdx === cards.length - 1 ? "rgba(240,240,255,0.2)" : "rgba(240,240,255,0.7)",
                cursor: currentIdx === cards.length - 1 ? "not-allowed" : "pointer", fontSize: "0.875rem"
              }}
            >
              Next<ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

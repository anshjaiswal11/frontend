"use client";
import { useEffect, useState } from "react";
import { TrendingUp, Target, Brain, Award, Clock } from "lucide-react";
import { progressApi } from "../../lib/api";
import { createClient } from "../../lib/supabase";

export default function ProgressPage() {
  const [tutor, setTutor] = useState<any>(null);
  const supabase = createClient();

  useEffect(() => {
    progressApi.getTutor().then(res => setTutor(res));
  }, []);

  return (
    <div style={{ padding: "32px 36px", maxWidth: 1000 }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg, #f59e0b, #ec4899)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <TrendingUp size={24} color="white" />
          </div>
          <div>
            <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1.6rem", fontWeight: 700 }}>Learning Progress</h1>
            <p style={{ color: "rgba(240,240,255,0.5)", fontSize: "0.875rem" }}>Track your performance and read AI tutor feedback.</p>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>
        <div className="glass" style={{ padding: 24, borderRadius: 16 }}>
          <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
             <Award size={24} color="#10b981" />
             <span style={{ fontWeight: 700, fontSize: "1.1rem" }}>Overall Score</span>
          </div>
          <div style={{ fontSize: "3rem", fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif", color: "#10b981", marginBottom: 8 }}>
            {tutor?.average_score ?? 0}%
          </div>
          <p style={{ color: "rgba(240,240,255,0.5)", fontSize: "0.9rem" }}>Average across {tutor?.total_tests ?? 0} tests taken</p>
        </div>

        <div className="glass" style={{ padding: 24, borderRadius: 16 }}>
           <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
             <Target size={24} color="#f59e0b" />
             <span style={{ fontWeight: 700, fontSize: "1.1rem" }}>Focus Areas</span>
          </div>
          {tutor?.top_weak_topics?.length > 0 ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {tutor.top_weak_topics.map((t: string) => <span key={t} className="badge badge-warning">{t}</span>)}
            </div>
          ) : (
             <p style={{ color: "rgba(240,240,255,0.5)" }}>Take tests to identify your weak spots!</p>
          )}
        </div>
      </div>

      <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1.2rem", fontWeight: 700, marginBottom: 16 }}>AI Tutor Feedback</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {tutor?.progress_records?.map((pr: any) => (
          <div key={pr.id} className="glass" style={{ padding: 24, borderRadius: 16, borderLeft: "4px solid #6c63ff" }}>
            <p style={{ fontSize: "1rem", lineHeight: 1.7, color: "rgba(240,240,255,0.9)" }}>"{pr.ai_feedback}"</p>
            <div style={{ marginTop: 12, fontSize: "0.8rem", color: "rgba(240,240,255,0.4)" }}>Latest feedback</div>
          </div>
        ))}
      </div>
    </div>
  );
}

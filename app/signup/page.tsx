"use client";
import { useState } from "react";
import Link from "next/link";
import { Brain, Eye, EyeOff, ArrowRight, Check, AlertCircle } from "lucide-react";
import { createClient } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const PERKS = [
  "AI-powered summaries with page citations",
  "Interactive flashcards & mind maps",
  "Auto-graded MCQ + theory tests",
  "24/7 animated doubt solver",
];

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
    setLoading(true);
    setError("");
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } }
      });
      if (error) throw error;
      toast.success("Account created! Welcome to StudyMindAI 🎓");
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#05050f",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "20px", position: "relative", overflow: "hidden"
    }}>
      <div style={{
        position: "fixed", top: "10%", right: "5%",
        width: 500, height: 500, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(168,85,247,0.1), transparent)",
        pointerEvents: "none"
      }} />
      <div style={{
        position: "fixed", bottom: "10%", left: "5%",
        width: 350, height: 350, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(0,210,255,0.08), transparent)",
        pointerEvents: "none"
      }} />

      <div style={{ width: "100%", maxWidth: 860, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, position: "relative", zIndex: 1 }}>
        {/* Left panel */}
        <div style={{ padding: "40px 0", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <Link href="/" style={{ textDecoration: "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 40 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: "linear-gradient(135deg, #6c63ff, #a855f7)",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <Brain size={20} color="white" />
              </div>
              <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: "1.3rem", color: "#f0f0ff" }}>
                StudyMind<span style={{ color: "#6c63ff" }}>AI</span>
              </span>
            </div>
          </Link>

          <h1 style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "2.2rem", fontWeight: 800, lineHeight: 1.2, marginBottom: 16
          }}>
            Study like the <span className="gradient-text">top 1%</span>
          </h1>
          <p style={{ color: "rgba(240,240,255,0.55)", fontSize: "1rem", lineHeight: 1.7, marginBottom: 32 }}>
            Join thousands of students using AI to master their study materials faster than ever before.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {PERKS.map(perk => (
              <div key={perk} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 22, height: 22, borderRadius: "50%",
                  background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                }}>
                  <Check size={13} color="#10b981" />
                </div>
                <span style={{ color: "rgba(240,240,255,0.7)", fontSize: "0.9rem" }}>{perk}</span>
              </div>
            ))}
          </div>

          <div className="badge badge-primary" style={{ marginTop: 32, alignSelf: "flex-start" }}>
            ✨ 100% Free — No Credit Card Required
          </div>
        </div>

        {/* Right panel - form */}
        <div>
          <h2 style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "1.5rem", fontWeight: 700, marginBottom: 8
          }}>
            Create your account
          </h2>
          <p style={{ color: "rgba(240,240,255,0.5)", fontSize: "0.9rem", marginBottom: 28 }}>
            Start your AI-powered study journey today
          </p>

          <div className="glass" style={{ padding: "32px", borderRadius: 24 }}>
            {error && (
              <div style={{
                display: "flex", alignItems: "center", gap: 8, padding: "12px 16px",
                borderRadius: 10, background: "rgba(239,68,68,0.1)",
                border: "1px solid rgba(239,68,68,0.2)", marginBottom: 20,
                color: "#ef4444", fontSize: "0.875rem"
              }}>
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <form onSubmit={handleSignup} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 500, marginBottom: 8, color: "rgba(240,240,255,0.7)" }}>
                  Full Name
                </label>
                <input
                  type="text" value={name} onChange={e => setName(e.target.value)}
                  placeholder="Your name" required className="input-glass"
                  style={{ width: "100%", padding: "11px 16px", fontSize: "0.95rem" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 500, marginBottom: 8, color: "rgba(240,240,255,0.7)" }}>
                  Email Address
                </label>
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com" required className="input-glass"
                  style={{ width: "100%", padding: "11px 16px", fontSize: "0.95rem" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 500, marginBottom: 8, color: "rgba(240,240,255,0.7)" }}>
                  Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    type={showPass ? "text" : "password"} value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Min. 6 characters" required className="input-glass"
                    style={{ width: "100%", padding: "11px 48px 11px 16px", fontSize: "0.95rem" }}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} style={{
                    position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
                    background: "none", border: "none", cursor: "pointer",
                    color: "rgba(240,240,255,0.4)", display: "flex"
                  }}>
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="neon-btn" style={{
                width: "100%", padding: "13px", fontSize: "0.95rem",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                opacity: loading ? 0.7 : 1, marginTop: 4
              }}>
                {loading ? "Creating account..." : <>Create Free Account <ArrowRight size={18} /></>}
              </button>
            </form>
          </div>

          <p style={{ textAlign: "center", marginTop: 20, color: "rgba(240,240,255,0.4)", fontSize: "0.9rem" }}>
            Already have an account?{" "}
            <Link href="/login" style={{ color: "#6c63ff", textDecoration: "none", fontWeight: 600 }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

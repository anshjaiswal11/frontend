"use client";
import { useState } from "react";
import Link from "next/link";
import { Brain, Eye, EyeOff, ArrowRight, Sparkles, AlertCircle } from "lucide-react";
import { createClient } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      toast.success("Welcome back! 🎓");
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Login failed");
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
      {/* Background glow orbs */}
      <div style={{
        position: "fixed", top: "20%", left: "10%",
        width: 400, height: 400, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(108,99,255,0.12), transparent)",
        pointerEvents: "none"
      }} />
      <div style={{
        position: "fixed", bottom: "20%", right: "10%",
        width: 300, height: 300, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(0,210,255,0.1), transparent)",
        pointerEvents: "none"
      }} />

      <div style={{ width: "100%", maxWidth: 440, position: "relative", zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <Link href="/" style={{ textDecoration: "none" }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 8
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: "linear-gradient(135deg, #6c63ff, #a855f7)",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <Brain size={24} color="white" />
              </div>
              <span style={{
                fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700,
                fontSize: "1.4rem", color: "#f0f0ff"
              }}>
                StudyMind<span style={{ color: "#6c63ff" }}>AI</span>
              </span>
            </div>
          </Link>
          <h1 style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "1.8rem", fontWeight: 700, color: "#f0f0ff", marginBottom: 8
          }}>
            Welcome back
          </h1>
          <p style={{ color: "rgba(240,240,255,0.5)", fontSize: "0.9rem" }}>
            Sign in to continue your study journey
          </p>
        </div>

        {/* Card */}
        <div className="glass" style={{ padding: "36px", borderRadius: 24 }}>
          {error && (
            <div style={{
              display: "flex", alignItems: "center", gap: 8, padding: "12px 16px",
              borderRadius: 10, background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.2)", marginBottom: 24,
              color: "#ef4444", fontSize: "0.875rem"
            }}>
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 500, marginBottom: 8, color: "rgba(240,240,255,0.7)" }}>
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="input-glass"
                style={{ width: "100%", padding: "12px 16px", fontSize: "0.95rem" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 500, marginBottom: 8, color: "rgba(240,240,255,0.7)" }}>
                Password
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="input-glass"
                  style={{ width: "100%", padding: "12px 48px 12px 16px", fontSize: "0.95rem" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
                    background: "none", border: "none", cursor: "pointer",
                    color: "rgba(240,240,255,0.4)", display: "flex"
                  }}
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="neon-btn"
              style={{
                width: "100%", padding: "14px", fontSize: "1rem",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: 18, height: 18, border: "2px solid rgba(255,255,255,0.3)",
                    borderTop: "2px solid white", borderRadius: "50%",
                    animation: "spin-slow 0.8s linear infinite"
                  }} />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>

        <p style={{ textAlign: "center", marginTop: 24, color: "rgba(240,240,255,0.4)", fontSize: "0.9rem" }}>
          Don&apos;t have an account?{" "}
          <Link href="/signup" style={{ color: "#6c63ff", textDecoration: "none", fontWeight: 600 }}>
            Sign up free
          </Link>
        </p>
      </div>
    </div>
  );
}

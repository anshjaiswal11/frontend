"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  Brain, Upload, BookOpen, Map, ClipboardList,
  MessageCircle, TrendingUp, Zap, Shield, Star,
  ArrowRight, ChevronRight, Play, Sparkles,
  FileText, BarChart3, Users, Award
} from "lucide-react";

const ThreeHero = dynamic(() => import("../../components/ThreeHero"), { ssr: false });

const FEATURES = [
  {
    icon: <BookOpen size={28} />,
    title: "AI-Powered Summaries",
    desc: "Get comprehensive summaries with exact page citations. Never miss a key concept.",
    color: "#6c63ff",
    glow: "rgba(108,99,255,0.3)",
  },
  {
    icon: <ClipboardList size={28} />,
    title: "Smart Flashcards",
    desc: "Auto-generated Q&A flashcards with animated 3D flip interactions.",
    color: "#00d2ff",
    glow: "rgba(0,210,255,0.3)",
  },
  {
    icon: <Map size={28} />,
    title: "Interactive Mind Maps",
    desc: "Visual topic trees rendered with D3.js. Explore concepts spatially.",
    color: "#a855f7",
    glow: "rgba(168,85,247,0.3)",
  },
  {
    icon: <ClipboardList size={28} />,
    title: "MCQ Test Engine",
    desc: "Auto-scored tests with explanations. Track your score across every session.",
    color: "#ec4899",
    glow: "rgba(236,72,153,0.3)",
  },
  {
    icon: <MessageCircle size={28} />,
    title: "Animated Doubt Solver",
    desc: "Ask any question. Get step-by-step animated explanations in real time.",
    color: "#10b981",
    glow: "rgba(16,185,129,0.3)",
  },
  {
    icon: <TrendingUp size={28} />,
    title: "AI Tutor Feedback",
    desc: "The AI identifies your weak spots and creates personalized revision plans.",
    color: "#f59e0b",
    glow: "rgba(245,158,11,0.3)",
  },
];

const STATS = [
  { value: "10x", label: "Faster Learning" },
  { value: "95%", label: "Retention Rate" },
  { value: "50K+", label: "Students" },
  { value: "∞", label: "Documents" },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Upload Your Material",
    desc: "Drop any PDF, PowerPoint, or Word document. Multiple files supported.",
    icon: <Upload size={24} />,
  },
  {
    step: "02",
    title: "AI Processes & Indexes",
    desc: "Our RAG engine extracts text, creates embeddings, and stores everything with page references.",
    icon: <Brain size={24} />,
  },
  {
    step: "03",
    title: "Study Smarter",
    desc: "Generate summaries, flashcards, mind maps, tests, and ask doubts — all from your material.",
    icon: <Sparkles size={24} />,
  },
  {
    step: "04",
    title: "Track & Improve",
    desc: "The AI tutor tracks your weak topics and creates personalized revision until you master them.",
    icon: <TrendingUp size={24} />,
  },
];

function CountUp({ target, suffix = "" }: { target: string; suffix?: string }) {
  return (
    <span className="gradient-text font-black text-5xl">{target}</span>
  );
}

export default function LandingPage() {
  const featuresRef = useRef<HTMLDivElement>(null);

  return (
    <div style={{ background: "#05050f", minHeight: "100vh", overflowX: "hidden" }}>
      {/* ── Navigation ── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: "rgba(5,5,15,0.8)", backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        padding: "16px 40px", display: "flex", alignItems: "center",
        justifyContent: "space-between"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #6c63ff, #a855f7)",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <Brain size={20} color="white" />
          </div>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: "1.2rem" }}>
            StudyMind<span style={{ color: "#6c63ff" }}>AI</span>
          </span>
        </div>

        <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
          <Link href="/lpu" style={{ color: "#c4b5fd", textDecoration: "none", fontSize: "0.9rem" }}>LPU Tutor</Link>
          <Link href="/exam-trends" style={{ color: "#c4b5fd", textDecoration: "none", fontSize: "0.9rem" }}>Exam Trends</Link>
          {["Features", "How It Works", "Pricing"].map(item => (
            <a key={item}
              href={`#${item.toLowerCase().replace(/ /g, "-")}`}
              style={{ color: "rgba(240,240,255,0.65)", fontSize: "0.9rem", textDecoration: "none", transition: "color 0.2s" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#f0f0ff")}
              onMouseLeave={e => (e.currentTarget.style.color = "rgba(240,240,255,0.65)")}
            >
              {item}
            </a>
          ))}
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <Link href="/login" style={{
            padding: "8px 20px", borderRadius: 10,
            border: "1px solid rgba(108,99,255,0.3)",
            color: "#f0f0ff", textDecoration: "none", fontSize: "0.9rem",
            transition: "all 0.2s"
          }}>
            Sign In
          </Link>
          <Link href="/signup" className="neon-btn" style={{ padding: "8px 20px", fontSize: "0.9rem" }}>
            Get Started Free
          </Link>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section style={{
        height: "100vh", position: "relative", display: "flex",
        alignItems: "center", justifyContent: "center",
        flexDirection: "column", textAlign: "center", padding: "0 20px"
      }}>
        <ThreeHero />

        {/* Hero content */}
        <div style={{ position: "relative", zIndex: 10, maxWidth: 860 }}>
          <div className="badge badge-primary animate-fade-up" style={{ marginBottom: 24, fontSize: "0.8rem" }}>
            <Sparkles size={12} style={{ marginRight: 6 }} />
            Powered by Groq LLaMA 3 + RAG Technology
          </div>

          <h1 style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "clamp(2.8rem, 6vw, 5rem)",
            fontWeight: 800,
            lineHeight: 1.1,
            marginBottom: 24,
          }}>
            <span className="gradient-text animate-gradient">Study Smarter</span>
            <br />
            <span style={{ color: "rgba(240,240,255,0.9)" }}>with Your Personal</span>
            <br />
            <span style={{
              background: "linear-gradient(135deg, #6c63ff, #00d2ff)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
            }}>AI Companion</span>
          </h1>

          <p style={{
            fontSize: "1.2rem", color: "rgba(240,240,255,0.65)",
            maxWidth: 580, margin: "0 auto 40px",
            lineHeight: 1.7
          }}>
            Upload any study material. Get AI-powered summaries, interactive flashcards,
            mind maps, MCQ tests, and a real-time doubt solver — all grounded in your content.
          </p>

          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/signup" className="neon-btn" style={{
              padding: "14px 32px", fontSize: "1.05rem",
              display: "flex", alignItems: "center", gap: 8, textDecoration: "none"
            }}>
              Start Studying Free
              <ArrowRight size={18} />
            </Link>
            <a href="#features" style={{
              padding: "14px 32px", fontSize: "1.05rem",
              border: "1px solid rgba(108,99,255,0.3)",
              borderRadius: 12, color: "#f0f0ff", textDecoration: "none",
              display: "flex", alignItems: "center", gap: 8,
              transition: "all 0.3s",
              background: "rgba(255,255,255,0.03)"
            }}>
              <Play size={16} />
              See Features
            </a>
          </div>

          {/* Trust badges */}
          <div style={{ marginTop: 48, display: "flex", alignItems: "center", gap: 24, justifyContent: "center", flexWrap: "wrap" }}>
            {[
              { icon: <Shield size={15} />, text: "100% Free AI" },
              { icon: <Zap size={15} />, text: "Groq Speed" },
              { icon: <Star size={15} />, text: "Open Source" },
            ].map(({ icon, text }) => (
              <div key={text} style={{
                display: "flex", alignItems: "center", gap: 6,
                color: "rgba(240,240,255,0.5)", fontSize: "0.85rem"
              }}>
                <span style={{ color: "#6c63ff" }}>{icon}</span>
                {text}
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{
          position: "absolute", bottom: 32, left: "50%", transform: "translateX(-50%)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
          color: "rgba(240,240,255,0.3)", fontSize: "0.75rem"
        }} className="animate-float">
          <span>Scroll to explore</span>
          <div style={{ width: 1, height: 40, background: "linear-gradient(to bottom, rgba(108,99,255,0.6), transparent)" }} />
        </div>
      </section>

      {/* ── Stats ── */}
      <section style={{ padding: "60px 40px" }}>
        <div style={{
          maxWidth: 1100, margin: "0 auto",
          display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24
        }}>
          {STATS.map(({ value, label }) => (
            <div key={label} className="glass" style={{
              padding: "32px 24px", borderRadius: 16, textAlign: "center"
            }}>
              <CountUp target={value} />
              <p style={{ color: "rgba(240,240,255,0.5)", marginTop: 8, fontSize: "0.9rem" }}>{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features Grid ── */}
      <section id="features" ref={featuresRef} style={{ padding: "80px 40px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <div className="badge badge-accent" style={{ marginBottom: 16 }}>
              <Sparkles size={12} style={{ marginRight: 6 }} />
              Everything You Need
            </div>
            <h2 style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 700, marginBottom: 16
            }}>
              Six Powerful Study Tools,{" "}
              <span className="gradient-text">One Platform</span>
            </h2>
            <p style={{ color: "rgba(240,240,255,0.55)", fontSize: "1.05rem", maxWidth: 600, margin: "0 auto" }}>
              Everything a student needs to go from uploaded document to exam-ready confidence.
            </p>
          </div>

          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24
          }}>
            {FEATURES.map((feat, i) => (
              <div key={feat.title} className="glass glass-hover" style={{
                padding: 28, borderRadius: 20, cursor: "default"
              }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 14,
                  background: `rgba(${feat.color.replace("#","").match(/../g)?.map(h=>parseInt(h,16)).join(",")}, 0.12)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: 20, color: feat.color,
                  border: `1px solid ${feat.glow.replace("0.3","0.2")}`,
                }}>
                  {feat.icon}
                </div>
                <h3 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: 10 }}>
                  {feat.title}
                </h3>
                <p style={{ color: "rgba(240,240,255,0.55)", fontSize: "0.9rem", lineHeight: 1.6 }}>
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" style={{ padding: "80px 40px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <h2 style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 700, marginBottom: 16
            }}>
              How It <span className="gradient-text">Works</span>
            </h2>
            <p style={{ color: "rgba(240,240,255,0.55)", fontSize: "1.05rem" }}>
              From upload to exam-ready in four simple steps
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 24 }}>
            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.step} style={{ position: "relative" }}>
                {i < HOW_IT_WORKS.length - 1 && (
                  <div style={{
                    position: "absolute", top: 32, left: "calc(100% - 10px)", zIndex: 10,
                    color: "rgba(108,99,255,0.4)", display: "flex", alignItems: "center"
                  }}>
                    <ChevronRight size={20} />
                  </div>
                )}
                <div className="glass glass-hover" style={{ padding: 28, borderRadius: 20, textAlign: "center" }}>
                  <div style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.1em",
                    color: "#6c63ff", marginBottom: 16
                  }}>
                    STEP {step.step}
                  </div>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12,
                    background: "linear-gradient(135deg, rgba(108,99,255,0.2), rgba(168,85,247,0.2))",
                    border: "1px solid rgba(108,99,255,0.3)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 16px", color: "#6c63ff"
                  }}>
                    {step.icon}
                  </div>
                  <h3 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 10 }}>{step.title}</h3>
                  <p style={{ color: "rgba(240,240,255,0.55)", fontSize: "0.85rem", lineHeight: 1.6 }}>
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── RAG Architecture Visual ── */}
      <section style={{ padding: "60px 40px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div className="glass" style={{
            padding: "44px 40px", borderRadius: 24,
            border: "1px solid rgba(108,99,255,0.2)",
            background: "linear-gradient(135deg, rgba(108,99,255,0.05), rgba(0,210,255,0.05))"
          }}>
            <div style={{ textAlign: "center", marginBottom: 32 }}>
              <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1.5rem", fontWeight: 700 }}>
                Powered by <span className="gradient-text">RAG Technology</span>
              </h2>
              <p style={{ color: "rgba(240,240,255,0.5)", marginTop: 8, fontSize: "0.9rem" }}>
                Every answer is grounded in your actual documents with page references
              </p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", alignItems: "center" }}>
              {[
                { text: "PDF / PPT / DOCX", color: "#6c63ff" },
                { text: "→" },
                { text: "Text Extraction", color: "#a855f7" },
                { text: "→" },
                { text: "Vector Embeddings", color: "#00d2ff" },
                { text: "→" },
                { text: "Semantic Search", color: "#10b981" },
                { text: "→" },
                { text: "Groq LLaMA 3", color: "#f59e0b" },
                { text: "→" },
                { text: "✓ Cited Answer", color: "#ec4899" },
              ].map((item, i) => (
                <div key={i}>
                  {item.color ? (
                    <span className="badge" style={{
                      background: `${item.color}18`,
                      color: item.color,
                      border: `1px solid ${item.color}30`,
                      fontSize: "0.8rem", padding: "6px 14px"
                    }}>
                      {item.text}
                    </span>
                  ) : (
                    <span style={{ color: "rgba(240,240,255,0.3)", fontSize: "1.2rem" }}>
                      {item.text}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: "80px 40px" }}>
        <div style={{ maxWidth: 700, margin: "0 auto", textAlign: "center" }}>
          <div style={{
            padding: "64px 48px", borderRadius: 32,
            background: "linear-gradient(135deg, rgba(108,99,255,0.12), rgba(0,210,255,0.08))",
            border: "1px solid rgba(108,99,255,0.25)",
            position: "relative", overflow: "hidden"
          }}>
            {/* Glow orbs */}
            <div style={{
              position: "absolute", top: -60, right: -60,
              width: 200, height: 200, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(108,99,255,0.2), transparent)",
              pointerEvents: "none"
            }} />
            <div style={{
              position: "absolute", bottom: -60, left: -60,
              width: 200, height: 200, borderRadius: "50%",
              background: "radial-gradient(circle, rgba(0,210,255,0.15), transparent)",
              pointerEvents: "none"
            }} />

            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{
                width: 64, height: 64, borderRadius: 18,
                background: "linear-gradient(135deg, #6c63ff, #a855f7)",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 24px", fontSize: "1.8rem"
              }}>
                <Brain size={32} color="white" />
              </div>
              <h2 style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: "2.2rem", fontWeight: 800, marginBottom: 16
              }}>
                Ready to Study Smarter?
              </h2>
              <p style={{ color: "rgba(240,240,255,0.6)", marginBottom: 32, fontSize: "1.05rem" }}>
                Join thousands of students who&apos;ve transformed their study sessions with AI.
                100% free, no credit card required.
              </p>
              <Link href="/signup" className="neon-btn" style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                padding: "16px 40px", fontSize: "1.1rem", textDecoration: "none",
                borderRadius: 14
              }}>
                <Sparkles size={20} />
                Start For Free Now
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{
        borderTop: "1px solid rgba(255,255,255,0.05)",
        padding: "32px 40px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexWrap: "wrap", gap: 16
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: "linear-gradient(135deg, #6c63ff, #a855f7)",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <Brain size={14} color="white" />
          </div>
          <span style={{ fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif" }}>
            StudyMind<span style={{ color: "#6c63ff" }}>AI</span>
          </span>
        </div>
        <p style={{ color: "rgba(240,240,255,0.3)", fontSize: "0.85rem" }}>
          © 2024 StudyMindAI. Built with Groq LLaMA 3 + HuggingFace + Supabase.
        </p>
      </footer>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Brain, LayoutDashboard, Upload, BookOpen, Map,
  ClipboardList, MessageCircle, TrendingUp, LogOut,
  Menu, X, FileText, ChevronRight
} from "lucide-react";
import { createClient } from "../../lib/supabase";
import toast from "react-hot-toast";

const NAV_ITEMS = [
  { href: "/dashboard", icon: <LayoutDashboard size={18} />, label: "Dashboard" },
  { href: "/upload", icon: <Upload size={18} />, label: "Upload Docs" },
  { href: "/study/summary", icon: <BookOpen size={18} />, label: "Summary" },
  { href: "/study/flashcards", icon: <FileText size={18} />, label: "Flashcards" },
  { href: "/study/mindmap", icon: <Map size={18} />, label: "Mind Map" },
  { href: "/study/mcq", icon: <ClipboardList size={18} />, label: "MCQ Test" },
  { href: "/exam-trends", icon: <TrendingUp size={18} />, label: "Exam Trends" },
  { href: "/study/theory", icon: <ClipboardList size={18} />, label: "Theory Q&A" },
  { href: "/study/doubt", icon: <MessageCircle size={18} />, label: "Doubt Solver" },
  { href: "/progress", icon: <TrendingUp size={18} />, label: "Progress" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [user, setUser] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) router.push("/login");
      else setUser(session.user);
    });
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
    router.push("/");
  };

  const SIDEBAR_WIDTH = 240;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#05050f" }}>
      {/* Sidebar */}
      <aside style={{
        width: SIDEBAR_WIDTH, flexShrink: 0,
        background: "rgba(10,10,30,0.95)",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        display: "flex", flexDirection: "column",
        position: "fixed", top: 0, bottom: 0, left: 0,
        zIndex: 50, backdropFilter: "blur(20px)",
      }}>
        {/* Logo */}
        <div style={{ padding: "24px 20px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: "linear-gradient(135deg, #6c63ff, #a855f7)",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}>
              <Brain size={20} color="white" />
            </div>
            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: "1.1rem", color: "#f0f0ff" }}>
              StudyMind<span style={{ color: "#6c63ff" }}>AI</span>
            </span>
          </Link>
        </div>

        {/* Nav items */}
        <nav style={{ flex: 1, padding: "16px 12px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
          {NAV_ITEMS.map(item => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sidebar-link ${isActive ? "active" : ""}`}
              >
                {item.icon}
                <span>{item.label}</span>
                {isActive && <ChevronRight size={14} style={{ marginLeft: "auto", color: "#6c63ff" }} />}
              </Link>
            );
          })}
        </nav>

        {/* User info */}
        <div style={{ padding: "16px 12px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          {user && (
            <div style={{ marginBottom: 12, padding: "10px 14px", borderRadius: 10, background: "rgba(108,99,255,0.06)", border: "1px solid rgba(108,99,255,0.1)" }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 600, color: "#f0f0ff", marginBottom: 2 }}>
                {user.user_metadata?.full_name || "Student"}
              </div>
              <div style={{ fontSize: "0.72rem", color: "rgba(240,240,255,0.4)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user.email}
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10,
              padding: "10px 14px", borderRadius: 10,
              background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.15)",
              color: "#ef4444", cursor: "pointer", fontSize: "0.875rem", fontWeight: 500
            }}
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ marginLeft: SIDEBAR_WIDTH, flex: 1, overflow: "auto" }}>
        {children}
      </main>
    </div>
  );
}

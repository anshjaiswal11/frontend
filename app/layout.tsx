import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "StudyMind AI — Intelligent Study Companion",
  description:
    "Upload your study materials. Get AI-powered summaries, flashcards, mind maps, MCQ tests, and a 24/7 doubt solver. Study smarter, not harder.",
  keywords: "AI study, study companion, flashcards, MCQ, mind map, doubt solver, RAG, LLaMA",
  openGraph: {
    title: "StudyMind AI — Intelligent Study Companion",
    description: "The world's most intelligent study companion powered by AI",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "rgba(10,10,30,0.95)",
              border: "1px solid rgba(108,99,255,0.3)",
              color: "#f0f0ff",
              backdropFilter: "blur(20px)",
              borderRadius: "12px",
            },
          }}
        />
      </body>
    </html>
  );
}

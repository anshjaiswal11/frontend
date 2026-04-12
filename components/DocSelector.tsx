"use client";
import { useStudyStore } from "../lib/store";
import { documentsApi } from "../lib/api";
import { useEffect } from "react";

export default function DocSelector() {
  const { documents, selectedDocIds, toggleDocSelection, selectAllDocs, clearSelection, setDocuments } = useStudyStore();

  useEffect(() => {
    if (documents.length === 0) {
      documentsApi.list().then((res: any) => setDocuments(res.documents || []));
    }
  }, []);

  if (documents.length === 0) return (
    <div style={{
      marginBottom: 20, padding: "12px 16px", borderRadius: 12,
      background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)",
      color: "rgba(245,158,11,0.8)", fontSize: "0.875rem"
    }}>
      No documents found. <a href="/upload" style={{ color: "#f59e0b", fontWeight: 600 }}>Upload some first →</a>
    </div>
  );

  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "rgba(240,240,255,0.7)" }}>
          Study from:
        </span>
        <button onClick={selectAllDocs} style={{
          padding: "4px 12px", borderRadius: 8, fontSize: "0.75rem",
          background: "rgba(108,99,255,0.1)", border: "1px solid rgba(108,99,255,0.2)",
          color: "#6c63ff", cursor: "pointer"
        }}>All</button>
        <button onClick={clearSelection} style={{
          padding: "4px 12px", borderRadius: 8, fontSize: "0.75rem",
          background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
          color: "rgba(240,240,255,0.5)", cursor: "pointer"
        }}>Clear</button>
        <span style={{ fontSize: "0.75rem", color: "rgba(240,240,255,0.4)" }}>
          {selectedDocIds.length} selected
        </span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {documents.map((doc: any) => {
          const selected = selectedDocIds.includes(doc.id);
          return (
            <button
              key={doc.id}
              onClick={() => toggleDocSelection(doc.id)}
              style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "6px 14px", borderRadius: 10, cursor: "pointer", fontSize: "0.82rem",
                fontWeight: selected ? 600 : 400,
                background: selected ? "rgba(108,99,255,0.15)" : "rgba(255,255,255,0.04)",
                border: selected ? "1px solid rgba(108,99,255,0.4)" : "1px solid rgba(255,255,255,0.08)",
                color: selected ? "#a89cff" : "rgba(240,240,255,0.6)",
                transition: "all 0.2s"
              }}
            >
              <span>{doc.file_type === "pdf" ? "📄" : doc.file_type === "pptx" ? "📊" : "📝"}</span>
              <span style={{ maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {doc.name.replace(/\.[^.]+$/, "")}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

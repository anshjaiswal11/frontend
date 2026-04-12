"use client";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2, ArrowRight } from "lucide-react";
import { documentsApi } from "../../lib/api";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

interface FileItem {
  file: File;
  status: "pending" | "uploading" | "done" | "error";
  result?: any;
  error?: string;
}

export default function UploadPage() {
  const [fileItems, setFileItems] = useState<FileItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const router = useRouter();

  const onDrop = useCallback((accepted: File[]) => {
    const newItems: FileItem[] = accepted.map(f => ({ file: f, status: "pending" }));
    setFileItems(prev => [...prev, ...newItems]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.presentationml.presentation": [".pptx"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    maxSize: 30 * 1024 * 1024,
    multiple: true,
  });

  const removeFile = (idx: number) => {
    setFileItems(prev => prev.filter((_, i) => i !== idx));
  };

  const handleUpload = async () => {
    if (fileItems.length === 0) return;
    const pending = fileItems.filter(f => f.status === "pending");
    if (pending.length === 0) return;

    setUploading(true);
    setFileItems(prev => prev.map(f => f.status === "pending" ? { ...f, status: "uploading" } : f));

    try {
      const files = pending.map(f => f.file);
      const res: any = await documentsApi.upload(files);
      const results: any[] = res.results || [];

      setFileItems(prev => {
        const updated = [...prev];
        let ri = 0;
        return updated.map(item => {
          if (item.status === "uploading") {
            const r = results[ri++];
            if (r?.error) return { ...item, status: "error", error: r.error };
            return { ...item, status: "done", result: r };
          }
          return item;
        });
      });

      const successCount = results.filter(r => !r.error).length;
      toast.success(`${successCount} document${successCount > 1 ? "s" : ""} uploaded successfully!`);
    } catch (e: any) {
      setFileItems(prev => prev.map(f => f.status === "uploading" ? { ...f, status: "error", error: "Upload failed" } : f));
      toast.error("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const allDone = fileItems.length > 0 && fileItems.every(f => f.status === "done" || f.status === "error");
  const hasPending = fileItems.some(f => f.status === "pending");

  const getFileIcon = (name: string) => {
    const ext = name.split(".").pop()?.toLowerCase();
    if (ext === "pdf") return "📄";
    if (ext === "pptx" || ext === "ppt") return "📊";
    return "📝";
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  return (
    <div style={{ padding: "32px 36px", maxWidth: 800 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1.8rem", fontWeight: 700, marginBottom: 8 }}>
          Upload Study Material
        </h1>
        <p style={{ color: "rgba(240,240,255,0.5)", fontSize: "0.9rem" }}>
          Upload PDF, PowerPoint, or Word documents. The AI will extract, embed, and index everything automatically.
        </p>
      </div>

      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={isDragActive ? "dropzone-active" : ""}
        style={{
          border: "2px dashed rgba(108,99,255,0.3)",
          borderRadius: 20, padding: "48px 32px",
          textAlign: "center", cursor: "pointer",
          background: isDragActive ? "rgba(108,99,255,0.08)" : "rgba(255,255,255,0.02)",
          transition: "all 0.3s ease", marginBottom: 24
        }}
      >
        <input {...getInputProps()} />
        <div style={{
          width: 72, height: 72, borderRadius: 20,
          background: "linear-gradient(135deg, rgba(108,99,255,0.2), rgba(168,85,247,0.2))",
          border: "1px solid rgba(108,99,255,0.3)",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 20px"
        }}>
          <Upload size={32} color="#6c63ff" />
        </div>
        <h3 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: 8 }}>
          {isDragActive ? "Drop your files here!" : "Drag & drop your files"}
        </h3>
        <p style={{ color: "rgba(240,240,255,0.45)", fontSize: "0.875rem", marginBottom: 16 }}>
          or click to browse your device
        </p>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
          {["PDF", "PPTX", "DOCX"].map(t => (
            <span key={t} className="badge badge-primary" style={{ fontSize: "0.75rem" }}>{t}</span>
          ))}
          <span className="badge" style={{ fontSize: "0.75rem", background: "rgba(255,255,255,0.05)", color: "rgba(240,240,255,0.5)", border: "1px solid rgba(255,255,255,0.1)" }}>
            Max 30MB each
          </span>
        </div>
      </div>

      {/* File list */}
      {fileItems.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {fileItems.map((item, idx) => (
              <div key={idx} className="glass" style={{
                padding: "14px 18px", borderRadius: 14,
                display: "flex", alignItems: "center", gap: 14,
                border: item.status === "done"
                  ? "1px solid rgba(16,185,129,0.25)"
                  : item.status === "error"
                  ? "1px solid rgba(239,68,68,0.25)"
                  : "1px solid rgba(255,255,255,0.06)"
              }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: "rgba(108,99,255,0.1)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem", flexShrink: 0
                }}>
                  {getFileIcon(item.file.name)}
                </div>

                <div style={{ flex: 1, overflow: "hidden" }}>
                  <div style={{ fontWeight: 600, fontSize: "0.875rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {item.file.name}
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "rgba(240,240,255,0.4)", marginTop: 2 }}>
                    {formatSize(item.file.size)}
                    {item.result && ` · ${item.result.page_count} pages · ${item.result.chunk_count} chunks indexed`}
                    {item.error && ` · Error: ${item.error}`}
                  </div>
                </div>

                <div style={{ flexShrink: 0 }}>
                  {item.status === "pending" && (
                    <button onClick={() => removeFile(idx)} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(240,240,255,0.3)", display: "flex" }}>
                      <X size={18} />
                    </button>
                  )}
                  {item.status === "uploading" && <Loader2 size={20} color="#6c63ff" style={{ animation: "spin-slow 1s linear infinite" }} />}
                  {item.status === "done" && <CheckCircle size={20} color="#10b981" />}
                  {item.status === "error" && <AlertCircle size={20} color="#ef4444" />}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {hasPending && !uploading && (
          <button onClick={handleUpload} className="neon-btn" style={{
            padding: "13px 28px", fontSize: "0.95rem",
            display: "flex", alignItems: "center", gap: 8
          }}>
            <Upload size={18} />
            Upload {fileItems.filter(f => f.status === "pending").length} File{fileItems.filter(f => f.status === "pending").length > 1 ? "s" : ""}
          </button>
        )}

        {uploading && (
          <button disabled className="neon-btn" style={{ padding: "13px 28px", fontSize: "0.95rem", opacity: 0.7, display: "flex", alignItems: "center", gap: 8 }}>
            <Loader2 size={18} style={{ animation: "spin-slow 1s linear infinite" }} />
            Processing... (AI is embedding your content)
          </button>
        )}

        {allDone && fileItems.some(f => f.status === "done") && (
          <button
            onClick={() => router.push("/dashboard")}
            style={{
              padding: "13px 28px", fontSize: "0.95rem", borderRadius: 12,
              border: "1px solid rgba(16,185,129,0.3)", background: "rgba(16,185,129,0.1)",
              color: "#10b981", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, fontWeight: 600
            }}
          >
            Go to Dashboard <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}

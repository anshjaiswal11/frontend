import axios from "axios";
import { createClient } from "./supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function getAuthToken(): Promise<string | null> {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token || null;
}

async function apiRequest<T>(
  method: "get" | "post" | "delete",
  path: string,
  data?: unknown
): Promise<T> {
  const token = await getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await axios({
    method,
    url: `${API_URL}${path}`,
    data,
    headers,
  });
  return res.data;
}

// ─── Documents ───
export const documentsApi = {
  upload: async (files: File[]) => {
    const token = await getAuthToken();
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));
    const res = await axios.post(`${API_URL}/api/documents/upload`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  },
  list: () => apiRequest<{ documents: Document[] }>("get", "/api/documents/"),
  delete: (id: string) => apiRequest("delete", `/api/documents/${id}`),
};

// ─── Study ───
export const studyApi = {
  summary: (document_ids: string[], topic?: string) =>
    apiRequest("post", "/api/study/summary", { document_ids, topic }),
  flashcards: (document_ids: string[], topic?: string) =>
    apiRequest("post", "/api/study/flashcards", { document_ids, topic }),
  mindmap: (document_ids: string[]) =>
    apiRequest("post", "/api/study/mindmap", { document_ids }),
  mcq: (document_ids: string[], count = 10, difficulty = "medium") =>
    apiRequest("post", "/api/study/mcq", { document_ids, count, difficulty }),
  theory: (document_ids: string[], topic?: string) =>
    apiRequest("post", "/api/study/theory", { document_ids, topic }),
};

// ─── Doubt (SSE streaming) ───
export async function askDoubt(
  question: string,
  document_ids: string[],
  onToken: (token: string) => void,
  onDone: () => void
) {
  const token = await getAuthToken();
  const res = await fetch(`${API_URL}/api/doubt/ask`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ question, document_ids }),
  });

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    const lines = decoder.decode(value).split("\n");
    for (const line of lines) {
      if (line.startsWith("data: ")) {
        try {
          const parsed = JSON.parse(line.slice(6));
          if (parsed.done) {
            onDone();
            return;
          }
          if (parsed.token) onToken(parsed.token);
        } catch {}
      }
    }
  }
  onDone();
}

// ─── Progress ───
export const progressApi = {
  save: (data: {
    document_ids: string[];
    test_type: string;
    score: number;
    total: number;
    results: unknown[];
  }) => apiRequest("post", "/api/progress/save", data),
  getTutor: () => apiRequest("get", "/api/progress/tutor"),
  getStats: () => apiRequest("get", "/api/progress/stats"),
};

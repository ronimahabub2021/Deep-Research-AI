export const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export type Style = "apa" | "ieee";
export type Task = { name: string; status: string; detail: string };
export type Status = { id: number; topic: string; status: string; stage: string; error: string | null; tasks: Task[] };
export type HistoryItem = { id: number; topic: string; status: string; created: string };
export type Source = {
  n: number; kind: string; title: string; authors: string; year: string;
  venue: string; url: string; doi: string; abstract: string;
};

export const STAGES: [string, string][] = [
  ["planning", "Research planning"],
  ["web_search", "Web search"],
  ["academic_search", "Academic search (OpenAlex, Crossref, arXiv)"],
  ["extraction", "Content extraction"],
  ["validation", "Source validation"],
  ["analysis", "Evidence analysis"],
  ["report", "Report generation"],
  ["citation_check", "Citation validation"],
];

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  let r: Response;
  try {
    r = await fetch(API + path, { cache: "no-store", ...init });
  } catch {
    throw new Error(`Cannot reach the backend at ${API}. Is start-backend.bat running?`);
  }
  if (!r.ok) {
    let m = r.statusText;
    try {
      const j = await r.json();
      m = typeof j.detail === "string" ? j.detail : JSON.stringify(j.detail);
    } catch {}
    throw new Error(m);
  }
  return r.json();
}

export const startResearch = (topic: string) =>
  req<{ id: number; status: string }>("/api/research/start", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic }),
  });
export const getStatus = (id: string | number) => req<Status>(`/api/research/${id}/status`);
export const getReport = (id: string | number, style: Style) =>
  req<{ markdown: string }>(`/api/research/${id}/report?style=${style}`);
export const getSources = (id: string | number) => req<Source[]>(`/api/research/${id}/sources`);
export const getHistory = () => req<HistoryItem[]>("/api/research/history");
export const getHealth = () => req<{ status: string }>("/health");
export const exportUrl = (id: string | number, fmt: "pdf" | "docx" | "md", style: Style) =>
  `${API}/api/research/${id}/export/${fmt}?style=${style}`;

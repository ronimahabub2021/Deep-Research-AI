"use client";
import { Download } from "lucide-react";
import { exportUrl, type Style } from "@/lib/api";

export function ExportButtons({ id, style }: { id: string | number; style: Style }) {
  return (
    <div className="flex flex-wrap gap-2">
      {(["pdf", "docx", "md"] as const).map((f) => (
        <a key={f} href={exportUrl(id, f, style)} className="btn-ghost" download>
          <Download size={16} /> {f === "md" ? "Markdown" : f.toUpperCase()}
        </a>
      ))}
    </div>
  );
}

export function StyleToggle({ style, onChange }: { style: Style; onChange: (s: Style) => void }) {
  return (
    <div className="inline-flex rounded-lg border border-zinc-300 p-0.5 text-sm dark:border-zinc-700" role="group" aria-label="Citation style">
      {(["apa", "ieee"] as const).map((s) => (
        <button
          key={s}
          onClick={() => onChange(s)}
          className={`rounded-md px-3 py-1 ${style === s ? "bg-indigo-600 text-white" : ""}`}
        >
          {s.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { getReport } from "@/lib/api";
import { useCitationStyle } from "@/lib/hooks";
import { ExportButtons, StyleToggle } from "@/components/Export";

export default function ReportViewer() {
  const { id } = useParams<{ id: string }>();
  const [style, setStyle] = useCitationStyle();
  const [md, setMd] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    setErr("");
    getReport(id, style).then((r) => setMd(r.markdown)).catch((e) => setErr(e.message));
  }, [id, style]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/research/${id}/results`} className="text-sm text-indigo-500">← Results</Link>
        <StyleToggle style={style} onChange={setStyle} />
      </div>
      <ExportButtons id={id} style={style} />
      {err && <p className="card border-red-500/50 text-sm text-red-500">{err}</p>}
      {md && (
        <article className="card md !p-6 md:!p-8">
          <ReactMarkdown>{md}</ReactMarkdown>
        </article>
      )}
    </div>
  );
}

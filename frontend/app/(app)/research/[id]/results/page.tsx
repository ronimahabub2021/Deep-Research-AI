"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { getReport, getSources } from "@/lib/api";
import { useCitationStyle } from "@/lib/hooks";
import { ExportButtons } from "@/components/Export";

export default function Results() {
  const { id } = useParams<{ id: string }>();
  const [style] = useCitationStyle();
  const [md, setMd] = useState("");
  const [nSources, setN] = useState(0);
  const [err, setErr] = useState("");

  useEffect(() => {
    getReport(id, "apa").then((r) => setMd(r.markdown)).catch((e) => setErr(e.message));
    getSources(id).then((s) => setN(s.length)).catch(() => {});
  }, [id]);

  const title = md.match(/^# (.+)$/m)?.[1] || "";
  const summary = md.split(/^## /m).find((s) => s.startsWith("Executive Summary"))?.replace("Executive Summary", "") || "";

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Research results</h1>
      {err && (
        <p className="card border-red-500/50 text-sm text-red-500">
          {err} <Link href={`/research/${id}`} className="underline">View progress</Link>
        </p>
      )}
      {md && (
        <>
          <div className="card">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-zinc-500">{nSources} sources used</p>
            <div className="md mt-3"><ReactMarkdown>{summary.trim()}</ReactMarkdown></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/research/${id}/report`} className="btn">Read full report</Link>
            <Link href={`/research/${id}/sources`} className="btn-ghost">Sources and references</Link>
          </div>
          <div>
            <p className="mb-2 text-sm text-zinc-500">Download ({style.toUpperCase()} citations, change in Settings)</p>
            <ExportButtons id={id} style={style} />
          </div>
        </>
      )}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { getSources, type Source } from "@/lib/api";

export default function Sources() {
  const { id } = useParams<{ id: string }>();
  const [items, setItems] = useState<Source[] | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    getSources(id).then(setItems).catch((e) => setErr(e.message));
  }, [id]);

  return (
    <div className="space-y-4">
      <Link href={`/research/${id}/results`} className="text-sm text-indigo-500">← Results</Link>
      <h1 className="text-2xl font-bold">Sources and references</h1>
      {err && <p className="card border-red-500/50 text-sm text-red-500">{err}</p>}
      {items && !items.length && <p className="text-sm text-zinc-500">No sources were saved for this research.</p>}
      <ul className="space-y-3">
        {items?.map((s) => {
          const href = s.doi ? `https://doi.org/${s.doi}` : s.url;
          return (
            <li key={s.n} className="card !p-4">
              <div className="flex items-start gap-3">
                <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-sm font-medium text-indigo-500">[{s.n}]</span>
                <div className="min-w-0">
                  <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1 font-medium hover:text-indigo-500">
                    <span>{s.title}</span> <ExternalLink size={14} className="mt-1 shrink-0" />
                  </a>
                  <p className="mt-1 text-xs text-zinc-500">
                    {s.kind === "academic" ? "Academic" : "Web"}
                    {s.authors && ` · ${s.authors}`}
                    {s.year && ` · ${s.year}`}
                    {s.venue && ` · ${s.venue}`}
                  </p>
                  {s.abstract && <p className="mt-2 line-clamp-3 text-sm text-zinc-600 dark:text-zinc-400">{s.abstract}</p>}
                  <p className="mt-1 break-all text-xs text-zinc-500">{href}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

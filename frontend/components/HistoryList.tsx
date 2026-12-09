"use client";
import Link from "next/link";
import type { HistoryItem } from "@/lib/api";
import StatusBadge from "./StatusBadge";

export default function HistoryList({ items }: { items: HistoryItem[] }) {
  if (!items.length) return <p className="text-sm text-zinc-500">No research yet. Start your first one from New Research.</p>;
  return (
    <ul className="space-y-2">
      {items.map((h) => (
        <li key={h.id}>
          <Link
            href={h.status === "complete" ? `/research/${h.id}/results` : `/research/${h.id}`}
            className="card flex items-center justify-between gap-3 !p-4 transition hover:border-indigo-500"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{h.topic}</p>
              <p className="text-xs text-zinc-500">#{h.id} · {new Date(h.created + "Z").toLocaleString()}</p>
            </div>
            <StatusBadge status={h.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

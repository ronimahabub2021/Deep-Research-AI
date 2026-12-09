"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getHistory, type HistoryItem } from "@/lib/api";
import HistoryList from "@/components/HistoryList";

export default function Dashboard() {
  const [items, setItems] = useState<HistoryItem[] | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    getHistory().then(setItems).catch((e) => setErr(e.message));
  }, []);
  const count = (s: string) => (items || []).filter((i) => i.status === s).length;
  const stats = [
    ["Total", items?.length ?? 0],
    ["Completed", count("complete")],
    ["In progress", count("running") + count("queued")],
    ["Failed", count("failed")],
  ];
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Link href="/new" className="btn">New research</Link>
      </div>
      {err && <p className="card border-red-500/50 text-sm text-red-500">{err}</p>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(([l, v]) => (
          <div key={l} className="card !p-4">
            <p className="text-sm text-zinc-500">{l}</p>
            <p className="text-3xl font-bold">{v}</p>
          </div>
        ))}
      </div>
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Recent research</h2>
          <Link href="/history" className="text-sm text-indigo-500">View all</Link>
        </div>
        {items ? <HistoryList items={items.slice(0, 5)} /> : !err && <p className="text-sm text-zinc-500">Loading…</p>}
      </section>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { getHistory, type HistoryItem } from "@/lib/api";
import HistoryList from "@/components/HistoryList";

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[] | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    getHistory().then(setItems).catch((e) => setErr(e.message));
  }, []);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Research history</h1>
      {err && <p className="card border-red-500/50 text-sm text-red-500">{err}</p>}
      {items ? <HistoryList items={items} /> : !err && <p className="text-sm text-zinc-500">Loading…</p>}
    </div>
  );
}

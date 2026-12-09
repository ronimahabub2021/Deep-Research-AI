"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { startResearch } from "@/lib/api";

const EXAMPLE = "The Impact of Artificial Intelligence on the Future of Education in Bangladesh";

export default function NewResearch() {
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const valid = topic.trim().length >= 10 && topic.trim().length <= 300;

  async function submit() {
    setBusy(true);
    setErr("");
    try {
      const { id } = await startResearch(topic.trim());
      router.push(`/research/${id}`);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">New research</h1>
      <div className="card space-y-3">
        <label className="text-sm font-medium" htmlFor="topic">Research topic (10 to 300 characters)</label>
        <textarea
          id="topic"
          rows={4}
          maxLength={300}
          className="input resize-none"
          placeholder="e.g. effects of remote work on productivity"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button className="text-sm text-indigo-500" onClick={() => setTopic(EXAMPLE)} type="button">Use sample topic</button>
          <span className="text-xs text-zinc-500">{topic.trim().length}/300</span>
        </div>
        {err && <p className="text-sm text-red-500">{err}</p>}
        <button className="btn" disabled={!valid || busy} onClick={submit}>
          {busy && <Loader2 size={16} className="animate-spin" />} Start research
        </button>
      </div>
      <p className="text-sm text-zinc-500">
        A run searches the web and academic databases and calls the AI model, so it can take several minutes.
      </p>
    </div>
  );
}

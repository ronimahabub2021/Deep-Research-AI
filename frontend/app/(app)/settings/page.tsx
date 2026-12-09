"use client";
import { useState } from "react";
import { API, getHealth } from "@/lib/api";
import { useCitationStyle } from "@/lib/hooks";
import { StyleToggle } from "@/components/Export";
import ThemeToggle from "@/components/ThemeToggle";

export default function SettingsPage() {
  const [style, setStyle] = useCitationStyle();
  const [health, setHealth] = useState<{ ok: boolean; msg: string } | null>(null);

  async function check() {
    setHealth(null);
    try {
      const h = await getHealth();
      setHealth({ ok: h.status === "ok", msg: `Backend reachable (${h.status})` });
    } catch (e) {
      setHealth({ ok: false, msg: (e as Error).message });
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Settings</h1>
      <div className="card space-y-2">
        <h2 className="font-semibold">Appearance</h2>
        <ThemeToggle />
      </div>
      <div className="card space-y-2">
        <h2 className="font-semibold">Default citation style</h2>
        <p className="text-sm text-zinc-500">Used for the report viewer and downloads.</p>
        <StyleToggle style={style} onChange={setStyle} />
      </div>
      <div className="card space-y-2">
        <h2 className="font-semibold">Backend connection</h2>
        <p className="break-all text-sm text-zinc-500">API URL: {API} (set NEXT_PUBLIC_API_URL in frontend/.env.local)</p>
        <button className="btn" onClick={check}>Test connection</button>
        {health && <p className={`text-sm ${health.ok ? "text-emerald-500" : "text-red-500"}`}>{health.msg}</p>}
      </div>
      <div className="card space-y-1">
        <h2 className="font-semibold">AI model and API key</h2>
        <p className="text-sm text-zinc-500">
          The OpenRouter key and model are server-side secrets. Set OPENROUTER_API_KEY and OPENROUTER_MODEL in the
          project .env file and restart the backend. They are never sent to this page.
        </p>
      </div>
    </div>
  );
}

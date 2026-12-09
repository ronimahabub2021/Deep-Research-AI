"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Circle, Loader2 } from "lucide-react";
import { getStatus, STAGES, type Status } from "@/lib/api";

export default function Progress() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [st, setSt] = useState<Status | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      try {
        const s = await getStatus(id);
        if (stop) return;
        setSt(s);
        setErr("");
        if (s.status === "complete") return router.replace(`/research/${id}/results`);
        if (s.status === "failed") return;
      } catch (e) {
        if (!stop) setErr((e as Error).message);
      }
      timer = setTimeout(tick, 2000);
    };
    tick();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [id, router]);

  const task = (name: string) => st?.tasks.find((t) => t.name === name);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Research progress</h1>
        {st && <p className="mt-1 text-zinc-600 dark:text-zinc-400">{st.topic}</p>}
      </div>
      {err && <p className="card border-red-500/50 text-sm text-red-500">{err}</p>}
      {st?.status === "failed" && (
        <div className="card flex gap-3 border-red-500/50">
          <AlertCircle className="shrink-0 text-red-500" />
          <div>
            <p className="font-medium text-red-500">Research failed at: {st.stage}</p>
            <p className="mt-1 break-words text-sm">{st.error}</p>
            <Link href="/new" className="btn mt-3">Try again</Link>
          </div>
        </div>
      )}
      <ol className="card space-y-4">
        {STAGES.map(([name, label]) => {
          const t = task(name);
          const state = t?.status || "pending";
          return (
            <li key={name} className="flex gap-3">
              <span className="mt-0.5">
                {state === "done" ? <CheckCircle2 className="text-emerald-500" size={20} /> :
                 state === "running" ? <Loader2 className="animate-spin text-indigo-500" size={20} /> :
                 state === "failed" ? <AlertCircle className="text-red-500" size={20} /> :
                 <Circle className="text-zinc-400" size={20} />}
              </span>
              <div className="min-w-0">
                <p className={state === "pending" ? "text-zinc-500" : "font-medium"}>{label}</p>
                {t?.detail && <p className="break-words text-sm text-zinc-500">{t.detail}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

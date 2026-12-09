const COLORS: Record<string, string> = {
  complete: "bg-emerald-500/15 text-emerald-500",
  done: "bg-emerald-500/15 text-emerald-500",
  running: "bg-indigo-500/15 text-indigo-400",
  failed: "bg-red-500/15 text-red-500",
  queued: "bg-zinc-500/15 text-zinc-500",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${COLORS[status] || COLORS.queued}`}>
      {status}
    </span>
  );
}

import Link from "next/link";
import { BookOpenCheck, FileDown, GitCompare, Network, Search, Telescope } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

const FEATURES = [
  { Icon: Network, t: "Planned research", d: "Your topic is broken into research questions before any searching starts." },
  { Icon: Search, t: "Web and academic search", d: "DuckDuckGo, OpenAlex, Crossref and arXiv, with duplicate sources removed." },
  { Icon: GitCompare, t: "Evidence analysis", d: "Findings are compared, with contradictions and evidence gaps called out." },
  { Icon: BookOpenCheck, t: "Verifiable citations", d: "References are built from retrieved source metadata, never invented. APA and IEEE." },
  { Icon: FileDown, t: "Export anywhere", d: "Download the finished report as PDF, DOCX or Markdown." },
];

export default function Landing() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <header className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-lg font-semibold"><Telescope className="text-indigo-500" /> Deep Research AI</span>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/dashboard" className="btn-ghost">Dashboard</Link>
        </div>
      </header>
      <section className="py-20 text-center md:py-28">
        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
          Research any topic, with sources you can check.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
          Give Deep Research AI a topic. It plans the research, searches the web and academic databases, analyses the
          evidence and writes a cited report.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/new" className="btn !px-6 !py-3">Start a new research</Link>
          <Link href="/about" className="btn-ghost !px-6 !py-3">How it works</Link>
        </div>
      </section>
      <section className="grid gap-4 pb-16 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ Icon, t, d }) => (
          <div key={t} className="card">
            <Icon className="mb-3 text-indigo-500" size={22} />
            <h3 className="font-semibold">{t}</h3>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

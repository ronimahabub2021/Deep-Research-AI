"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Info, LayoutDashboard, History, Plus, Settings, Telescope } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const NAV = [
  { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/new", label: "New Research", Icon: Plus },
  { href: "/history", label: "History", Icon: History },
  { href: "/settings", label: "Settings", Icon: Settings },
  { href: "/about", label: "About", Icon: Info },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-zinc-200 dark:border-zinc-800 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-4 py-3 md:block md:px-5 md:py-5">
          <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
            <Telescope className="text-indigo-500" size={22} /> Deep Research AI
          </Link>
          <div className="md:mt-6 md:hidden"><ThemeToggle /></div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {NAV.map(({ href, label, Icon }) => {
            const active = path === href || (href === "/history" && path.startsWith("/research"));
            return (
              <Link
                key={href}
                href={href}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                  active ? "bg-indigo-600/10 font-medium text-indigo-500" : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
                }`}
              >
                <Icon size={16} /> {label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden px-5 pt-6 md:block"><ThemeToggle /></div>
      </aside>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 md:px-8">{children}</main>
    </div>
  );
}

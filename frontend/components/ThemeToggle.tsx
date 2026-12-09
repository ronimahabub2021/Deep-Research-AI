"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(true);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    setDark(next);
  };
  return (
    <button onClick={toggle} className="btn-ghost !px-3" aria-label="Toggle light/dark theme">
      {dark ? <Sun size={16} /> : <Moon size={16} />}
      <span className="hidden md:inline">{dark ? "Light" : "Dark"} mode</span>
    </button>
  );
}

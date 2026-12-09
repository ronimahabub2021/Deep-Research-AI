"use client";
import { useEffect, useState } from "react";
import type { Style } from "./api";

export function useCitationStyle() {
  const [style, setStyle] = useState<Style>("apa");
  useEffect(() => {
    const v = localStorage.getItem("citationStyle");
    if (v === "apa" || v === "ieee") setStyle(v);
  }, []);
  const set = (v: Style) => {
    setStyle(v);
    localStorage.setItem("citationStyle", v);
  };
  return [style, set] as const;
}

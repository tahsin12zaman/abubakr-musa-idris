"use client";

import { useEffect } from "react";

type Theme = "dark" | "light";

export function ThemeToggle() {
  useEffect(() => {
    const saved = window.localStorage.getItem("site-theme") as Theme | null;
    const initial =
      saved ??
      (window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark");
    document.documentElement.dataset.theme = initial;
  }, []);

  const toggleTheme = () => {
    const current = document.documentElement.dataset.theme as Theme | undefined;
    const next = current === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("site-theme", next);
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="theme-toggle pressable"
      aria-label="Toggle colour theme"
      title="Toggle colour theme"
    >
      <span className="theme-icon-light" aria-hidden="true">☼</span>
      <span className="theme-icon-dark" aria-hidden="true">☾</span>
    </button>
  );
}

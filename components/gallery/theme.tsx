"use client";

import { createContext, useContext, useEffect, useState } from "react";

import { irisFrom } from "@prism/react";

type Theme = "light" | "dark";

type ThemeContextValue = {
  theme: Theme;
  ready: boolean;
  /** Pass the control that was pressed and the new theme opens out of it. */
  toggle: (origin: Element) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "cairn.theme.v1";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const next: Theme =
      stored === "dark" || stored === "light"
        ? stored
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    document.documentElement.classList.toggle("dark", next === "dark");
    setTheme(next);
    setReady(true);
  }, []);

  const toggle = (origin: Element) => {
    const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
    window.localStorage.setItem(STORAGE_KEY, next);
    irisFrom(origin, () => {
      document.documentElement.classList.toggle("dark", next === "dark");
      setTheme(next);
      setReady(true);
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, ready, toggle }}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return value;
}

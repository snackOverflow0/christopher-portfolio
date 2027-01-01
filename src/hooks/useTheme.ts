import { useEffect, useState } from "react";

// GitHub-style appearance: follow the system, or lock to light or dark.
export type ThemeMode = "auto" | "light" | "dark";
export type Theme = "light" | "dark";

const KEY = "color-mode";
const META: Record<Theme, string> = { light: "#f6f8fa", dark: "#010409" };

function readMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "auto" || saved === "light" || saved === "dark") return saved;
  } catch {
    // Storage can be blocked (private mode); fall back to auto.
  }
  return "auto";
}

const query = () => window.matchMedia("(prefers-color-scheme: dark)");

export default function useTheme() {
  const [mode, setModeState] = useState<ThemeMode>(readMode);
  const [systemDark, setSystemDark] = useState(() => query().matches);

  useEffect(() => {
    const mq = query();
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const theme: Theme = mode === "auto" ? (systemDark ? "dark" : "light") : mode;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    // index.html has one tag for light systems and one for dark; a locked theme needs both to match.
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", META[theme]));
  }, [theme]);

  const setMode = (next: ThemeMode) => {
    setModeState(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Ignore: the choice just won't be remembered.
    }
  };

  return { mode, theme, setMode };
}

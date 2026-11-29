import { useEffect, useState } from "react";

// "auto" follows the visitor's own clock. The others lock the sky to one look.
export type SkyMode = "auto" | "day" | "dusk" | "night";
export type SkyPhase = "day" | "dusk" | "night";

const KEY = "sky-mode";
const THEME_COLORS: Record<SkyPhase, string> = { day: "#2e68a0", dusk: "#4a4f7d", night: "#070b16" };

/** 6 AM–5 PM is day, 5–7 PM is sunset, everything else is night. */
export function phaseForHour(hour: number): SkyPhase {
  if (hour >= 6 && hour < 17) return "day";
  if (hour >= 17 && hour < 19) return "dusk";
  return "night";
}

function readMode(): SkyMode {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "auto" || saved === "day" || saved === "dusk" || saved === "night") return saved;
  } catch {
    // Storage can be blocked (private mode); fall back to auto.
  }
  return "auto";
}

export default function useSky() {
  const [mode, setModeState] = useState<SkyMode>(readMode);
  const [hour, setHour] = useState(() => new Date().getHours());

  // Re-check the clock every minute so the sky changes on its own.
  useEffect(() => {
    const id = window.setInterval(() => setHour(new Date().getHours()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const phase: SkyPhase = mode === "auto" ? phaseForHour(hour) : mode;

  // Night uses the dark color tokens; day and sunset use the light ones.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.sky = phase;
    root.dataset.theme = phase === "night" ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[phase]);
  }, [phase]);

  const setMode = (next: SkyMode) => {
    setModeState(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Ignore: the choice just won't be remembered.
    }
  };

  return { mode, phase, setMode };
}

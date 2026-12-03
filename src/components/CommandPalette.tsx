import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { goToSection } from "../router";
import {
  ArrowRight,
  Briefcase,
  Clock,
  Copy,
  CornerDownLeft,
  FileText,
  FolderGit2,
  GraduationCap,
  Heart,
  Layers,
  Mail,
  Moon,
  Search,
  Server,
  Sun,
  Sunset,
  Users,
  type LucideIcon, MessageCircle } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import type { IconType } from "react-icons";
import { profile } from "../data/portfolio";
import type { SkyMode } from "../hooks/useSky";
import { toast } from "./Toaster";

interface Action { id: string; group: string; label: string; hint?: string; icon: LucideIcon | IconType; run: () => void }

// Opens the palette from anywhere: openPalette()
export function openPalette() {
  window.dispatchEvent(new Event("open-palette"));
}

const go = goToSection;

export default function CommandPalette({ onMode }: { onMode: (m: SkyMode) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const actions = useMemo<Action[]>(() => {
    const list: Action[] = [
      { id: "experience", group: "Go to", label: "Experience", icon: Briefcase, run: () => go("#experience") },
      { id: "projects", group: "Go to", label: "Projects", icon: FolderGit2, run: () => go("#projects") },
      { id: "backend", group: "Go to", label: "Backend engineering", icon: Server, run: () => go("#backend") },
      { id: "github-stats", group: "Go to", label: "GitHub at a glance", icon: FaGithub, run: () => go("#github") },
      { id: "involvement", group: "Go to", label: "Community and involvement", icon: Users, run: () => go("#involvement") },
      { id: "stack", group: "Go to", label: "Stack", icon: Layers, run: () => go("#stack") },
      { id: "education", group: "Go to", label: "Education", icon: GraduationCap, run: () => go("#education") },
      { id: "hobbies", group: "Go to", label: "Outside the IDE", icon: Heart, run: () => go("#hobbies") },
      { id: "contact", group: "Go to", label: "Contact", icon: Mail, run: () => go("#contact") },
      {
        id: "copy-email", group: "Actions", label: "Copy email address", hint: profile.email, icon: Copy,
        run: () => {
          navigator.clipboard?.writeText(profile.email).then(
            () => toast("Email copied"),
            () => toast(profile.email)
          );
        },
      },
      { id: "ask-ai", group: "Actions", label: "Ask the AI assistant", hint: "chat", icon: MessageCircle, run: () => window.dispatchEvent(new Event("open-support-chat")) },
      { id: "email", group: "Actions", label: "Send an email", icon: Mail, run: () => { window.location.href = `mailto:${profile.email}`; } },
      { id: "github", group: "Actions", label: "Open GitHub", hint: `@${profile.githubUser}`, icon: FaGithub, run: () => window.open(`https://github.com/${profile.githubUser}`, "_blank", "noreferrer") },
      { id: "sky-auto", group: "Sky", label: "Auto (your time)", icon: Clock, run: () => onMode("auto") },
      { id: "sky-day", group: "Sky", label: "Day", icon: Sun, run: () => onMode("day") },
      { id: "sky-dusk", group: "Sky", label: "Sunset", icon: Sunset, run: () => onMode("dusk") },
      { id: "sky-night", group: "Sky", label: "Night", icon: Moon, run: () => onMode("night") },
    ];
    if (profile.resumeUrl && profile.resumeUrl !== "#") {
      list.splice(9, 0, { id: "resume", group: "Actions", label: "Open resume", icon: FileText, run: () => window.open(profile.resumeUrl, "_blank", "noreferrer") });
    }
    return list;
  }, [onMode]);

  const q = query.trim().toLowerCase();
  const results = q ? actions.filter((a) => `${a.group} ${a.label} ${a.hint ?? ""}`.toLowerCase().includes(q)) : actions;

  // Ctrl+K / Cmd+K anywhere, or "/" when not typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest?.("input, textarea, [contenteditable]");
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-palette", onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setCursor(0);
    const id = window.setTimeout(() => input.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  if (!open) return null;

  const run = (a: Action | undefined) => {
    if (!a) return;
    setOpen(false);
    window.setTimeout(a.run, 60);
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowDown") { e.preventDefault(); setCursor((c) => Math.min(c + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); run(results[cursor]); }
  };

  let lastGroup = "";

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-black/30 px-4 pt-[14vh] backdrop-blur-[2px]" onClick={() => setOpen(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
        className="palette-in glass-solid w-full max-w-[560px] overflow-hidden rounded-2xl shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-4 text-soft" />
          <input
            ref={input}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setCursor(0); }}
            placeholder="Search sections and actions…"
            aria-label="Search"
            className="h-12 flex-1 bg-transparent text-[15px] outline-none placeholder:text-soft"
          />
          <kbd className="rounded-md border border-line px-1.5 py-0.5 text-[11px] text-soft">Esc</kbd>
        </div>
        <div className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <p className="px-3 py-6 text-center text-sm text-soft">No results for "{query}".</p>}
          {results.map((a, i) => {
            const Icon = a.icon;
            const header = a.group !== lastGroup ? a.group : null;
            lastGroup = a.group;
            return (
              <div key={a.id}>
                {header && <p className="px-3 pb-1 pt-2 text-xs text-soft">{header}</p>}
                <button
                  onMouseMove={() => setCursor(i)}
                  onClick={() => run(a)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] ${i === cursor ? "bg-chip" : ""}`}
                >
                  <Icon className="size-4 shrink-0 text-soft" />
                  <span className="flex-1">{a.label}</span>
                  {a.hint && <span className="truncate text-xs text-soft">{a.hint}</span>}
                  {i === cursor ? <CornerDownLeft className="size-3.5 text-soft" /> : <ArrowRight className="size-3.5 text-transparent" />}
                </button>
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-4 border-t border-line px-4 py-2 text-[11px] text-soft">
          <span>↑↓ to move</span><span>Enter to open</span><span className="ml-auto">Ctrl K</span>
        </div>
      </div>
    </div>,
    document.body
  );
}

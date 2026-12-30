import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { goToSection } from "../router";
import { openContact } from "./ContactModal";
import {
  ArrowRight,
  BookMarked,
  Briefcase,
  BriefcaseBusiness,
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
  Monitor,
  User,
  Users,
  type LucideIcon, MessageCircle } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import type { IconType } from "react-icons";
import { profile } from "../data/portfolio";
import type { ThemeMode } from "../hooks/useTheme";
import { toast } from "./Toaster";

interface Action { id: string; group: string; label: string; hint?: string; icon: LucideIcon | IconType; run: () => void }

// Opens the palette from anywhere: openPalette()
export function openPalette() {
  window.dispatchEvent(new Event("open-palette"));
}

const go = goToSection;

export default function CommandPalette({ onMode }: { onMode: (m: ThemeMode) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const actions = useMemo<Action[]>(() => {
    const list: Action[] = [
      { id: "services", group: "Go to", label: "Services", icon: BriefcaseBusiness, run: () => go("/services") },
      { id: "hire", group: "Go to", label: "For employers", hint: "experience", icon: Briefcase, run: () => go("/hire") },
      { id: "projects", group: "Go to", label: "Projects", icon: FolderGit2, run: () => go("/projects") },
      { id: "backend", group: "Go to", label: "Backend APIs", icon: Server, run: () => go("/backend") },
      { id: "github-stats", group: "Go to", label: "GitHub", icon: FaGithub, run: () => go("/hire#github") },
      { id: "community", group: "Go to", label: "Community", icon: Users, run: () => go("/community") },
      { id: "stack", group: "Go to", label: "Stack", icon: Layers, run: () => go("/stack") },
      { id: "resources", group: "Go to", label: "Resources", icon: BookMarked, run: () => go("/resources") },
      { id: "about", group: "Go to", label: "More about me", icon: User, run: () => go("/about") },
      { id: "education", group: "Go to", label: "Education", icon: GraduationCap, run: () => go("/about#education") },
      { id: "hobbies", group: "Go to", label: "Outside the IDE", icon: Heart, run: () => go("/about#hobbies") },
      { id: "contact", group: "Go to", label: "Contact", icon: Mail, run: () => openContact() },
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
      { id: "theme-auto", group: "Theme", label: "Sync with system", icon: Monitor, run: () => onMode("auto") },
      { id: "theme-light", group: "Theme", label: "Light", icon: Sun, run: () => onMode("light") },
      { id: "theme-dark", group: "Theme", label: "Dark", icon: Moon, run: () => onMode("dark") },
    ];
    if (profile.resumeUrl && profile.resumeUrl !== "#") {
      // First under "Actions", so the "Go to" and "Actions" groups each stay in one piece.
      list.splice(list.findIndex((a) => a.group === "Actions"), 0, { id: "resume", group: "Actions", label: "Open resume", icon: FileText, run: () => window.open(profile.resumeUrl, "_blank", "noreferrer") });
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
    const opener = document.activeElement as HTMLElement | null; // gets focus back when the palette closes
    setQuery("");
    setCursor(0);
    const id = window.setTimeout(() => input.current?.focus(), 20);
    return () => {
      window.clearTimeout(id);
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  // Keep the highlighted row in view while moving with the arrow keys.
  useEffect(() => {
    if (open) listRef.current?.querySelector('[data-current="true"]')?.scrollIntoView({ block: "nearest" });
  }, [open, cursor]);

  if (!open) return null;

  const run = (a: Action | undefined) => {
    if (!a) return;
    setOpen(false);
    window.setTimeout(a.run, 60);
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "Tab") e.preventDefault(); // rows are reached with the arrow keys, so focus stays in the search box
    else if (e.key === "ArrowDown") { e.preventDefault(); setCursor((c) => Math.min(c + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); run(results[cursor]); }
  };

  let lastGroup = "";

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-black/40 px-4 pt-[12vh]" onClick={() => setOpen(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
        className="palette-in glass-solid w-full max-w-[640px] overflow-hidden rounded-md"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-4 text-soft" />
          <input
            ref={input}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setCursor(0); }}
            placeholder="Search sections and actions…"
            aria-label="Search"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={results[cursor] ? `palette-${results[cursor].id}` : undefined}
            className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-soft"
          />
          <kbd className="rounded-md border border-line px-1.5 py-0.5 text-[11px] text-soft">Esc</kbd>
        </div>
        <div ref={listRef} id="palette-results" role="listbox" aria-label="Sections and actions" className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <p className="px-3 py-6 text-center text-sm text-soft">No results for "{query}".</p>}
          {results.map((a, i) => {
            const Icon = a.icon;
            const header = a.group !== lastGroup ? a.group : null;
            lastGroup = a.group;
            return (
              <div key={a.id} role="presentation">
                {header && <p className="px-3 pb-1 pt-2 text-xs text-soft">{header}</p>}
                <button
                  id={`palette-${a.id}`}
                  role="option"
                  aria-selected={i === cursor}
                  tabIndex={-1}
                  data-current={i === cursor}
                  onMouseMove={() => setCursor(i)}
                  onClick={() => run(a)}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm ${i === cursor ? "bg-chip" : ""}`}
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

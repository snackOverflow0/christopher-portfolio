import { useEffect, useRef, useState } from "react";
import {
  Activity,
  BookOpen,
  Briefcase,
  Check,
  FolderGit2,
  Layers,
  Mail,
  Menu,
  MessageCircle,
  Monitor,
  Moon,
  Search,
  Server,
  Sun,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { profile, projects, involvement, backendProjects } from "../data/portfolio";
import type { Theme, ThemeMode } from "../hooks/useTheme";
import { openPalette } from "./CommandPalette";
import { linkTo } from "../router";

// GitHub-style global header: logo + breadcrumb, search, icon buttons, then the tab row
// (UnderlineNav) that jumps between sections.

interface Tab { label: string; id: string; icon: LucideIcon; count?: number }

export const TABS: Tab[] = [
  { label: "Overview", id: "top", icon: BookOpen },
  { label: "Experience", id: "experience", icon: Briefcase },
  { label: "Projects", id: "projects", icon: FolderGit2, count: projects.length },
  { label: "Backend", id: "backend", icon: Server, count: backendProjects.length },
  { label: "Involvement", id: "involvement", icon: Users, count: involvement.length },
  { label: "Stack", id: "stack", icon: Layers },
  { label: "Activity", id: "github", icon: Activity },
];

const THEMES: { mode: ThemeMode; label: string; icon: LucideIcon }[] = [
  { mode: "auto", label: "Sync with system", icon: Monitor },
  { mode: "light", label: "Light", icon: Sun },
  { mode: "dark", label: "Dark", icon: Moon },
];

// Highlights the tab for the section currently on screen.
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState("top");
  useEffect(() => {
    if (!enabled) return;
    const els = TABS.map((t) => document.getElementById(t.id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-25% 0px -55% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [enabled]);
  return active;
}

function ThemeMenu({ mode, theme, onMode }: { mode: ThemeMode; theme: Theme; onMode: (m: ThemeMode) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const Current = theme === "dark" ? Moon : Sun;
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((v) => !v)} aria-label="Theme" aria-haspopup="menu" aria-expanded={open} title="Theme" className="btn btn-sm size-8 !p-0 text-muted">
        <Current className="size-4" />
      </button>
      {open && (
        <div role="menu" className="glass-solid absolute right-0 top-10 z-50 w-52 rounded-md py-1.5">
          <p className="px-4 pb-1 pt-1 text-xs font-semibold text-muted">Theme</p>
          {THEMES.map(({ mode: m, label, icon: Icon }) => (
            <button
              key={m}
              role="menuitemradio"
              aria-checked={mode === m}
              onClick={() => { onMode(m); setOpen(false); }}
              className="mx-1.5 flex w-[calc(100%-12px)] items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm hover:bg-neutral-muted"
            >
              <Icon className="size-4 text-muted" />
              <span className="flex-1">{label}</span>
              {mode === m && <Check className="size-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface Props { mode: ThemeMode; theme: Theme; onMode: (m: ThemeMode) => void; onProjectPage: boolean }

export default function Header({ mode, theme, onMode, onProjectPage }: Props) {
  const [drawer, setDrawer] = useState(false);
  const active = useActiveSection(!onProjectPage);
  const current = onProjectPage ? "projects" : active;

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawer]);

  const openChat = () => window.dispatchEvent(new Event("open-support-chat"));

  return (
    <>
      <header className="bg-header">
        <div className="flex h-16 items-center gap-3 px-4 md:px-6 lg:px-8">
          <button onClick={() => setDrawer(true)} aria-label="Open menu" className="btn size-8 !p-0 text-muted">
            <Menu className="size-4" />
          </button>
          <a href="/" onClick={linkTo("/")} aria-label="Home" className="grid size-8 shrink-0 place-items-center rounded-full bg-fg font-display text-[13px] font-bold tracking-tight text-bg">
            {profile.initials}
          </a>
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-sm">
            <a href="/" onClick={linkTo("/")} className="truncate rounded-md px-1.5 py-1 font-semibold hover:bg-neutral-muted">{profile.githubUser}</a>
            {onProjectPage && (
              <>
                <span className="text-muted">/</span>
                <a href="/#projects" onClick={linkTo("/")} className="truncate rounded-md px-1.5 py-1 font-semibold hover:bg-neutral-muted">projects</a>
              </>
            )}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button onClick={openPalette} className="hidden h-8 w-[272px] items-center gap-2 rounded-md border border-line bg-bg px-2 text-sm text-muted hover:border-muted md:flex">
              <Search className="size-4" />
              <span className="flex-1 text-left">Type <kbd className="mx-0.5 rounded border border-line px-1 font-mono text-[11px]">/</kbd> to search</span>
            </button>
            <button onClick={openPalette} aria-label="Search" className="btn size-8 !p-0 text-muted md:hidden">
              <Search className="size-4" />
            </button>
            <span className="hidden h-5 w-px bg-line sm:block" />
            <ThemeMenu mode={mode} theme={theme} onMode={onMode} />
            <button onClick={openChat} aria-label="Ask the AI assistant" title="Ask the AI assistant" className="btn hidden size-8 !p-0 text-muted sm:inline-flex">
              <MessageCircle className="size-4" />
            </button>
            <a href={`mailto:${profile.email}`} aria-label="Email" title="Email" className="btn hidden size-8 !p-0 text-muted sm:inline-flex">
              <Mail className="size-4" />
            </a>
            <a href={`https://github.com/${profile.githubUser}`} target="_blank" rel="noreferrer" aria-label="GitHub profile" title="GitHub profile" className="btn size-8 !p-0 text-muted">
              <FaGithub className="size-4" />
            </a>
            {profile.avatar && <img src={profile.avatar} alt="" className="size-8 rounded-full border border-line object-cover" />}
          </div>
        </div>
      </header>

      {/* Tab row, sticky like GitHub's profile tabs */}
      <div className="sticky top-0 z-30 border-b border-line bg-header">
        <nav aria-label="Sections" className="thin-scroll flex gap-2 overflow-x-auto px-4 md:px-6 lg:px-8">
          {TABS.map(({ label, id, icon: Icon, count }) => {
            const on = current === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                aria-current={on ? "page" : undefined}
                className="relative flex h-12 shrink-0 items-center"
              >
                <span className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-neutral-muted ${on ? "font-semibold" : ""}`}>
                  <Icon className="size-4 text-muted" />
                  {label}
                  {count !== undefined && <span className="counter">{count}</span>}
                </span>
                {on && <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[var(--tab-active)]" />}
              </a>
            );
          })}
        </nav>
      </div>

      {/* Side drawer (GitHub's hamburger menu) */}
      <div className={`fixed inset-0 z-50 ${drawer ? "" : "pointer-events-none"}`}>
        <div onClick={() => setDrawer(false)} className={`absolute inset-0 bg-black/40 transition-opacity ${drawer ? "opacity-100" : "opacity-0"}`} />
        <aside
          aria-label="Menu"
          className={`absolute inset-y-0 left-0 flex w-[min(320px,85vw)] flex-col rounded-r-xl border-r border-line bg-bg p-4 shadow-xl transition-transform duration-200 ${drawer ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex items-center justify-between pb-3">
            <span className="grid size-8 place-items-center rounded-full bg-fg font-display text-[13px] font-bold text-bg">{profile.initials}</span>
            <button onClick={() => setDrawer(false)} aria-label="Close menu" className="btn btn-invisible size-8 !p-0">
              <X className="size-4" />
            </button>
          </div>
          <nav className="flex flex-col">
            {TABS.map(({ label, id, icon: Icon, count }) => (
              <a key={id} href={`#${id}`} onClick={() => setDrawer(false)} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-neutral-muted">
                <Icon className="size-4 text-muted" /> <span className="flex-1">{label}</span>
                {count !== undefined && <span className="counter">{count}</span>}
              </a>
            ))}
            <div className="my-2 h-px bg-line" />
            {[
              { label: "Education", href: "#education" },
              { label: "Outside the IDE", href: "#hobbies" },
              { label: "Contact", href: "#contact" },
            ].map((l) => (
              <a key={l.href} href={l.href} onClick={() => setDrawer(false)} className="rounded-md px-2 py-1.5 text-sm hover:bg-neutral-muted">{l.label}</a>
            ))}
            {profile.resumeUrl && profile.resumeUrl !== "#" && (
              <a href={profile.resumeUrl} target="_blank" rel="noreferrer" className="rounded-md px-2 py-1.5 text-sm hover:bg-neutral-muted">Resume</a>
            )}
            <button onClick={() => { setDrawer(false); openChat(); }} className="rounded-md px-2 py-1.5 text-left text-sm hover:bg-neutral-muted">Ask the AI assistant</button>
          </nav>
        </aside>
      </div>
    </>
  );
}

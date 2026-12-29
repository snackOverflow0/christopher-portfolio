import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import {
  BookMarked,
  Briefcase,
  BriefcaseBusiness,
  FileText,
  FolderGit2,
  Layers,
  Mail,
  Menu,
  MessageCircle,
  Monitor,
  Moon,
  PanelLeft,
  Search,
  Server,
  Sun,
  User,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { profile, projects, involvement, backendProjects, stackGroups, resources } from "../data/portfolio";
import type { Theme, ThemeMode } from "../hooks/useTheme";
import { openPalette } from "./CommandPalette";
import { openContact } from "./ContactModal";
import { linkTo, usePath } from "../router";

// Marwie Ang's floating sidebar, in GitHub's colors: name and collapse button, Contact,
// Services, the employers page, Backend and Community, an "Explore" and a "Portfolio" group, a box at the bottom (his "Poke"
// box, here the AI assistant), then local time, theme, email and LinkedIn.

interface NavItem { label: string; href: string; icon: LucideIcon; count?: number; external?: boolean }

const main: NavItem[] = [
  { label: "Services", href: "/services", icon: BriefcaseBusiness },
  { label: "For employers", href: "/hire", icon: Briefcase },
  { label: "Backend", href: "/backend", icon: Server, count: backendProjects.length },
  { label: "Community", href: "/community", icon: Users, count: involvement.length },
];

const explore: NavItem[] = [
  { label: "Resources", href: "/resources", icon: BookMarked, count: resources.reduce((n, g) => n + g.items.length, 0) },
  ...(profile.resumeUrl && profile.resumeUrl !== "#"
    ? [{ label: "Resume", href: profile.resumeUrl, icon: FileText, external: true }]
    : []),
];

const portfolio: NavItem[] = [
  { label: "More about me", href: "/about", icon: User },
  { label: "Projects", href: "/projects", icon: FolderGit2, count: projects.length },
  { label: "Stack", href: "/stack", icon: Layers, count: stackGroups.reduce((n, g) => n + g.items.length, 0) },
];

const NEXT: Record<ThemeMode, ThemeMode> = { auto: "light", light: "dark", dark: "auto" };
const THEME_LABEL: Record<ThemeMode, string> = { auto: "Theme: system", light: "Theme: light", dark: "Theme: dark" };

function GMT8() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  const time = now.toLocaleTimeString("en-US", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit" });
  return <span title="My local time (La Union, PH)">{time} · GMT+8</span>;
}

interface Props {
  mode: ThemeMode;
  theme: Theme;
  onMode: (m: ThemeMode) => void;
  collapsed: boolean;
  onCollapse: (v: boolean) => void;
}

export default function Sidebar({ mode, theme, onMode, collapsed, onCollapse }: Props) {
  const [open, setOpen] = useState(false);
  const drawer = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const path = usePath();
  const linkedIn = profile.socials.find((s) => s.label === "LinkedIn" && s.href !== "#");

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // Phone menu: focus moves into it, Tab stays inside, and Escape closes it.
  useEffect(() => {
    if (!open) return;
    const items = () => [...(drawer.current?.querySelectorAll<HTMLElement>("a[href], button") ?? [])].filter((el) => el.offsetParent);
    drawer.current?.querySelector<HTMLElement>('[aria-label="Close menu"]')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab") return;
      const list = items();
      const edge = e.shiftKey ? list[0] : list[list.length - 1];
      if (document.activeElement !== edge && drawer.current?.contains(document.activeElement)) return;
      e.preventDefault();
      (e.shiftKey ? list[list.length - 1] : list[0])?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Focus goes back to the menu button first, so a pop-up opened from the menu returns there too.
  const close = () => {
    if (open) menuButton.current?.focus({ preventScroll: true });
    setOpen(false);
  };
  const ThemeIcon = mode === "auto" ? Monitor : theme === "dark" ? Moon : Sun;

  const item = (n: NavItem) => {
    const Icon = n.icon;
    const isActive = n.href === path;
    const props = n.external
      ? { target: "_blank", rel: "noreferrer", onClick: close }
      : { onClick: (e: MouseEvent<HTMLAnchorElement>) => { close(); linkTo(n.href)(e); } };
    return (
      <a
        key={n.label}
        href={n.href}
        {...props}
        aria-current={isActive ? "page" : undefined}
        className={`relative flex items-center gap-3 rounded-md px-3 py-1.5 text-sm transition-colors ${
          isActive ? "bg-neutral-muted font-semibold text-fg" : "text-fg hover:bg-neutral-muted"
        }`}
      >
        {isActive && <span className="absolute -left-1 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-accent-emphasis" />}
        <Icon className="size-4 text-muted" />
        <span className="flex-1">{n.label}</span>
        {n.count !== undefined && <span className="counter">{n.count}</span>}
      </a>
    );
  };

  const group = (title: string, children: ReactNode) => (
    <div className="mt-4">
      <p className="px-3 pb-1 text-xs font-semibold text-muted">{title}</p>
      {children}
    </div>
  );

  const panel = (
    <div className="flex h-full flex-col rounded-xl border border-line bg-subtle p-3 shadow-[var(--overlay-shadow)]">
      <div className="flex items-center justify-between px-2 pb-3 pt-1">
        <a href="/" onClick={(e) => { close(); linkTo("/")(e); }} className="font-display text-base font-semibold">{profile.name}</a>
        <button onClick={() => onCollapse(true)} aria-label="Collapse sidebar" title="Collapse sidebar" className="btn btn-invisible hidden size-8 !p-0 lg:inline-flex">
          <PanelLeft className="size-4" />
        </button>
        <button onClick={close} aria-label="Close menu" className="btn btn-invisible size-8 !p-0 lg:hidden">
          <X className="size-4" />
        </button>
      </div>

      <button onClick={() => { close(); openContact(); }} className="btn h-9 w-full justify-start gap-3 px-3">
        <Mail className="size-4 text-muted" /> Contact
      </button>

      <button
        onClick={() => { close(); openPalette(); }}
        className="mt-2 flex items-center gap-3 rounded-md px-3 py-1.5 text-sm text-muted hover:bg-neutral-muted hover:text-fg"
      >
        <Search className="size-4" />
        <span className="flex-1 text-left">Search</span>
        <kbd className="rounded border border-line px-1.5 font-mono text-[11px]">Ctrl K</kbd>
      </button>

      <nav aria-label="Main" className="thin-scroll -mx-1 mt-1 flex-1 overflow-y-auto px-1">
        {main.map(item)}
        {group("Explore", explore.map(item))}
        {group("Portfolio", portfolio.map(item))}
      </nav>

      {/* Marwie's "Pokes this month" box, here pointing to the AI assistant */}
      <div className="mt-3 flex items-center justify-between gap-2 rounded-md border border-line bg-bg px-3 py-2.5">
        <div className="min-w-0">
          <p className="text-xs text-muted">Questions about my work?</p>
          <p className="text-sm font-semibold">Ask my assistant</p>
        </div>
        <button
          onClick={() => { close(); window.dispatchEvent(new Event("open-support-chat")); }}
          className="btn btn-sm shrink-0"
        >
          <MessageCircle className="size-3.5" /> Ask
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 px-1 pb-0.5 pt-3 text-xs text-muted">
        <GMT8 />
        <div className="flex items-center gap-1">
          <button onClick={() => onMode(NEXT[mode])} aria-label={THEME_LABEL[mode]} title={THEME_LABEL[mode]} className="btn btn-invisible size-7 !p-0">
            <ThemeIcon className="size-3.5" />
          </button>
          <button onClick={() => { close(); openContact(); }} aria-label="Contact" title="Contact" className="btn btn-invisible size-7 !p-0">
            <Mail className="size-3.5" />
          </button>
          <a href={`https://github.com/${profile.githubUser}`} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub" className="btn btn-invisible size-7 !p-0">
            <FaGithub className="size-3.5" />
          </a>
          {linkedIn && (
            <a href={linkedIn.href} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn" className="btn btn-invisible size-7 !p-0">
              <FaLinkedin className="size-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-subtle/95 px-4 backdrop-blur lg:hidden">
        <a href="/" onClick={linkTo("/")} className="font-display font-semibold">{profile.name}</a>
        <div className="flex items-center gap-2">
          <button onClick={openPalette} aria-label="Search" className="btn size-8 !p-0 text-muted"><Search className="size-4" /></button>
          <button ref={menuButton} onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="btn size-8 !p-0 text-muted"><Menu className="size-4" /></button>
        </div>
      </header>

      {/* Desktop: floating sidebar, collapsible like Marwie's */}
      <aside inert={collapsed} className={`fixed bottom-4 left-4 top-4 z-30 hidden w-[256px] transition-transform duration-300 lg:block ${collapsed ? "-translate-x-[calc(100%+24px)]" : ""}`}>
        {panel}
      </aside>
      {collapsed && (
        <button
          onClick={() => onCollapse(false)}
          aria-label="Expand sidebar"
          title="Expand sidebar"
          className="btn fixed left-4 top-4 z-30 hidden size-9 !p-0 shadow-[var(--overlay-shadow)] lg:inline-flex"
        >
          <PanelLeft className="size-4" />
        </button>
      )}

      {/* Mobile: slide-in drawer */}
      <div inert={!open} className={`fixed inset-0 z-[65] lg:hidden ${open ? "" : "pointer-events-none"}`}>
        <div onClick={close} className={`absolute inset-0 bg-black/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} />
        <aside ref={drawer} className={`absolute bottom-3 left-3 top-3 w-[min(300px,calc(100vw-24px))] transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-[110%]"}`}>
          {panel}
        </aside>
      </div>
    </>
  );
}

import { useEffect, useState, type ReactNode } from "react";
import {
  Activity,
  Briefcase,
  Clock,
  FileText,
  FolderGit2,
  GraduationCap,
  Heart,
  Layers,
  Mail,
  Menu,
  Search,
  Server,
  Moon,
  Sun,
  Sunset,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { profile, projects, involvement, backendProjects } from "../data/portfolio";
import type { SkyMode, SkyPhase } from "../hooks/useSky";
import { openPalette } from "./CommandPalette";
import LiveStatus from "./LiveStatus";

interface NavItem { label: string; href: string; icon: LucideIcon; count?: number; external?: boolean }

const main: NavItem[] = [
  { label: "Experience", href: "#experience", icon: Briefcase },
  { label: "Projects", href: "#projects", icon: FolderGit2, count: projects.length },
  { label: "Backend", href: "#backend", icon: Server, count: backendProjects.length },
  { label: "Involvement", href: "#involvement", icon: Users, count: involvement.length },
  { label: "Stack", href: "#stack", icon: Layers },
];

const explore: NavItem[] = [
  { label: "GitHub stats", href: "#github", icon: Activity },
  { label: "Education", href: "#education", icon: GraduationCap },
  { label: "Outside the IDE", href: "#hobbies", icon: Heart },
  ...(profile.resumeUrl && profile.resumeUrl !== "#"
    ? [{ label: "Resume", href: profile.resumeUrl, icon: FileText, external: true }]
    : []),
];

const skyOptions: { mode: SkyMode; label: string; icon: LucideIcon }[] = [
  { mode: "auto", label: "Auto (your time)", icon: Clock },
  { mode: "day", label: "Day", icon: Sun },
  { mode: "dusk", label: "Sunset", icon: Sunset },
  { mode: "night", label: "Night", icon: Moon },
];

const phaseLabel: Record<SkyPhase, string> = { day: "day", dusk: "sunset", night: "night" };

interface Props { mode: SkyMode; phase: SkyPhase; onMode: (m: SkyMode) => void }

// Highlights the nav item for the section currently on screen.
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -60% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

const sectionIds = [...main, ...explore].filter((i) => i.href.startsWith("#")).map((i) => i.href.slice(1));

export default function Sidebar({ mode, phase, onMode }: Props) {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(sectionIds);
  const linkedIn = profile.socials.find((s) => s.label === "LinkedIn" && s.href !== "#");

  // Lock page scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const close = () => setOpen(false);

  const item = (n: NavItem) => {
    const Icon = n.icon;
    const isActive = n.href === `#${active}`;
    return (
      <a
        key={n.label}
        href={n.href}
        onClick={close}
        {...(n.external ? { target: "_blank", rel: "noreferrer" } : {})}
        className={`flex items-center gap-3 rounded-xl px-3 py-2 text-[15px] transition ${
          isActive ? "bg-chip text-fg" : "text-fg/85 hover:bg-chip hover:text-fg"
        }`}
      >
        <Icon className="size-[17px] text-soft" />
        <span className="flex-1">{n.label}</span>
        {n.count !== undefined && <span className="text-xs text-soft">{n.count}</span>}
      </a>
    );
  };

  const group = (title: string, children: ReactNode) => (
    <div className="mt-4">
      <p className="px-3 pb-1 text-xs text-soft">{title}</p>
      {children}
    </div>
  );

  const panel = (
    <div className="glass flex h-full flex-col rounded-[22px] p-3 shadow-[0_10px_40px_-12px_rgba(15,23,42,0.35)]">
      <div className="flex items-center justify-between px-2 pb-3 pt-1">
        <a href="#top" onClick={close} className="text-[17px] font-semibold tracking-tight">{profile.name}</a>
        <button onClick={close} aria-label="Close menu" className="rounded-lg p-1.5 text-soft hover:bg-chip hover:text-fg lg:hidden">
          <X className="size-4" />
        </button>
      </div>

      <a
        href="#contact"
        onClick={close}
        className="flex items-center gap-3 rounded-full border border-line bg-chip px-4 py-2.5 text-[15px] font-medium transition hover:border-fg/30"
      >
        <Mail className="size-4" /> Contact
      </a>

      <button
        onClick={() => { close(); openPalette(); }}
        className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2 text-[15px] text-soft transition hover:bg-chip hover:text-fg"
      >
        <Search className="size-[17px]" />
        <span className="flex-1 text-left">Search</span>
        <kbd className="rounded-md border border-line px-1.5 py-0.5 text-[11px]">Ctrl K</kbd>
      </button>

      <nav className="-mx-1 mt-1 flex-1 overflow-y-auto px-1">
        {main.map(item)}
        {group("Explore", explore.map(item))}
        {group(
          "Elsewhere",
          <a
            href={`https://github.com/${profile.githubUser}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-[15px] text-fg/85 transition hover:bg-chip hover:text-fg"
          >
            <FaGithub className="size-[17px] text-soft" /> <span className="flex-1">GitHub</span>
          </a>
        )}
      </nav>

      {/* Sky switcher: takes the place of Marwie's "Poke" box */}
      <div className="mt-3 rounded-2xl border border-line bg-chip p-2.5">
        <div className="flex items-center justify-between px-1 pb-2">
          <span className="text-xs text-soft">Sky</span>
          <span className="text-xs text-soft">
            {mode === "auto" ? `Auto · ${phaseLabel[phase]}` : phaseLabel[phase]}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1" role="radiogroup" aria-label="Sky look">
          {skyOptions.map(({ mode: m, label, icon: Icon }) => (
            <button
              key={m}
              role="radio"
              aria-checked={mode === m}
              aria-label={label}
              title={label}
              onClick={() => onMode(m)}
              className={`grid h-8 place-items-center rounded-lg transition ${
                mode === m ? "bg-glass-strong text-fg shadow-sm" : "text-soft hover:text-fg"
              }`}
            >
              <Icon className="size-4" />
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 px-2 pb-1 pt-3 text-xs text-soft">
        <LiveStatus />
        <div className="flex items-center gap-1">
          <a href={`mailto:${profile.email}`} aria-label="Email" className="rounded-full border border-line p-1.5 hover:text-fg">
            <Mail className="size-3.5" />
          </a>
          {linkedIn && (
            <a href={linkedIn.href} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="rounded-full border border-line p-1.5 hover:text-fg">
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
      <header className="glass fixed inset-x-3 top-3 z-40 flex items-center justify-between rounded-2xl px-4 py-2.5 lg:hidden">
        <a href="#top" className="font-semibold">{profile.name}</a>
        <div className="flex items-center gap-1">
          <button onClick={openPalette} aria-label="Search" className="rounded-lg p-1.5 hover:bg-chip">
            <Search className="size-5" />
          </button>
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg p-1.5 hover:bg-chip">
            <Menu className="size-5" />
          </button>
        </div>
      </header>

      {/* Desktop: floating sidebar */}
      <aside className="sidebar-in fixed bottom-4 left-4 top-4 z-30 hidden w-[264px] lg:block">{panel}</aside>

      {/* Mobile: slide-in drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`}>
        <div
          onClick={close}
          className={`absolute inset-0 bg-black/30 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          className={`absolute bottom-3 left-3 top-3 w-[min(300px,calc(100vw-24px))] transition-transform duration-300 ${
            open ? "translate-x-0" : "-translate-x-[110%]"
          }`}
        >
          {panel}
        </aside>
      </div>
    </>
  );
}

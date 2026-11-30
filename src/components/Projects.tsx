import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight } from "lucide-react";
import Section from "./Section";
import { projects, allProjectsHref } from "../data/portfolio";
import type { Project } from "../types";

const VISIBLE = 3;

// List rows with a thumbnail, like Marwie's client and personal projects.
function ProjectRow({ project, index, onPreview }: { project: Project; index: number; onPreview: (src: string | null) => void }) {
  const { title, role, description, image, href, stack } = project;
  const src = image && !image.startsWith("/") && !image.startsWith("http") ? `/${image}` : image;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      data-stagger
      style={{ "--i": index } as CSSProperties}
      onMouseEnter={() => onPreview(src || null)}
      onMouseLeave={() => onPreview(null)}
      className="group flex items-center gap-4 border-b border-line py-3 last:border-0 first:pt-0"
    >
      {src ? (
        <img src={src} alt="" loading="lazy" className="h-16 w-28 sm:h-[72px] sm:w-32 shrink-0 rounded-lg border border-line object-cover object-top transition duration-300 group-hover:scale-[1.04] group-hover:shadow-md" />
      ) : (
        <div className="grid h-16 w-28 sm:h-[72px] sm:w-32 shrink-0 place-items-center rounded-lg border border-line bg-chip text-lg font-semibold text-soft">
          {title.charAt(0)}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <h3 className="flex items-center gap-1.5 text-[15px] font-semibold">
          {title}
          <ArrowUpRight className="size-3.5 text-soft opacity-0 transition group-hover:opacity-100" />
        </h3>
        <p className="line-clamp-2 text-sm text-muted">{description}</p>
        <div className="mt-1.5 flex gap-2 text-sm text-soft">
          {stack.map((Icon, i) => <Icon key={i} />)}
        </div>
      </div>
      <span className="hidden shrink-0 text-right text-sm text-soft sm:block">{role}</span>
    </a>
  );
}

// Screenshot that follows the cursor while hovering a project row (mouse only).
function HoverPreview({ src }: { src: string | null }) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [canHover] = useState(() => window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  useEffect(() => {
    if (!canHover) return;
    const onMove = (e: PointerEvent) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [canHover]);
  if (!canHover) return null;
  return createPortal(
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 z-[55] w-64 overflow-hidden rounded-xl border border-white/20 shadow-2xl transition-[opacity,scale] duration-300 ${src ? "scale-100 opacity-100" : "scale-90 opacity-0"}`}
      style={{ transform: `translate3d(${pos.x + 24}px, ${pos.y - 80}px, 0)` }}
    >
      {src && <img src={src} alt="" className="aspect-[16/10] w-full object-cover object-top" />}
    </div>,
    document.body
  );
}

// One group of rows ("Client projects" or "Personal projects") with its own "+ N more".
function ProjectGroup({ title, list, onPreview }: { title: string; list: Project[]; onPreview: (src: string | null) => void }) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? list : list.slice(0, VISIBLE);
  const hidden = list.length - VISIBLE;
  if (list.length === 0) return null;
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <h3 className="text-sm font-semibold text-fg">{title}</h3>
        <span className="text-xs tabular-nums text-soft">{String(list.length).padStart(2, "0")}</span>
      </div>
      {shown.map((p, i) => <ProjectRow key={p.title} project={p} index={i} onPreview={onPreview} />)}
      {hidden > 0 && (
        <div className="mt-3 flex justify-center">
          <button
            onClick={() => setShowAll((v) => !v)}
            className="rounded-full border border-line bg-chip px-4 py-1.5 text-sm hover:border-fg/30"
          >
            {showAll ? "Show less" : `+ ${hidden} more`}
          </button>
        </div>
      )}
    </div>
  );
}

export default function Projects() {
  const [preview, setPreview] = useState<string | null>(null);
  const client = projects.filter((p) => p.kind === "client");
  const personal = projects.filter((p) => p.kind === "personal");

  return (
    <Section id="projects" title="Projects" count={projects.length}>
      <div className="space-y-6">
        <ProjectGroup title="Client projects" list={client} onPreview={setPreview} />
        <ProjectGroup title="Personal projects" list={personal} onPreview={setPreview} />
      </div>
      <HoverPreview src={preview} />
      <div className="mt-5 flex justify-center">
        <a
          href={allProjectsHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-full border border-line bg-chip px-4 py-1.5 text-sm hover:border-fg/30"
        >
          All on GitHub <ArrowUpRight className="size-3.5" />
        </a>
      </div>
    </Section>
  );
}

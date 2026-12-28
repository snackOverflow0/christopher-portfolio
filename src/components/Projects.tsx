import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight } from "lucide-react";
import Section from "./Section";
import { projects } from "../data/portfolio";
import type { Project } from "../types";
import { linkTo } from "../router";
import Picture from "./Picture";

const VISIBLE = 4;

// List rows with a thumbnail, like Marwie's client and personal projects.
function ProjectRow({ project, index, onPreview }: { project: Project; index: number; onPreview: (src: string | null) => void }) {
  const { title, role, summary, image, slug } = project;
  const href = `/projects/${slug}`;
  const src = image && !image.startsWith("/") && !image.startsWith("http") ? `/${image}` : image;
  return (
    <a
      href={href}
      onClick={linkTo(href)}
      data-stagger
      style={{ "--i": index } as CSSProperties}
      onMouseEnter={() => onPreview(src || null)}
      onMouseLeave={() => onPreview(null)}
      className="group flex items-center gap-4 border-b border-line py-3.5 last:border-0"
    >
      {src ? (
        <Picture src={src} alt="" sizes="160px" loading="lazy" className="h-16 w-28 sm:h-[72px] sm:w-32 shrink-0 rounded-md border border-line object-cover object-top transition duration-300 group-hover:scale-[1.04] group-hover:shadow-md" />
      ) : (
        <div className="grid h-16 w-28 sm:h-[72px] sm:w-32 shrink-0 place-items-center rounded-md border border-line bg-chip text-lg font-semibold text-soft">
          {title.charAt(0)}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <h3 className="flex items-center gap-1.5 text-[15px] font-semibold group-hover:text-accent">
          {title}
          <ArrowUpRight className="size-3.5 -translate-x-1 text-soft opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
        </h3>
        <p className="line-clamp-2 text-sm text-muted">{summary}</p>
      </div>
      <span className="hidden shrink-0 text-right text-sm text-muted sm:block">{role}</span>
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
      className={`pointer-events-none fixed left-0 top-0 z-[55] w-64 overflow-hidden rounded-md border border-white/20 shadow-2xl transition-[opacity,scale] duration-300 ${src ? "scale-100 opacity-100" : "scale-90 opacity-0"}`}
      style={{ transform: `translate3d(${pos.x + 24}px, ${pos.y - 80}px, 0)` }}
    >
      {src && <Picture src={src} alt="" sizes="360px" className="aspect-[16/10] w-full object-cover object-top" />}
    </div>,
    document.body
  );
}

// One Marwie section ("Client projects" or "Personal projects") with its own "+ N more".
function ProjectGroup({ title, list, onPreview, filter }: { title: string; list: Project[]; onPreview: (src: string | null) => void; filter: string }) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? list : list.slice(0, VISIBLE);
  const hidden = list.length - VISIBLE;
  if (list.length === 0) return null;
  return (
    <Section title={title} count={list.length} action={{ label: "View all", href: `/projects?filter=${filter}` }}>
      {shown.map((p, i) => <ProjectRow key={p.title} project={p} index={i} onPreview={onPreview} />)}
      {hidden > 0 && (
        <div className="mt-3 flex justify-center">
          <button onClick={() => setShowAll((v) => !v)} className="btn !rounded-full">
            {showAll ? "Show less" : `+ ${hidden} more`}
          </button>
        </div>
      )}
    </Section>
  );
}

// The home page shows client work only; the /hire page shows both groups.
export default function Projects({ kind }: { kind: Project["kind"] }) {
  const [preview, setPreview] = useState<string | null>(null);
  const list = projects.filter((p) => p.kind === kind);

  return (
    <div id={kind === "client" ? "projects" : "personal-projects"} className="scroll-mt-20">
      <ProjectGroup title={kind === "client" ? "Client projects" : "Personal projects"} list={list} onPreview={setPreview} filter={kind} />
      <HoverPreview src={preview} />
    </div>
  );
}

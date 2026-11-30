import { useEffect, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { projects } from "../data/portfolio";
import { linkTo } from "../router";
import type { Project, Shot } from "../types";

// A project's own page, laid out like Marwie Ang's project pages:
// back link, title and one-line summary, client row with Visit, screenshot gallery,
// then Overview, Features and Stack.

function Lightbox({ shots, index, onClose, onMove }: { shots: Shot[]; index: number; onClose: () => void; onMove: (i: number) => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onMove((index + 1) % shots.length);
      if (e.key === "ArrowLeft") onMove((index - 1 + shots.length) % shots.length);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, shots.length, onClose, onMove]);

  const shot = shots[index];
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={shot.caption} className="fixed inset-0 z-[80] grid place-items-center bg-black/85 p-4 backdrop-blur-sm" onClick={onClose}>
      <figure className="relative max-w-6xl" onClick={(e) => e.stopPropagation()}>
        <img src={shot.src} alt={shot.caption} className="max-h-[82vh] w-auto rounded-xl border border-white/15 shadow-2xl" />
        <figcaption className="mt-3 text-center text-sm text-white/75">
          {shot.caption} · {index + 1} / {shots.length}
        </figcaption>
      </figure>
      <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
        <X className="size-5" />
      </button>
      {shots.length > 1 && (
        <>
          <button onClick={(e) => { e.stopPropagation(); onMove((index - 1 + shots.length) % shots.length); }} aria-label="Previous" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
            <ChevronLeft className="size-6" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onMove((index + 1) % shots.length); }} aria-label="Next" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
            <ChevronRight className="size-6" />
          </button>
        </>
      )}
    </div>,
    document.body
  );
}

function Gallery({ project }: { project: Project }) {
  const [open, setOpen] = useState<number | null>(null);
  const shots = project.shots.length ? project.shots : [{ src: project.image, caption: project.title }];
  return (
    <div className="space-y-4">
      {shots.map((s, i) => (
        <figure key={s.src} data-reveal style={{ transitionDelay: `${Math.min(i, 3) * 60}ms` }}>
          <button onClick={() => setOpen(i)} className="group block w-full overflow-hidden rounded-2xl border border-line bg-chip shadow-[0_18px_40px_-24px_rgba(15,23,42,0.55)]" aria-label={`Open ${s.caption}`}>
            <img src={s.src} alt={s.caption} loading={i === 0 ? "eager" : "lazy"} className="w-full transition duration-500 group-hover:scale-[1.015]" />
          </button>
          <figcaption className="mt-2 text-center text-xs text-soft">{s.caption}</figcaption>
        </figure>
      ))}
      {project.note && <p className="text-center text-xs italic text-soft">{project.note}</p>}
      {open !== null && <Lightbox shots={shots} index={open} onClose={() => setOpen(null)} onMove={setOpen} />}
    </div>
  );
}

function NotFound() {
  return (
    <section className="glass rounded-[20px] p-8 text-center">
      <h1 className="text-xl font-semibold">Project not found</h1>
      <a href="/#projects" onClick={linkTo("/")} className="mt-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> All projects
      </a>
    </section>
  );
}

export default function ProjectPage({ slug }: { slug: string }) {
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];

  useEffect(() => {
    const prev = document.title;
    if (project) document.title = `${project.title} · Christopher Castelo`;
    return () => { document.title = prev; };
  }, [project]);

  if (!project) return <NotFound />;
  const next = projects[(index + 1) % projects.length];
  const visit = project.liveUrl || project.repoUrl;

  const back = (e: MouseEvent<HTMLAnchorElement>) => {
    linkTo("/")(e);
    window.setTimeout(() => document.getElementById("projects")?.scrollIntoView({ block: "start" }), 60);
  };

  return (
    <article className="glass rounded-[20px] p-5 sm:p-8">
      <a href="/#projects" onClick={back} className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-fg">
        <ArrowLeft className="size-4" /> All projects
      </a>

      <header className="mt-6">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-[34px]">{project.title}</h1>
        <p className="mt-3 text-[15px] text-muted">{project.summary}</p>
      </header>

      <div className="my-7 flex items-center justify-between gap-4 border-y border-line py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-chip text-sm font-semibold">
            {project.client.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium">{project.client}</p>
            <p className="truncate text-sm text-soft">{project.role}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-4 text-sm">
          {project.repoUrl && project.liveUrl && (
            <a href={project.repoUrl} target="_blank" rel="noreferrer" aria-label="Source on GitHub" className="text-muted hover:text-fg">
              <FaGithub className="size-4" />
            </a>
          )}
          {visit ? (
            <a href={visit} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted hover:text-fg">
              {project.liveUrl ? "Visit" : "Code"} <ArrowUpRight className="size-4" />
            </a>
          ) : (
            <span className="text-soft">Private</span>
          )}
        </div>
      </div>

      <Gallery project={project} />

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Overview</h2>
        <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-muted">
          {project.overview.map((t) => <p key={t}>{t}</p>)}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Features</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted marker:text-soft">
          {project.features.map((f) => <li key={f}>{f}</li>)}
        </ul>
      </section>

      {project.stack.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold">Stack</h2>
          <div className="mt-3 flex flex-wrap gap-3 text-xl text-muted">
            {project.stack.map((Icon, i) => <Icon key={i} />)}
          </div>
        </section>
      )}

      <a
        href={`/projects/${next.slug}`}
        onClick={linkTo(`/projects/${next.slug}`)}
        className="group mt-10 flex items-center gap-4 rounded-2xl border border-line bg-chip p-3 transition hover:border-fg/30"
      >
        <img src={next.image} alt="" className="h-14 w-24 shrink-0 rounded-lg border border-line object-cover object-top" />
        <div className="min-w-0 flex-1">
          <p className="text-xs uppercase tracking-wider text-soft">Next project</p>
          <p className="truncate font-medium">{next.title}</p>
        </div>
        <ChevronRight className="size-5 text-soft transition group-hover:translate-x-1" />
      </a>
    </article>
  );
}

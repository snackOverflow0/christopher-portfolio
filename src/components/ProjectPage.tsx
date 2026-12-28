import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowUpRight, BookMarked, BookOpen, ChevronLeft, ChevronRight, Mail, X } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { projects, stackGroups } from "../data/portfolio";
import { openContact } from "./ContactModal";
import { linkTo } from "../router";
import type { Project, Shot } from "../types";

// A project's own page, laid out like Marwie Ang's project pages:
// back link, title and one-line summary, client row with Visit, screenshot gallery,
// then Overview, Features and Stack. Client projects open with a short case study.

function Lightbox({ shots, index, onClose, onMove }: { shots: Shot[]; index: number; onClose: () => void; onMove: (i: number) => void }) {
  const dialog = useRef<HTMLDivElement>(null);

  // Start on the Close button, and go back to the clicked screenshot afterwards.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    dialog.current?.querySelector("button")?.focus();
    return () => opener?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onMove((index + 1) % shots.length);
      if (e.key === "ArrowLeft") onMove((index - 1 + shots.length) % shots.length);
      if (e.key !== "Tab" || !dialog.current) return;
      // Keep Tab inside the viewer instead of moving to the page behind it.
      const buttons = [...dialog.current.querySelectorAll("button")];
      const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = e.shiftKey ? (at <= 0 ? buttons.length - 1 : at - 1) : (at + 1) % buttons.length;
      e.preventDefault();
      buttons[next]?.focus();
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
    <div ref={dialog} role="dialog" aria-modal="true" aria-label={shot.caption} className="fixed inset-0 z-[80] grid place-items-center bg-black/85 p-4 backdrop-blur-sm" onClick={onClose}>
      <figure className="relative max-w-6xl" onClick={(e) => e.stopPropagation()}>
        <img src={shot.src} alt={shot.caption} className="max-h-[82vh] w-auto rounded-md border border-white/15 shadow-2xl" />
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
          {/* Safari doesn't focus a clicked button, so focus it for the viewer to return to. */}
          <button onClick={(e) => { e.currentTarget.focus(); setOpen(i); }} className="group block w-full overflow-hidden rounded-md border border-line bg-chip shadow-[0_18px_40px_-24px_rgba(15,23,42,0.55)]" aria-label={`Open ${s.caption}`}>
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

// Projects list their tools as icons; the names come from the Stack page's list.
const tools = stackGroups.flatMap((g) => g.items);

function NotFound() {
  return (
    <section className="glass rounded-md p-8 text-center">
      <h1 className="text-xl font-semibold">Project not found</h1>
      <a href="/projects" onClick={linkTo("/projects")} className="mt-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> All projects
      </a>
    </section>
  );
}

export default function ProjectPage({ slug }: { slug: string }) {
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];

  if (!project) return <NotFound />;
  const study = project.caseStudy;
  const next = projects[(index + 1) % projects.length];

  return (
    <article>
      <a href="/projects" onClick={linkTo("/projects")} className="link inline-flex items-center gap-1.5 text-sm">
        <ArrowLeft className="size-4" /> All projects
      </a>

      {/* Repository-style title row */}
      <header className="mt-4 flex flex-wrap items-center gap-2 border-b border-line pb-4">
        <BookMarked className="size-5 text-muted" />
        <h1 className="text-xl font-semibold">{project.title}</h1>
        <span className="gh-label">{project.liveUrl || project.repoUrl ? "Public" : "Private"}</span>
        <div className="ml-auto flex gap-2">
          {project.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noreferrer" className="btn btn-sm"><FaGithub className="size-3.5" /> Code</a>
          )}
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" className="btn btn-sm btn-primary">Visit site <ArrowUpRight className="size-3.5" /></a>
          )}
        </div>
      </header>
      <p className="mt-4 text-base text-muted">{project.summary}</p>

      <div className="my-6 flex items-center gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-chip text-sm font-semibold">
            {project.client.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium">{project.client}</p>
            <p className="truncate text-sm text-soft">{project.role}</p>
          </div>
        </div>
      </div>

      <div className="glass overflow-hidden rounded-md">
        <div className="flex items-center gap-2 border-b border-line px-4 py-2.5 text-sm font-semibold">
          <BookOpen className="size-4 text-muted" /> {study ? "Case study" : "README"}
        </div>
        <div className="p-4 sm:p-6">
      {study && (
        <dl className="mb-8 space-y-5">
          {[["The problem", study.problem], ["What I built", study.built], ["The result", study.result]].map(([label, text]) => (
            <div key={label}>
              <dt className="text-lg font-semibold">{label}</dt>
              <dd className="mt-1 text-base leading-relaxed">{text}</dd>
            </div>
          ))}
        </dl>
      )}

      <Gallery project={project} />

      <section className="mt-8">
        <h2 className="border-b border-line pb-2 text-xl font-semibold">{study ? "More about it" : "Overview"}</h2>
        <div className="mt-3 space-y-3 text-base leading-relaxed">
          {project.overview.map((t) => <p key={t}>{t}</p>)}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="border-b border-line pb-2 text-xl font-semibold">Features</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed marker:text-soft">
          {project.features.map((f) => <li key={f}>{f}</li>)}
        </ul>
      </section>

      {project.stack.length > 0 && (
        <section className="mt-8">
          <h2 className="border-b border-line pb-2 text-xl font-semibold">Stack</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.stack.map((Icon, i) => (
              <li key={i} className="inline-flex items-center gap-2 rounded-md border border-line bg-subtle px-2.5 py-1 text-sm">
                <Icon className="size-4 text-muted" aria-hidden="true" /> {tools.find((t) => t.icon === Icon)?.label}
              </li>
            ))}
          </ul>
        </section>
      )}

        </div>
      </div>

      <div className="mt-6 flex flex-col items-start gap-3 rounded-md border border-line bg-subtle p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-[15px] font-semibold">Need something like this?</p>
          <p className="text-sm text-muted">Tell me about your business and what you want it to do.</p>
        </div>
        <button onClick={openContact} className="btn btn-primary shrink-0"><Mail className="size-4" /> Message me</button>
      </div>

      <a
        href={`/projects/${next.slug}`}
        onClick={linkTo(`/projects/${next.slug}`)}
        className="repo-card group mt-6 flex items-center gap-4 rounded-md border border-line p-3"
      >
        <img src={next.image} alt="" loading="lazy" decoding="async" className="h-14 w-24 shrink-0 rounded-md border border-line object-cover object-top" />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">Next project</p>
          <p className="truncate font-semibold text-accent group-hover:underline">{next.title}</p>
        </div>
        <ChevronRight className="size-5 text-soft transition group-hover:translate-x-1" />
      </a>
    </article>
  );
}

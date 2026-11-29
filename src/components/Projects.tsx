import { useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import Section from "./Section";
import { projects, allProjectsHref } from "../data/portfolio";
import type { Project } from "../types";

const VISIBLE = 3;

// List rows with a thumbnail, like Marwie's client and personal projects.
function ProjectRow({ project, index }: { project: Project; index: number }) {
  const { title, role, description, image, href, stack } = project;
  const src = image && !image.startsWith("/") && !image.startsWith("http") ? `/${image}` : image;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      data-stagger
      style={{ "--i": index } as CSSProperties}
      className="group flex items-center gap-4 border-b border-line py-3 last:border-0 first:pt-0"
    >
      {src ? (
        <img src={src} alt="" loading="lazy" className="h-12 w-20 shrink-0 rounded-lg border border-line object-cover object-top" />
      ) : (
        <div className="grid h-12 w-20 shrink-0 place-items-center rounded-lg border border-line bg-chip text-lg font-semibold text-soft">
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

export default function Projects() {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? projects : projects.slice(0, VISIBLE);
  const hidden = projects.length - VISIBLE;

  return (
    <Section id="projects" title="Projects" count={projects.length}>
      {shown.map((p, i) => <ProjectRow key={p.title} project={p} index={i} />)}
      <div className="mt-4 flex justify-center gap-2">
        {hidden > 0 && (
          <button
            onClick={() => setShowAll((v) => !v)}
            className="rounded-full border border-line bg-chip px-4 py-1.5 text-sm hover:border-fg/30"
          >
            {showAll ? "Show less" : `+ ${hidden} more`}
          </button>
        )}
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

import { useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import Section from "./Section";
import { backendProjects, backendIcons, profile } from "../data/portfolio";
import type { RepoProject } from "../types";

const FILTERS = ["All", "NestJS", "Node.js"] as const;
type Filter = (typeof FILTERS)[number];
const VISIBLE = 6;
const LANG_COLOR: Record<RepoProject["language"], string> = { TypeScript: "#3178c6", JavaScript: "#f1e05a", HTML: "#e34c26" };

function RepoCard({ repo, index }: { repo: RepoProject; index: number }) {
  const KindIcon = backendIcons[repo.kind];
  return (
    <a
      href={`https://github.com/${profile.githubUser}/${repo.name}`}
      target="_blank"
      rel="noreferrer"
      data-stagger
      style={{ "--i": index } as CSSProperties}
      className="repo-card group flex flex-col rounded-2xl border border-line bg-chip p-4"
    >
      <div className="flex items-center justify-between text-xs text-soft">
        <span className="inline-flex items-center gap-1.5">
          <KindIcon className={repo.kind === "NestJS" ? "text-rose-500" : "text-green-500"} /> {repo.kind}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full" style={{ background: LANG_COLOR[repo.language] }} /> {repo.language}
        </span>
      </div>
      <h3 className="mt-2 flex items-center gap-1 text-[15px] font-semibold">
        {repo.title}
        <ArrowUpRight className="size-3.5 text-soft transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" />
      </h3>
      <p className="mt-1 line-clamp-2 flex-1 text-sm text-muted">{repo.description}</p>
      <div className="mt-3 flex flex-wrap gap-1">
        {repo.tags.map((t) => (
          <span key={t} className="rounded-md border border-line px-1.5 py-0.5 text-[11px] text-soft">{t}</span>
        ))}
      </div>
    </a>
  );
}

// Grid of API/backend repositories with filter chips, like a mini GitHub profile.
export default function Backend() {
  const [filter, setFilter] = useState<Filter>("All");
  const [showAll, setShowAll] = useState(false);

  const list = filter === "All" ? backendProjects : backendProjects.filter((r) => r.kind === filter);
  const shown = showAll ? list : list.slice(0, VISIBLE);
  const hidden = list.length - VISIBLE;

  return (
    <Section
      id="backend"
      title="Backend engineering"
      subtitle="APIs and backend systems I've built while sharpening my server-side skills."
      count={backendProjects.length}
    >
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Filter backend projects">
        {FILTERS.map((f) => {
          const n = f === "All" ? backendProjects.length : backendProjects.filter((r) => r.kind === f).length;
          return (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => { setFilter(f); setShowAll(false); }}
              className={`rounded-full border px-3 py-1 text-sm transition ${
                filter === f ? "border-fg bg-fg text-bg" : "border-line bg-chip text-muted hover:text-fg"
              }`}
            >
              {f} <span className="opacity-60">{n}</span>
            </button>
          );
        })}
      </div>

      <div key={filter} className="grid gap-3 sm:grid-cols-2">
        {shown.map((r, i) => <RepoCard key={r.name} repo={r} index={i} />)}
      </div>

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
          href={`https://github.com/${profile.githubUser}?tab=repositories`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-full border border-line bg-chip px-4 py-1.5 text-sm hover:border-fg/30"
        >
          All repositories <ArrowUpRight className="size-3.5" />
        </a>
      </div>
    </Section>
  );
}

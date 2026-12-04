import { useState } from "react";
import { ArrowUpRight, BookMarked } from "lucide-react";
import Section from "./Section";
import { backendProjects, backendIcons, profile } from "../data/portfolio";
import type { RepoProject } from "../types";

const FILTERS = ["All", "NestJS", "Node.js"] as const;
type Filter = (typeof FILTERS)[number];
const VISIBLE = 6;
const LANG_COLOR: Record<RepoProject["language"], string> = { TypeScript: "#3178c6", JavaScript: "#f1e05a", HTML: "#e34c26" };

function RepoCard({ repo }: { repo: RepoProject }) {
  const KindIcon = backendIcons[repo.kind];
  return (
    <a
      href={`https://github.com/${profile.githubUser}/${repo.name}`}
      target="_blank"
      rel="noreferrer"
      className="repo-card group flex flex-col rounded-md border border-line bg-bg p-4"
    >
      <div className="flex items-center gap-2">
        <BookMarked className="size-4 shrink-0 text-muted" />
        <span className="truncate text-sm font-semibold text-accent group-hover:underline">{repo.name}</span>
        <span className="gh-label ml-auto">Public</span>
      </div>
      <p className="mt-2 line-clamp-2 flex-1 text-xs text-muted">{repo.description}</p>
      <div className="mt-3 flex flex-wrap gap-1">
        {repo.tags.slice(0, 4).map((t) => <span key={t} className="gh-topic">{t}</span>)}
      </div>
      <div className="mt-3 flex items-center gap-4 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="lang-dot" style={{ background: LANG_COLOR[repo.language] }} /> {repo.language}
        </span>
        <span className="inline-flex items-center gap-1.5"><KindIcon /> {repo.kind}</span>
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
      <div className="mb-4 inline-flex rounded-md border border-line bg-subtle p-0.5" role="tablist" aria-label="Filter backend projects">
        {FILTERS.map((f) => {
          const n = f === "All" ? backendProjects.length : backendProjects.filter((r) => r.kind === f).length;
          const on = filter === f;
          return (
            <button
              key={f}
              role="tab"
              aria-selected={on}
              onClick={() => { setFilter(f); setShowAll(false); }}
              className={`flex items-center gap-1.5 rounded-[5px] px-3 py-1 text-sm ${on ? "border border-line bg-bg font-semibold shadow-sm" : "border border-transparent text-muted hover:text-fg"}`}
            >
              {f} <span className="counter">{n}</span>
            </button>
          );
        })}
      </div>

      <div key={filter} className="grid gap-4 sm:grid-cols-2">
        {shown.map((r) => <RepoCard key={r.name} repo={r} />)}
      </div>

      <div className="mt-4 flex justify-center gap-2">
        {hidden > 0 && (
          <button
            onClick={() => setShowAll((v) => !v)}
            className="btn"
          >
            {showAll ? "Show less" : `+ ${hidden} more`}
          </button>
        )}
        <a
          href={`https://github.com/${profile.githubUser}?tab=repositories`}
          target="_blank"
          rel="noreferrer"
          className="btn"
        >
          All repositories <ArrowUpRight className="size-3.5" />
        </a>
      </div>
    </Section>
  );
}

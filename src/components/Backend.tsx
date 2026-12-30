import { useState } from "react";
import { ArrowUpRight, BookMarked } from "lucide-react";
import PageHeader from "./PageHeader";
import { backendProjects, backendIcons, profile } from "../data/portfolio";
import type { RepoProject } from "../types";

const FILTERS = ["All", "NestJS", "Node.js"] as const;
type Filter = (typeof FILTERS)[number];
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
      <div className="flex items-start gap-2">
        <BookMarked className="mt-0.5 size-4 shrink-0 text-muted" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold group-hover:text-accent">{repo.title}</p>
          <p className="truncate font-mono text-xs text-muted">{repo.name}</p>
        </div>
        <span className="gh-label shrink-0">Public</span>
      </div>
      <p className="mt-3 line-clamp-2 flex-1 text-sm text-muted">{repo.description}</p>
      <div className="mt-3 flex flex-wrap gap-1">
        {repo.tags.slice(0, 4).map((t) => <span key={t} className="gh-topic">{t}</span>)}
      </div>
      <div className="mt-3 flex items-center gap-4 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="lang-dot" style={{ background: LANG_COLOR[repo.language] }} /> {repo.language}
        </span>
        <span className="inline-flex items-center gap-1.5"><KindIcon aria-hidden="true" /> {repo.kind}</span>
      </div>
    </a>
  );
}

// The Backend page (/backend): every API repository, filterable by framework.
export default function Backend() {
  const [filter, setFilter] = useState<Filter>("All");
  const list = filter === "All" ? backendProjects : backendProjects.filter((r) => r.kind === filter);
  const nest = backendProjects.filter((r) => r.kind === "NestJS").length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Backend APIs"
        meta={`${backendProjects.length} repositories · ${nest} NestJS · ${backendProjects.length - nest} Node.js`}
        lead="Server-side work outside client projects: REST APIs with authentication, multi-tenant data models, caching and rate limiting, built mostly with NestJS, Prisma and PostgreSQL."
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="inline-flex rounded-md border border-line bg-subtle p-0.5" role="group" aria-label="Filter backend projects">
          {FILTERS.map((f) => {
            const n = f === "All" ? backendProjects.length : backendProjects.filter((r) => r.kind === f).length;
            const on = filter === f;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(f)}
                className={`flex items-center gap-1.5 rounded-[5px] px-3 py-1 text-sm ${on ? "border border-line bg-bg font-semibold shadow-sm" : "border border-transparent text-muted hover:text-fg"}`}
              >
                {f} <span className="counter">{n}</span>
              </button>
            );
          })}
        </div>
        <a href={`https://github.com/${profile.githubUser}?tab=repositories`} target="_blank" rel="noreferrer" className="btn btn-sm">
          All repositories on GitHub <ArrowUpRight className="size-3.5" />
        </a>
      </div>

      <div key={filter} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {list.map((r) => <RepoCard key={r.name} repo={r} />)}
      </div>
    </div>
  );
}

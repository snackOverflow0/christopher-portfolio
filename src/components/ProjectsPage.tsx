import { useState } from "react";
import { ArrowRight, ExternalLink, Lock } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import PageHeader from "./PageHeader";
import { projects, backendProjects } from "../data/portfolio";
import type { Project } from "../types";
import { linkTo } from "../router";
import Picture from "./Picture";

// The Projects page (/projects): every client and personal project as a card with its
// screenshot, stack and links. Each card opens the project's own page.

const FILTERS = [
  { id: "all", label: "All" },
  { id: "client", label: "Client" },
  { id: "personal", label: "Personal" },
] as const;
type Filter = (typeof FILTERS)[number]["id"];

const src = (image: string) => (image && !image.startsWith("/") && !image.startsWith("http") ? `/${image}` : image);

function Card({ p }: { p: Project }) {
  const href = `/projects/${p.slug}`;
  return (
    <a href={href} onClick={linkTo(href)} className="repo-card group flex flex-col overflow-hidden rounded-md border border-line bg-bg">
      <div className="aspect-[16/10] overflow-hidden border-b border-line bg-subtle">
        {p.image ? (
          <Picture src={src(p.image)} sizes="(min-width: 640px) 440px, 100vw" alt="" loading="lazy" className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="grid h-full place-items-center font-display text-4xl text-muted">{p.title.charAt(0)}</div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-[15px] font-semibold group-hover:text-accent">{p.title}</h2>
          <span className="gh-label shrink-0">{p.kind === "client" ? "Client" : "Personal"}</span>
        </div>
        <p className="mt-1 text-sm text-muted">{p.summary}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-muted">
          <div className="flex items-center gap-2">
            {p.stack.slice(0, 5).map((Icon, i) => <Icon key={i} className="size-4" aria-hidden="true" />)}
            {p.stack.length === 0 && <span>{p.role}</span>}
          </div>
          <div className="flex items-center gap-3">
            {p.liveUrl && <span className="inline-flex items-center gap-1"><ExternalLink className="size-3.5" /> Live</span>}
            {p.repoUrl ? (
              <span className="inline-flex items-center gap-1"><FaGithub className="size-3.5" /> Code</span>
            ) : (
              <span className="inline-flex items-center gap-1"><Lock className="size-3.5" /> Private</span>
            )}
          </div>
        </div>
      </div>
    </a>
  );
}

export default function ProjectsPage() {
  const [filter, setFilter] = useState<Filter>(() => {
    const f = new URLSearchParams(window.location.search).get("filter");
    return f === "client" || f === "personal" ? f : "all";
  });
  // Keep the choice in the address, so Back from a project (or a shared link) shows the same list.
  const choose = (f: Filter) => {
    setFilter(f);
    window.history.replaceState(window.history.state, "", f === "all" ? "/projects" : `/projects?filter=${f}`);
  };
  const list = filter === "all" ? projects : projects.filter((p) => p.kind === filter);
  const clients = projects.filter((p) => p.kind === "client").length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Projects"
        meta={`${projects.length} projects · ${clients} client · ${projects.length - clients} personal`}
        lead="Client systems I've built for real businesses, and personal and team projects where I try new ideas end to end. Open any project for screenshots, features and the stack behind it."
      />

      <div className="flex items-center border-b border-line pb-4">
        <div className="inline-flex rounded-md border border-line bg-subtle p-0.5" role="group" aria-label="Filter projects">
          {FILTERS.map((f) => {
            const n = f.id === "all" ? projects.length : projects.filter((p) => p.kind === f.id).length;
            const on = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={on}
                onClick={() => choose(f.id)}
                className={`flex items-center gap-1.5 rounded-[5px] px-3 py-1 text-sm ${on ? "border border-line bg-bg font-semibold shadow-sm" : "border border-transparent text-muted hover:text-fg"}`}
              >
                {f.label} <span className="counter">{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div key={filter} className="grid gap-4 sm:grid-cols-2">
        {list.map((p) => <Card key={p.slug} p={p} />)}
      </div>

      <a href="/backend" onClick={linkTo("/backend")} className="group flex items-center justify-between gap-4 rounded-md border border-line bg-subtle p-4">
        <div>
          <p className="text-[15px] font-semibold group-hover:text-accent">Looking for backend work?</p>
          <p className="text-sm text-muted">{backendProjects.length} REST APIs in NestJS and Node.js live on the Backend page.</p>
        </div>
        <ArrowRight className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" />
      </a>
    </div>
  );
}

import { ArrowUpRight, BookOpen, Map, Wrench, type LucideIcon } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import type { IconType } from "react-icons";
import PageHeader from "./PageHeader";
import Section from "./Section";
import { resources } from "../data/portfolio";

// The Resources page (/resources), like Marwie's: my own starters first, then the docs, tools
// and learning paths I recommend. Edit `resources` in src/data/portfolio.ts.

const host = (href: string) => new URL(href).hostname.replace(/^www\./, "");
// One icon per group, by position: my GitHub, docs, tools, learning paths.
const GROUP_ICONS: (LucideIcon | IconType)[] = [FaGithub, BookOpen, Wrench, Map];

export default function ResourcesPage() {
  const total = resources.reduce((n, g) => n + g.items.length, 0);
  return (
    <div className="space-y-12">
      <PageHeader
        title="Resources"
        meta={`${total} links · ${resources.length} groups`}
        lead="Starter projects from my GitHub and the documentation, tools and roadmaps I rely on. Useful if you're learning web or backend development."
      />
      {resources.map((g, gi) => {
        const Icon = GROUP_ICONS[gi] ?? BookOpen;
        return (
        <Section key={g.label} title={g.label} count={g.items.length}>
          {g.items.map((r) => (
            <a key={r.href} href={r.href} target="_blank" rel="noreferrer" className="group flex items-center gap-4 border-b border-line py-3.5 last:border-0">
              <span className="grid size-10 shrink-0 place-items-center rounded-md border border-line bg-subtle text-muted">
                <Icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="flex items-center gap-2 text-[15px] font-semibold group-hover:text-accent">
                  {r.title}
                  {r.tag && <span className="gh-label">{r.tag}</span>}
                </h3>
                <p className="truncate text-sm text-muted">{r.note}</p>
              </div>
              <span className="hidden shrink-0 text-sm text-muted sm:block">{host(r.href)}</span>
              <ArrowUpRight className="size-4 shrink-0 text-muted group-hover:text-accent" />
            </a>
          ))}
        </Section>
        );
      })}
    </div>
  );
}

import { ArrowRight, Server, Users } from "lucide-react";
import Section from "./Section";
import { backendProjects, involvement } from "../data/portfolio";
import { linkTo } from "../router";

// Home-page pointers to the Backend and Community pages, in the same row style as projects.
const rows = [
  {
    href: "/backend",
    icon: Server,
    title: "Backend APIs",
    text: `${backendProjects.length} REST APIs in NestJS and Node.js, with auth, multi-tenancy and caching`,
    meta: `${backendProjects.length} repos`,
  },
  {
    href: "/community",
    icon: Users,
    title: "Community",
    text: "Pitching competitions, ICT summits and web design contests",
    meta: `${involvement.length} events`,
  },
];

export default function MoreWork() {
  return (
    <Section title="More work">
      {rows.map(({ href, icon: Icon, title, text, meta }) => (
        <a key={href} href={href} onClick={linkTo(href)} className="group flex items-center gap-4 border-b border-line py-3.5 last:border-0">
          <span className="grid size-10 shrink-0 place-items-center rounded-md border border-line bg-subtle text-muted">
            <Icon className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-[15px] font-semibold group-hover:text-accent">{title}</h3>
            <p className="truncate text-sm text-muted">{text}</p>
          </div>
          <span className="hidden shrink-0 text-sm text-muted sm:block">{meta}</span>
          <ArrowRight className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" />
        </a>
      ))}
    </Section>
  );
}

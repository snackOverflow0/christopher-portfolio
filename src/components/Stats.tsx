import { ArrowUpRight } from "lucide-react";
import { profile, projects, education, githubStats } from "../data/portfolio";
import { isInternal, linkTo } from "../router";
import CountUp from "./CountUp";

// Three numbers with small arrows, shown to employers on the /hire page.
// The list gives a start year without a month, so the first calendar year doesn't count as a full one.
// Otherwise the number would jump every January 1, before the year is up.
const startYear = parseInt(education[0]?.date ?? "", 10);
const years = Number.isFinite(startYear) ? Math.max(1, new Date().getFullYear() - startYear - 1) : 0;

const stats = [
  { value: String(githubStats.publicRepos), label: "GitHub repos", href: `https://github.com/${profile.githubUser}?tab=repositories` },
  { value: String(projects.length), label: "Featured projects", href: "/projects" },
  ...(years ? [{ value: `${years}+ yrs`, label: "Years coding", href: "/about" }] : []),
];

export default function Stats() {
  return (
    <div className="grid grid-cols-3 gap-4">
      {stats.map((s) => (
        <a key={s.label} href={s.href} {...(isInternal(s.href) ? { onClick: linkTo(s.href) } : { target: "_blank", rel: "noreferrer" })} className="group">
          <div className="flex items-start justify-between">
            <span className="font-display text-[26px] font-medium leading-none sm:text-3xl"><CountUp value={s.value} /></span>
            <ArrowUpRight className="size-3.5 text-muted transition group-hover:text-accent" />
          </div>
          <span className="mt-1 block text-sm text-muted">{s.label}</span>
        </a>
      ))}
    </div>
  );
}

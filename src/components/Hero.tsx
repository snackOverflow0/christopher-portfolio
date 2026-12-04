import { BookOpen } from "lucide-react";
import { profile, projects, education, githubStats } from "../data/portfolio";
import CountUp from "./CountUp";

// The profile README box: "snackOverflow0 / README.md" with the intro and a few numbers.

const startYear = parseInt(education[0]?.date ?? "", 10);
const years = Number.isFinite(startYear) ? Math.max(1, new Date().getFullYear() - startYear) : 0;

const stats = [
  { value: String(githubStats.publicRepos), label: "GitHub repos", href: "#github" },
  { value: String(projects.length), label: "Featured projects", href: "#projects" },
  ...(years ? [{ value: `${years}+ yrs`, label: "Learning to code", href: "#education" }] : []),
];

export default function Hero() {
  const p = profile;
  const first = p.name.split(" ")[0];
  return (
    <section id="top" className="glass scroll-mt-16 rounded-md">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2.5 text-sm">
        <BookOpen className="size-4 text-muted" />
        <span><span className="text-muted">{p.githubUser}</span> <span className="text-muted">/</span> <span className="font-semibold">README</span><span className="text-muted">.md</span></span>
      </div>
      <div className="p-4 sm:p-6">
        <h2 className="border-b border-line pb-2 text-2xl font-semibold">Hi, I'm {first} 👋</h2>
        <p className="mt-4 text-base/7">
          {p.intro}{" "}
          {p.introChips.map(({ label, icon: Icon, color }) => (
            <span key={label} className="mx-0.5 inline-flex items-center gap-1 rounded-md bg-neutral-muted px-1.5 py-px align-middle font-mono text-[13px]">
              <Icon className={color} /> {label}
            </span>
          ))}
          . {p.outro}
        </p>
        <ul className="mt-4 list-disc space-y-1 pl-6 text-base marker:text-muted">
          <li>🔭 Building: client systems for a US travel agency</li>
          <li>🌱 Learning: backend architecture with NestJS, Prisma and PostgreSQL</li>
          <li>📫 Reach me: <a href={`mailto:${p.email}`} className="link">{p.email}</a></li>
        </ul>

        <div className="mt-6 grid grid-cols-3 overflow-hidden rounded-md border border-line">
          {stats.map((s, i) => (
            <a key={s.label} href={s.href} className={`px-3 py-3 hover:bg-subtle ${i ? "border-l border-line" : ""}`}>
              <span className="block font-display text-2xl font-semibold"><CountUp value={s.value} /></span>
              <span className="text-xs text-muted">{s.label}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

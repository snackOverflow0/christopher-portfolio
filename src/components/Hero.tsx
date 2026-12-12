import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { profile, projects, education, githubStats } from "../data/portfolio";
import { linkTo } from "../router";
import CountUp from "./CountUp";
import { openContact } from "./ContactModal";

// Marwie's hero: round photo on the left; name, role and a resume button on the right; the intro
// fading out into "More about me"; then three numbers with small arrows.

const startYear = parseInt(education[0]?.date ?? "", 10);
const years = Number.isFinite(startYear) ? Math.max(1, new Date().getFullYear() - startYear) : 0;

const stats = [
  { value: String(githubStats.publicRepos), label: "GitHub repos", href: `https://github.com/${profile.githubUser}?tab=repositories` },
  { value: String(projects.length), label: "Featured projects", href: "#projects" },
  ...(years ? [{ value: `${years}+ yrs`, label: "Years coding", href: "/about" }] : []),
];

export default function Hero() {
  const p = profile;
  const hasResume = p.resumeUrl && p.resumeUrl !== "#";

  return (
    <section id="top" className="scroll-mt-20">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
        {p.avatar ? (
          <img
            src={p.avatar}
            alt={p.name}
            width={280}
            height={280}
            fetchPriority="high"
            decoding="async"
            className="size-48 shrink-0 rounded-full border border-line object-cover grayscale transition duration-700 hover:grayscale-0 sm:size-[280px]"
          />
        ) : (
          <div className="grid size-48 shrink-0 place-items-center rounded-full border border-line bg-subtle font-display text-5xl text-muted sm:size-[280px]">{p.initials}</div>
        )}

        <div className="min-w-0 flex-1">
          <h1 className="text-[22px] font-semibold leading-tight">{p.name}</h1>
          <p className="text-base text-muted">{p.role}</p>

          <div className="mt-4 flex items-center gap-2 text-sm">
            <span className="pulse-dot" /> <span className="text-muted">Open for projects · {p.location}</span>
          </div>

          {/* Intro fades out after a few lines, like Marwie's */}
          <p className="mt-3 line-clamp-4 text-base/7 text-muted [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
            {p.intro}{" "}
            {p.introChips.map(({ label, icon: Icon, color }) => (
              <span key={label} className="mx-0.5 inline-flex items-center gap-1 rounded-md bg-neutral-muted px-1.5 py-px align-middle font-mono text-[13px] text-fg">
                <Icon className={color} /> {label}
              </span>
            ))}
            . {p.outro}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button onClick={openContact} className="btn btn-primary"><Mail className="size-4" /> Get in touch</button>
            {hasResume && <a href={p.resumeUrl} target="_blank" rel="noreferrer" className="btn">Resume</a>}
            <a href="/about" onClick={linkTo("/about")} className="ml-1 inline-flex items-center gap-1 text-sm text-muted hover:text-accent">
              More about me <ArrowRight className="size-3.5" />
            </a>
          </div>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-3 gap-4">
        {stats.map((s) => {
          const internal = s.href.startsWith("/");
          const external = s.href.startsWith("http");
          return (
            <a
              key={s.label}
              href={s.href}
              {...(internal ? { onClick: linkTo(s.href) } : external ? { target: "_blank", rel: "noreferrer" } : {})}
              className="group"
            >
              <div className="flex items-start justify-between">
                <span className="font-display text-[26px] font-medium leading-none sm:text-3xl"><CountUp value={s.value} /></span>
                <ArrowUpRight className="size-3.5 text-muted transition group-hover:text-accent" />
              </div>
              <span className="mt-1 block text-sm text-muted">{s.label}</span>
            </a>
          );
        })}
      </div>
    </section>
  );
}

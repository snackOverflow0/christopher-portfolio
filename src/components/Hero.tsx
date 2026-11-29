import { useState } from "react";
import { ArrowDown, ArrowUpRight, FileText, MapPin } from "lucide-react";
import { profile, projects, involvement, education } from "../data/portfolio";

// Years since the first year listed in education (e.g. "2022 - 2027" -> since 2022).
const startYear = parseInt(education[0]?.date ?? "", 10);
const years = Number.isFinite(startYear) ? Math.max(1, new Date().getFullYear() - startYear) : 0;

const stats = [
  { value: String(projects.length), label: "Projects built", href: "#projects" },
  { value: String(involvement.length), label: involvement.length === 1 ? "Startup pitch" : "Events and pitches", href: "#involvement" },
  ...(years ? [{ value: `${years}+ yrs`, label: "Learning to code", href: "#education" }] : []),
];

export default function Hero() {
  const p = profile;
  const [expanded, setExpanded] = useState(false);
  const hasResume = p.resumeUrl && p.resumeUrl !== "#";

  return (
    <section id="top" data-reveal data-spotlight className="glass scroll-mt-24 rounded-[20px] p-5 sm:p-7">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
        {/* Black-and-white round photo, like Marwie's */}
        {p.avatar ? (
          <img
            src={p.avatar}
            alt={p.name}
            className="size-36 shrink-0 rounded-full object-cover grayscale sm:size-44"
          />
        ) : (
          <div className="grid size-36 shrink-0 place-items-center rounded-full border border-line bg-chip text-4xl font-medium text-soft sm:size-44">
            {p.initials}
          </div>
        )}

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <div className="flex items-start justify-center gap-3 sm:justify-start">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">{p.name}</h1>
              <p className="text-[15px] text-muted">{p.role}</p>
            </div>
            {hasResume && (
              <a
                href={p.resumeUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Resume"
                title="Resume"
                className="mt-1 grid size-9 place-items-center rounded-full border border-line bg-chip text-muted hover:text-fg"
              >
                <FileText className="size-4" />
              </a>
            )}
          </div>

          <p className="mt-1 flex items-center justify-center gap-1 text-sm text-soft sm:justify-start">
            <MapPin className="size-3.5" /> {p.location}
          </p>

          <div className={`relative mt-4 text-[15px]/7 text-muted ${expanded ? "" : "line-clamp-3"}`}>
            {p.intro}{" "}
            {p.introChips.map(({ label, icon: Icon, color }) => (
              <span key={label} className="mx-0.5 inline-flex items-center gap-1.5 rounded-md border border-line bg-chip px-2 py-0.5 align-middle text-sm text-fg">
                <Icon className={color} /> {label}
              </span>
            ))}
            . {p.outro}
          </div>
          <button
            onClick={() => setExpanded((v) => !v)}
            className="mt-2 inline-flex items-center gap-1.5 text-sm text-soft hover:text-fg"
          >
            <ArrowDown className={`size-3.5 transition ${expanded ? "rotate-180" : ""}`} />
            {expanded ? "Show less" : "More about me"}
          </button>

          <div className="mt-4 flex justify-center gap-2 sm:justify-start">
            {p.socials.filter((s) => s.href !== "#").map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="grid size-9 place-items-center rounded-full border border-line bg-chip text-muted hover:text-fg"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="mt-6 grid grid-cols-3 gap-3 border-t border-line pt-5">
        {stats.map((s) => (
          <a key={s.label} href={s.href} className="group">
            <div className="flex items-start justify-between">
              <span className="text-2xl font-medium tracking-tight sm:text-3xl">{s.value}</span>
              <ArrowUpRight className="size-3.5 text-soft transition group-hover:text-fg" />
            </div>
            <span className="text-xs text-soft sm:text-sm">{s.label}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

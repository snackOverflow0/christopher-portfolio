import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import Section from "./Section";
import { profile, githubStats, backendProjects } from "../data/portfolio";

interface Day { date: string; count: number; level: number }
interface ContributionData { total?: { lastYear?: number }; contributions: Day[] }

// Dot colors for contribution levels 0 (none) to 4 (most).
const LEVELS = ["bg-line", "bg-emerald-900", "bg-emerald-700", "bg-emerald-500", "bg-emerald-300"];

export default function GitHubActivity() {
  const [data, setData] = useState<ContributionData | null>(null);
  const calendar = useRef<HTMLDivElement>(null);

  // Public API that returns the contribution calendar for any GitHub username.
  useEffect(() => {
    fetch(`https://github-contributions-api.jogruber.de/v4/${profile.githubUser}?y=last`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null));
  }, []);

  const days = data?.contributions ?? [];

  // Start the calendar scrolled to the most recent weeks.
  useEffect(() => {
    if (calendar.current) calendar.current.scrollLeft = calendar.current.scrollWidth;
  }, [days.length]);
  // The grid fills top-to-bottom, so pad the first column so days land on the right weekday.
  const padding = days.length ? new Date(days[0].date).getDay() : 0;
  const totalLang = githubStats.languages.reduce((n, l) => n + l.count, 0);

  const tiles = [
    { value: githubStats.publicRepos, label: "Public repositories" },
    { value: backendProjects.length, label: "Backend APIs" },
    { value: data?.total?.lastYear ?? "—", label: "Contributions this year" },
  ];

  return (
    <Section id="github" title="GitHub at a glance" action={{ label: `@${profile.githubUser}`, href: `https://github.com/${profile.githubUser}` }}>
      <div className="grid grid-cols-3 gap-3">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl border border-line bg-chip p-3">
            <p className="text-2xl font-medium tabular-nums tracking-tight">{typeof t.value === "number" ? t.value.toLocaleString() : t.value}</p>
            <p className="text-xs text-soft">{t.label}</p>
          </div>
        ))}
      </div>

      {/* Language breakdown across public repos */}
      <div className="mt-5">
        <div className="flex h-2.5 overflow-hidden rounded-full bg-line">
          {githubStats.languages.map((l, i) => (
            <span
              key={l.label}
              className="lang-seg h-full"
              style={{ width: `${(l.count / totalLang) * 100}%`, background: l.color, "--i": i } as CSSProperties}
            />
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-soft">
          {githubStats.languages.map((l) => (
            <span key={l.label} className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: l.color }} />
              {l.label} <span className="tabular-nums">{Math.round((l.count / totalLang) * 100)}%</span>
            </span>
          ))}
          <span className="ml-auto">On GitHub since {githubStats.since}</span>
        </div>
      </div>

      {/* Contribution calendar */}
      <div ref={calendar} className="thin-scroll mt-5 overflow-x-auto border-t border-line pb-1 pt-5">
        {days.length ? (
          <div className="grid w-max grid-flow-col grid-rows-7 gap-[3.98px]">
            {Array.from({ length: padding }).map((_, i) => <span key={"p" + i} className="size-2" />)}
            {days.map((d) => (
              <span key={d.date} title={`${d.count} on ${d.date}`} className={`size-2 rounded-full ${LEVELS[d.level]}`} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-soft">Loading contributions…</p>
        )}
      </div>
      <a
        href={`https://github.com/${profile.githubUser}`}
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-flex items-center gap-1 text-sm text-soft hover:text-fg"
      >
        View full profile <ArrowUpRight className="size-3.5" />
      </a>
    </Section>
  );
}

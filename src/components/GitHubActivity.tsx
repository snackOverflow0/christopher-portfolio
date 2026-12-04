import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import Section from "./Section";
import { profile, githubStats, backendProjects } from "../data/portfolio";

interface Day { date: string; count: number; level: number }
interface ContributionData { total?: { lastYear?: number }; contributions: Day[] }

// GitHub contribution greens, levels 0 (none) to 4 (most); defined per theme in index.css.
const LEVEL_VARS = ["var(--cal-0)", "var(--cal-1)", "var(--cal-2)", "var(--cal-3)", "var(--cal-4)"];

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
          <div key={t.label} className="rounded-md border border-line p-3">
            <p className="font-display text-2xl font-semibold tabular-nums">{typeof t.value === "number" ? t.value.toLocaleString() : t.value}</p>
            <p className="text-xs text-soft">{t.label}</p>
          </div>
        ))}
      </div>

      {/* Language breakdown across public repos */}
      <div className="mt-5">
        <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-line">
          {githubStats.languages.map((l, i) => (
            <span
              key={l.label}
              className="h-full"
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
      <div className="mt-5 border-t border-line pt-4">
        <h3 className="mb-2 text-sm font-normal">
          {data?.total?.lastYear !== undefined ? `${data.total.lastYear.toLocaleString()} contributions in the last year` : "Contributions in the last year"}
        </h3>
        <div ref={calendar} className="thin-scroll overflow-x-auto rounded-md border border-line p-3">
          {days.length ? (
            <div className="grid w-max grid-flow-col grid-rows-7 gap-[3px]">
              {Array.from({ length: padding }).map((_, i) => <span key={"p" + i} className="size-[10px]" />)}
              {days.map((d) => (
                <span
                  key={d.date}
                  title={`${d.count} contribution${d.count === 1 ? "" : "s"} on ${d.date}`}
                  className="size-[10px] rounded-[2px] outline outline-1 -outline-offset-1 outline-[#1f23280d]"
                  style={{ background: LEVEL_VARS[d.level] }}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">Loading contributions…</p>
          )}
          <div className="mt-2 flex items-center justify-end gap-1 text-xs text-muted">
            Less {LEVEL_VARS.map((c) => <span key={c} className="size-[10px] rounded-[2px]" style={{ background: c }} />)} More
          </div>
        </div>
      </div>
      <a
        href={`https://github.com/${profile.githubUser}`}
        target="_blank"
        rel="noreferrer"
        className="link mt-4 inline-flex items-center gap-1 text-sm"
      >
        View full profile <ArrowUpRight className="size-3.5" />
      </a>
    </Section>
  );
}

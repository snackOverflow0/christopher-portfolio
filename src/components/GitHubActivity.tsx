import { useEffect, useRef, useState } from "react";
import Section from "./Section";
import { profile } from "../data/portfolio";

interface Day { date: string; count: number; level: number }
interface ContributionData { total?: { lastYear?: number }; contributions: Day[] }

// GitHub contribution greens, levels 0 (none) to 4 (most); defined per theme in index.css.
const LEVEL_VARS = ["var(--cal-0)", "var(--cal-1)", "var(--cal-2)", "var(--cal-3)", "var(--cal-4)"];

export default function GitHubActivity() {
  const [data, setData] = useState<ContributionData | null>(null);
  const [failed, setFailed] = useState(false);
  const calendar = useRef<HTMLDivElement>(null);

  // Public API that returns the contribution calendar for any GitHub username. It's a free outside
  // service, so a slow or failed answer (8 s limit) shows a link to the GitHub profile instead of
  // "Loading…" forever.
  useEffect(() => {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 8000);
    fetch(`https://github-contributions-api.jogruber.de/v4/${profile.githubUser}?y=last`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: ContributionData) => {
        if (!Array.isArray(d?.contributions) || !d.contributions.length) throw new Error("empty");
        setData(d);
      })
      .catch(() => setFailed(true))
      .finally(() => window.clearTimeout(timer));
    return () => { window.clearTimeout(timer); ctrl.abort(); };
  }, []);

  const days = data?.contributions ?? [];

  // Start the calendar scrolled to the most recent weeks.
  useEffect(() => {
    if (calendar.current) calendar.current.scrollLeft = calendar.current.scrollWidth;
  }, [days.length]);
  // The grid fills top-to-bottom, so pad the first column so days land on the right weekday.
  // A plain date is read as midnight UTC, so ask for the UTC weekday: the local one is a day early in the Americas.
  const padding = days.length ? new Date(days[0].date).getUTCDay() : 0;
  const total = data?.total?.lastYear;
  const label = total !== undefined ? `${total.toLocaleString()} contributions in the last year` : "Contributions in the last year";

  return (
    <Section id="github" title="GitHub" action={{ label, href: `https://github.com/${profile.githubUser}` }}>
      {/* Contribution calendar */}
      <div className="pt-4">
        <div ref={calendar} tabIndex={0} role="region" aria-label="Contribution calendar" className="thin-scroll overflow-x-auto pb-1">
          {days.length ? (
            <div role="img" aria-label={label} className="grid w-max grid-flow-col grid-rows-7 gap-[3px]">
              {Array.from({ length: padding }).map((_, i) => <span key={"p" + i} className="size-[9px]" />)}
              {days.map((d) => (
                <span
                  key={d.date}
                  title={`${d.count} contribution${d.count === 1 ? "" : "s"} on ${d.date}`}
                  className="size-[9px] rounded-[2px] outline outline-1 -outline-offset-1 outline-[#1f23280d]"
                  style={{ background: LEVEL_VARS[d.level] }}
                />
              ))}
            </div>
          ) : failed ? (
            <p className="text-sm text-muted">
              The contribution calendar couldn't load right now.{" "}
              <a href={`https://github.com/${profile.githubUser}`} target="_blank" rel="noreferrer" className="font-semibold text-accent hover:underline">
                See my activity on GitHub
              </a>
            </p>
          ) : (
            <div className="grid w-max grid-flow-col grid-rows-7 gap-[3px]" aria-label="Loading contributions" role="status">
              {Array.from({ length: 53 * 7 }).map((_, i) => <span key={i} className="size-[9px] animate-pulse rounded-[2px]" style={{ background: LEVEL_VARS[0] }} />)}
            </div>
          )}
          <div className="mt-2 flex items-center justify-end gap-1 text-xs text-muted">
            Less {LEVEL_VARS.map((c) => <span key={c} className="size-[9px] rounded-[2px]" style={{ background: c }} />)} More
          </div>
        </div>
      </div>
    </Section>
  );
}

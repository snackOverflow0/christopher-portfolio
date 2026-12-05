import { useEffect, useRef, useState } from "react";
import Section from "./Section";
import { profile } from "../data/portfolio";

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
  const total = data?.total?.lastYear;
  const label = total !== undefined ? `${total.toLocaleString()} contributions in the last year` : "Contributions in the last year";

  return (
    <Section id="github" title="GitHub" action={{ label, href: `https://github.com/${profile.githubUser}` }}>
      {/* Contribution calendar */}
      <div className="pt-4">
        <div ref={calendar} className="thin-scroll overflow-x-auto pb-1">
          {days.length ? (
            <div className="grid w-max grid-flow-col grid-rows-7 gap-[3px]">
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
          ) : (
            <p className="text-sm text-muted">Loading contributions…</p>
          )}
          <div className="mt-2 flex items-center justify-end gap-1 text-xs text-muted">
            Less {LEVEL_VARS.map((c) => <span key={c} className="size-[9px] rounded-[2px]" style={{ background: c }} />)} More
          </div>
        </div>
      </div>
    </Section>
  );
}

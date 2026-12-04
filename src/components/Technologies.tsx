import Section from "./Section";
import { technologies } from "../data/portfolio";

// One label per row of `technologies` in src/data/portfolio.ts.
const LABELS = ["Frontend", "Backend and data", "Hosting and CMS", "Tools", "Other"];

// Label-and-list rows, like Marwie's Stack section.
export default function Technologies() {
  return (
    <Section id="stack" title="Stack">
      <div className="space-y-3">
        {technologies.map((row, i) => (
          <div key={i} className="flex flex-col gap-2 sm:flex-row sm:gap-4">
            <p className="w-36 shrink-0 pt-0.5 text-sm font-semibold">{LABELS[i] ?? "More"}</p>
            <div className="flex flex-wrap gap-1.5">
              {row.map(({ label, icon: Icon, color }) => (
                <span key={label} className="inline-flex items-center gap-1.5 rounded-md border border-line bg-subtle px-2 py-0.5 text-[13px]">
                  <Icon className={color} /> {label}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

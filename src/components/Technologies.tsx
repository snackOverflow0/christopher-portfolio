import Section from "./Section";
import { technologies } from "../data/portfolio";

// One label per row of `technologies` in src/data/portfolio.ts.
const LABELS = ["Frontend", "Backend and data", "Hosting and CMS", "Tools", "Other"];

// Marwie's Stack section: a label on the left, a plain comma list on the right, rows divided.
export default function Technologies() {
  return (
    <Section id="stack" title="Stack">
      {technologies.map((row, i) => (
        <div key={i} className="grid gap-1 border-b border-line py-3.5 last:border-0 sm:grid-cols-[180px_1fr] sm:gap-4">
          <p className="text-[15px] text-muted">{LABELS[i] ?? "More"}</p>
          <p className="text-[15px]">{row.map((t) => t.label).join(", ")}</p>
        </div>
      ))}
    </Section>
  );
}

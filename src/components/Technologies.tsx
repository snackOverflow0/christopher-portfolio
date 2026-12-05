import Section from "./Section";
import { stackGroups } from "../data/portfolio";

// Marwie's home-page Stack: a label on the left, a plain comma list on the right, rows divided.
// "View all" opens the full Stack page. Edit `stackGroups` in src/data/portfolio.ts.
export default function Technologies() {
  return (
    <Section id="stack" title="Stack" action={{ label: "View all", href: "/stack" }}>
      {stackGroups.map((g) => (
        <div key={g.label} className="grid gap-1 border-b border-line py-3.5 last:border-0 sm:grid-cols-[180px_1fr] sm:gap-4">
          <p className="text-[15px] text-muted">{g.label}</p>
          <p className="text-[15px]">{g.items.map((t) => t.label).join(", ")}</p>
        </div>
      ))}
    </Section>
  );
}

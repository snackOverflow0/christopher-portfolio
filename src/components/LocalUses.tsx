import Section from "./Section";
import { localUses } from "../data/portfolio";

// What a small website can do for each kind of business. On the home page and the Services page.
export default function LocalUses() {
  return (
    <Section title="For local businesses">
      <dl className="grid sm:grid-cols-2 sm:gap-x-8">
        {localUses.map((u) => (
          <div key={u.title} className="border-b border-line py-3.5">
            <dt className="text-[15px] font-semibold">{u.title}</dt>
            <dd className="text-sm text-muted">{u.text}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

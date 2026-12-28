import Section from "./Section";
import { serviceProcess } from "../data/portfolio";

// "How I work", shown on the home page and the Services page.
export default function Process() {
  return (
    <Section title="How I work">
      <ol className="pt-1">
        {serviceProcess.map((step, i) => (
          <li key={step.title} className="flex gap-4 border-b border-line py-3.5 last:border-0">
            <span className="grid size-7 shrink-0 place-items-center rounded-full border border-line font-mono text-xs text-muted">{i + 1}</span>
            <div>
              <p className="text-[15px] font-semibold">{step.title}</p>
              <p className="text-sm text-muted">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

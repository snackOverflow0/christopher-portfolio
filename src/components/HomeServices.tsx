import { ArrowRight } from "lucide-react";
import Section from "./Section";
import { services } from "../data/portfolio";
import { linkTo } from "../router";

// Short version of the Services page for the home page, so business owners see what they can
// hire me for without opening the menu. The content comes from `services` in portfolio.ts.
export default function HomeServices() {
  return (
    <Section id="services" title="What I can build" action={{ label: "All services", href: "/services" }}>
      <ul>
        {services.map((s) => (
          <li key={s.title} className="border-b border-line">
            <a href="/services" onClick={linkTo("/services")} className="group flex items-center justify-between gap-4 py-3.5">
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold group-hover:text-accent">{s.title}</span>
                <span className="block text-sm text-muted">{s.summary}</span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-accent" />
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}

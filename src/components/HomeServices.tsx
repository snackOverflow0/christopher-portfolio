import { ArrowRight, Mail } from "lucide-react";
import Section from "./Section";
import { services } from "../data/portfolio";
import { linkTo } from "../router";
import { openContact } from "./ContactModal";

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
      <div className="mt-5 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">Have a business in La Union or anywhere else? Tell me what you need.</p>
        <button onClick={openContact} className="btn btn-primary shrink-0"><Mail className="size-4" /> Message me</button>
      </div>
    </Section>
  );
}

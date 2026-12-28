import { ArrowRight, Mail } from "lucide-react";
import { profile } from "../data/portfolio";
import { goToSection, linkTo } from "../router";
import { openContact } from "./ContactModal";
import Picture from "./Picture";

// The top of the home page speaks to business owners: what they get, then how to get in touch.
// Employers have their own page at /hire. The words come from `profile.pitch` in portfolio.ts.
export default function Hero() {
  const p = profile;

  return (
    <section id="top" className="scroll-mt-20">
      <div className="flex items-center gap-4">
        {p.avatar ? (
          <Picture src={p.avatar} sizes="80px" alt={p.name} width={80} height={80} fetchPriority="high" decoding="async" className="size-20 shrink-0 rounded-full border border-line object-cover" />
        ) : (
          <div className="grid size-20 shrink-0 place-items-center rounded-full border border-line bg-subtle font-display text-2xl text-muted">{p.initials}</div>
        )}
        <div className="min-w-0">
          <p className="text-base font-semibold">{p.name} · {p.business.name}</p>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted"><span className="pulse-dot" /> Open for projects · {p.location}</p>
        </div>
      </div>

      <h1 className="mt-7 text-balance font-display text-[32px] font-semibold leading-[1.15] sm:text-[42px]">{p.pitch.title}</h1>
      <p className="mt-4 text-[17px] leading-8 text-muted">{p.pitch.text}</p>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button onClick={openContact} className="btn btn-primary"><Mail className="size-4" /> Tell me what you need</button>
        <button onClick={() => goToSection("#projects")} className="btn">See client work</button>
      </div>
      <a href="/hire" onClick={linkTo("/hire")} className="mt-5 inline-flex items-center gap-1 text-sm text-muted hover:text-accent">
        Hiring a developer? See my experience and resume <ArrowRight className="size-3.5" />
      </a>
    </section>
  );
}

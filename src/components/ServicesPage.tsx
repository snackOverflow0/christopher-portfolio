import { useState } from "react";
import { AppWindow, ArrowRight, Check, Globe, Server, Workflow, type LucideIcon } from "lucide-react";
import PageHeader from "./PageHeader";
import Section from "./Section";
import { services, localUses, serviceProcess, projects, profile } from "../data/portfolio";
import type { Service } from "../types";
import { linkTo } from "../router";
import InquiryForm from "./InquiryForm";

// The Services page (/services), like Marwie's: what I can build for you, what each service
// includes, real work as examples, how a project runs, and a way to get in touch.

const ICONS: Record<Service["icon"], LucideIcon> = { app: AppWindow, site: Globe, api: Server, automation: Workflow };

function exampleLink(ref: string) {
  if (ref.startsWith("/")) return { href: ref, label: ref === "/backend" ? "Backend APIs" : ref };
  const p = projects.find((x) => x.slug === ref);
  return p ? { href: `/projects/${p.slug}`, label: p.title } : null;
}

export default function ServicesPage() {
  // Picking "Inquire" on a service pre-selects it in the form; the key remounts the form.
  const [help, setHelp] = useState({ value: "", n: 0 });
  const inquire = (value = "") => {
    setHelp((h) => ({ value, n: h.n + 1 }));
    window.setTimeout(() => document.getElementById("inquiry")?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
  };

  return (
    <div className="space-y-14">
      <PageHeader
        title={`${profile.business.name} services`}
        meta={`${profile.business.tagline} · Local and remote clients`}
        lead={`${profile.business.name} is the name I work under. I build websites, booking and office systems, and APIs for small businesses. I'm based in ${profile.location}, and you deal directly with me from the first call to launch.`}
      >
        <div className="flex flex-wrap gap-2">
          <button onClick={() => inquire()} className="btn btn-primary">Start a project</button>
          <a href="/projects" onClick={linkTo("/projects")} className="btn">See my work</a>
        </div>
      </PageHeader>

      <Section title="What I can build" count={services.length}>
        <div className="grid gap-4 pt-4 sm:grid-cols-2">
          {services.map((s) => {
            const Icon = ICONS[s.icon];
            const examples = s.examples.map(exampleLink).filter((x): x is { href: string; label: string } => !!x);
            return (
              <article key={s.title} className="flex flex-col rounded-md border border-line p-5">
                <span className="grid size-10 place-items-center rounded-md border border-line bg-subtle text-muted">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.summary}</p>
                <ul className="mt-4 space-y-1.5 text-sm">
                  {s.includes.map((i) => (
                    <li key={i} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-[var(--success)]" /> {i}</li>
                  ))}
                </ul>
                <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                {examples.length > 0 ? (
                  <p className="text-xs text-muted">
                    Example:{" "}
                    {examples.map((e, i) => (
                      <span key={e.href}>
                        <a href={e.href} onClick={linkTo(e.href)} className="link">{e.label}</a>
                        {i < examples.length - 1 ? ", " : ""}
                      </span>
                    ))}
                  </p>
                ) : <span />}
                  <button onClick={() => inquire(s.title)} className="btn btn-sm shrink-0">
                    Inquire <ArrowRight className="size-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </Section>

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

      <InquiryForm key={help.n} initialHelp={help.value} />
    </div>
  );
}

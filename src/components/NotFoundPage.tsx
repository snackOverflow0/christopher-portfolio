import { ArrowLeft } from "lucide-react";
import PageHeader from "./PageHeader";
import { linkTo } from "../router";

// Shown for any address that isn't a page on this site (a typo, an old link).
const LINKS = [
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "More about me" },
  { href: "/services", label: "Services" },
  { href: "/stack", label: "Stack" },
];

export default function NotFoundPage() {
  return (
    <section>
      <PageHeader title="Page not found" lead={<>There's nothing at <code className="rounded bg-chip px-1.5 py-0.5 text-sm">{window.location.pathname}</code>. It may have moved, or the link has a typo.</>} />
      <div className="mt-6 flex flex-wrap gap-2">
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} onClick={linkTo(l.href)} className="rounded-md border border-line px-3 py-1.5 text-sm hover:border-accent hover:text-accent">
            {l.label}
          </a>
        ))}
      </div>
      <a href="/" onClick={linkTo("/")} className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline">
        <ArrowLeft className="size-4" /> Back to the home page
      </a>
    </section>
  );
}

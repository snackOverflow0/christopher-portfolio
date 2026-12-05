import { useEffect, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { profile } from "../data/portfolio";
import { linkTo } from "../router";

// Shared top of every inner page (Backend, Community, More about me): back link, title,
// a short lead, and the browser tab title.
interface Props { title: string; lead?: ReactNode; meta?: ReactNode; children?: ReactNode }

export default function PageHeader({ title, lead, meta, children }: Props) {
  useEffect(() => {
    document.title = `${title} · ${profile.name}`;
    return () => { document.title = `${profile.name} — ${profile.role}`; };
  }, [title]);

  return (
    <header>
      <a href="/" onClick={linkTo("/")} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-accent">
        <ArrowLeft className="size-4" /> Home
      </a>
      <h1 className="mt-6 text-[28px] font-semibold leading-tight">{title}</h1>
      {meta && <div className="mt-2 text-sm text-muted">{meta}</div>}
      {lead && <div className="mt-4 text-base/7 text-muted">{lead}</div>}
      {children && <div className="mt-6">{children}</div>}
    </header>
  );
}

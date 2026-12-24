import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { linkTo } from "../router";

// Shared top of every inner page (Backend, Community, More about me): back link, title,
// and a short lead. Tab titles and descriptions live in src/lib/seo.ts.
interface Props { title: string; lead?: ReactNode; meta?: ReactNode; children?: ReactNode }

export default function PageHeader({ title, lead, meta, children }: Props) {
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

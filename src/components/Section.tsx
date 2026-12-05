import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { isInternal, linkTo } from "../router";

interface Props {
  id?: string;
  title: string;
  /** Number shown on the right, zero-padded like Marwie's "04". */
  count?: number;
  action?: { label: string; href: string };
  children: ReactNode;
}

// Marwie's section style: a quiet label with a divider under it, the count or a link on the
// right, then the rows. No boxes.
export default function Section({ id, title, count, action, children }: Props) {
  return (
    <section id={id} className="scroll-mt-20">
      <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
        <h2 className="text-[15px] font-normal text-muted">{title}</h2>
        {action ? (
          isInternal(action.href) ? (
            <a href={action.href} onClick={linkTo(action.href)} className="flex items-center gap-1 text-sm text-muted hover:text-accent">
              {action.label} <ArrowRight className="size-3.5" />
            </a>
          ) : (
            <a href={action.href} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-sm text-muted hover:text-accent">
              {action.label} <ArrowUpRight className="size-3.5" />
            </a>
          )
        ) : (
          count !== undefined && <span className="font-mono text-sm text-muted">{String(count).padStart(2, "0")}</span>
        )}
      </div>
      <div>{children}</div>
    </section>
  );
}

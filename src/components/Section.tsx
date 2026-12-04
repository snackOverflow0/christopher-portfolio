import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

interface Props {
  id?: string;
  title: string;
  subtitle?: string;
  /** Number shown in a counter next to the heading. */
  count?: number;
  action?: { label: string; href: string };
  children: ReactNode;
}

// Every section is a GitHub "Box": bordered, 6px corners, a grey header row with the title.
export default function Section({ id, title, subtitle, count, action, children }: Props) {
  return (
    <section id={id} className="glass scroll-mt-16 overflow-hidden rounded-md">
      <div className="flex items-center justify-between gap-4 border-b border-line bg-subtle px-4 py-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            {title}
            {count !== undefined && <span className="counter">{count}</span>}
          </h2>
          {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
        </div>
        {action && (
          <a href={action.href} target="_blank" rel="noreferrer" className="link flex shrink-0 items-center gap-1 text-sm">
            {action.label} <ArrowUpRight className="size-3.5" />
          </a>
        )}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

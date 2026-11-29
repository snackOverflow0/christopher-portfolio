import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

interface Props {
  id?: string;
  title: string;
  subtitle?: string;
  /** Small number shown at the right of the heading, like "04". */
  count?: number;
  action?: { label: string; href: string };
  children: ReactNode;
}

// Every section is a frosted card with a small heading row, like Marwie Ang's layout.
export default function Section({ id, title, subtitle, count, action, children }: Props) {
  return (
    <section id={id} data-reveal data-spotlight className="glass scroll-mt-24 rounded-[20px] p-5 sm:p-6 lg:scroll-mt-6">
      <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-line pb-3">
        <div>
          <h2 className="text-[15px] font-medium text-muted">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-soft">{subtitle}</p>}
        </div>
        {count !== undefined && <span className="text-sm tabular-nums text-soft">{String(count).padStart(2, "0")}</span>}
        {action && (
          <a href={action.href} className="flex shrink-0 items-center gap-1 text-sm text-soft hover:text-fg">
            {action.label} <ArrowUpRight className="size-3.5" />
          </a>
        )}
      </div>
      {children}
    </section>
  );
}

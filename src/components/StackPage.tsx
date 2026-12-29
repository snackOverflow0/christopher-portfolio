import PageHeader from "./PageHeader";
import Section from "./Section";
import { stackGroups } from "../data/portfolio";

// The Stack page (/stack): every tool with its icon and where I use it, grouped like the home page.
export default function StackPage() {
  const total = stackGroups.reduce((n, g) => n + g.items.length, 0);
  return (
    <div className="space-y-12">
      <PageHeader
        title="Stack"
        meta={`${total} tools · ${stackGroups.length} groups`}
        lead="The languages, frameworks and services I build with day to day, and where each one fits in my work."
      />
      {stackGroups.map((g) => (
        <Section key={g.label} title={g.label} count={g.items.length}>
          <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-2">
            {g.items.map(({ label, icon: Icon, color, note }) => (
              <div key={label} className="flex items-center gap-3 rounded-md border border-line p-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-md border border-line bg-subtle">
                  <Icon className={`size-5 ${color}`} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold">{label}</p>
                  {note && <p className="text-sm text-muted sm:truncate">{note}</p>}
                </div>
              </div>
            ))}
          </div>
        </Section>
      ))}
    </div>
  );
}

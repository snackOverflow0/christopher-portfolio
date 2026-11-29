// One row: title · org on the left, date on the right, place underneath.
// Reused by Experience, Education and Certifications.
interface Props { date: string; title: string; org?: string; place?: string }

export default function TimelineRow({ date, title, org, place }: Props) {
  return (
    <div data-stagger className="border-b border-line py-3 last:border-0 last:pb-0 first:pt-0">
      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <h3 className="text-[15px]">
          <span className="font-semibold">{title}</span>
          {org && <span className="text-muted"> · {org}</span>}
        </h3>
        <span className="shrink-0 text-sm text-soft">{date}</span>
      </div>
      {place && <p className="mt-0.5 text-sm text-soft">{place}</p>}
    </div>
  );
}

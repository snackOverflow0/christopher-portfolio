import { BookMarked, ArrowUpRight } from "lucide-react";
import { featured } from "../data/portfolio";
import { isInternal, linkTo } from "../router";

// "Pinned" cards, like the pinned repositories on a GitHub profile.
export default function FeaturedWork() {
  if (featured.length === 0) return null;
  return (
    <div id="highlights">
      <h2 className="mb-2 text-base font-normal">Pinned</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {featured.slice(0, 4).map((item) => {
          const internal = isInternal(item.href);
          return (
            <a
              key={item.title}
              href={item.href}
              {...(internal ? { onClick: linkTo(item.href) } : { target: "_blank", rel: "noreferrer" })}
              className="repo-card group flex flex-col rounded-md border border-line bg-bg p-4"
            >
              <div className="flex items-center gap-2">
                <BookMarked className="size-4 shrink-0 text-muted" />
                <span className="truncate text-sm font-semibold text-accent group-hover:underline">{item.title}</span>
                <span className="gh-label ml-auto">{item.tag.split("·")[0].trim()}</span>
              </div>
              <p className="mt-2 flex-1 text-xs text-muted">{item.subtitle}</p>
              {item.image && (
                <img src={item.image} alt="" loading="lazy" className="mt-3 aspect-[2/1] w-full rounded-md border border-line object-cover object-top" />
              )}
              <p className="mt-3 inline-flex items-center gap-1 text-xs text-muted">
                {internal ? "Case study" : "Live site"} <ArrowUpRight className="size-3" />
              </p>
            </a>
          );
        })}
      </div>
    </div>
  );
}

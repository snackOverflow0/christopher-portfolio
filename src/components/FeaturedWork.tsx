import { ArrowRight } from "lucide-react";
import { featured } from "../data/portfolio";
import { isInternal, linkTo } from "../router";
import Picture from "./Picture";

// Marwie's colored banners ("Out now", courses): the first two items of `featured`.
export default function FeaturedWork() {
  if (featured.length === 0) return null;
  return (
    <div id="highlights" className="space-y-4">
      {featured.slice(0, 2).map((item) => (
        <a
          key={item.title}
          href={item.href}
          {...(isInternal(item.href) ? { onClick: linkTo(item.href) } : { target: "_blank", rel: "noreferrer" })}
          className={`group relative flex min-h-[130px] items-center justify-between gap-4 overflow-hidden rounded-xl border border-black/10 bg-gradient-to-br p-5 text-white sm:px-6 ${item.gradient}`}
        >
          {item.image && (
            <Picture
              sizes="400px"
              src={item.image}
              alt=""
              loading="lazy"
              className="pointer-events-none absolute inset-y-0 right-0 h-full w-1/2 object-cover object-top opacity-90 transition duration-500 group-hover:scale-[1.03] [mask-image:linear-gradient(to_right,transparent,black_60%)]"
            />
          )}
          <div className="relative min-w-0 max-w-[52%] drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/80">{item.tag.split("·")[0].trim()}</p>
            <h2 className="mt-1 text-lg font-semibold">{item.title}</h2>
            <p className="text-sm text-white/85">{item.subtitle}</p>
          </div>
          <ArrowRight className="relative size-5 shrink-0 transition group-hover:translate-x-1" />
        </a>
      ))}
    </div>
  );
}

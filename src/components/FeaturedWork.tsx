import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { featured } from "../data/portfolio";
import { isInternal, linkTo } from "../router";

// Colored banner cards, like Marwie's "Out now" and course banners.
// The first two items from `featured` in src/data/portfolio.ts are shown.
export default function FeaturedWork() {
  if (featured.length === 0) return null;

  return (
    <div id="highlights" className="space-y-3">
      {featured.slice(0, 2).map((item, i) => (
        <a
          key={item.title}
          data-reveal
          style={{ "--delay": `${i * 90}ms` } as CSSProperties}
          href={item.href}
          {...(isInternal(item.href) ? { onClick: linkTo(item.href) } : { target: "_blank", rel: "noreferrer" })}
          className={`shine group relative flex items-center justify-between gap-4 overflow-hidden rounded-[20px] border border-white/15 bg-gradient-to-br p-5 min-h-[132px] text-white shadow-[0_10px_30px_-12px_rgba(15,23,42,0.45)] sm:p-6 ${item.gradient}`}
        >
          {item.image && (
            <img
              src={item.image}
              alt=""
              loading="lazy"
              className="pointer-events-none absolute inset-y-0 right-0 h-full w-[62%] object-cover opacity-90 transition duration-700 group-hover:scale-105 [mask-image:linear-gradient(to_right,transparent,black_55%)]"
            />
          )}
          <div className="relative min-w-0 max-w-[60%] drop-shadow-[0_1px_8px_rgba(0,0,0,0.35)]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/75">{item.tag}</p>
            <h3 className="mt-1 text-lg font-semibold">{item.title}</h3>
            <p className="text-sm text-white/80">{item.subtitle}</p>
          </div>
          <ArrowRight className="relative size-9 rounded-full bg-black/30 p-2 backdrop-blur shrink-0 transition group-hover:translate-x-1" />
        </a>
      ))}
    </div>
  );
}

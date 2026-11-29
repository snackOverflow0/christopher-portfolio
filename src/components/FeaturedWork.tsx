import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { featured } from "../data/portfolio";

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
          style={{ ...(item.image ? { backgroundImage: `url(${item.image})` } : {}), "--delay": `${i * 90}ms` } as CSSProperties}
          href={item.href}
          target="_blank"
          rel="noreferrer"
          className={`shine group relative flex items-center justify-between gap-4 overflow-hidden rounded-[20px] border border-white/15 bg-gradient-to-br bg-cover bg-center p-5 text-white shadow-[0_10px_30px_-12px_rgba(15,23,42,0.45)] sm:p-6 ${item.gradient}`}
        >
          {item.image && <div className="absolute inset-0 bg-black/45" />}
          <div className="relative min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/75">{item.tag}</p>
            <h3 className="mt-1 text-lg font-semibold">{item.title}</h3>
            <p className="text-sm text-white/80">{item.subtitle}</p>
          </div>
          <ArrowRight className="relative size-5 shrink-0 transition group-hover:translate-x-1" />
        </a>
      ))}
    </div>
  );
}

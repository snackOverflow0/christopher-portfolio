import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";
import Section from "./Section";
import { involvement } from "../data/portfolio";

// "Community", in Marwie's row style: thumbnail, event, role and date. A row opens to show the
// details, photos and certificate. Content comes from `involvement` in src/data/portfolio.ts.

const VISIBLE = 3;

export default function Involvement() {
  const [open, setOpen] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && setLightbox(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  if (involvement.length === 0) return null;
  const shown = showAll ? involvement : involvement.slice(0, VISIBLE);
  const hidden = involvement.length - VISIBLE;

  return (
    <Section id="community" title="Community" count={involvement.length}>
      {shown.map((e) => {
        const key = e.title + e.date;
        const isOpen = open === key;
        const thumb = e.photos[0]?.src ?? e.certificateImage;
        return (
          <div key={key} className="border-b border-line last:border-0">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : key)}
              aria-expanded={isOpen}
              className="group flex w-full items-center gap-4 py-3.5 text-left"
            >
              {thumb ? (
                <img src={thumb} alt="" loading="lazy" className="h-16 w-28 shrink-0 rounded-md border border-line object-cover sm:h-[72px] sm:w-32" />
              ) : (
                <div className="h-16 w-28 shrink-0 rounded-md border border-line bg-subtle sm:h-[72px] sm:w-32" />
              )}
              <div className="min-w-0 flex-1">
                <h3 className="line-clamp-2 text-[15px] font-semibold group-hover:text-accent">{e.title}</h3>
                <p className="truncate text-sm text-muted">{e.role} · {e.organizer}</p>
              </div>
              <span className="hidden shrink-0 text-right text-sm text-muted sm:block">{e.date}</span>
              <ChevronDown className={`size-4 shrink-0 text-muted transition ${isOpen ? "rotate-180" : ""}`} />
            </button>

            {isOpen && (
              <div className="pb-4 sm:pl-36">
                <p className="text-sm text-muted sm:hidden">{e.date}</p>
                <p className="text-sm text-muted">{e.category} · {e.location}</p>
                {e.description && <p className="mt-2 text-sm">{e.description}</p>}
                {(e.photos.length > 0 || e.certificateImage) && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {e.certificateImage && (
                      <button type="button" onClick={() => setLightbox({ src: e.certificateImage!, alt: `${e.certificateLabel ?? "Certificate"} — ${e.title}` })} className="aspect-[4/3] overflow-hidden rounded-md border border-line" aria-label="View certificate">
                        <img src={e.certificateImage} alt="" loading="lazy" className="h-full w-full object-cover" />
                      </button>
                    )}
                    {e.photos.map((ph) => (
                      <button key={ph.src} type="button" onClick={() => setLightbox(ph)} className="aspect-[4/3] overflow-hidden rounded-md border border-line" aria-label="View photo">
                        <img src={ph.src} alt={ph.alt} loading="lazy" className="h-full w-full object-cover transition hover:scale-105" />
                      </button>
                    ))}
                  </div>
                )}
                {e.certificateLabel && <p className="mt-2 text-xs text-muted">{e.certificateLabel}</p>}
              </div>
            )}
          </div>
        );
      })}

      {hidden > 0 && (
        <div className="mt-3 flex justify-center">
          <button onClick={() => setShowAll((v) => !v)} className="btn !rounded-full">
            {showAll ? "Show less" : `+ ${hidden} more`}
          </button>
        </div>
      )}

      {lightbox && createPortal(
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4" onClick={() => setLightbox(null)}>
          <button type="button" aria-label="Close" className="absolute right-4 top-4 text-2xl text-white" onClick={() => setLightbox(null)}>×</button>
          <img src={lightbox.src} alt={lightbox.alt} className="max-h-[90vh] max-w-full rounded-md object-contain" onClick={(ev) => ev.stopPropagation()} />
        </div>,
        document.body
      )}
    </Section>
  );
}

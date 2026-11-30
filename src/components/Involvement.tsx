import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Section from "./Section";
import { involvement } from "../data/portfolio";

// "Community & Involvement": filterable list of entries, plus an Events photo gallery.
// All content comes from `involvement` in src/data/portfolio.ts.

export default function Involvement() {
  const categories = ["All", ...Array.from(new Set(involvement.map((e) => e.category)))];
  const [active, setActive] = useState("All");
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  const shown = active === "All" ? involvement : involvement.filter((e) => e.category === active);
  const photos = involvement.flatMap((e) => e.photos);

  // Close the lightbox with Escape.
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && setLightbox(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  if (involvement.length === 0) return null;

  return (
    <Section
      id="involvement"
      title="Community and involvement"
      subtitle="Hackathons, pitching competitions and events outside the classroom."
      count={involvement.length}
    >

      {categories.length > 2 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setActive(c)}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                active === c
                  ? "border-fg bg-fg text-bg"
                  : "border-fg/20 text-fg/70 hover:border-fg/50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <div className="divide-y divide-line">
        {shown.map((e) => (
          <article key={e.title + e.date} className="flex flex-col gap-4 py-4 first:pt-0 sm:flex-row">
            {(() => {
              const thumb = e.certificateImage
                ? { src: e.certificateImage, alt: `${e.certificateLabel ?? "Certificate"} — ${e.title}`, label: "View certificate" }
                : e.photos[0]
                  ? { src: e.photos[0].src, alt: e.photos[0].alt, label: "View photo" }
                  : null;
              if (!thumb) return null;
              return (
                <button
                  type="button"
                  onClick={() => setLightbox({ src: thumb.src, alt: thumb.alt })}
                  className="w-full shrink-0 overflow-hidden rounded-xl border border-fg/10 sm:w-48"
                  aria-label={thumb.label}
                >
                  <img src={thumb.src} alt={thumb.alt} loading="lazy" className="h-full w-full object-cover" />
                </button>
              );
            })()}

            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-widest text-fg/50">
                {e.category} · {e.date}
              </p>
              <h3 className="mt-1 text-base font-medium text-fg">{e.title}</h3>
              <p className="text-sm font-semibold text-fg/80">{e.organizer}</p>
              <p className="mt-2 text-sm text-fg/70">
                <span className="font-semibold">Role:</span> {e.role}
              </p>
              <p className="text-sm text-fg/70">
                <span className="font-semibold">Location:</span> {e.location}
              </p>
              {e.description && <p className="mt-2 text-sm text-fg/60">{e.description}</p>}
              {e.certificateLabel && <p className="mt-2 text-sm text-fg/70">{e.certificateLabel}</p>}
              {e.certificateImage && (
                <button
                  type="button"
                  onClick={() => setLightbox({ src: e.certificateImage!, alt: `${e.certificateLabel ?? "Certificate"} — ${e.title}` })}
                  className="mt-2 text-[11px] font-medium uppercase tracking-widest text-fg/60 hover:text-fg"
                >
                  View certificate ↗
                </button>
              )}
            </div>
          </article>
        ))}
      </div>

      {photos.length > 0 && (
        <div className="mt-5 border-t border-line pt-5" id="events">
          <h3 className="text-[15px] font-medium text-muted">Event photos</h3>
          <p className="mt-1 text-sm text-fg/60">Photos from events, pitches, and moments outside the IDE.</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((p) => (
              <button
                key={p.src}
                type="button"
                onClick={() => setLightbox(p)}
                className="aspect-[4/3] overflow-hidden rounded-xl border border-fg/10"
              >
                <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover transition hover:scale-105" />
              </button>
            ))}
          </div>
        </div>
      )}

      {lightbox && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            aria-label="Close"
            className="absolute right-4 top-4 text-2xl text-white"
            onClick={() => setLightbox(null)}
          >
            ×
          </button>
          <img
            src={lightbox.src}
            alt={lightbox.alt}
            className="max-h-[90vh] max-w-full rounded-lg object-contain"
            onClick={(ev) => ev.stopPropagation()}
          />
        </div>,
        document.body
      )}
    </Section>
  );
}

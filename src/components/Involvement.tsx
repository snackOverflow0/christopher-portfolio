import { useState, type MouseEvent } from "react";
import { ChevronDown } from "lucide-react";
import PageHeader from "./PageHeader";
import Section from "./Section";
import { involvement } from "../data/portfolio";
import Lightbox from "./Lightbox";
import Picture from "./Picture";
import type { Shot } from "../types";

// The Community page (/community): hackathons, pitches and events in Marwie's row style. A row
// opens to show the details, photos and certificate; all event photos follow in a gallery.
// Content comes from `involvement` in src/data/portfolio.ts.

export default function Involvement() {
  const [open, setOpen] = useState<string | null>(() => (involvement[0] ? involvement[0].title + involvement[0].date : null));
  const [viewer, setViewer] = useState<{ shots: Shot[]; index: number } | null>(null);
  // Safari doesn't focus a clicked button, so focus it for the viewer to return to.
  const view = (shots: Shot[], index: number) => (ev: MouseEvent<HTMLButtonElement>) => {
    ev.currentTarget.focus();
    setViewer({ shots, index });
  };

  if (involvement.length === 0) return null;
  const photos = involvement.flatMap((e) => e.photos);
  const gallery = photos.map((ph) => ({ src: ph.src, caption: ph.alt }));
  const kinds = Array.from(new Set(involvement.map((e) => e.category.toLowerCase())));

  return (
    <div className="space-y-12">
    <PageHeader
      title="Community"
      meta={`${involvement.length} events · ${kinds.join(", ")}`}
      lead="Pitching competitions, summits and contests I've joined outside the classroom, where I present ideas, learn from industry people and work in teams under time pressure."
    />
    <Section id="community" title="Events" count={involvement.length}>
      {involvement.map((e) => {
        const key = e.title + e.date;
        const isOpen = open === key;
        const certificate = e.certificateImage ? [{ src: e.certificateImage, caption: `${e.certificateLabel ?? "Certificate"}, ${e.title}` }] : [];
        const shots = [...certificate, ...e.photos.map((ph) => ({ src: ph.src, caption: ph.alt }))];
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
                <Picture src={thumb} sizes="130px" alt="" loading="lazy" className="h-16 w-28 shrink-0 rounded-md border border-line object-cover sm:h-[72px] sm:w-32" />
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
                      <button type="button" onClick={view(shots, 0)} className="aspect-[4/3] overflow-hidden rounded-md border border-line" aria-label="View certificate">
                        <Picture src={e.certificateImage} sizes="400px" alt="" loading="lazy" className="h-full w-full object-cover" />
                      </button>
                    )}
                    {e.photos.map((ph, i) => (
                      <button key={ph.src} type="button" onClick={view(shots, certificate.length + i)} className="aspect-[4/3] overflow-hidden rounded-md border border-line" aria-label={`Open ${ph.alt}`}>
                        <Picture src={ph.src} alt={ph.alt} sizes="300px" loading="lazy" className="h-full w-full object-cover transition hover:scale-105" />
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
    </Section>

    {photos.length > 0 && (
      <Section title="Photos" count={photos.length}>
        <div className="grid grid-cols-2 gap-3 pt-4 sm:grid-cols-3">
          {photos.map((ph, i) => (
            <button key={ph.src} type="button" onClick={view(gallery, i)} className="aspect-[4/3] overflow-hidden rounded-md border border-line" aria-label={`Open ${ph.alt}`}>
              <Picture src={ph.src} alt={ph.alt} sizes="400px" loading="lazy" className="h-full w-full object-cover transition duration-300 hover:scale-105" />
            </button>
          ))}
        </div>
      </Section>
    )}
    {viewer && (
      <Lightbox shots={viewer.shots} index={viewer.index} onClose={() => setViewer(null)} onMove={(index) => setViewer({ ...viewer, index })} />
    )}
    </div>
  );
}

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Shot } from "../types";

// Full-screen picture viewer with captions. Arrow keys move between pictures and Escape closes it.
export default function Lightbox({ shots, index, onClose, onMove }: { shots: Shot[]; index: number; onClose: () => void; onMove: (i: number) => void }) {
  const dialog = useRef<HTMLDivElement>(null);

  // Start on the Close button, and go back to the clicked screenshot afterwards.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    dialog.current?.querySelector("button")?.focus();
    return () => opener?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onMove((index + 1) % shots.length);
      if (e.key === "ArrowLeft") onMove((index - 1 + shots.length) % shots.length);
      if (e.key !== "Tab" || !dialog.current) return;
      // Keep Tab inside the viewer instead of moving to the page behind it.
      const buttons = [...dialog.current.querySelectorAll("button")];
      const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const next = e.shiftKey ? (at <= 0 ? buttons.length - 1 : at - 1) : (at + 1) % buttons.length;
      e.preventDefault();
      buttons[next]?.focus();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, shots.length, onClose, onMove]);

  const shot = shots[index];
  return createPortal(
    <div ref={dialog} role="dialog" aria-modal="true" aria-label={shot.caption} className="fixed inset-0 z-[80] grid place-items-center bg-black/85 p-4 backdrop-blur-sm" onClick={onClose}>
      <figure className="relative max-w-6xl" onClick={(e) => e.stopPropagation()}>
        <img src={shot.src} alt={shot.caption} className="max-h-[82vh] w-auto rounded-md border border-white/15 shadow-2xl" />
        <figcaption className="mt-3 text-center text-sm text-white/75">
          {shot.caption} · {index + 1} / {shots.length}
        </figcaption>
      </figure>
      <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
        <X className="size-5" />
      </button>
      {shots.length > 1 && (
        <>
          <button onClick={(e) => { e.stopPropagation(); onMove((index - 1 + shots.length) % shots.length); }} aria-label="Previous" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
            <ChevronLeft className="size-6" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onMove((index + 1) % shots.length); }} aria-label="Next" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
            <ChevronRight className="size-6" />
          </button>
        </>
      )}
    </div>,
    document.body
  );
}

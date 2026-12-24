import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import Contact from "./Contact";
import DirectContact from "./DirectContact";

// Marwie's Contact button opens a pop-up form instead of scrolling to a section.
// Open it from anywhere with openContact(), or with a link to #contact.
const EVENT = "open-contact";
export const openContact = () => window.dispatchEvent(new Event(EVENT));

export default function ContactModal() {
  const [open, setOpen] = useState(() => window.location.hash === "#contact");
  const dialog = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null); // gets focus back when the pop-up closes

  useEffect(() => {
    const show = () => {
      opener.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    const onHash = () => window.location.hash === "#contact" && setOpen(true);
    window.addEventListener(EVENT, show);
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener(EVENT, show);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab" || !dialog.current) return;
      // Keep Tab inside the pop-up instead of moving to the page behind it.
      const items = [...dialog.current.querySelectorAll<HTMLElement>("button, a[href], input, textarea")].filter((el) => el.tabIndex >= 0 && !el.hasAttribute("disabled"));
      const first = items[0];
      const last = items[items.length - 1];
      const inside = dialog.current.contains(document.activeElement);
      if (e.shiftKey ? !inside || document.activeElement === first : !inside || document.activeElement === last) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      opener.current?.focus();
    };
  }, [open]);

  function close() {
    setOpen(false);
    if (window.location.hash === "#contact") history.replaceState(null, "", window.location.pathname);
  }

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="contact-title" className="palette-in glass-solid max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-xl p-5 sm:rounded-xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id="contact-title" className="text-lg font-semibold">Contact</h2>
            <p className="text-sm text-muted">Freelance web projects, collaborations or just a hello.</p>
          </div>
          <button onClick={close} aria-label="Close" className="btn btn-invisible size-8 !p-0"><X className="size-4" /></button>
        </div>
        <DirectContact />
        <p className="mb-3 mt-4 text-xs text-muted">Or send a message here:</p>
        <Contact />
      </div>
    </div>,
    document.body
  );
}

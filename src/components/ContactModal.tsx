import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import Contact from "./Contact";

// Marwie's Contact button opens a pop-up form instead of scrolling to a section.
// Open it from anywhere with openContact(), or with a link to #contact.
const EVENT = "open-contact";
export const openContact = () => window.dispatchEvent(new Event(EVENT));

export default function ContactModal() {
  const [open, setOpen] = useState(() => window.location.hash === "#contact");

  useEffect(() => {
    const show = () => setOpen(true);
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
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    setOpen(false);
    if (window.location.hash === "#contact") history.replaceState(null, "", window.location.pathname);
  }

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div role="dialog" aria-modal="true" aria-labelledby="contact-title" className="palette-in glass-solid w-full max-w-lg rounded-t-xl p-5 sm:rounded-xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id="contact-title" className="text-lg font-semibold">Contact</h2>
            <p className="text-sm text-muted">Freelance web projects, collaborations or just a hello.</p>
          </div>
          <button onClick={close} aria-label="Close" className="btn btn-invisible size-8 !p-0"><X className="size-4" /></button>
        </div>
        <Contact />
      </div>
    </div>,
    document.body
  );
}

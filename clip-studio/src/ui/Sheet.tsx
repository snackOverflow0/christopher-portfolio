import { X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";

/** A panel from the bottom on phones and a window on computers. The browser keeps the focus inside. */
export function Sheet({ title, children, onClose, locked = false }: { title: string; children: ReactNode; onClose: () => void; locked?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref} className="sheet" aria-label={title}
      onCancel={(event) => { event.preventDefault(); if (!locked) onClose(); }}
      onClick={(event) => { if (event.target === ref.current && !locked) onClose(); }}
    >
      <div className="sheet-body">
        <header>
          <h2>{title}</h2>
          <button type="button" className="icon plain" aria-label="Close" onClick={onClose} disabled={locked}><X /></button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

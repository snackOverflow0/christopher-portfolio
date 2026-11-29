import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check } from "lucide-react";

// Call toast("Copied") from anywhere to show a short message at the bottom of the screen.
export function toast(message: string) {
  window.dispatchEvent(new CustomEvent<string>("app-toast", { detail: message }));
}

export default function Toaster() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let id = 0;
    const onToast = (e: Event) => {
      setMessage((e as CustomEvent<string>).detail);
      window.clearTimeout(id);
      id = window.setTimeout(() => setMessage(null), 2200);
    };
    window.addEventListener("app-toast", onToast);
    return () => {
      window.removeEventListener("app-toast", onToast);
      window.clearTimeout(id);
    };
  }, []);

  return createPortal(
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4">
      {message && (
        <div className="toast-in glass-solid flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium shadow-lg">
          <Check className="size-4 text-emerald-500" /> {message}
        </div>
      )}
    </div>,
    document.body
  );
}

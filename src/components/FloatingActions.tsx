import { useEffect, useState } from "react";
import { scrollStyle } from "../lib/scroll";
import { ArrowUp } from "lucide-react";

// Back-to-top button that appears once you scroll down.
export default function FloatingActions() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!showTop) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: scrollStyle() })}
      aria-label="Back to top"
      className="glass fixed bottom-[5.75rem] right-[1.625rem] z-40 grid size-11 place-items-center rounded-full text-muted hover:text-fg"
    >
      <ArrowUp className="size-4" />
    </button>
  );
}

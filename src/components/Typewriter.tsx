import { useEffect, useState } from "react";

// Types each phrase, pauses, deletes it, then moves to the next one.
export default function Typewriter({ phrases, className = "" }: { phrases: string[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (reduce || phrases.length === 0) return;
    const full = phrases[index % phrases.length];
    let delay = deleting ? 35 : 70;
    if (!deleting && text === full) delay = 1800;
    if (deleting && text === "") delay = 300;

    const id = window.setTimeout(() => {
      if (!deleting && text === full) setDeleting(true);
      else if (deleting && text === "") {
        setDeleting(false);
        setIndex((i) => (i + 1) % phrases.length);
      } else {
        setText(deleting ? full.slice(0, text.length - 1) : full.slice(0, text.length + 1));
      }
    }, delay);
    return () => window.clearTimeout(id);
  }, [text, deleting, index, phrases, reduce]);

  return (
    <span className={className} aria-label={phrases[0]}>
      <span aria-hidden="true">{reduce ? phrases[0] : text}</span>
      <span aria-hidden="true" className="caret ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[2px] bg-current" />
    </span>
  );
}

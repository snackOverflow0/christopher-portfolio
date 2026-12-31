import { scrollStyle } from "./lib/scroll";
import { useEffect, useState, type MouseEvent } from "react";

// Tiny router: the home page lives at "/", "More about me" at "/about" and each project at
// "/projects/<slug>".
// No library needed; history.pushState plus a custom event keeps React in sync.
const EVENT = "portfolio:navigate";

export function navigate(to: string) {
  if (to === window.location.pathname + window.location.hash) return;
  window.history.pushState({}, "", to);
  window.dispatchEvent(new Event(EVENT));
}

export function usePath() {
  const [path, setPath] = useState(() => window.location.pathname);
  useEffect(() => {
    const sync = () => setPath(window.location.pathname);
    window.addEventListener("popstate", sync);
    window.addEventListener(EVENT, sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener(EVENT, sync);
    };
  }, []);
  return path;
}

/** onClick for internal links: keeps ctrl/cmd-click opening a new tab. */
export function linkTo(to: string) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
    window.scrollTo({ top: 0 });
  };
}

/** Scroll to a section: "#stack" (home page) or "/about#education", changing page first if needed. */
export function goToSection(target: string) {
  const i = target.indexOf("#");
  const page = i > 0 ? target.slice(0, i) : i === 0 ? "/" : target;
  const hash = i >= 0 ? target.slice(i) : "";
  const scroll = () => {
    const el = hash && document.querySelector(hash);
    if (el) el.scrollIntoView({ behavior: scrollStyle(), block: "start" });
    else window.scrollTo({ top: 0, behavior: scrollStyle() });
  };
  if (window.location.pathname === page) return scroll();
  navigate(page + hash);
  window.setTimeout(scroll, 80);
}

export function isInternal(href: string) {
  return href.startsWith("/") && !href.startsWith("//");
}

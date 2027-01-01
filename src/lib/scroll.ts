/** Smooth scrolling, or an instant jump for visitors who ask their device for less motion. */
export const scrollStyle = (): ScrollBehavior => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

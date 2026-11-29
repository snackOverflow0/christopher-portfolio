import { useEffect, useMemo, useRef } from "react";
import type { SkyPhase } from "../hooks/useSky";

// Fixed sky behind the whole page: color layers that cross-fade, sun/moon/stars,
// shooting stars at night, and two drifting cloud layers with scroll and mouse parallax.
// All styling lives in index.css under ".sky".
export default function SkyBackground({ phase }: { phase: SkyPhase }) {
  const root = useRef<HTMLDivElement>(null);

  // Same star positions on every render (a tiny seeded random).
  const stars = useMemo(
    () =>
      Array.from({ length: 110 }, (_, i) => {
        const rand = (n: number) => {
          const x = Math.sin(i * 9301 + n * 49297) * 233280;
          return x - Math.floor(x);
        };
        return { left: rand(1) * 100, top: rand(2) * 72, size: rand(3) < 0.85 ? 1 : 2, delay: rand(4) * 6 };
      }),
    []
  );

  // Parallax: --sy is the scroll position, --px/--py the pointer position from -1 to 1.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = root.current;
    if (!el) return;
    let frame = 0;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;

    const loop = () => {
      // Ease toward the pointer so the sky glides instead of jumping.
      px += (tx - px) * 0.06;
      py += (ty - py) * 0.06;
      el.style.setProperty("--sy", String(window.scrollY));
      el.style.setProperty("--px", px.toFixed(4));
      el.style.setProperty("--py", py.toFixed(4));
      frame = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div ref={root} className="sky" data-phase={phase} aria-hidden="true">
      <div className="sky-layer sky-day" />
      <div className="sky-layer sky-dusk" />
      <div className="sky-layer sky-night" />
      <div className="sky-stars">
        {stars.map((s, i) => (
          <span
            key={i}
            style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
          />
        ))}
        <i className="shooting-star" style={{ top: "12%", left: "62%", animationDelay: "2s" }} />
        <i className="shooting-star" style={{ top: "26%", left: "84%", animationDelay: "9s" }} />
        <i className="shooting-star" style={{ top: "6%", left: "40%", animationDelay: "17s" }} />
      </div>
      <div className="sky-sun" />
      <div className="sky-parallax sky-parallax-back">
        <div className="sky-clouds sky-clouds-back" />
      </div>
      <div className="sky-moon" />
      <div className="sky-parallax sky-parallax-front">
        <div className="sky-clouds sky-clouds-front" />
      </div>
    </div>
  );
}

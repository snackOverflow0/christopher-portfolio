import { useMemo } from "react";
import type { SkyPhase } from "../hooks/useSky";

// Fixed sky behind the whole page: color layers that cross-fade, sun/moon/stars,
// and two drifting cloud layers. All styling lives in index.css under ".sky".
export default function SkyBackground({ phase }: { phase: SkyPhase }) {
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

  return (
    <div className="sky" data-phase={phase} aria-hidden="true">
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
      </div>
      <div className="sky-sun" />
      <div className="sky-moon" />
      <div className="sky-clouds sky-clouds-back" />
      <div className="sky-clouds sky-clouds-front" />
    </div>
  );
}

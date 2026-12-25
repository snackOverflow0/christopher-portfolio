/** Color settings for the finished picture. Every value has a "do nothing" default. */
export type Grade = {
  brightness: number;
  contrast: number;
  saturation: number;
  /** Below 0 is cooler, above 0 is warmer. */
  warmth: number;
  /** Color added to the darkest parts. */
  shadowTint: [number, number, number];
  /** Color multiplied into the brightest parts. */
  highlightTint: [number, number, number];
  /** Lifts black toward grey, like old film. */
  fade: number;
  vignette: number;
  grain: number;
  /** Tape look: lines, color bleed and wobble. */
  tape: number;
};

export const NEUTRAL: Grade = {
  brightness: 1, contrast: 1, saturation: 1, warmth: 0,
  shadowTint: [0, 0, 0], highlightTint: [1, 1, 1],
  fade: 0, vignette: 0, grain: 0, tape: 0,
};

/** The same look as CSS, for browsers that cannot run the 3D camera at all. */
export function gradeToCss(grade: Partial<Grade>): string {
  const g = { ...NEUTRAL, ...grade };
  const parts = [`brightness(${g.brightness})`, `contrast(${g.contrast})`, `saturate(${g.saturation})`];
  if (g.warmth > 0) parts.push(`sepia(${Math.min(0.5, g.warmth)})`);
  if (g.warmth < 0) parts.push(`hue-rotate(${Math.round(g.warmth * 30)}deg)`);
  return parts.join(" ");
}

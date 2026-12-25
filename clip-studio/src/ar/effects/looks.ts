// Color looks. They need no tracking, so they work on every phone.
import type { Effect } from "./types";

const look = (slug: string, name: string, colors: [string, string], description: string, grade: Effect["grade"]): Effect => ({
  slug, name, colors, grade, group: "looks", catalog: { kind: "color_grade", fallback: "color_grade", description },
});

export const looks: Effect[] = [
  look("golden-hour", "Golden Hour", ["#ffd08a", "#e2703a"], "Warm sunset color.", {
    warmth: 0.5, saturation: 1.14, brightness: 1.04, contrast: 1.03, highlightTint: [1, 0.96, 0.86], vignette: 0.14,
  }),
  look("noir", "Noir", ["#e9e9e9", "#1c1c1c"], "Classic black and white.", {
    saturation: 0, contrast: 1.28, brightness: 1.02, vignette: 0.42, grain: 0.07,
  }),
  look("vhs", "Retro VHS", ["#ff4d9d", "#29d3ff"], "Tape lines and soft color bleed.", {
    tape: 1, saturation: 1.28, contrast: 1.06, fade: 0.05, grain: 0.09, shadowTint: [0.02, 0, 0.05],
  }),
  look("film", "Old Film", ["#e6d3a8", "#5a6b52"], "Faded film with soft grain.", {
    fade: 0.13, saturation: 0.82, warmth: 0.16, contrast: 1.04, grain: 0.06, shadowTint: [0, 0.025, 0.03], vignette: 0.2,
  }),
  look("cool-blue", "Cool Blue", ["#bfe3ff", "#2f5d8a"], "Clean and cool.", {
    warmth: -0.42, saturation: 0.94, contrast: 1.07, brightness: 1.02, shadowTint: [0, 0.01, 0.04],
  }),
  look("candy", "Candy", ["#ffc2e2", "#b7a6ff"], "Bright pink and purple.", {
    brightness: 1.06, saturation: 1.3, contrast: 0.97, shadowTint: [0.07, 0, 0.09], highlightTint: [1, 0.95, 1],
  }),
];

import { butterflies } from "./butterflies";
import { crown } from "./crown";
import { bunny, cat } from "./ears";
import { flowers, party, salakot } from "./hats";
import { looks } from "./looks";
import { blush, fiesta, glam, tiger } from "./makeup";
import { confetti, dragon, sparkles } from "./mouth";
import { blurRoom, neonCity, space, sunset } from "./places";
import { shades } from "./shades";
import { alien, bigEyes, bigMouth, chipmunk } from "./shapes";
import { halo, headphones, visor } from "./tech";
import type { Effect, EffectGroup } from "./types";

export const GROUPS: { id: EffectGroup; name: string }[] = [
  { id: "faces", name: "Faces" },
  { id: "makeup", name: "Makeup" },
  { id: "shape", name: "Funny" },
  { id: "places", name: "Places" },
  { id: "looks", name: "Colors" },
];

export const EFFECTS: Effect[] = [
  shades, crown, cat, bunny, salakot, flowers, butterflies, confetti, dragon, visor, headphones, halo, party, sparkles,
  blush, glam, fiesta, tiger,
  bigEyes, chipmunk, bigMouth, alien,
  blurRoom, sunset, neonCity, space,
  ...looks,
];

export const findEffect = (slug: string | null | undefined) => EFFECTS.find((effect) => effect.slug === slug) ?? null;
export type { Effect, EffectGroup };

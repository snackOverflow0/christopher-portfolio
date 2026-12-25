import { describe, expect, test } from "vitest";
import { EFFECTS, findEffect, GROUPS } from "../../src/ar/effects";
import { FaceState } from "../../src/ar/faceState";
import { gradeToCss } from "../../src/ar/grade";
import { faceFromPose } from "../../src/demo/knownPose";
import { FaceRuler, MAX_WARPS } from "../../src/ar/warp";

test("every effect can be stored in the database list", () => {
  const slugs = EFFECTS.map((e) => e.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
  for (const effect of EFFECTS) {
    expect(effect.slug).toMatch(/^[a-z0-9-]{2,40}$/);
    expect(GROUPS.map((g) => g.id)).toContain(effect.group);
    expect(effect.catalog.description.length).toBeGreaterThan(5);
    expect(Boolean(effect.build || effect.makeup || effect.shape || effect.background || effect.grade)).toBe(true);
  }
});

test("effects ask for the tracking they use", () => {
  for (const effect of EFFECTS) {
    if (effect.build || effect.makeup || effect.shape) expect(effect.needs?.face, effect.slug).toBe(true);
    if (effect.background) expect(effect.needs?.person, effect.slug).toBe(true);
  }
});

test("the effects from the first version still exist", () => {
  for (const slug of ["shades", "crown", "blush", "sparkles", "golden-hour", "noir", "vhs"]) expect(findEffect(slug)).not.toBeNull();
  expect(findEffect("none")).toBeNull();
  expect(findEffect(undefined)).toBeNull();
});

describe("face shaping", () => {
  const face = new FaceState();
  const pose = { yaw: 0, pitch: 0, roll: 0, x: 0, y: 0, z: -45, mouth: 0, blink: 0 };
  face.update(faceFromPose(pose, 9 / 16), { width: 720, height: 1280 }, 1 / 30);
  const ruler = new FaceRuler(face, { x: 0, y: 0, width: 1, height: 1 }, 9 / 16);

  test.each(EFFECTS.filter((e) => e.shape).map((e) => [e.slug, e] as const))("%s stays on the face and inside safe limits", (_, effect) => {
    const warps = effect.shape!(ruler, face, 0);
    expect(warps.length).toBeLessThanOrEqual(MAX_WARPS / 2); // room for two people
    for (const w of warps) {
      expect(w.x).toBeGreaterThan(0.2);
      expect(w.x).toBeLessThan(0.8);
      expect(Math.abs(w.grow)).toBeLessThanOrEqual(0.6);
      expect(w.radius).toBeGreaterThan(0);
    }
  });
});

test("color looks have a CSS version for old browsers", () => {
  expect(gradeToCss(findEffect("noir")!.grade!)).toContain("saturate(0)");
  expect(gradeToCss({})).toBe("brightness(1) contrast(1) saturate(1)");
});

import { describe, expect, test } from "vitest";
import { type Edits, freshEdits, locate, needsRender, pieces, trim } from "../../src/media/clip";

const parts = [{ seconds: 4 }, { seconds: 6 }, { seconds: 2 }];
const edits = (change: Partial<Edits> = {}): Edits => ({ ...freshEdits(parts), ...change });

describe("trimming", () => {
  test("starts with everything, up to 30 seconds", () => {
    expect(freshEdits(parts)).toMatchObject({ from: 0, to: 12 });
    expect(freshEdits([{ seconds: 45 }]).to).toBe(30);
  });

  test("never gets shorter than a second or leaves the clip", () => {
    expect(trim(edits(), 12, { from: 11.8 })).toMatchObject({ from: 11, to: 12 });
    expect(trim(edits(), 12, { to: -5 })).toMatchObject({ from: 0, to: 1 });
    expect(trim(edits(), 12, { to: 99 }).to).toBe(12);
  });

  test("a cover outside the new range moves inside it", () => {
    expect(trim(edits({ coverAt: 10 }), 12, { to: 5 }).coverAt).toBe(5);
  });

  test("a very short recording can still be used", () => {
    expect(trim({ ...freshEdits([{ seconds: 0.6 }]) }, 0.6, { to: 0.1 })).toMatchObject({ from: 0, to: 0.6 });
  });
});

describe("parts", () => {
  test("a trim across parts plays the right pieces", () => {
    expect(pieces(parts, { from: 3, to: 11 })).toEqual([{ part: 0, from: 3, to: 4 }, { part: 1, from: 0, to: 6 }, { part: 2, from: 0, to: 1 }]);
    expect(pieces(parts, { from: 5, to: 8 })).toEqual([{ part: 1, from: 1, to: 4 }]);
  });

  test("finds the moment for a cover", () => {
    expect(locate(parts, { from: 3, to: 11 }, 0)).toEqual({ part: 0, time: 3 });
    expect(locate(parts, { from: 3, to: 11 }, 2.5)).toEqual({ part: 1, time: 1.5 });
    expect(locate(parts, { from: 3, to: 11 }, 99)).toEqual({ part: 2, time: 1 });
  });

  test("only edited clips are made again", () => {
    const one = [{ id: "a", blob: new Blob(), seconds: 5 }];
    const fresh = freshEdits(one);
    const label = { id: "t", text: "hi", x: 0.5, y: 0.5, color: "#ffffff", style: "plain" as const, size: 1 };
    expect(needsRender({ parts: one, edits: fresh })).toBe(false);
    expect(needsRender({ parts: one, edits: { ...fresh, coverAt: 2 } })).toBe(false);
    expect(needsRender({ parts: one, edits: { ...fresh, volume: 0 } })).toBe(true);
    expect(needsRender({ parts: one, edits: { ...fresh, from: 1 } })).toBe(true);
    expect(needsRender({ parts: one, edits: { ...fresh, labels: [label] } })).toBe(true);
    expect(needsRender({ parts: one, edits: { ...fresh, labels: [{ ...label, text: "  " }] } })).toBe(false);
    expect(needsRender({ parts: [...one, ...one], edits: fresh })).toBe(true);
  });
});

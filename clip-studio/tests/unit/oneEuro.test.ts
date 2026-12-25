import { describe, expect, test } from "vitest";
import { OneEuroFilter } from "../../src/ar/oneEuro";

const run = (values: number[], options = { minCutoff: 2, beta: 0.3 }) => {
  const filter = new OneEuroFilter(1, options);
  return values.map((v) => (filter.apply([v], 1 / 30) as number[])[0]);
};
const spread = (values: number[]) => Math.max(...values) - Math.min(...values);

describe("One Euro filter", () => {
  test("starts at the first value", () => {
    expect(run([5])[0]).toBe(5);
  });

  test("calms jitter around a still value", () => {
    const noisy = Array.from({ length: 90 }, (_, i) => 10 + (i % 2 ? 0.1 : -0.1));
    expect(spread(run(noisy).slice(30))).toBeLessThan(spread(noisy) * 0.35);
  });

  test("keeps up with a fast move", () => {
    const move = Array.from({ length: 30 }, (_, i) => i * 4);
    const out = run(move);
    expect(move[29] - out[29]).toBeLessThan(4); // less than one frame behind
  });

  test("starts fresh after a reset", () => {
    const filter = new OneEuroFilter(1, { minCutoff: 1, beta: 0 });
    filter.apply([0], 1 / 30);
    filter.reset();
    expect((filter.apply([100], 1 / 30) as number[])[0]).toBe(100);
  });
});

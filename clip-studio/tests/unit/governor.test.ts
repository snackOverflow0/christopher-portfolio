import { expect, test } from "vitest";
import { Governor, LEVELS } from "../../src/ar/governor";

function play(governor: Governor, interval: number, seconds: number, from = 0) {
  let now = from;
  while (now < from + seconds * 1000) governor.frame(interval, (now += interval));
  return now;
}

test("a fast phone keeps full quality", () => {
  const governor = new Governor(() => {});
  play(governor, 33, 20);
  expect(governor.level).toBe(0);
});

test("a slow phone steps down, and never past the last level", () => {
  const levels: number[] = [];
  const governor = new Governor((_, level) => levels.push(level));
  play(governor, 90, 60);
  expect(levels).toEqual([1, 2, 3, 4]);
  expect(governor.quality).toBe(LEVELS[LEVELS.length - 1]);
});

test("quality comes back after a calm while, but not at once", () => {
  const governor = new Governor(() => {});
  let now = play(governor, 60, 2);
  const low = governor.level;
  expect(low).toBeGreaterThan(0);
  now = play(governor, 33, 5, now);
  expect(governor.level).toBe(low);
  play(governor, 33, 40, now);
  expect(governor.level).toBeLessThan(low);
});

test("coming back from another tab is not mistaken for a slow phone", () => {
  const governor = new Governor(() => {});
  for (let i = 0; i < 60; i++) governor.frame(5000, i * 5000);
  expect(governor.level).toBe(0);
});

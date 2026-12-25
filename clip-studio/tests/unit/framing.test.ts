import { expect, test } from "vitest";
import { coverCrop, toOutput } from "../../src/ar/framing";

const phone = { width: 720, height: 1280 };

test("a wide camera loses its sides in a tall clip", () => {
  const crop = coverCrop({ width: 1280, height: 720 }, phone);
  expect(crop.height).toBe(1);
  expect(crop.width).toBeCloseTo((9 / 16) * (9 / 16), 5);
  expect(crop.x).toBeCloseTo((1 - crop.width) / 2, 5);
});

test("a camera with the same shape is not cropped", () => {
  expect(coverCrop({ width: 1080, height: 1920 }, phone)).toEqual({ x: 0, y: 0, width: 1, height: 1 });
});

test("zoom keeps the middle", () => {
  const crop = coverCrop(phone, phone, 2);
  expect(crop).toEqual({ x: 0.25, y: 0.25, width: 0.5, height: 0.5 });
  expect(toOutput(0.5, 0.5, crop)).toEqual([0.5, 0.5]);
  expect(toOutput(0.25, 0.75, crop)).toEqual([0, 1]);
});

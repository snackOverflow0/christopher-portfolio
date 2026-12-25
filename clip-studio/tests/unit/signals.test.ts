import { expect, test } from "vitest";
import { readSignals, Trigger } from "../../src/ar/signals";

test("a resting face gives no signals", () => {
  const quiet = readSignals({ jawOpen: 0.03, mouthSmileLeft: 0.05, eyeBlinkLeft: 0.1 });
  expect(Object.values(quiet).every((v) => v === 0)).toBe(true);
});

test("an open mouth and a wink are read separately", () => {
  const s = readSignals({ jawOpen: 0.7, eyeBlinkLeft: 0.8, eyeBlinkRight: 0.1 });
  expect(s).toMatchObject({ mouthOpen: 1, blinkLeft: 1, blinkRight: 0 });
});

test("a trigger fires once until the mouth closes", () => {
  const trigger = new Trigger(0.5, 0.3);
  expect([0.1, 0.6, 0.9, 0.45, 0.7, 0.2, 0.6].map((v) => trigger.update(v))).toEqual([false, true, false, false, false, false, true]);
});

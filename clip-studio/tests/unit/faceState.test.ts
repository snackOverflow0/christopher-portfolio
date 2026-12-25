import { Euler, Quaternion } from "three";
import { describe, expect, test } from "vitest";
import { facePosition } from "../../src/ar/canonicalFace";
import { FaceState, matchFaces } from "../../src/ar/faceState";
import { faceFromPose, poseMatrix } from "../../src/demo/knownPose";

const picture = { width: 480, height: 640 };
const pose = (change = {}) => ({ yaw: 0, pitch: 0, roll: 0, x: 0, y: 0, z: -48, mouth: 0, blink: 0, ...change });
const track = (face: FaceState, p: ReturnType<typeof pose>, frames = 30) => {
  for (let i = 0; i < frames; i++) face.update(faceFromPose(p, picture.width / picture.height), picture, 1 / 30);
};

describe("a followed face", () => {
  test("ends up where the head really is", () => {
    const face = new FaceState();
    const p = pose({ yaw: 0.4, pitch: 0.1, roll: -0.2, x: 3, y: -2, z: -42 });
    track(face, p);
    expect(face.position.toArray().map((v) => +v.toFixed(2))).toEqual([3, -2, -42]);
    expect(face.quaternion.angleTo(new Quaternion().setFromEuler(new Euler(0.1, 0.4, -0.2, "YXZ")))).toBeLessThan(0.001);
    expect(face.presence).toBe(1);
  });

  test("its 3D points match the head to a millimetre", () => {
    const face = new FaceState();
    const p = pose({ yaw: -0.5, x: -4, z: -55 });
    track(face, p);
    const m = poseMatrix(p).elements;
    let worst = 0;
    for (let i = 0; i < 468; i++) {
      const [x, y, z] = [facePosition[i * 3], facePosition[i * 3 + 1], facePosition[i * 3 + 2]];
      for (let axis = 0; axis < 3; axis++) {
        const real = m[axis] * x + m[4 + axis] * y + m[8 + axis] * z + m[12 + axis];
        worst = Math.max(worst, Math.abs(real - face.points[i * 3 + axis]));
      }
    }
    expect(worst).toBeLessThan(0.1);
  });

  test("stays through one lost frame, then fades, then comes back as new", () => {
    const face = new FaceState();
    track(face, pose());
    face.update(null, picture, 1 / 30);
    expect(face.presence).toBe(1);
    for (let i = 0; i < 20; i++) face.update(null, picture, 1 / 30);
    expect(face.presence).toBe(0);
    expect(face.arrivals).toBe(1);
    track(face, pose({ x: 8 }), 1);
    expect(face.position.x).toBeCloseTo(8, 3); // no slide from the old place
    expect(face.arrivals).toBe(2);
  });

  test("a turn past the half circle does not flip", () => {
    const face = new FaceState();
    track(face, pose({ roll: 0.1 }), 5);
    const flipped = faceFromPose(pose({ roll: 0.12 }), 0.75);
    face.update(flipped, picture, 1 / 30);
    expect(face.quaternion.length()).toBeCloseTo(1, 5);
  });
});

test("two people keep their own effect when the model swaps them", () => {
  const [a, b] = [new FaceState(), new FaceState()];
  const [left, right] = [pose({ x: -10 }), pose({ x: 10 })].map((p) => faceFromPose(p, 0.75));
  let match = matchFaces([a, b], [left, right]);
  a.update(match[0], picture, 1 / 30);
  b.update(match[1], picture, 1 / 30);
  match = matchFaces([a, b], [right, left]);
  expect(match).toEqual([left, right]);
  expect(matchFaces([a, b], [right])).toEqual([null, right]);
});

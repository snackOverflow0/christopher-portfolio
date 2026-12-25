// Face shaping. Each warp moves the picture inside a circle, strongest in the middle.
import type { FaceState } from "./faceState";
import { type Crop, toOutput } from "./framing";

export type Warp = {
  /** Middle, 0 to 1 across the clip from the top left. */
  x: number;
  y: number;
  /** Radius, where 1 is the full height of the clip. */
  radius: number;
  /** Above 0 makes things bigger, below 0 smaller. Keep between -0.6 and 0.6. */
  grow: number;
  /** Also slides the picture, in the same units as radius. */
  slideX?: number;
  slideY?: number;
};

export const MAX_WARPS = 12;

/** Finds places on a face in clip coordinates, and sizes that follow the size of the face. */
export class FaceRuler {
  constructor(private readonly face: FaceState, private readonly crop: Crop, private readonly shape: number) {}

  at(point: number): [number, number] {
    return toOutput(this.face.landmarks[point * 3], this.face.landmarks[point * 3 + 1], this.crop);
  }

  middle(...points: number[]): [number, number] {
    const all = points.map((p) => this.at(p));
    return [all.reduce((s, p) => s + p[0], 0) / all.length, all.reduce((s, p) => s + p[1], 0) / all.length];
  }

  /** Distance between two points, where 1 is the full height of the clip. */
  distance(a: number, b: number) {
    const [ax, ay] = this.at(a);
    const [bx, by] = this.at(b);
    return Math.hypot((ax - bx) * this.shape, ay - by);
  }

  /** Eye corner to eye corner barely changes with expressions, so it is a good measure of size. */
  get size() {
    return Math.max(this.distance(33, 263), this.distance(168, 152) * 0.72);
  }
}

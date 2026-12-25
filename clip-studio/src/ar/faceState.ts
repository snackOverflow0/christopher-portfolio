// One followed face, smoothed and turned into 3D points in front of the camera.
import { Matrix4, Quaternion, Vector3 } from "three";
import { FACE_VERTEX_COUNT, facePosition } from "./canonicalFace";
import type { Size } from "./framing";
import { OneEuroFilter } from "./oneEuro";
import { readSignals, RESTING, type Signals } from "./signals";
import { CAMERA_FOV, FACE_POINTS, type TrackedFace } from "./tracking";

const HALF_ANGLE = Math.tan((CAMERA_FOV * Math.PI) / 360);
/** How long a face may go missing before its effect starts to fade, and how long the fade takes. */
const HOLD = 0.12;
const FADE = 0.18;

export class FaceState {
  /** Places the canonical face in front of the camera, in centimetres. */
  readonly matrix = new Matrix4();
  readonly position = new Vector3(0, 0, -50);
  readonly quaternion = new Quaternion();
  readonly scale = new Vector3(1, 1, 1);
  /** The 468 points of this face in front of the camera, in centimetres. */
  readonly points = new Float32Array(FACE_VERTEX_COUNT * 3);
  /** The 478 smoothed points, 0 to 1 across the camera picture. */
  readonly landmarks = new Float32Array(FACE_POINTS * 3);
  signals: Signals = { ...RESTING };
  /** 0 when there is no face, 1 when it is followed. Effects fade with it. */
  presence = 0;
  /** Counts up each time a new face is picked up, so effects can restart. */
  arrivals = 0;

  private readonly pose = new OneEuroFilter(7, { minCutoff: 2.2, beta: 0.35 });
  private readonly outline = new OneEuroFilter(FACE_POINTS * 3, { minCutoff: 2.5, beta: 14 });
  private readonly values = new Float32Array(7);
  private missing = Infinity;

  get visible() {
    return this.presence > 0.001;
  }

  update(face: TrackedFace | null, picture: Size, dt: number) {
    if (!face) {
      this.missing += dt;
      if (this.missing > HOLD) this.presence = Math.max(0, this.presence - dt / FADE);
      if (this.presence === 0) this.signals = { ...RESTING };
      return;
    }

    if (this.presence === 0) {
      this.pose.reset();
      this.outline.reset();
      this.arrivals++;
    }
    this.missing = 0;
    this.presence = Math.min(1, this.presence + dt / FADE);

    const [p, q, s] = [new Vector3(), new Quaternion(), new Vector3()];
    new Matrix4().fromArray(face.matrix).decompose(p, q, s);
    if (q.dot(this.quaternion) < 0) q.set(-q.x, -q.y, -q.z, -q.w); // the same turn, on the near side
    const v = this.values;
    v.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w]);
    this.pose.apply(v, dt);
    this.position.set(v[0], v[1], v[2]);
    this.quaternion.set(v[3], v[4], v[5], v[6]).normalize();
    this.scale.copy(s);
    this.matrix.compose(this.position, this.quaternion, this.scale);

    this.outline.apply(face.landmarks, dt, this.landmarks);
    this.placePoints(picture);

    const next = readSignals(face.shapes);
    const ease = Math.min(1, dt * 18);
    for (const key of Object.keys(next) as (keyof Signals)[]) {
      this.signals[key] += (next[key] - this.signals[key]) * ease;
    }
  }

  /**
   * Each point is seen along a line from the camera, which fixes its place on the picture exactly.
   * How far along that line it sits comes from the posed canonical face.
   */
  private placePoints({ width, height }: Size) {
    const m = this.matrix.elements;
    const shape = width / height;
    for (let i = 0; i < FACE_VERTEX_COUNT; i++) {
      const [x, y, z] = [facePosition[i * 3], facePosition[i * 3 + 1], facePosition[i * 3 + 2]];
      const depth = -(m[2] * x + m[6] * y + m[10] * z + m[14]);
      this.points[i * 3] = (this.landmarks[i * 3] * 2 - 1) * shape * HALF_ANGLE * depth;
      this.points[i * 3 + 1] = (1 - this.landmarks[i * 3 + 1] * 2) * HALF_ANGLE * depth;
      this.points[i * 3 + 2] = -depth;
    }
  }
}

/** Keeps each effect on the same person when two faces are followed and MediaPipe swaps their order. */
export function matchFaces(slots: FaceState[], found: TrackedFace[]): (TrackedFace | null)[] {
  const left = [...found];
  const result: (TrackedFace | null)[] = slots.map(() => null);
  const distance = (slot: FaceState, face: TrackedFace) =>
    Math.hypot(slot.position.x - face.matrix[12], slot.position.y - face.matrix[13], (slot.position.z - face.matrix[14]) * 0.5);

  const pairs = slots.flatMap((slot, s) => (slot.visible ? left.map((face) => ({ s, face, d: distance(slot, face) })) : []));
  for (const { s, face } of pairs.sort((a, b) => a.d - b.d)) {
    if (result[s] || !left.includes(face)) continue;
    result[s] = face;
    left.splice(left.indexOf(face), 1);
  }
  for (let s = 0; s < slots.length && left.length > 0; s++) {
    if (!result[s] && !slots[s].visible) result[s] = left.shift()!;
  }
  return result;
}

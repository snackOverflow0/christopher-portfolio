// Stand-ins for the AI models that already know the answer, because we placed the head ourselves.
// They make effect pictures and tests exact, quick and the same every time.
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { FACE_VERTEX_COUNT, facePosition } from "../ar/canonicalFace";
import type { PersonFinder, PersonMask } from "../ar/mediapipe";
import { CAMERA_FOV, FACE_POINTS, type FaceTracker, sourceSize, type TrackedFace, type VideoSource } from "../ar/tracking";
import type { DemoPose } from "./mannequin";

const HALF_ANGLE = Math.tan((CAMERA_FOV * Math.PI) / 360);

export function poseMatrix(pose: DemoPose) {
  return new Matrix4().compose(
    new Vector3(pose.x, pose.y, pose.z),
    new Quaternion().setFromEuler(new Euler(pose.pitch, pose.yaw, pose.roll, "YXZ")),
    new Vector3(1, 1, 1),
  );
}

export function faceFromPose(pose: DemoPose, shape: number, extra: Record<string, number> = {}): TrackedFace {
  const matrix = poseMatrix(pose);
  const landmarks = new Float32Array(FACE_POINTS * 3);
  const p = new Vector3();
  const set = (i: number) => {
    p.applyMatrix4(matrix);
    landmarks[i * 3] = 0.5 + p.x / (-p.z * HALF_ANGLE * shape) / 2;
    landmarks[i * 3 + 1] = 0.5 - p.y / (-p.z * HALF_ANGLE) / 2;
    landmarks[i * 3 + 2] = (p.z - pose.z) / (-pose.z * HALF_ANGLE * shape * 2);
  };
  for (let i = 0; i < FACE_VERTEX_COUNT; i++) {
    p.fromArray(facePosition, i * 3);
    if (pose.mouth > 0 && p.y < -4.3 && Math.abs(p.x) < 6.5) p.y -= pose.mouth * 2.2 * Math.max(0, (6.5 - Math.abs(p.x)) / 6.5);
    set(i);
  }
  for (let i = FACE_VERTEX_COUNT; i < FACE_POINTS; i++) {
    p.set(i < 473 ? -3.15 : 3.15, 2.6, 3.6);
    set(i);
  }
  return {
    landmarks,
    matrix: Float32Array.from(matrix.elements),
    shapes: { jawOpen: pose.mouth * 0.7, eyeBlinkLeft: pose.blink, eyeBlinkRight: pose.blink, ...extra },
  };
}

export class KnownFaces implements FaceTracker {
  extra: Record<string, number> = {};
  constructor(private readonly pose: () => DemoPose) {}
  detect(source: VideoSource) {
    const { width, height } = sourceSize(source);
    return [faceFromPose(this.pose(), width / height, this.extra)];
  }
  async setMaxFaces() {}
  close() {}
}

/** Reads the person's outline from the see-through part of the drawing. */
export class KnownPerson implements PersonFinder {
  private readonly canvas = document.createElement("canvas");
  private readonly mask: PersonMask = { data: new Uint8Array(new ArrayBuffer(256 * 256)), width: 256, height: 256 };

  find(source: VideoSource) {
    this.canvas.width = this.canvas.height = 256;
    const ctx = this.canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.clearRect(0, 0, 256, 256);
    ctx.drawImage(source, 0, 0, 256, 256);
    const { data } = ctx.getImageData(0, 0, 256, 256);
    for (let i = 0; i < this.mask.data.length; i++) this.mask.data[i] = data[i * 4 + 3];
    return this.mask;
  }
  close() {}
}

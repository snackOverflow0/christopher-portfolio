import data from "./canonical-face.json";

/** MediaPipe's canonical face: centimetres, x to the person's left, y up, z out of the face. */
export const FACE_VERTEX_COUNT = 468;
export const facePosition = new Float32Array(data.position);
export const faceUv = new Float32Array(data.uv);
export const faceIndex = new Uint16Array(data.index);

export type Vec3 = [number, number, number];

export function canonicalPoint(i: number): Vec3 {
  return [facePosition[i * 3], facePosition[i * 3 + 1], facePosition[i * 3 + 2]];
}

export function uvPoint(i: number): [number, number] {
  return [faceUv[i * 2], faceUv[i * 2 + 1]];
}

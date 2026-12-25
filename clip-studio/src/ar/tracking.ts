import type { Size } from "./framing";

export type VideoSource = HTMLVideoElement | HTMLCanvasElement;

export type TrackedFace = {
  /** 478 points, x and y from 0 to 1 across the whole camera picture, z in the same scale as x. */
  landmarks: Float32Array;
  /** Where the canonical face sits in front of the camera, in centimetres. Column by column. */
  matrix: Float32Array;
  /** Expression scores by name, 0 to 1. */
  shapes: Record<string, number>;
};

export interface FaceTracker {
  detect(source: VideoSource, timeMs: number): TrackedFace[];
  setMaxFaces(count: number): Promise<void>;
  close(): void;
}

export function sourceSize(source: VideoSource): Size {
  return "videoWidth" in source
    ? { width: source.videoWidth, height: source.videoHeight }
    : { width: source.width, height: source.height };
}

/** MediaPipe assumes a camera with this vertical angle when it works out distances. */
export const CAMERA_FOV = 63;
export const FACE_POINTS = 478;

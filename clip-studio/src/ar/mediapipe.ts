// Loads MediaPipe. Everything runs on the person's own device: no picture leaves the phone.
import type { FaceLandmarker as Landmarker, FilesetResolver as Resolver, ImageSegmenter as Segmenter } from "@mediapipe/tasks-vision";
import { FACE_POINTS, type FaceTracker, type TrackedFace, type VideoSource } from "./tracking";

type Vision = typeof import("@mediapipe/tasks-vision");
type Fileset = Awaited<ReturnType<typeof Resolver.forVisionTasks>>;
export type Delegate = "GPU" | "CPU";

const asset = (path: string) => new URL(path, document.baseURI).href;

let shared: Promise<{ vision: Vision; fileset: Fileset }> | null = null;
function loadVision() {
  shared ??= (async () => {
    const vision = await import("@mediapipe/tasks-vision");
    return { vision, fileset: await vision.FilesetResolver.forVisionTasks(asset("mediapipe")) };
  })();
  shared.catch(() => { shared = null; }); // a failed download can be tried again
  return shared;
}

/** The graphics chip is faster, but some phones refuse it. Then the processor does the work. */
async function withFallback<T>(first: Delegate, create: (delegate: Delegate) => Promise<T>) {
  if (first === "CPU") return create("CPU");
  try {
    return await create("GPU");
  } catch (error) {
    console.warn("Face tracking on the graphics chip failed, using the processor.", error);
    return create("CPU");
  }
}

class MediaPipeFaces implements FaceTracker {
  private lastTime = -1;
  constructor(private readonly landmarker: Landmarker) {}

  detect(source: VideoSource, timeMs: number): TrackedFace[] {
    // The time given to MediaPipe must always go up.
    this.lastTime = Math.max(timeMs, this.lastTime + 1);
    const result = this.landmarker.detectForVideo(source, this.lastTime);
    return result.faceLandmarks.flatMap((points, i) => {
      const matrix = result.facialTransformationMatrixes?.[i]?.data;
      if (!matrix || points.length < FACE_POINTS) return [];
      const landmarks = new Float32Array(FACE_POINTS * 3);
      for (let p = 0; p < FACE_POINTS; p++) {
        landmarks[p * 3] = points[p].x;
        landmarks[p * 3 + 1] = points[p].y;
        landmarks[p * 3 + 2] = points[p].z;
      }
      const shapes: Record<string, number> = {};
      for (const c of result.faceBlendshapes?.[i]?.categories ?? []) shapes[c.categoryName] = c.score;
      return [{ landmarks, matrix: Float32Array.from(matrix), shapes }];
    });
  }

  async setMaxFaces(count: number) {
    await this.landmarker.setOptions({ numFaces: count });
  }

  close() {
    this.landmarker.close();
  }
}

export async function createFaceTracker(delegate: Delegate = "GPU", maxFaces = 1): Promise<FaceTracker> {
  const { vision, fileset } = await loadVision();
  const landmarker = await withFallback(delegate, (d) =>
    vision.FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: asset("models/face_landmarker.task"), delegate: d },
      runningMode: "VIDEO",
      numFaces: maxFaces,
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: true,
    }));
  return new MediaPipeFaces(landmarker);
}

export type PersonMask = { data: Uint8Array<ArrayBuffer>; width: number; height: number };
export interface PersonFinder {
  /** How likely each spot is part of a person, 0 to 255. The same array is reused each time. */
  find(source: VideoSource, timeMs: number): PersonMask | null;
  close(): void;
}

class MediaPipePeople implements PersonFinder {
  private lastTime = -1;
  private mask: PersonMask | null = null;
  constructor(private readonly segmenter: Segmenter) {}

  find(source: VideoSource, timeMs: number) {
    this.lastTime = Math.max(timeMs, this.lastTime + 1);
    this.segmenter.segmentForVideo(source, this.lastTime, (result) => {
      const found = result.confidenceMasks?.[0];
      if (!found) return;
      const { width, height } = found;
      const values = found.getAsFloat32Array();
      const fresh = !this.mask || this.mask.width !== width || this.mask.height !== height;
      if (fresh) this.mask = { data: new Uint8Array(new ArrayBuffer(width * height)), width, height };
      const { data } = this.mask!;
      // Blending with the previous mask stops the outline from flickering.
      const keep = fresh ? 0 : 0.35;
      for (let i = 0; i < data.length; i++) data[i] = data[i] * keep + values[i] * 255 * (1 - keep);
    });
    return this.mask;
  }

  close() {
    this.segmenter.close();
  }
}

export async function createPersonFinder(delegate: Delegate = "GPU"): Promise<PersonFinder> {
  const { vision, fileset } = await loadVision();
  const segmenter = await withFallback(delegate, (d) =>
    vision.ImageSegmenter.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: asset("models/selfie_segmenter_landscape.tflite"), delegate: d },
      runningMode: "VIDEO",
      outputConfidenceMasks: true,
      outputCategoryMask: false,
    }));
  return new MediaPipePeople(segmenter);
}

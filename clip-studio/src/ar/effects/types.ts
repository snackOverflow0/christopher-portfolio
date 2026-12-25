import type { Group, Texture } from "three";
import type { FaceState } from "../faceState";
import type { Grade } from "../grade";
import type { FaceRuler, Warp } from "../warp";

export type EffectGroup = "faces" | "makeup" | "shape" | "places" | "looks";

export type Background =
  | { kind: "blur" }
  /** Paints a picture once. It is stretched to cover the clip. */
  | { kind: "scene"; paint: (ctx: CanvasRenderingContext2D, width: number, height: number) => void };

/** What an effect gets when it starts on a face. */
export type EffectScene = {
  /** Things here follow the head. Units are centimetres, in the canonical face's own space. */
  head: Group;
  /** Things here stay in front of the camera, also in centimetres. */
  world: Group;
  reflections: Texture;
};

export type EffectTick = { face: FaceState; dt: number; time: number };

export interface EffectInstance {
  update?(tick: EffectTick): void;
  /** Called when a face is found again after it was lost. */
  restart?(): void;
}

export type Effect = {
  slug: string;
  name: string;
  /** A short tip shown while recording, such as "Open your mouth". */
  hint?: string;
  group: EffectGroup;
  /** Two colors for the button while its picture loads. */
  colors: [string, string];
  /** Whether it needs to follow a face, find people, or neither. */
  needs?: { face?: boolean; person?: boolean };
  /** 3D things to add to each face. */
  build?: (scene: EffectScene) => EffectInstance;
  /** Paints makeup on a square picture that is wrapped around the face. */
  makeup?: (ctx: CanvasRenderingContext2D, size: number) => void;
  /** Multiply darkens like real makeup. Normal is for solid face paint. */
  makeupBlend?: "multiply" | "normal";
  shape?: (ruler: FaceRuler, face: FaceState, time: number) => Warp[];
  background?: Background;
  grade?: Partial<Grade>;
  /** Makes bright parts of the 3D items glow, 0 to 1. */
  glow?: number;
  /** For the shared effect list in the database. */
  catalog: { kind: "face_filter" | "overlay" | "color_grade"; fallback: "overlay" | "color_grade" | "none"; description: string };
};

import {
  DirectionalLight, Group, HemisphereLight, type Material, Matrix4, Mesh, MeshBasicMaterial, type Object3D, PMREMGenerator,
  SphereGeometry, type Texture, Vector3,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Compositor } from "./compositor";
import type { Effect, EffectInstance } from "./effects/types";
import { FaceState, matchFaces } from "./faceState";
import type { Size } from "./framing";
import { Governor, LEVELS, type Quality } from "./governor";
import { createFaceTracker, createPersonFinder, type PersonFinder } from "./mediapipe";
import { RoomLight } from "./roomLight";
import { type FaceTracker, sourceSize, type VideoSource } from "./tracking";
import { FaceRuler, type Warp } from "./warp";

export type EngineStatus = {
  /** Loading and failed are about what the chosen effect needs, not about the camera. */
  tracking: "idle" | "loading" | "ready" | "failed";
  faces: number;
  fps: number;
  level: number;
};

export type EngineOptions = {
  canvas: HTMLCanvasElement;
  size: Size;
  loadFaces?: (maxFaces: number) => Promise<FaceTracker>;
  loadPeople?: () => Promise<PersonFinder>;
  /** Off in tests and pictures, where every frame should look the same. */
  adaptive?: boolean;
};

/** The parts of a head behind the face, so a hat or a pair of glasses disappears behind it. */
const HEAD_SHAPES: [number, number, number, number, number, number][] = [
  [0, 1.6, -4.4, 7.35, 9.3, 8.3],
  [0, -11, -5.4, 4.9, 7, 4.9],
];

type Slot = {
  face: FaceState;
  layer: ReturnType<Compositor["addFaceLayer"]>;
  head: Group;
  world: Group;
  hidden: Mesh[];
  instance: EffectInstance | null;
  arrivals: number;
};

function freeObject(root: Object3D) {
  root.traverse((object) => {
    const mesh = object as Partial<Mesh>;
    mesh.geometry?.dispose();
    for (const material of [mesh.material ?? []].flat() as Material[]) {
      // envMap is shared by every item, so it must survive.
      for (const [key, value] of Object.entries(material)) if (key !== "envMap" && (value as Texture | null)?.isTexture) (value as Texture).dispose();
      material.dispose();
    }
  });
}

export class ArEngine {
  readonly compositor: Compositor;
  effect: Effect | null = null;
  status: EngineStatus = { tracking: "idle", faces: 0, fps: 0, level: 0 };

  private readonly options: EngineOptions;
  private readonly governor: Governor;
  private readonly room = new RoomLight();
  private readonly sky = new HemisphereLight("#ffffff", "#8a7466", 1);
  private readonly sun = new DirectionalLight("#ffffff", 2);
  private readonly reflections: Texture;
  private readonly listeners = new Set<(status: EngineStatus) => void>();
  private slots: Slot[] = [];

  private source: VideoSource | null = null;
  private freshFrame = false;
  private frameRequest = 0;
  private faces: FaceTracker | null = null;
  private people: PersonFinder | null = null;
  private wanted = 0;
  private maxFaces = 1;
  private hasMask = false;
  private running = false;
  private loop = 0;
  private lastTime = 0;
  private frameCount = 0;
  private clock = 0;
  private fpsFrames = 0;
  private fpsSince = 0;

  constructor(options: EngineOptions) {
    this.options = options;
    this.compositor = new Compositor(options.canvas, options.size);
    this.governor = new Governor((quality, level) => {
      this.applyQuality(quality);
      this.report({ level });
    });
    const maker = new PMREMGenerator(this.compositor.renderer);
    const room = new RoomEnvironment();
    this.reflections = maker.fromScene(room, 0.03).texture;
    room.dispose();
    maker.dispose();
    this.sun.position.set(12, 30, 20);
    this.compositor.items.environment = this.reflections;
    this.compositor.items.add(this.sky, this.sun, this.sun.target);
    this.sun.target.position.set(0, 0, -45);
    this.setSlots(1);
  }

  onStatus(listener: (status: EngineStatus) => void) {
    this.listeners.add(listener);
    listener(this.status);
    return () => { this.listeners.delete(listener); };
  }

  private report(change: Partial<EngineStatus>) {
    const next = { ...this.status, ...change };
    if ((Object.keys(next) as (keyof EngineStatus)[]).every((k) => next[k] === this.status[k])) return;
    this.status = next;
    for (const listener of this.listeners) listener(next);
  }

  private applyQuality(quality: Quality) {
    this.compositor.resize(this.options.size, quality.scale, quality.samples);
  }

  // Camera ------------------------------------------------------------------------------------

  setSource(source: VideoSource, mirror: boolean) {
    this.stopWatching();
    this.source = source;
    this.compositor.mirror = mirror;
    for (const { face } of this.slots) face.update(null, { width: 1, height: 1 }, 10);
    this.watchFrames(source);
  }

  private watchFrames(source: VideoSource) {
    if ("requestVideoFrameCallback" in source) {
      const next = () => {
        this.freshFrame = true;
        this.frameRequest = source.requestVideoFrameCallback(next);
      };
      this.frameRequest = source.requestVideoFrameCallback(next);
    }
  }

  private stopWatching() {
    if (this.source && "cancelVideoFrameCallback" in this.source) this.source.cancelVideoFrameCallback(this.frameRequest);
  }

  setZoom(zoom: number) {
    this.compositor.zoom = zoom;
  }

  // Effects -----------------------------------------------------------------------------------

  async setEffect(effect: Effect | null) {
    const turn = ++this.wanted;
    this.effect = effect;
    this.hasMask = false;
    this.compositor.setEffect(effect);
    for (const slot of this.slots) this.dress(slot);
    this.report({ faces: 0 });

    const missing = (effect?.needs?.face && !this.faces) || (effect?.needs?.person && !this.people);
    if (!missing) {
      this.report({ tracking: effect?.needs ? "ready" : "idle" });
      return;
    }
    this.report({ tracking: "loading" });
    try {
      if (effect.needs?.face && !this.faces) {
        const tracker = await (this.options.loadFaces ?? ((n) => createFaceTracker("GPU", n)))(this.maxFaces);
        if (this.faces) tracker.close();
        else this.faces = tracker;
      }
      if (effect.needs?.person && !this.people) {
        const finder = await (this.options.loadPeople ?? createPersonFinder)();
        if (this.people) finder.close();
        else this.people = finder;
      }
      if (turn === this.wanted) this.report({ tracking: "ready" });
    } catch (error) {
      console.error("The effect could not load.", error);
      if (turn === this.wanted) this.report({ tracking: "failed" });
    }
  }

  async setMaxFaces(count: number) {
    if (count === this.maxFaces) return;
    this.maxFaces = count;
    this.setSlots(count);
    await this.faces?.setMaxFaces(count);
  }

  private setSlots(count: number) {
    while (this.slots.length > count) {
      const slot = this.slots.pop()!;
      this.undress(slot);
      slot.layer.dispose();
      for (const mesh of slot.hidden) freeObject(mesh);
      this.compositor.items.remove(slot.head, slot.world);
    }
    while (this.slots.length < count) {
      const [head, world] = [new Group(), new Group()];
      head.matrixAutoUpdate = false;
      const hidden = HEAD_SHAPES.map(([x, y, z, sx, sy, sz]) => {
        const mesh = new Mesh(new SphereGeometry(1, 32, 24), new MeshBasicMaterial({ colorWrite: false }));
        mesh.position.set(x, y, z);
        mesh.scale.set(sx, sy, sz);
        mesh.renderOrder = -10;
        return mesh;
      });
      this.compositor.items.add(head, world);
      const slot: Slot = { face: new FaceState(), layer: this.compositor.addFaceLayer(this.effect), head, world, hidden, instance: null, arrivals: 0 };
      this.slots.push(slot);
      this.dress(slot);
    }
  }

  private undress(slot: Slot) {
    slot.instance = null;
    for (const group of [slot.head, slot.world]) {
      group.remove(...slot.hidden);
      freeObject(group);
      group.clear();
    }
  }

  private dress(slot: Slot) {
    this.undress(slot);
    slot.head.add(...slot.hidden);
    slot.instance = this.effect?.build?.({ head: slot.head, world: slot.world, reflections: this.reflections }) ?? null;
    slot.arrivals = slot.face.arrivals;
  }

  // Frames ------------------------------------------------------------------------------------

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = 0;
    const tick = (now: number) => {
      if (!this.running) return;
      this.loop = requestAnimationFrame(tick);
      const source = this.source;
      if (!source) return;
      const isVideo = "requestVideoFrameCallback" in source;
      if (isVideo && (!this.freshFrame || (source as HTMLVideoElement).readyState < 2)) return;
      this.freshFrame = false;
      const interval = this.lastTime ? now - this.lastTime : 0;
      this.step(now);
      if (interval > 0 && this.options.adaptive !== false) this.governor.frame(interval, now);
      this.countFrames(now);
    };
    this.loop = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.loop);
  }

  private countFrames(now: number) {
    this.fpsFrames++;
    if (now - this.fpsSince < 1000) return;
    if (this.fpsSince) this.report({ fps: Math.round((this.fpsFrames * 1000) / (now - this.fpsSince)) });
    this.fpsFrames = 0;
    this.fpsSince = now;
  }

  /** Draws one frame. The tracker and the drawing use the same camera picture, so effects never trail behind. */
  step(now: number) {
    const { source, compositor, effect } = this;
    if (!source || !compositor.setPicture(source)) return;
    const dt = this.lastTime ? Math.min(0.1, Math.max(0.001, (now - this.lastTime) / 1000)) : 1 / 30;
    this.lastTime = now;
    this.clock += dt;
    this.frameCount++;
    const picture = sourceSize(source);

    this.room.update(source);
    compositor.roomLight = this.room.level;
    const strength = 0.35 + this.room.level * 1.1;
    this.sky.intensity = strength * 0.65;
    this.sun.intensity = strength * 1.55;
    this.sun.color.copy(this.room.color);
    compositor.items.environmentIntensity = strength * 0.6;

    const quality = this.options.adaptive === false ? LEVELS[0] : this.governor.quality;
    if (effect?.needs?.person && this.people && (!this.hasMask || this.frameCount % quality.personEvery === 0)) {
      const mask = this.people.find(source, now);
      compositor.setMask(mask);
      this.hasMask = mask !== null;
    }

    const warps: Warp[] = [];
    let seen = 0;
    if (effect?.needs?.face) {
      const found = this.faces?.detect(source, now) ?? [];
      const matched = matchFaces(this.slots.map((s) => s.face), found);
      const shape = this.options.size.width / this.options.size.height;
      this.slots.forEach((slot, i) => {
        const { face } = slot;
        face.update(matched[i], picture, dt);
        if (matched[i]) seen++;
        slot.layer.update(face);
        this.place(slot);
        if (!face.visible) return;
        if (slot.arrivals !== face.arrivals) {
          slot.arrivals = face.arrivals;
          slot.instance?.restart?.();
        }
        slot.instance?.update?.({ face, dt, time: this.clock });
        for (const warp of effect.shape?.(new FaceRuler(face, compositor.crop, shape), face, this.clock) ?? []) {
          warps.push({ ...warp, grow: warp.grow * face.presence, slideX: (warp.slideX ?? 0) * face.presence, slideY: (warp.slideY ?? 0) * face.presence });
        }
      });
    } else {
      for (const slot of this.slots) {
        slot.layer.update(slot.face);
        slot.head.visible = slot.world.visible = false;
      }
    }
    this.report({ faces: seen });

    compositor.render({
      time: this.clock, warps, grade: effect?.grade, hasMask: this.hasMask, hasItems: this.slots.some((s) => s.instance && s.face.visible),
      glow: quality.glow ? (effect?.glow ?? 0) : 0,
    });
  }

  /** Puts the items on the head. They grow into place when the face appears. */
  private place({ head, world, face }: Slot) {
    head.visible = world.visible = face.visible;
    if (!face.visible) return;
    const grow = 1 - (1 - face.presence) ** 3;
    head.matrix.copy(face.matrix).multiply(new Matrix4().makeScale(grow, grow, grow));
    head.matrixWorldNeedsUpdate = true;
  }

  /** The current frame as a picture. */
  async snapshot(type = "image/jpeg", quality = 0.86): Promise<Blob> {
    if (this.source) this.step(performance.now());
    return new Promise((resolve, reject) =>
      this.options.canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The picture could not be saved."))), type, quality));
  }

  dispose() {
    this.stop();
    this.stopWatching();
    this.setSlots(0);
    this.faces?.close();
    this.people?.close();
    this.reflections.dispose();
    this.compositor.dispose();
    this.listeners.clear();
  }
}

export const HEAD_CENTER = new Vector3(0, 1.6, -4.4);

// For browsers without 3D graphics: the camera with color looks only. It has the same controls as
// the full engine, so the rest of the app does not need to know which one is running.
import type { Effect } from "./effects/types";
import type { ArEngine, EngineStatus } from "./engine";
import { coverCrop, type Size } from "./framing";
import { gradeToCss } from "./grade";
import { sourceSize, type VideoSource } from "./tracking";

export type Engine = Pick<ArEngine, "setSource" | "setEffect" | "setMaxFaces" | "setZoom" | "start" | "stop" | "snapshot" | "onStatus" | "dispose" | "status">;

export class BasicEngine implements Engine {
  status: EngineStatus = { tracking: "idle", faces: 0, fps: 0, level: 0 };
  private readonly ctx: CanvasRenderingContext2D;
  private readonly listeners = new Set<(status: EngineStatus) => void>();
  private source: VideoSource | null = null;
  private mirror = false;
  private filter = "none";
  private zoom = 1;
  private loop = 0;

  constructor(private readonly canvas: HTMLCanvasElement, size: Size) {
    canvas.width = size.width;
    canvas.height = size.height;
    this.ctx = canvas.getContext("2d", { alpha: false })!;
  }

  setSource(source: VideoSource, mirror: boolean) {
    this.source = source;
    this.mirror = mirror;
  }
  setZoom(zoom: number) { this.zoom = zoom; }
  async setMaxFaces() {}

  async setEffect(effect: Effect | null) {
    this.filter = effect?.grade ? gradeToCss(effect.grade) : "none";
    this.status = { ...this.status, tracking: effect?.needs ? "failed" : "idle" };
    for (const listener of this.listeners) listener(this.status);
  }

  onStatus(listener: (status: EngineStatus) => void) {
    this.listeners.add(listener);
    listener(this.status);
    return () => { this.listeners.delete(listener); };
  }

  private draw() {
    if (!this.source) return;
    const size = sourceSize(this.source);
    if (!size.width) return;
    const { ctx, canvas } = this;
    const crop = coverCrop(size, canvas, this.zoom);
    ctx.save();
    if (this.mirror) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.filter = this.filter;
    ctx.drawImage(this.source, crop.x * size.width, crop.y * size.height, crop.width * size.width, crop.height * size.height, 0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  start() {
    cancelAnimationFrame(this.loop);
    const tick = () => {
      this.draw();
      this.loop = requestAnimationFrame(tick);
    };
    tick();
  }
  stop() { cancelAnimationFrame(this.loop); }

  async snapshot(type = "image/jpeg", quality = 0.86) {
    this.draw();
    return new Promise<Blob>((resolve, reject) =>
      this.canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The picture could not be saved."))), type, quality));
  }

  dispose() {
    this.stop();
    this.listeners.clear();
  }
}

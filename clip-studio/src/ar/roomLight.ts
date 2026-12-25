// Looks at the brightness and color of the camera picture, so 3D items are lit like the room.
import { Color } from "three";
import type { VideoSource } from "./tracking";

const SIZE = 8;

export class RoomLight {
  /** 0 is a dark room, 1 is full sun. */
  level = 0.6;
  readonly color = new Color(1, 1, 1);
  private readonly ctx: CanvasRenderingContext2D | null;
  private frames = 0;

  constructor() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    this.ctx = canvas.getContext("2d", { willReadFrequently: true });
  }

  /** Cheap enough to call on every frame. It only looks at one frame in ten. */
  update(source: VideoSource) {
    if (!this.ctx || this.frames++ % 10 !== 0) return;
    this.ctx.drawImage(source, 0, 0, SIZE, SIZE);
    const { data } = this.ctx.getImageData(0, 0, SIZE, SIZE);
    let [r, g, b] = [0, 0, 0];
    for (let i = 0; i < data.length; i += 4) {
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
    }
    const full = (data.length / 4) * 255;
    [r, g, b] = [r / full, g / full, b / full];
    const level = r * 0.299 + g * 0.587 + b * 0.114;
    this.level += (level - this.level) * 0.2;
    // Only a third of the room's color, otherwise a red wall would turn everything red.
    const top = Math.max(r, g, b, 0.05);
    this.color.lerp(new Color(1, 1, 1).lerp(new Color(r / top, g / top, b / top), 0.35), 0.2);
  }
}

// Plays the parts of a clip one after another on a canvas, with the text on top.
// The same player makes the preview, the cover picture and the finished file.
import { type Clip, locate, type Piece, pieces } from "./clip";
import { type Box, drawLabel } from "./labels";

export type PlayerEvents = { onTime?: (seconds: number) => void; onEnd?: () => void };

const ready = (video: HTMLVideoElement) =>
  new Promise<void>((resolve, reject) => {
    if (video.readyState >= 2) return resolve();
    video.addEventListener("loadeddata", () => resolve(), { once: true });
    video.addEventListener("error", () => reject(new Error("One part of the clip could not be opened.")), { once: true });
  });

const seek = (video: HTMLVideoElement, time: number) =>
  new Promise<void>((resolve) => {
    if (Math.abs(video.currentTime - time) < 0.01) return resolve();
    const done = () => resolve();
    video.addEventListener("seeked", done, { once: true });
    window.setTimeout(done, 1500); // some browsers never report it at the very end
    video.currentTime = time;
  });

export class ClipPlayer {
  readonly ctx: CanvasRenderingContext2D;
  labelBoxes = new Map<string, Box>();
  playing = false;
  /** Editing hides the label that is being typed, because the text box shows it. */
  hiddenLabel: string | null = null;
  private readonly videos: HTMLVideoElement[];
  private readonly addresses: string[];
  private readonly audio: AudioContext | null = null;
  private readonly gain: GainNode | null = null;
  private clip: Clip;
  private current = 0;
  private position = 0;
  private loop = 0;
  private run = 0;

  constructor(readonly canvas: HTMLCanvasElement, clip: Clip, private readonly events: PlayerEvents = {}) {
    this.clip = clip;
    this.ctx = canvas.getContext("2d", { alpha: false })!;
    this.addresses = clip.parts.map((part) => URL.createObjectURL(part.blob));
    this.videos = this.addresses.map((address) => {
      const video = document.createElement("video");
      video.playsInline = true;
      video.preload = "auto";
      video.src = address;
      return video;
    });
    if (typeof AudioContext !== "undefined") {
      this.audio = new AudioContext();
      this.gain = this.audio.createGain();
      this.gain.connect(this.audio.destination);
      for (const video of this.videos) this.audio.createMediaElementSource(video).connect(this.gain);
      this.gain.gain.value = clip.edits.volume;
    }
  }

  get seconds() {
    return this.position;
  }

  update(clip: Clip) {
    this.clip = clip;
    if (this.gain) this.gain.gain.value = clip.edits.volume;
    if (!this.playing) this.draw();
  }

  draw() {
    const { ctx, canvas } = this;
    const video = this.videos[this.current];
    if (video?.readyState >= 2) {
      // Cover the canvas, in case a part has another shape.
      const scale = Math.max(canvas.width / video.videoWidth, canvas.height / video.videoHeight);
      const [w, h] = [video.videoWidth * scale, video.videoHeight * scale];
      ctx.drawImage(video, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    }
    this.labelBoxes.clear();
    for (const label of this.clip.edits.labels) {
      if (label.id !== this.hiddenLabel) this.labelBoxes.set(label.id, drawLabel(ctx, label, canvas.width, canvas.height));
    }
  }

  async show(at: number) {
    this.pause();
    const run = ++this.run;
    const { part, time } = locate(this.clip.parts, this.clip.edits, at);
    const video = this.videos[part];
    await ready(video);
    await seek(video, time);
    if (run !== this.run) return;
    this.current = part;
    this.position = at;
    this.draw();
    this.events.onTime?.(at);
  }

  /** Plays from a time in the trimmed clip to the end. Resolves when it ends or is paused. */
  async play(from = 0, sound: "speakers" | MediaStreamAudioDestinationNode = "speakers"): Promise<boolean> {
    this.pause();
    const run = ++this.run;
    this.playing = true;
    await this.audio?.resume();
    if (this.gain && sound !== "speakers") {
      this.gain.disconnect();
      this.gain.connect(sound);
    }
    const list = pieces(this.clip.parts, this.clip.edits);
    const total = this.clip.edits.to - this.clip.edits.from;
    const start = from >= total - 0.05 ? 0 : from;
    let before = 0;
    for (let i = 0; i < list.length; i++) {
      const piece = list[i];
      const length = piece.to - piece.from;
      if (start < before + length) {
        const next = list[i + 1];
        if (next) void ready(this.videos[next.part]).then(() => seek(this.videos[next.part], next.from));
        const finished = await this.playPiece(piece, Math.max(0, start - before), before, run);
        if (!finished) return false;
      }
      before += length;
    }
    if (run !== this.run) return false;
    this.playing = false;
    this.position = total;
    this.events.onTime?.(total);
    this.events.onEnd?.();
    return true;
  }

  private async playPiece(piece: Piece, skip: number, before: number, run: number) {
    const video = this.videos[piece.part];
    await ready(video);
    await seek(video, piece.from + skip);
    if (run !== this.run) return false;
    this.current = piece.part;
    await video.play();
    return new Promise<boolean>((resolve) => {
      let stuck = 0;
      let last = -1;
      const frame = () => {
        if (run !== this.run) {
          video.pause();
          return resolve(false);
        }
        this.position = before + Math.min(piece.to, video.currentTime) - piece.from;
        this.draw();
        this.events.onTime?.(this.position);
        stuck = video.currentTime === last ? stuck + 1 : 0;
        last = video.currentTime;
        // A recording can be a few frames shorter than its measured time.
        if (video.ended || video.currentTime >= piece.to - 0.012 || stuck > 240) {
          video.pause();
          return resolve(true);
        }
        this.loop = requestAnimationFrame(frame);
      };
      frame();
    });
  }

  pause() {
    this.run++;
    this.playing = false;
    cancelAnimationFrame(this.loop);
    for (const video of this.videos) video.pause();
  }

  soundOutput() {
    return this.audio?.createMediaStreamDestination() ?? null;
  }

  dispose() {
    this.pause();
    for (const video of this.videos) {
      video.removeAttribute("src");
      video.load();
    }
    this.addresses.forEach((address) => URL.revokeObjectURL(address));
    void this.audio?.close();
  }
}

// Turns a clip with its edits into one finished video file and a cover picture.
// It plays the clip once and records it, so 20 seconds of video takes about 20 seconds.
import { type Clip, needsRender } from "./clip";
import { ClipPlayer } from "./player";
import { CanvasRecorder } from "./recorder";

export const CLIP_SIZE = { width: 720, height: 1280 };
export type Finished = { video: Blob; cover: Blob; seconds: number };

function makeCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = CLIP_SIZE.width;
  canvas.height = CLIP_SIZE.height;
  return canvas;
}

const toJpeg = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The cover picture could not be made."))), "image/jpeg", 0.85));

export async function makeCover(clip: Clip): Promise<Blob> {
  const player = new ClipPlayer(makeCanvas(), clip);
  try {
    await player.show(clip.edits.coverAt);
    return await toJpeg(player.canvas);
  } finally {
    player.dispose();
  }
}

export async function renderClip(clip: Clip, onProgress: (done: number) => void = () => {}, signal?: AbortSignal): Promise<Finished> {
  await document.fonts?.ready;
  const cover = await makeCover(clip);
  const length = clip.edits.to - clip.edits.from;
  if (!needsRender(clip)) {
    onProgress(1);
    return { video: clip.parts[0].blob, cover, seconds: clip.parts[0].seconds };
  }

  const player = new ClipPlayer(makeCanvas(), clip, { onTime: (seconds) => onProgress(Math.min(0.99, seconds / length)) });
  const stop = () => player.pause();
  signal?.addEventListener("abort", stop);
  try {
    await player.show(0);
    const output = clip.edits.volume > 0 ? player.soundOutput() : null;
    const recorder = new CanvasRecorder(player.canvas, output?.stream.getAudioTracks()[0] ?? null);
    // The recorder only starts when it sees the picture change, so keep drawing until it does.
    const redraw = setInterval(() => player.draw(), 30);
    await recorder.start().finally(() => clearInterval(redraw));
    const finished = await player.play(0, output ?? "speakers");
    const { blob, seconds } = await recorder.stop();
    if (signal?.aborted) throw new DOMException("Stopped", "AbortError");
    if (!finished) throw new Error("The clip could not be finished. Keep this page open and try again.");
    onProgress(1);
    return { video: blob, cover, seconds: Math.min(30, Math.max(0.1, seconds)) };
  } finally {
    signal?.removeEventListener("abort", stop);
    player.dispose();
  }
}

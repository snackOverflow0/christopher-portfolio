// Records what is on the canvas, so the effects are part of the clip.

export const FRAME_RATE = 30;
/** About 20 MB for a full 30 seconds, well under the 50 MB the storage allows. */
const VIDEO_BITS = 5_000_000;
const AUDIO_BITS = 128_000;

/** MP4 first: it plays on every phone. WebM is for browsers that cannot record MP4. */
const TYPES = [
  "video/mp4;codecs=avc1.640028,mp4a.40.2",
  "video/mp4;codecs=avc1.42E01F,mp4a.40.2",
  "video/mp4",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
];

export function recordingType(supported: (type: string) => boolean = (t) => MediaRecorder.isTypeSupported(t)): string | null {
  return TYPES.find(supported) ?? null;
}

/** Storage accepts "video/mp4", not "video/mp4;codecs=...". */
export const plainType = (type: string) => type.split(";")[0].trim().toLowerCase();
export const fileEnding = (type: string) => (plainType(type) === "video/mp4" ? "mp4" : plainType(type) === "video/quicktime" ? "mov" : "webm");

export type Recording = { blob: Blob; seconds: number };

export class CanvasRecorder {
  private readonly recorder: MediaRecorder;
  private readonly chunks: Blob[] = [];
  private readonly picture: MediaStream;
  private startedAt = 0;

  constructor(canvas: HTMLCanvasElement, audio: MediaStreamTrack | null) {
    const type = recordingType();
    if (!type || !canvas.captureStream) throw new Error("This browser cannot record video. Try the newest Chrome or Safari.");
    this.picture = canvas.captureStream(FRAME_RATE);
    const stream = new MediaStream(this.picture.getVideoTracks());
    // A copy, so stopping the recording does not switch the microphone off.
    if (audio) stream.addTrack(audio.clone());
    this.recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: VIDEO_BITS, audioBitsPerSecond: AUDIO_BITS });
    this.recorder.addEventListener("dataavailable", (event) => { if (event.data.size) this.chunks.push(event.data); });
  }

  setSound(on: boolean) {
    this.recorder.stream.getAudioTracks().forEach((track) => { track.enabled = on; });
  }

  start(): Promise<void> {
    return new Promise((resolve, reject) => {
      const begin = () => {
        clearTimeout(late);
        this.startedAt ||= performance.now();
        resolve();
      };
      // Some browsers are slow to report the start, but are already recording.
      const late = setTimeout(begin, 1500);
      this.recorder.addEventListener("start", begin, { once: true });
      this.recorder.addEventListener("error", () => {
        clearTimeout(late);
        reject(new Error("The recording stopped by itself. Your phone may be low on space."));
      }, { once: true });
      this.recorder.start(1000);
    });
  }

  get seconds() {
    return this.startedAt ? (performance.now() - this.startedAt) / 1000 : 0;
  }

  stop(): Promise<Recording> {
    const seconds = this.seconds;
    return new Promise((resolve, reject) => {
      const finish = () => {
        this.recorder.stream.getTracks().forEach((track) => track.stop());
        this.picture.getTracks().forEach((track) => track.stop());
        const blob = new Blob(this.chunks, { type: plainType(this.recorder.mimeType) });
        if (blob.size) resolve({ blob, seconds });
        else reject(new Error("Nothing was recorded. Please try again."));
      };
      if (this.recorder.state === "inactive") finish();
      else {
        this.recorder.addEventListener("stop", finish, { once: true });
        this.recorder.stop();
      }
    });
  }
}

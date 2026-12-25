// Opens the camera and microphone, and explains in plain words when that does not work.

export type Facing = "user" | "environment";
export type CameraProblem = "blocked" | "none" | "busy" | "insecure" | "unknown";

export class CameraError extends Error {
  constructor(readonly problem: CameraProblem, cause?: unknown) {
    super(CAMERA_HELP[problem].title, { cause });
  }
}

export const CAMERA_HELP: Record<CameraProblem, { title: string; fix: string }> = {
  blocked: { title: "The camera is blocked", fix: "Allow the camera and microphone for this site in your browser settings, then try again." },
  none: { title: "No camera found", fix: "Connect a camera, or open this page on your phone." },
  busy: { title: "Another app is using the camera", fix: "Close video calls and other camera apps, then try again." },
  insecure: { title: "The camera needs a secure address", fix: "Open this page with https:// at the start of the address." },
  unknown: { title: "The camera did not start", fix: "Reload the page and try again." },
};

export function readProblem(error: unknown): CameraProblem {
  const name = (error as DOMException | null)?.name;
  if (name === "NotAllowedError" || name === "SecurityError") return "blocked";
  if (name === "NotFoundError" || name === "DevicesNotFoundError" || name === "OverconstrainedError") return "none";
  if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") return "busy";
  return "unknown";
}

export class Camera {
  readonly video = document.createElement("video");
  facing: Facing = "user";
  /** Called when the camera is taken away, for example by a phone call. */
  onLost: (() => void) | null = null;
  private stream: MediaStream | null = null;
  private turn = 0;

  constructor() {
    this.video.muted = true;
    this.video.playsInline = true;
    this.video.autoplay = true;
  }

  get audio(): MediaStreamTrack | null {
    return this.stream?.getAudioTracks()[0] ?? null;
  }

  get hasSound() {
    return this.audio !== null;
  }

  async open(facing: Facing = this.facing): Promise<void> {
    if (!window.isSecureContext) throw new CameraError("insecure");
    if (!navigator.mediaDevices?.getUserMedia) throw new CameraError("unknown");
    const turn = ++this.turn;
    const video: MediaTrackConstraints = {
      facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 },
    };
    const oldAudio = this.audio?.readyState === "live" ? this.audio : null;
    // Many phones cannot open the second camera while the first is still on.
    this.stream?.getVideoTracks().forEach((track) => track.stop());

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video, audio: oldAudio ? false : { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (error) {
      // No microphone, or only the microphone is blocked: record without sound instead of not at all.
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video, audio: false });
      } catch {
        throw new CameraError(readProblem(error), error);
      }
    }
    if (turn !== this.turn) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    if (oldAudio) stream.addTrack(oldAudio);
    this.stream = stream;
    this.facing = facing;
    const [track] = stream.getVideoTracks();
    track.addEventListener("ended", () => { if (this.stream === stream) this.onLost?.(); });
    this.video.srcObject = new MediaStream([track]);
    await this.video.play().catch(() => {});
    if (!this.video.videoWidth) {
      await new Promise<void>((resolve) => this.video.addEventListener("loadedmetadata", () => resolve(), { once: true }));
    }
  }

  /** The back camera should not be mirrored. Laptops report no direction, and they face the user. */
  get mirrored() {
    return this.stream?.getVideoTracks()[0]?.getSettings().facingMode !== "environment" && this.facing === "user";
  }

  get torchAvailable() {
    const capabilities = this.stream?.getVideoTracks()[0]?.getCapabilities?.() as (MediaTrackCapabilities & { torch?: boolean }) | undefined;
    return capabilities?.torch === true;
  }

  async setTorch(on: boolean) {
    await this.stream?.getVideoTracks()[0]?.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] });
  }

  setSound(on: boolean) {
    if (this.audio) this.audio.enabled = on;
  }

  close() {
    this.turn++;
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    this.video.srcObject = null;
  }
}

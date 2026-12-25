import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { BasicEngine, type Engine } from "../ar/basicEngine";
import { ArEngine, type EngineStatus } from "../ar/engine";
import { demoPose, MannequinCamera } from "../demo/mannequin";
import { Camera, CameraError, type CameraProblem, type Facing } from "../media/camera";
import { CLIP_SIZE } from "../media/render";

export type CameraState = "off" | "starting" | "on" | "demo" | CameraProblem;

export function useCamera(canvas: RefObject<HTMLCanvasElement | null>) {
  const camera = useRef<Camera>(null);
  const engine = useRef<Engine>(null);
  const demo = useRef<{ head: MannequinCamera; loop: number }>(null);
  const [state, setState] = useState<CameraState>("off");
  const [facing, setFacing] = useState<Facing>("user");
  const [status, setStatus] = useState<EngineStatus>({ tracking: "idle", faces: 0, fps: 0, level: 0 });
  const [basic, setBasic] = useState(false);
  const [hasSound, setHasSound] = useState(true);
  const [torchAvailable, setTorchAvailable] = useState(false);

  useEffect(() => {
    const cam = new Camera();
    camera.current = cam;
    try {
      engine.current = new ArEngine({ canvas: canvas.current!, size: CLIP_SIZE });
    } catch (error) {
      console.warn("No 3D graphics here, using the simple camera.", error);
      engine.current = new BasicEngine(canvas.current!, CLIP_SIZE);
      setBasic(true);
    }
    const stopStatus = engine.current.onStatus(setStatus);
    cam.onLost = () => setState("busy");

    // Phones may stop the camera while the page is hidden. Start it again on return.
    const onVisible = () => {
      if (document.visibilityState !== "visible" || !cam.video.srcObject) return;
      const [track] = (cam.video.srcObject as MediaStream).getVideoTracks();
      if (track?.readyState === "ended") void start(cam.facing);
      else void cam.video.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      stopStatus();
      stopDemo();
      cam.close();
      engine.current?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopDemo = () => {
    if (!demo.current) return;
    cancelAnimationFrame(demo.current.loop);
    demo.current.head.dispose();
    demo.current = null;
  };

  const start = useCallback(async (next: Facing = "user") => {
    const cam = camera.current!;
    setState((s) => (s === "on" ? s : "starting"));
    try {
      await cam.open(next);
      stopDemo();
      setFacing(next);
      setHasSound(cam.hasSound);
      setTorchAvailable(cam.torchAvailable);
      engine.current!.setSource(cam.video, cam.mirrored);
      engine.current!.start();
      setState("on");
      return true;
    } catch (error) {
      setState(error instanceof CameraError ? error.problem : "unknown");
      return false;
    }
  }, []);

  const startDemo = useCallback(() => {
    stopDemo();
    const head = new MannequinCamera(CLIP_SIZE.width / 1.5, CLIP_SIZE.height / 1.5, "#5f7480");
    const from = performance.now();
    const running = { head, loop: 0 };
    const tick = (now: number) => {
      head.render(demoPose((now - from) / 1000));
      running.loop = requestAnimationFrame(tick);
    };
    demo.current = running;
    tick(from);
    engine.current!.setSource(head.canvas, false);
    engine.current!.start();
    setHasSound(false);
    setState("demo");
  }, []);

  return { camera, engine, state, facing, status, basic, hasSound, torchAvailable, start, startDemo };
}

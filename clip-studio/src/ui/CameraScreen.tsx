import { Check, FolderOpen, Mic, MicOff, RefreshCcw, Timer, Undo2, User, Users, Zap, ZapOff, ZoomIn } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { EFFECTS, findEffect } from "../ar/effects";
import { asset } from "../asset";
import type { Account } from "../data/account";
import { CAMERA_HELP, type CameraProblem } from "../media/camera";
import { MAX_SECONDS, MIN_SECONDS, type Part, totalSeconds } from "../media/clip";
import { CanvasRecorder } from "../media/recorder";
import { EffectPicker } from "./EffectPicker";
import { RecordButton } from "./RecordButton";
import type { Say } from "./Toast";
import { useCamera } from "./useCamera";

type Props = {
  parts: Part[]; onParts: (update: (parts: Part[]) => Part[]) => void;
  effect: string | null; onEffect: (slug: string | null) => void;
  account: Account | null; say: Say; onAccount: () => void; onDrafts: () => void; onNext: () => void;
};

const TIMERS = [0, 3, 10];
const ZOOMS = [1, 1.5, 2];
const next = <T,>(list: T[], now: T) => list[(list.indexOf(now) + 1) % list.length];

export function CameraScreen({ parts, onParts, effect, onEffect, account, say, onAccount, onDrafts, onNext }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const cam = useCamera(canvas);
  const recorder = useRef<CanvasRecorder>(null);
  const [phase, setPhase] = useState<"idle" | "countdown" | "recording" | "saving">("idle");
  const [count, setCount] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [timer, setTimer] = useState(0);
  const [sound, setSound] = useState(true);
  const [group, setGroup] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [torch, setTorch] = useState(false);
  const [noFace, setNoFace] = useState(false);

  const live = cam.state === "on" || cam.state === "demo";
  const used = totalSeconds(parts);
  const room = MAX_SECONDS - used;
  const chosen = findEffect(effect);

  useEffect(() => { void cam.engine.current?.setEffect(findEffect(effect)); }, [effect, cam.engine]);
  useEffect(() => { void cam.engine.current?.setMaxFaces(group ? 2 : 1); }, [group, cam.engine]);
  useEffect(() => cam.engine.current?.setZoom(zoom), [zoom, cam.engine]);
  useEffect(() => cam.camera.current?.setSound(sound), [sound, cam.camera, cam.state]);

  // Only mention a missing face after a moment, so the message does not flash.
  const faceWanted = live && chosen?.needs?.face === true && cam.status.tracking === "ready" && cam.status.faces === 0;
  useEffect(() => {
    if (!faceWanted) return setNoFace(false);
    const wait = setTimeout(() => setNoFace(true), 1200);
    return () => clearTimeout(wait);
  }, [faceWanted]);

  const stop = useCallback(async () => {
    const active = recorder.current;
    if (!active) return;
    recorder.current = null;
    setPhase("saving");
    try {
      const recording = await active.stop();
      if (recording.seconds >= 0.3) onParts((list) => [...list, { id: crypto.randomUUID(), ...recording }]);
    } catch (error) {
      say((error as Error).message);
    }
    setSeconds(0);
    setPhase("idle");
  }, [onParts, say]);

  const begin = useCallback(async () => {
    try {
      const active = new CanvasRecorder(canvas.current!, cam.camera.current?.audio ?? null);
      active.setSound(sound);
      await active.start();
      recorder.current = active;
      setPhase("recording");
    } catch (error) {
      setPhase("idle");
      say((error as Error).message);
    }
  }, [cam.camera, say, sound]);

  const press = useCallback(() => {
    if (phase === "recording") return void stop();
    if (phase === "countdown") return setPhase("idle");
    if (phase !== "idle" || !live) return;
    if (room < 0.5) return say("Your clip is already 30 seconds. Delete the last part to record more.");
    if (timer) {
      setCount(timer);
      setPhase("countdown");
    } else void begin();
  }, [phase, live, room, timer, stop, begin, say]);

  useEffect(() => {
    if (phase !== "countdown") return;
    if (count === 0) return void begin();
    const wait = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(wait);
  }, [phase, count, begin]);

  useEffect(() => {
    if (phase !== "recording") return;
    const watch = setInterval(() => {
      const now = recorder.current?.seconds ?? 0;
      setSeconds(now);
      if (now >= room) void stop();
    }, 60);
    // A hidden page stops drawing, so the clip would freeze. Save what there is.
    const onHide = () => { if (document.visibilityState === "hidden") void stop(); };
    document.addEventListener("visibilitychange", onHide);
    let lock: WakeLockSentinel | null = null;
    void navigator.wakeLock?.request("screen").then((l) => { lock = l; }).catch(() => {});
    return () => {
      clearInterval(watch);
      document.removeEventListener("visibilitychange", onHide);
      void lock?.release();
    };
  }, [phase, room, stop]);

  useEffect(() => () => { void recorder.current?.stop().catch(() => {}); }, []);

  // Space records and the arrow keys change the effect.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (document.querySelector("dialog[open]") || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.code === "Space" && !(event.target as HTMLElement).closest("button")) {
        event.preventDefault();
        press();
      } else if ((event.key === "ArrowRight" || event.key === "ArrowLeft") && live) {
        const all = [null, ...EFFECTS.map((e) => e.slug)];
        const step = event.key === "ArrowRight" ? 1 : -1;
        onEffect(all[(all.indexOf(effect) + step + all.length) % all.length]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press, effect, onEffect, live]);

  const flip = async () => {
    setTorch(false);
    setZoom(1);
    if (!(await cam.start(cam.facing === "user" ? "environment" : "user"))) say("The other camera could not be opened.");
  };

  const undo = () => {
    onParts((list) => list.slice(0, -1));
    say("Last part deleted.");
  };

  const busy = phase !== "idle";
  const hint = cam.status.tracking === "loading" ? "Loading effect…"
    : cam.status.tracking === "failed" ? null
    : noFace ? "Show your face to the camera"
    : !busy || phase === "recording" ? chosen?.hint ?? null : null;

  return (
    <main className="camera" data-busy={busy || undefined}>
      <div className="stage">
        <canvas ref={canvas} aria-label="Camera picture with effects" role="img" data-off={!live || undefined} />
        {live && (
          <>
            <div className="top">
              <span className="brand"><img src={asset("icon.svg")} alt="" width="26" height="26" /> Clip Studio</span>
              {phase === "recording" ? <span className="clock" role="timer">{(used + seconds).toFixed(1)} s</span> : (
                <button type="button" className="chip" onClick={onAccount} disabled={busy}>{account ? `@${account.username}` : "Log in"}</button>
              )}
            </div>
            <div className="tools" role="group" aria-label="Camera settings">
              {cam.state === "on" && <Tool label="Flip" onClick={flip} disabled={busy}><RefreshCcw /></Tool>}
              <Tool label={timer ? `${timer} s` : "Timer"} on={timer > 0} onClick={() => setTimer(next(TIMERS, timer))} disabled={busy}><Timer /></Tool>
              {cam.hasSound && <Tool label={sound ? "Sound" : "Muted"} on={!sound} onClick={() => setSound(!sound)} disabled={busy}>{sound ? <Mic /> : <MicOff />}</Tool>}
              {!cam.basic && <Tool label={group ? "2 people" : "1 person"} on={group} onClick={() => setGroup(!group)} disabled={busy}>{group ? <Users /> : <User />}</Tool>}
              <Tool label={`${zoom}x`} on={zoom > 1} onClick={() => setZoom(next(ZOOMS, zoom))}><ZoomIn /></Tool>
              {cam.torchAvailable && <Tool label="Light" on={torch} onClick={() => { void cam.camera.current?.setTorch(!torch); setTorch(!torch); }}>{torch ? <Zap /> : <ZapOff />}</Tool>}
            </div>
            {phase === "countdown" && <div className="countdown" key={count} role="status">{count || ""}</div>}
            {hint && phase !== "countdown" && <p className="hint" role="status">{hint}</p>}
            {cam.status.tracking === "failed" && chosen?.needs && (
              <p className="hint wide" role="alert">
                {cam.basic ? "This browser can only use the color effects." : "This effect could not load. Check your internet."}
                {!cam.basic && <button type="button" onClick={() => void cam.engine.current?.setEffect(chosen)}>Try again</button>}
              </p>
            )}
          </>
        )}
        {!live && <Welcome state={cam.state} onStart={() => void cam.start()} onDemo={cam.startDemo} onDrafts={onDrafts} hasParts={parts.length > 0} />}
      </div>
      {live && (
        <div className="controls">
          <EffectPicker effect={effect} onEffect={onEffect} onlyColors={cam.basic} loading={cam.status.tracking === "loading"} />
          <div className="shutter">
            {parts.length > 0
              ? <button type="button" className="side" onClick={undo} disabled={busy}><Undo2 aria-hidden /> Delete last</button>
              : <button type="button" className="side" onClick={onDrafts} disabled={busy}><FolderOpen aria-hidden /> Drafts</button>}
            <RecordButton recording={phase === "recording"} parts={parts.map((p) => p.seconds)} seconds={seconds} disabled={phase === "saving"} onPress={press} />
            {parts.length > 0
              ? <button type="button" className="side next" onClick={onNext} disabled={busy || used < MIN_SECONDS}><Check aria-hidden /> Next</button>
              : <span className="side" />}
          </div>
        </div>
      )}
    </main>
  );
}

function Tool({ label, on, children, ...rest }: { label: string; on?: boolean; children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return <button type="button" data-on={on || undefined} {...rest}>{children}<span>{label}</span></button>;
}

function Welcome({ state, onStart, onDemo, onDrafts, hasParts }: { state: string; onStart: () => void; onDemo: () => void; onDrafts: () => void; hasParts: boolean }) {
  const problem = state in CAMERA_HELP ? CAMERA_HELP[state as CameraProblem] : null;
  // Coming back from the editor, the camera is already allowed, so it can start by itself.
  useEffect(() => { if (hasParts) onStart(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="welcome">
      <img src={asset("icon.svg")} alt="" width="72" height="72" />
      <h1>{problem ? problem.title : "Clip Studio Camera"}</h1>
      <p role={problem ? "alert" : undefined}>{problem ? problem.fix : "Record up to 30 seconds with live AR effects. The effects run on your device, and nothing is sent until you publish."}</p>
      <button type="button" className="primary" onClick={onStart} disabled={state === "starting"}>{state === "starting" ? "Starting…" : problem ? "Try again" : "Turn on camera"}</button>
      <button type="button" className="text" onClick={onDemo}>Try it without a camera</button>
      <button type="button" className="text" onClick={onDrafts}>Open drafts</button>
    </div>
  );
}

import { ArrowLeft, Image, Pause, Play, Scissors, Trash2, Type, Volume2 } from "lucide-react";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { type Clip, type TextLabel, type TextStyle, totalSeconds, trim } from "../media/clip";
import { LABEL_COLORS, LABEL_LIMIT } from "../media/labels";
import { ClipPlayer } from "../media/player";
import { CLIP_SIZE } from "../media/render";

type Tab = "trim" | "text" | "sound" | "cover";
const TABS: { id: Tab; name: string; icon: typeof Scissors }[] = [
  { id: "trim", name: "Trim", icon: Scissors },
  { id: "text", name: "Text", icon: Type },
  { id: "sound", name: "Sound", icon: Volume2 },
  { id: "cover", name: "Cover", icon: Image },
];
const STYLES: { id: TextStyle; name: string }[] = [{ id: "plain", name: "Plain" }, { id: "box", name: "Box" }, { id: "neon", name: "Neon" }];
const time = (s: number) => `${s.toFixed(1)} s`;

type Props = { clip: Clip; onChange: (clip: Clip) => void; paused: boolean; onBack: () => void; onNext: () => void };

export function EditScreen({ clip, onChange, paused, onBack, onNext }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const player = useRef<ClipPlayer>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const [tab, setTab] = useState<Tab>("trim");
  const [picked, setPicked] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const { edits } = clip;
  const total = totalSeconds(clip.parts);
  const length = edits.to - edits.from;
  const label = edits.labels.find((l) => l.id === picked) ?? null;

  useEffect(() => {
    const p = new ClipPlayer(canvas.current!, clip, { onTime: setAt, onEnd: () => setPlaying(false) });
    player.current = p;
    p.show(0).catch((error: Error) => setProblem(error.message));
    void document.fonts?.ready.then(() => p.draw());
    return () => p.dispose();
    // The parts never change while the editor is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clip.parts]);

  useEffect(() => player.current?.update(clip), [clip]);
  useEffect(() => { if (paused) halt(); }, [paused]);

  const halt = () => {
    player.current?.pause();
    setPlaying(false);
  };
  const toggle = () => {
    if (playing) return halt();
    setPlaying(true);
    player.current?.play(at).catch(() => {
      setPlaying(false);
      setProblem("The clip could not play. Go back and record it again.");
    });
  };

  const change = (next: Partial<Clip["edits"]>) => onChange({ ...clip, edits: { ...edits, ...next } });
  const changeLabel = (id: string, next: Partial<TextLabel>) => change({ labels: edits.labels.map((l) => (l.id === id ? { ...l, ...next } : l)) });
  const moveTrim = (next: { from?: number; to?: number }) => {
    const after = trim(edits, total, next);
    halt();
    onChange({ ...clip, edits: after });
    // Show the edge that is being moved. The player needs the new trim first.
    player.current?.update({ ...clip, edits: after });
    void player.current?.show(next.to !== undefined ? after.to - after.from : 0);
  };

  const addLabel = () => {
    const fresh: TextLabel = { id: crypto.randomUUID(), text: "", x: 0.5, y: 0.32, color: "#ffffff", style: "plain", size: 1 };
    change({ labels: [...edits.labels, fresh] });
    setPicked(fresh.id);
  };

  // Text can be dragged around on the picture.
  const drag = useRef<{ id: string; dx: number; dy: number; moved: boolean }>(null);
  const place = (event: PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: (event.clientX - r.left) / r.width, y: (event.clientY - r.top) / r.height };
  };
  const onDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const p = place(event);
    const [px, py] = [p.x * CLIP_SIZE.width, p.y * CLIP_SIZE.height];
    const hit = [...edits.labels].reverse().find((l) => {
      const box = player.current?.labelBoxes.get(l.id);
      return box && px >= box.x - 14 && px <= box.x + box.width + 14 && py >= box.y - 14 && py <= box.y + box.height + 14;
    });
    if (!hit) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: hit.id, dx: hit.x - p.x, dy: hit.y - p.y, moved: false };
    setTab("text");
    setPicked(hit.id);
  };
  const onMove = (event: PointerEvent) => {
    if (!drag.current) return;
    const p = place(event);
    const keep = (v: number) => Math.min(0.95, Math.max(0.05, v));
    let x = keep(p.x + drag.current.dx);
    if (Math.abs(x - 0.5) < 0.02) x = 0.5; // sticks to the middle
    drag.current.moved = true;
    changeLabel(drag.current.id, { x, y: keep(p.y + drag.current.dy) });
  };
  const onUp = () => {
    if (drag.current && !drag.current.moved) halt();
    drag.current = null;
  };

  return (
    <main className="editor">
      <header>
        <button type="button" className="icon plain" aria-label="Back to the camera" onClick={onBack}><ArrowLeft /></button>
        <h1>Edit clip</h1>
        <button type="button" className="primary small" onClick={() => { halt(); onNext(); }}>Next</button>
      </header>
      <div className="preview">
        <canvas
          ref={canvas} width={CLIP_SIZE.width} height={CLIP_SIZE.height} role="img" aria-label="Preview of your clip"
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        />
        {problem && <p className="hint wide" role="alert">{problem}</p>}
      </div>
      <div className="playbar">
        <button type="button" className="icon" aria-label={playing ? "Pause" : "Play"} onClick={toggle}>{playing ? <Pause /> : <Play />}</button>
        <input
          type="range" min={0} max={length} step={0.01} value={Math.min(at, length)} aria-label="Position" aria-valuetext={time(at)}
          onChange={(event) => { halt(); void player.current?.show(+event.target.value); }} style={{ "--at": `${(Math.min(at, length) / length) * 100}%` } as React.CSSProperties}
        />
        <span>{time(Math.min(at, length))} / {time(length)}</span>
      </div>
      <div className="panel">
        {tab === "trim" && (
          <div className="trim" style={{ "--from": `${(edits.from / total) * 100}%`, "--to": `${(edits.to / total) * 100}%` } as React.CSSProperties}>
            <div className="range">
              <span className="kept" />
              <input type="range" min={0} max={total} step={0.05} value={edits.from} aria-label="Start" aria-valuetext={time(edits.from)} onChange={(e) => moveTrim({ from: +e.target.value })} />
              <input type="range" min={0} max={total} step={0.05} value={edits.to} aria-label="End" aria-valuetext={time(edits.to)} onChange={(e) => moveTrim({ to: +e.target.value })} />
            </div>
            <p>Drag the ends to cut the clip. It keeps {time(length)} of {time(total)}.</p>
          </div>
        )}
        {tab === "text" && (
          <div className="texts">
            {label ? (
              <>
                <div className="line">
                  <textarea
                    autoFocus rows={1} maxLength={LABEL_LIMIT} value={label.text} aria-label="Text on the clip" placeholder="Type your text"
                    onChange={(e) => changeLabel(label.id, { text: e.target.value })}
                  />
                  <button type="button" className="icon" aria-label="Delete this text" onClick={() => { change({ labels: edits.labels.filter((l) => l.id !== label.id) }); setPicked(null); }}><Trash2 /></button>
                  <button type="button" className="primary small" onClick={() => { if (!label.text.trim()) change({ labels: edits.labels.filter((l) => l.id !== label.id) }); setPicked(null); }}>Done</button>
                </div>
                <div className="line">
                  <div className="segmented" role="group" aria-label="Style">
                    {STYLES.map((s) => <button key={s.id} type="button" aria-pressed={label.style === s.id} onClick={() => changeLabel(label.id, { style: s.id })}>{s.name}</button>)}
                  </div>
                  <div className="swatches" role="group" aria-label="Color">
                    {LABEL_COLORS.map((c) => <button key={c} type="button" aria-pressed={label.color === c} aria-label={COLOR_NAMES[c]} style={{ background: c }} onClick={() => changeLabel(label.id, { color: c })} />)}
                  </div>
                </div>
                <label className="slider">Size<input type="range" min={0.6} max={2} step={0.05} value={label.size} onChange={(e) => changeLabel(label.id, { size: +e.target.value })} /></label>
              </>
            ) : (
              <>
                <button type="button" className="secondary" onClick={addLabel} disabled={edits.labels.length >= 6}><Type aria-hidden /> Add text</button>
                <p>{edits.labels.length ? "Drag text to move it. Tap it to change it." : "Text shows for the whole clip. You can add up to 6."}</p>
              </>
            )}
          </div>
        )}
        {tab === "sound" && (
          <label className="slider">
            <span>Original sound <output>{edits.volume === 0 ? "Off" : `${Math.round(edits.volume * 100)}%`}</output></span>
            <input type="range" min={0} max={1} step={0.05} value={edits.volume} onChange={(e) => change({ volume: +e.target.value })} />
          </label>
        )}
        {tab === "cover" && (
          <label className="slider">
            <span>Pick the picture people see first <output>{time(edits.coverAt)}</output></span>
            <input
              type="range" min={0} max={length} step={0.05} value={edits.coverAt}
              onChange={(e) => { halt(); change({ coverAt: +e.target.value }); void player.current?.show(+e.target.value); }}
            />
          </label>
        )}
      </div>
      <nav className="edit-tabs" aria-label="Editing tools">
        {TABS.map(({ id, name, icon: Icon }) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => { setTab(id); if (id === "cover") { halt(); void player.current?.show(edits.coverAt); } }}><Icon aria-hidden />{name}</button>
        ))}
      </nav>
    </main>
  );
}

const COLOR_NAMES: Record<string, string> = {
  "#ffffff": "White", "#111111": "Black", "#ff3b57": "Red", "#ffd23f": "Yellow", "#2fe6a7": "Green", "#3aa8ff": "Blue", "#c77dff": "Purple",
};

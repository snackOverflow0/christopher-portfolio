import { MAX_SECONDS } from "../media/clip";

const R = 42;
const ROUND = 2 * Math.PI * R;

/** The ring fills up over 30 seconds, with a small gap after each recorded part. */
export function RecordButton({ recording, parts, seconds, disabled, onPress }: { recording: boolean; parts: number[]; seconds: number; disabled: boolean; onPress: () => void }) {
  const done = parts.reduce((a, b) => a + b, 0);
  const full = Math.min(1, (done + seconds) / MAX_SECONDS);
  const gaps = parts.map((_, i) => parts.slice(0, i + 1).reduce((a, b) => a + b, 0) / MAX_SECONDS).filter((g) => g < 0.995);
  return (
    <button type="button" className="record" data-on={recording || undefined} disabled={disabled} onClick={onPress} aria-label={recording ? "Stop recording" : "Record"}>
      <svg viewBox="0 0 100 100" aria-hidden>
        <circle cx="50" cy="50" r={R} className="track" />
        <circle cx="50" cy="50" r={R} className="fill" strokeDasharray={`${full * ROUND} ${ROUND}`} transform="rotate(-90 50 50)" />
        {gaps.map((g) => (
          <line key={g} x1="50" y1="3.500" x2="50" y2="12.500" className="gap" transform={`rotate(${g * 360} 50 50)`} />
        ))}
      </svg>
      <span />
    </button>
  );
}

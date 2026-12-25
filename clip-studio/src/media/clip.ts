// A clip is a list of recorded parts plus the changes made in the editor.
// The parts themselves are never changed, so every edit can be undone.

export const MAX_SECONDS = 30;
export const MIN_SECONDS = 1;

export type Part = { id: string; blob: Blob; seconds: number };

export type TextStyle = "plain" | "box" | "neon";
export type TextLabel = {
  id: string;
  text: string;
  /** Middle of the text, 0 to 1 across the clip. */
  x: number;
  y: number;
  color: string;
  style: TextStyle;
  /** 1 is the normal size. */
  size: number;
};

export type Edits = {
  /** Seconds from the start of all parts put together. */
  from: number;
  to: number;
  /** 0 is silent, 1 is as recorded. */
  volume: number;
  labels: TextLabel[];
  /** Seconds from the start of the trimmed clip. */
  coverAt: number;
};

export type Clip = { parts: Part[]; edits: Edits; effect: string | null };

export const totalSeconds = (parts: Pick<Part, "seconds">[]) => parts.reduce((sum, part) => sum + part.seconds, 0);

export function freshEdits(parts: Pick<Part, "seconds">[]): Edits {
  return { from: 0, to: Math.min(MAX_SECONDS, totalSeconds(parts)), volume: 1, labels: [], coverAt: 0 };
}

const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

/** Keeps the trim inside the clip, at least one second long and at most thirty. */
export function trim(edits: Edits, total: number, change: { from?: number; to?: number }): Edits {
  const shortest = Math.min(MIN_SECONDS, total);
  let { from, to } = edits;
  if (change.from !== undefined) {
    from = clamp(change.from, 0, total - shortest);
    to = clamp(to, from + shortest, Math.min(total, from + MAX_SECONDS));
  }
  if (change.to !== undefined) {
    to = clamp(change.to, shortest, total);
    from = clamp(from, Math.max(0, to - MAX_SECONDS), to - shortest);
  }
  return { ...edits, from, to, coverAt: clamp(edits.coverAt, 0, to - from) };
}

export type Piece = { part: number; from: number; to: number };

/** Which piece of which part to play, in order. */
export function pieces(parts: Pick<Part, "seconds">[], { from, to }: Pick<Edits, "from" | "to">): Piece[] {
  const list: Piece[] = [];
  let start = 0;
  parts.forEach((part, index) => {
    const end = start + part.seconds;
    const a = Math.max(from, start);
    const b = Math.min(to, end);
    if (b - a > 0.02) list.push({ part: index, from: a - start, to: b - start });
    start = end;
  });
  return list;
}

/** Finds the part, and the time inside it, for a time in the trimmed clip. */
export function locate(parts: Pick<Part, "seconds">[], edits: Pick<Edits, "from" | "to">, at: number): { part: number; time: number } {
  const list = pieces(parts, edits);
  let left = Math.max(0, at);
  for (const piece of list) {
    const length = piece.to - piece.from;
    if (left <= length) return { part: piece.part, time: piece.from + left };
    left -= length;
  }
  const last = list[list.length - 1];
  return last ? { part: last.part, time: last.to } : { part: 0, time: 0 };
}

/** A single untouched part can be published as it is, which is quicker and keeps the best quality. */
export function needsRender({ parts, edits }: Pick<Clip, "parts" | "edits">) {
  return parts.length !== 1 || edits.from > 0.05 || edits.to < parts[0].seconds - 0.05 || edits.volume !== 1 || edits.labels.some((l) => l.text.trim());
}

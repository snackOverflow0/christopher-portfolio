// Keeps the picture smooth on slow phones by lowering the inside quality a step at a time,
// and raising it again when there is room. The size of the finished clip never changes.

export type Quality = {
  /** Size of the inside work next to the clip's own size. */
  scale: number;
  /** Edge smoothing for 3D items. */
  samples: number;
  glow: boolean;
  /** People are searched for in one of this many frames. */
  personEvery: number;
};

export const LEVELS: Quality[] = [
  { scale: 1, samples: 4, glow: true, personEvery: 1 },
  { scale: 0.85, samples: 4, glow: true, personEvery: 1 },
  { scale: 0.7, samples: 2, glow: true, personEvery: 2 },
  { scale: 0.55, samples: 0, glow: false, personEvery: 2 },
  { scale: 0.42, samples: 0, glow: false, personEvery: 3 },
];

const SLOW = 1000 / 22;
const FAST = 1000 / 28;
const WINDOW = 24;
/** Goes up only after this long without trouble, so quality does not jump back and forth. */
const PATIENCE = 8000;

export class Governor {
  level = 0;
  private times: number[] = [];
  private calmSince = 0;
  private falls = 0;

  constructor(private readonly onChange: (quality: Quality, level: number) => void) {}

  get quality() {
    return LEVELS[this.level];
  }

  /** Call once per finished frame with the time since the frame before it. */
  frame(interval: number, now: number) {
    // One very long gap means the page was in the background, not that the phone is slow.
    if (interval > 500) {
      this.times = [];
      this.calmSince = now;
      return;
    }
    this.times.push(interval);
    if (this.times.length < WINDOW) return;
    const typical = [...this.times].sort((a, b) => a - b)[WINDOW >> 1];
    this.times = [];

    if (typical > SLOW && this.level < LEVELS.length - 1) {
      this.falls++;
      this.calmSince = now;
      this.move(this.level + 1);
    } else if (typical > FAST) {
      this.calmSince = now;
    } else if (this.level > 0 && this.falls < 4 && now - this.calmSince > PATIENCE * this.falls) {
      this.calmSince = now;
      this.move(this.level - 1);
    }
  }

  private move(level: number) {
    this.level = level;
    this.onChange(this.quality, level);
  }
}

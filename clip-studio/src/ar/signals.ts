// Turns the model's 52 expression scores into a few steady signals the effects react to.

export type Signals = {
  /** 0 closed to 1 wide open. */
  mouthOpen: number;
  smile: number;
  browUp: number;
  blinkLeft: number;
  blinkRight: number;
  pucker: number;
};

export const RESTING: Signals = { mouthOpen: 0, smile: 0, browUp: 0, blinkLeft: 0, blinkRight: 0, pucker: 0 };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Spreads the useful part of a score over 0 to 1. */
const stretch = (v: number, from: number, to: number) => clamp01((v - from) / (to - from));

export function readSignals(shapes: Record<string, number>): Signals {
  const s = (name: string) => shapes[name] ?? 0;
  return {
    mouthOpen: stretch(s("jawOpen"), 0.08, 0.6),
    smile: stretch((s("mouthSmileLeft") + s("mouthSmileRight")) / 2, 0.15, 0.75),
    browUp: stretch(s("browInnerUp") * 0.5 + (s("browOuterUpLeft") + s("browOuterUpRight")) * 0.25, 0.2, 0.7),
    blinkLeft: stretch(s("eyeBlinkLeft"), 0.25, 0.65),
    blinkRight: stretch(s("eyeBlinkRight"), 0.25, 0.65),
    pucker: stretch(s("mouthPucker"), 0.3, 0.85),
  };
}

/** Fires once when a value rises past `on`, and again only after it has dropped below `off`. */
export class Trigger {
  private armed = true;
  constructor(private readonly on = 0.55, private readonly off = 0.3) {}

  update(value: number) {
    if (this.armed && value > this.on) {
      this.armed = false;
      return true;
    }
    if (!this.armed && value < this.off) this.armed = true;
    return false;
  }
}

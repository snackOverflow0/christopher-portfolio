// The One Euro filter (Casiez, Roussel and Vogel, 2012). Smooths hard when the value is nearly
// still, which hides jitter, and lets go when it moves fast, which avoids lag.

export type OneEuroOptions = { minCutoff: number; beta: number; dCutoff?: number };

const alpha = (cutoff: number, dt: number) => {
  const r = 2 * Math.PI * cutoff * dt;
  return r / (r + 1);
};

/** Filters a whole list of numbers in place, all with the same settings. */
export class OneEuroFilter {
  private value: Float32Array | null = null;
  private speed: Float32Array | null = null;

  constructor(private readonly size: number, private readonly options: OneEuroOptions) {}

  reset() {
    this.value = null;
  }

  /** dt is the time since the last call, in seconds. */
  apply(input: Float32Array | number[], dt: number, out: Float32Array | number[] = input) {
    const { minCutoff, beta, dCutoff = 1 } = this.options;
    if (!this.value || !this.speed || dt <= 0) {
      this.value ??= Float32Array.from(input as ArrayLike<number>);
      this.speed ??= new Float32Array(this.size);
      if (dt > 0) this.value.set(input as ArrayLike<number>);
      for (let i = 0; i < this.size; i++) out[i] = this.value[i];
      return out;
    }
    const speedAlpha = alpha(dCutoff, dt);
    for (let i = 0; i < this.size; i++) {
      const raw = (input[i] - this.value[i]) / dt;
      this.speed[i] += speedAlpha * (raw - this.speed[i]);
      const a = alpha(minCutoff + beta * Math.abs(this.speed[i]), dt);
      this.value[i] += a * (input[i] - this.value[i]);
      out[i] = this.value[i];
    }
    return out;
  }
}

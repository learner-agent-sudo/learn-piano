// Microphones differ a lot in level: an iPad's raw microphone (with speech
// processing turned off) can be 10-20 times quieter than an Android phone's.
// AutoGain measures the room's background noise (the quietest level over the
// last few seconds) and boosts quiet microphones so that background noise
// always sits at about the same level. Pitch detection does not care about
// loudness, so only the loudness thresholds need this.

/** Background noise is scaled to this level. */
export const NOISE_TARGET = 0.002;
const MAX_GAIN = 30;

export class AutoGain {
  private recent: number[] = [];
  constructor(private window = 150) {}

  /** Feed one frame's raw level; returns the gain to use for it. */
  push(level: number): number {
    this.recent.push(level);
    if (this.recent.length > this.window) this.recent.shift();
    return this.gain();
  }

  /** Quietest recent level: the room's background noise. */
  floor(): number {
    return this.recent.length ? Math.min(...this.recent) : NOISE_TARGET;
  }

  /** Never turns a loud microphone down, and boosts at most 30 times. */
  gain(): number {
    const f = this.floor();
    if (f <= 0) return MAX_GAIN;
    return Math.min(MAX_GAIN, Math.max(1, NOISE_TARGET / f));
  }

  reset(): void {
    this.recent = [];
  }
}

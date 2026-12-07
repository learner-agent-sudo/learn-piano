// Turns a stream of per-frame pitch readings into discrete "note on" events.
// Handles repeated notes (E E E) by watching for a new attack in loudness.

export interface Frame {
  /** Detected MIDI note, or null when nothing clear was heard. */
  midi: number | null;
  /** Loudness (RMS) of the frame. */
  level: number;
}

export interface TrackerOptions {
  /** Frames a pitch must hold before it counts. */
  stableFrames?: number;
  /** Ignore frames quieter than this. */
  minLevel?: number;
  /** A new attack = level jumps by this factor over the recent minimum. */
  attackRatio?: number;
}

export class NoteTracker {
  private candidate: number | null = null;
  private count = 0;
  private current: number | null = null;
  private minSinceOn = Infinity;
  private prevLevel = 0;
  private readonly stable: number;
  private readonly minLevel: number;
  private readonly attackRatio: number;

  constructor(opts: TrackerOptions = {}) {
    this.stable = opts.stableFrames ?? 3;
    this.minLevel = opts.minLevel ?? 0.01;
    this.attackRatio = opts.attackRatio ?? 1.8;
  }

  /** Feed one frame; returns a MIDI number when a new note starts. */
  push(frame: Frame): number | null {
    const { level } = frame;
    const midi = level >= this.minLevel ? frame.midi : null;

    // Detect a fresh attack: loudness rising well above its recent low.
    let attack = false;
    if (this.current !== null) {
      this.minSinceOn = Math.min(this.minSinceOn, level);
      if (level > this.prevLevel && level > this.minSinceOn * this.attackRatio && level >= this.minLevel) {
        attack = true;
      }
    }
    this.prevLevel = level;

    if (midi === null) {
      this.candidate = null;
      this.count = 0;
      if (level < this.minLevel) this.current = null;
      return null;
    }
    if (attack && midi === this.current) {
      // Same key struck again: restart the stability count.
      this.current = null;
      this.candidate = null;
      this.count = 0;
    }
    if (midi === this.candidate) this.count++;
    else {
      this.candidate = midi;
      this.count = 1;
    }
    if (this.count >= this.stable && midi !== this.current) {
      this.current = midi;
      this.minSinceOn = level;
      return midi;
    }
    return null;
  }

  reset(): void {
    this.candidate = null;
    this.count = 0;
    this.current = null;
    this.minSinceOn = Infinity;
    this.prevLevel = 0;
  }
}

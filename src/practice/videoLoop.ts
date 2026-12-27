// Repeat a section of a video A→B a number of times (spec 0008). Pure: the
// screen feeds it the current time and does what it says.

export interface LoopSettings {
  a: number;
  b: number;
  /** How many times to play the section; 0 = until stopped. */
  times: number;
}

export type LoopAction =
  | { kind: 'none' }
  | { kind: 'seek'; to: number; repeat: number } // jump back to A; repeat = the number now starting
  | { kind: 'done' }; // last repeat reached B: pause

/** Shortest section the app accepts, in seconds. */
export const MIN_SECTION = 1;

export function validLoop(a: number, b: number): boolean {
  return Number.isFinite(a) && Number.isFinite(b) && a >= 0 && b - a >= MIN_SECTION;
}

export class VideoLoop {
  /** Which repeat is playing, from 1. */
  repeat = 1;

  constructor(public settings: LoopSettings) {}

  /** Start again from repeat 1; returns where to seek. */
  restart(): number {
    this.repeat = 1;
    return this.settings.a;
  }

  /**
   * Call often (about 4 times a second) with the current time.
   * Reaching B either jumps back to A or, after the last repeat, finishes.
   * Being before A (the player was dragged back) is left alone.
   */
  update(t: number): LoopAction {
    const { a, b, times } = this.settings;
    if (t < b) return { kind: 'none' };
    if (times > 0 && this.repeat >= times) return { kind: 'done' };
    this.repeat++;
    return { kind: 'seek', to: a, repeat: this.repeat };
  }

  /** "Repeat 2 of 5" or "Repeat 7 (until you stop)". */
  label(): string {
    return this.settings.times > 0 ? `Repeat ${this.repeat} of ${this.settings.times}` : `Repeat ${this.repeat} (until you stop)`;
  }
}

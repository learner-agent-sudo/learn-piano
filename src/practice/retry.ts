// Spec 0006: notice when the player starts the song again by playing it.

/**
 * Watches wrong notes. If the player, lost part way through, plays the
 * song's first two notes in a row, they have started over.
 */
export class RestartWatcher {
  private sawFirst = false;

  constructor(private readonly first: number, private readonly second: number | undefined) {}

  /** A correct note: the player is not starting over. */
  correct(): void {
    this.sawFirst = false;
  }

  /**
   * A wrong note while `position` notes are already done. Returns true when
   * this note completes the song's opening, i.e. the player started over.
   */
  wrong(midi: number, position: number): boolean {
    // Near the start, playing the opening again is just a normal mistake.
    if (position < 2 || this.second === undefined) return false;
    if (this.sawFirst && midi === this.second) {
      this.sawFirst = false;
      return true;
    }
    this.sawFirst = midi === this.first;
    return false;
  }
}

/** How long after the app's own playback the mic still hears it ringing. */
export const DEMO_TAIL_MS = 600;

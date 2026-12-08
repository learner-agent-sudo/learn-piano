export type Finger = 1 | 2 | 3 | 4 | 5;
export type Hand = 'R' | 'L';
export type Clef = 'treble' | 'bass';

export interface SongNote {
  /** Note name like "C4", or "rest". */
  pitch: string;
  /** Length in beats (quarter note = 1). */
  beats: number;
  /** Suggested finger, 1 = thumb ... 5 = little finger. */
  finger?: Finger;
}

export interface Song {
  id: string;
  title: string;
  composer: string;
  level: 1 | 2 | 3;
  hand: Hand;
  clef: Clef;
  /** Quarter-note beats per bar (3/8 is 1.5). */
  beatsPerBar: number;
  /** Time signature to show, when it is not "beatsPerBar/4" (for example "3/8"). */
  timeSignature?: string;
  tempo: number;
  notes: SongNote[];
  tip?: string;
  /** Exercises get a metronome and touch/timing feedback. */
  kind?: 'song' | 'exercise';
}

/** The time signature as [top, bottom] numbers, e.g. [3, 8]. */
export function timeSignatureOf(song: Pick<Song, 'beatsPerBar' | 'timeSignature'>): [number, number] {
  if (!song.timeSignature) return [song.beatsPerBar, 4];
  const [top, bottom] = song.timeSignature.split('/').map(Number);
  return [top, bottom];
}

/**
 * Compact text format for songs: "E4:1:3" = pitch E4, 1 beat, finger 3.
 * Finger is optional. "rest:1" is a one-beat rest. Bars are separated by "|"
 * for readability only.
 */
export function parseNotes(text: string): SongNote[] {
  return text
    .split(/\s+/)
    .filter((t) => t && t !== '|')
    .map((tok) => {
      const [pitch, beats, finger] = tok.split(':');
      const b = Number(beats);
      if (!pitch || !(b > 0)) throw new Error(`Bad note token: ${tok}`);
      const note: SongNote = { pitch, beats: b };
      if (finger) {
        const f = Number(finger);
        if (![1, 2, 3, 4, 5].includes(f)) throw new Error(`Bad finger in ${tok}`);
        note.finger = f as Finger;
      }
      return note;
    });
}

/** Split notes into bars of `beatsPerBar` beats. Throws if a note crosses a bar line. */
export function splitIntoBars(notes: SongNote[], beatsPerBar: number): SongNote[][] {
  const bars: SongNote[][] = [];
  let bar: SongNote[] = [];
  let count = 0;
  for (const n of notes) {
    bar.push(n);
    count += n.beats;
    if (count > beatsPerBar + 1e-9) throw new Error('Note crosses a bar line');
    if (Math.abs(count - beatsPerBar) < 1e-9) {
      bars.push(bar);
      bar = [];
      count = 0;
    }
  }
  if (bar.length) bars.push(bar);
  return bars;
}

/** The notes the player must actually play (rests removed). */
export function playableNotes(song: Song): SongNote[] {
  return song.notes.filter((n) => n.pitch !== 'rest');
}

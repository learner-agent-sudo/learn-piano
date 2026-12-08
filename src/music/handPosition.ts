// Work out which key each finger rests on, from a song's finger numbers.
import type { Finger, SongNote } from './song';
import { midiToNote, noteToMidi } from './theory';

/** Widest reach of one hand position, in semitones: a sixth (C to A), comfortable for a beginner. */
const MAX_SPAN = 9;

/**
 * The hand position in effect at note `start`: finger -> MIDI key.
 * Reads ahead until a finger moves to a different key, fingers cross, or a
 * note is out of reach (more than a sixth): the hand shifts there.
 */
export function handPositionAt(notes: SongNote[], start: number, hand: 'R' | 'L' = 'R'): Map<Finger, number> {
  const dir = hand === 'R' ? 1 : -1;
  const pos = new Map<Finger, number>();
  const used = new Set<number>();
  for (let i = start; i < notes.length; i++) {
    const n = notes[i];
    if (n.pitch === 'rest' || !n.finger) continue;
    const midi = noteToMidi(n.pitch);
    const had = pos.get(n.finger);
    if (had === undefined) {
      if (used.has(midi)) break; // same key, different finger: a new position
      // A finger crossing (e.g. 2 below the thumb in the right hand) also starts a new position.
      if ([...pos.entries()].some(([g, m]) => (n.finger! - g) * dir * (midi - m) <= 0)) break;
      // A note further than a hand comfortably reaches means the hand has moved.
      if (used.size && Math.max(midi, ...used) - Math.min(midi, ...used) > MAX_SPAN) break;
      pos.set(n.finger, midi);
      used.add(midi);
    } else if (had !== midi) break;
  }
  return pos;
}

export interface PositionSection {
  /** Index into notes where this hand position starts. */
  start: number;
  pos: Map<Finger, number>;
}

/** Split a piece into hand positions; the hand moves at the start of each section. */
export function handPositions(notes: SongNote[], hand: 'R' | 'L' = 'R'): PositionSection[] {
  const out: PositionSection[] = [];
  let i = 0;
  while (i < notes.length) {
    const pos = handPositionAt(notes, i, hand);
    // Find where this position stops applying.
    let j = i;
    for (; j < notes.length; j++) {
      const n = notes[j];
      if (n.pitch === 'rest' || !n.finger) continue;
      if (pos.get(n.finger) !== noteToMidi(n.pitch)) break;
    }
    out.push({ start: i, pos });
    if (j === i) j++; // a note without a usable finger: skip it
    i = j;
  }
  return out;
}

/** The section that contains note index i. */
export function sectionAt(sections: PositionSection[], i: number): PositionSection | undefined {
  let found: PositionSection | undefined;
  for (const s of sections) if (s.start <= i) found = s;
  return found;
}

/** Plain-language placement, e.g. "Right thumb (1) on C4 (middle C), 2 on D4…". */
export function describePosition(pos: Map<Finger, number>, hand: 'R' | 'L'): string {
  const parts = [...pos.entries()].sort((a, b) => a[0] - b[0]).map(([f, m]) => {
    const name = midiToNote(m);
    const label = name === 'C4' ? 'C4 (middle C)' : name;
    return f === 1 ? `thumb (1) on ${label}` : `finger ${f} on ${label}`;
  });
  return `${hand === 'R' ? 'Right' : 'Left'} hand: ${parts.join(', ')}.`;
}

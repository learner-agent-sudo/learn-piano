// Work out which key each finger rests on, from a song's finger numbers.
import type { Finger, SongNote } from './song';
import { midiToNote, noteToMidi } from './theory';

/**
 * The hand position in effect at note `start`: finger -> MIDI key.
 * Reads ahead until a finger moves to a different key (the hand shifts there).
 */
export function handPositionAt(notes: SongNote[], start: number): Map<Finger, number> {
  const pos = new Map<Finger, number>();
  const used = new Set<number>();
  for (let i = start; i < notes.length; i++) {
    const n = notes[i];
    if (n.pitch === 'rest' || !n.finger) continue;
    const midi = noteToMidi(n.pitch);
    const had = pos.get(n.finger);
    if (had === undefined) {
      if (used.has(midi)) break; // same key, different finger: a new position
      pos.set(n.finger, midi);
      used.add(midi);
    } else if (had !== midi) break;
  }
  return pos;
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

// Note names, MIDI numbers and frequencies. Middle C = C4 = MIDI 60.

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const LETTER_TO_SEMITONE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** Parse a name like "C4", "F#3" or "Bb2" into a MIDI number. */
export function noteToMidi(name: string): number {
  const m = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(name.trim());
  if (!m) throw new Error(`Bad note name: ${name}`);
  const letter = m[1].toUpperCase();
  const accidental = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  const octave = Number(m[3]);
  return (octave + 1) * 12 + LETTER_TO_SEMITONE[letter] + accidental;
}

/** MIDI number to a name with sharps, e.g. 61 -> "C#4". */
export function midiToNote(midi: number): string {
  const octave = Math.floor(midi / 12) - 1;
  return `${NOTE_NAMES[((midi % 12) + 12) % 12]}${octave}`;
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Fractional MIDI number for a frequency (69 = A4 = 440 Hz). */
export function freqToMidiFloat(freq: number): number {
  return 69 + 12 * Math.log2(freq / 440);
}

/** Nearest MIDI note and how far off it is, in cents (-50..50). */
export function freqToNearestMidi(freq: number): { midi: number; cents: number } {
  const f = freqToMidiFloat(freq);
  const midi = Math.round(f);
  return { midi, cents: Math.round((f - midi) * 100) };
}

export function isWhiteKey(midi: number): boolean {
  return [0, 2, 4, 5, 7, 9, 11].includes(((midi % 12) + 12) % 12);
}

/** Letter without octave, e.g. "C4" -> "C", "F#3" -> "F#". */
export function pitchClassName(name: string): string {
  return midiToNote(noteToMidi(name)).replace(/-?\d+$/, '');
}

/** VexFlow key string, e.g. "C#4" -> "c#/4". */
export function toVexKey(name: string): string {
  const m = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(name.trim());
  if (!m) throw new Error(`Bad note name: ${name}`);
  return `${m[1].toLowerCase()}${m[2]}/${m[3]}`;
}

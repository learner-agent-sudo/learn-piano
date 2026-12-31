// How to find any key from the pattern of the black keys (spec 0008).
import { isWhiteKey, midiToNote, NOTE_NAMES } from './theory';

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
export type Letter = (typeof LETTERS)[number];

export interface KeyRule {
  /** The group of black keys to look for first. */
  group: 2 | 3;
  rule: string;
}

export const KEY_RULES: Record<Letter, KeyRule> = {
  C: { group: 2, rule: 'just left of the TWO black keys' },
  D: { group: 2, rule: 'in the middle of the TWO black keys' },
  E: { group: 2, rule: 'just right of the TWO black keys' },
  F: { group: 3, rule: 'just left of the THREE black keys' },
  G: { group: 3, rule: 'inside the THREE black keys, between the 1st and the 2nd' },
  A: { group: 3, rule: 'inside the THREE black keys, between the 2nd and the 3rd' },
  B: { group: 3, rule: 'just right of the THREE black keys' },
};

/** Every key with this letter in the range. */
export function keysNamed(letter: string, low: number, high: number): number[] {
  const out: number[] = [];
  for (let m = low; m <= high; m++) if (NOTE_NAMES[m % 12] === letter) out.push(m);
  return out;
}

/** Black keys in groups of two (C#, D#) or three (F#, G#, A#). */
export function blackGroup(size: 2 | 3, low: number, high: number): number[] {
  return (size === 2 ? ['C#', 'D#'] : ['F#', 'G#', 'A#']).flatMap((n) => keysNamed(n, low, high)).sort((a, b) => a - b);
}

/** A sentence about any key, white or black. */
export function describeKey(midi: number): string {
  const name = midiToNote(midi);
  if (isWhiteKey(midi)) {
    const l = name[0] as Letter;
    return `${l} is ${KEY_RULES[l].rule}.${midi === 60 ? ' This one is middle C.' : ''}`;
  }
  const left = midiToNote(midi - 1)[0], right = midiToNote(midi + 1)[0];
  return `A black key has two names: ${left}♯ (${left} sharp: just right of ${left}) or ${right}♭ (${right} flat: just left of ${right}).`;
}

// Built-in pieces. All melodies are traditional or long out of copyright
// (public domain). Finger numbers are beginner suggestions in "C position":
// right hand thumb (1) on middle C, left hand little finger (5) on the C below.
import { EXERCISES } from './exercises';
import { parseNotes, type Song } from './song';

export const SONGS: Song[] = [
  {
    id: 'rh-five-finger',
    title: 'Five-finger warm-up (right hand)',
    composer: 'Exercise',
    level: 1, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 60,
    tip: 'Thumb on middle C. One finger per key: C=1, D=2, E=3, F=4, G=5.',
    notes: parseNotes(`C4:1:1 D4:1:2 E4:1:3 F4:1:4 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:4:1`),
  },
  {
    id: 'lh-five-finger',
    title: 'Five-finger warm-up (left hand)',
    composer: 'Exercise',
    level: 1, hand: 'L', clef: 'bass', beatsPerBar: 4, tempo: 60,
    tip: 'Little finger on the C below middle C. C=5, D=4, E=3, F=2, G=1 (thumb).',
    notes: parseNotes(`C3:1:5 D3:1:4 E3:1:3 F3:1:2 | G3:1:1 F3:1:2 E3:1:3 D3:1:4 | C3:4:5`),
  },
  {
    id: 'hot-cross-buns',
    title: 'Hot Cross Buns',
    composer: 'Traditional',
    level: 1, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 80,
    tip: 'Only three notes: E, D, C with fingers 3, 2, 1.',
    notes: parseNotes(`E4:1:3 D4:1:2 C4:2:1 | E4:1:3 D4:1:2 C4:2:1 |
      C4:0.5:1 C4:0.5:1 C4:0.5:1 C4:0.5:1 D4:0.5:2 D4:0.5:2 D4:0.5:2 D4:0.5:2 |
      E4:1:3 D4:1:2 C4:2:1`),
  },
  {
    id: 'hot-cross-buns-lh',
    title: 'Hot Cross Buns (left hand)',
    composer: 'Traditional',
    level: 1, hand: 'L', clef: 'bass', beatsPerBar: 4, tempo: 80,
    tip: 'Left hand in C position: E=3, D=4, C=5. Read the bass clef.',
    notes: parseNotes(`E3:1:3 D3:1:4 C3:2:5 | E3:1:3 D3:1:4 C3:2:5 |
      C3:0.5:5 C3:0.5:5 C3:0.5:5 C3:0.5:5 D3:0.5:4 D3:0.5:4 D3:0.5:4 D3:0.5:4 |
      E3:1:3 D3:1:4 C3:2:5`),
  },
  {
    id: 'mary-lamb',
    title: 'Mary Had a Little Lamb',
    composer: 'Traditional (1830)',
    level: 1, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 90,
    notes: parseNotes(`E4:1:3 D4:1:2 C4:1:1 D4:1:2 | E4:1:3 E4:1:3 E4:2:3 |
      D4:1:2 D4:1:2 D4:2:2 | E4:1:3 G4:1:5 G4:2:5 |
      E4:1:3 D4:1:2 C4:1:1 D4:1:2 | E4:1:3 E4:1:3 E4:1:3 E4:1:3 |
      D4:1:2 D4:1:2 E4:1:3 D4:1:2 | C4:4:1`),
  },
  {
    id: 'au-clair',
    title: 'Au Clair de la Lune',
    composer: 'Traditional French',
    level: 1, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 80,
    notes: parseNotes(`C4:1:1 C4:1:1 C4:1:1 D4:1:2 | E4:2:3 D4:2:2 |
      C4:1:1 E4:1:3 D4:1:2 D4:1:2 | C4:4:1 |
      C4:1:1 C4:1:1 C4:1:1 D4:1:2 | E4:2:3 D4:2:2 |
      C4:1:1 E4:1:3 D4:1:2 D4:1:2 | C4:4:1`),
  },
  {
    id: 'ode-to-joy',
    title: 'Ode to Joy',
    composer: 'L. van Beethoven',
    level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 90,
    tip: 'The dotted note is held one and a half beats.',
    notes: parseNotes(`E4:1:3 E4:1:3 F4:1:4 G4:1:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 |
      C4:1:1 C4:1:1 D4:1:2 E4:1:3 | E4:1.5:3 D4:0.5:2 D4:2:2 |
      E4:1:3 E4:1:3 F4:1:4 G4:1:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 |
      C4:1:1 C4:1:1 D4:1:2 E4:1:3 | D4:1.5:2 C4:0.5:1 C4:2:1`),
  },
  {
    id: 'twinkle',
    title: 'Twinkle, Twinkle, Little Star',
    composer: 'Traditional',
    level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 90,
    tip: 'Stretch finger 5 to A, then move the hand back so finger 4 is on F.',
    notes: parseNotes(`C4:1:1 C4:1:1 G4:1:4 G4:1:4 | A4:1:5 A4:1:5 G4:2:4 |
      F4:1:4 F4:1:4 E4:1:3 E4:1:3 | D4:1:2 D4:1:2 C4:2:1 |
      G4:1:5 G4:1:5 F4:1:4 F4:1:4 | E4:1:3 E4:1:3 D4:2:2 |
      G4:1:5 G4:1:5 F4:1:4 F4:1:4 | E4:1:3 E4:1:3 D4:2:2 |
      C4:1:1 C4:1:1 G4:1:4 G4:1:4 | A4:1:5 A4:1:5 G4:2:4 |
      F4:1:4 F4:1:4 E4:1:3 E4:1:3 | D4:1:2 D4:1:2 C4:2:1`),
  },
  {
    id: 'jingle-bells',
    title: 'Jingle Bells (chorus)',
    composer: 'J. L. Pierpont (1857)',
    level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 100,
    notes: parseNotes(`E4:1:3 E4:1:3 E4:2:3 | E4:1:3 E4:1:3 E4:2:3 |
      E4:1:3 G4:1:5 C4:1.5:1 D4:0.5:2 | E4:4:3 |
      F4:1:4 F4:1:4 F4:1.5:4 F4:0.5:4 | F4:1:4 E4:1:3 E4:1:3 E4:0.5:3 E4:0.5:3 |
      E4:1:3 D4:1:2 D4:1:2 E4:1:3 | D4:2:2 G4:2:5 |
      E4:1:3 E4:1:3 E4:2:3 | E4:1:3 E4:1:3 E4:2:3 |
      E4:1:3 G4:1:5 C4:1.5:1 D4:0.5:2 | E4:4:3 |
      F4:1:4 F4:1:4 F4:1.5:4 F4:0.5:4 | F4:1:4 E4:1:3 E4:1:3 E4:0.5:3 E4:0.5:3 |
      G4:1:5 G4:1:5 F4:1:4 D4:1:2 | C4:4:1`),
  },
];

/** Finds a song or an exercise by id. */
export function findSong(id: string): Song | undefined {
  return SONGS.find((s) => s.id === id) ?? EXERCISES.find((s) => s.id === id);
}

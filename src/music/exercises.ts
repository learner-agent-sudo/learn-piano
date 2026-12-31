// Finger strength and independence exercises. Hanon's "The Virtuoso Pianist"
// (1873) is in the public domain; the other patterns are standard drills.
import { parseNotes, type Song } from './song';

const ex = (e: Omit<Song, 'composer' | 'kind'> & { composer?: string }): Song => ({ composer: 'Exercise', kind: 'exercise', ...e });

/** Repeat each note n times: "C4:1:1" x4. */
const rep = (tok: string, n: number) => Array(n).fill(tok).join(' ');

export const EXERCISES: Song[] = [
  ex({
    id: 'ex-taps-rh', title: 'Finger taps (right hand)', level: 1, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 60,
    tip: 'Four even taps with each finger. Let the other fingers rest lightly on their keys.',
    notes: parseNotes([rep('C4:1:1', 4), rep('D4:1:2', 4), rep('E4:1:3', 4), rep('F4:1:4', 4), rep('G4:1:5', 4)].join(' | ')),
  }),
  ex({
    id: 'ex-taps-lh', title: 'Finger taps (left hand)', level: 1, hand: 'L', clef: 'bass', beatsPerBar: 4, tempo: 60,
    tip: 'Four even taps with each finger, from the little finger (5) to the thumb (1).',
    notes: parseNotes([rep('C3:1:5', 4), rep('D3:1:4', 4), rep('E3:1:3', 4), rep('F3:1:2', 4), rep('G3:1:1', 4)].join(' | ')),
  }),
  ex({
    id: 'ex-pairs-rh', title: 'Finger pairs (right hand)', level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 60,
    tip: 'Alternate two neighbouring fingers. 4-5 is the weakest pair for everyone: go slowly.',
    notes: parseNotes([rep('C4:0.5:1 D4:0.5:2', 4), rep('D4:0.5:2 E4:0.5:3', 4), rep('E4:0.5:3 F4:0.5:4', 4), rep('F4:0.5:4 G4:0.5:5', 4)].join(' | ')),
  }),
  ex({
    id: 'ex-pairs-lh', title: 'Finger pairs (left hand)', level: 2, hand: 'L', clef: 'bass', beatsPerBar: 4, tempo: 60,
    tip: 'Alternate two neighbouring fingers. 5-4 is the weakest pair: go slowly.',
    notes: parseNotes([rep('C3:0.5:5 D3:0.5:4', 4), rep('D3:0.5:4 E3:0.5:3', 4), rep('E3:0.5:3 F3:0.5:2', 4), rep('F3:0.5:2 G3:0.5:1', 4)].join(' | ')),
  }),
  ex({
    id: 'ex-hanon1-rh', title: 'Hanon No. 1, first half (right hand)', composer: 'C.-L. Hanon (1873)', level: 3, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 60,
    tip: 'The same finger pattern 1 2 3 4 5 4 3 2 moves up one key each bar. Lift each finger and play it firmly.',
    notes: parseNotes(['C4', 'D4', 'E4', 'F4', 'G4'].map((_, i) => {
      const scale = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5'];
      const at = (k: number) => scale[i + k];
      return [at(0), at(2), at(3), at(4), at(5), at(4), at(3), at(2)].map((p, j) => `${p}:0.5:${[1, 2, 3, 4, 5, 4, 3, 2][j]}`).join(' ');
    }).join(' | ') + ' | G4:4:1'),
  }),
  ex({
    id: 'ex-hanon1-lh', title: 'Hanon No. 1, first half (left hand)', composer: 'C.-L. Hanon (1873)', level: 3, hand: 'L', clef: 'bass', beatsPerBar: 4, tempo: 60,
    tip: 'Left-hand pattern 5 4 3 2 1 2 3 4, moving up one key each bar.',
    notes: parseNotes(['C3', 'D3', 'E3', 'F3', 'G3'].map((_, i) => {
      const scale = ['C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4'];
      const at = (k: number) => scale[i + k];
      return [at(0), at(2), at(3), at(4), at(5), at(4), at(3), at(2)].map((p, j) => `${p}:0.5:${[5, 4, 3, 2, 1, 2, 3, 4][j]}`).join(' ');
    }).join(' | ') + ' | G3:4:5'),
  }),
  ex({
    id: 'ex-scale-c-rh', title: 'C major scale (right hand)', level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 60,
    tip: 'Going up, the thumb passes under after finger 3 to play F. Coming down, finger 3 crosses over the thumb to play E.',
    notes: parseNotes('C4:1:1 D4:1:2 E4:1:3 F4:1:1 | G4:1:2 A4:1:3 B4:1:4 C5:1:5 | B4:1:4 A4:1:3 G4:1:2 F4:1:1 | E4:1:3 D4:1:2 C4:2:1'),
  }),
  ex({
    id: 'ex-scale-c-lh', title: 'C major scale (left hand)', level: 2, hand: 'L', clef: 'bass', beatsPerBar: 4, tempo: 60,
    tip: 'Going up, finger 3 crosses over the thumb to play A. Coming down, the thumb passes under to play F.',
    notes: parseNotes('C3:1:5 D3:1:4 E3:1:3 F3:1:2 | G3:1:1 A3:1:3 B3:1:2 C4:1:1 | B3:1:2 A3:1:3 G3:1:1 F3:1:2 | E3:1:3 D3:1:4 C3:2:5'),
  }),
  ex({
    id: 'ex-shift-rh', title: 'Moving the hand: shift (right hand)', level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 60,
    tip: 'Play in C position, then lift the whole hand in the rest and put the thumb down on G. Keep the hand shape while it moves.',
    notes: parseNotes(`C4:1:1 D4:1:2 E4:1:3 F4:1:4 | G4:2:5 rest:2 | G4:1:1 A4:1:2 B4:1:3 C5:1:4 | D5:2:5 rest:2 |
      D5:1:5 C5:1:4 B4:1:3 A4:1:2 | G4:2:1 rest:2 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:2:1 rest:2`),
  }),
  ex({
    id: 'ex-shift-lh', title: 'Moving the hand: shift (left hand)', level: 2, hand: 'L', clef: 'bass', beatsPerBar: 4, tempo: 60,
    tip: 'Play in C position, then lift the whole hand in the rest and put the little finger down on G. Keep the hand shape while it moves.',
    notes: parseNotes(`C3:1:5 D3:1:4 E3:1:3 F3:1:2 | G3:2:1 rest:2 | G3:1:5 A3:1:4 B3:1:3 C4:1:2 | D4:2:1 rest:2 |
      D4:1:1 C4:1:2 B3:1:3 A3:1:4 | G3:2:5 rest:2 | G3:1:1 F3:1:2 E3:1:3 D3:1:4 | C3:2:5 rest:2`),
  }),
  ex({
    id: 'ex-stretch-rh', title: 'Moving the hand: stretch (right hand)', level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 60,
    tip: 'Keep the hand in C position. The little finger reaches out to A and comes back; then the thumb reaches down to B and comes back.',
    notes: parseNotes(`C4:1:1 E4:1:3 G4:1:5 A4:1:5 | G4:1:5 E4:1:3 C4:1:1 B3:1:1 | C4:1:1 E4:1:3 G4:1:5 A4:1:5 | G4:1:5 E4:1:3 C4:2:1`),
  }),
  ex({
    id: 'ex-stretch-lh', title: 'Moving the hand: stretch (left hand)', level: 2, hand: 'L', clef: 'bass', beatsPerBar: 4, tempo: 60,
    tip: 'Keep the hand in C position. The thumb reaches out to A and comes back to G.',
    notes: parseNotes(`C3:1:5 E3:1:3 G3:1:1 A3:1:1 | G3:1:1 E3:1:3 C3:2:5 | C3:1:5 E3:1:3 G3:1:1 A3:1:1 | G3:1:1 E3:1:3 C3:2:5`),
  }),
  ex({
    id: 'ex-thumb-rh', title: 'Moving the hand: thumb under, finger over (right hand)', level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 60,
    tip: 'Going up, tuck the thumb under finger 3 to play F. Coming down, bring finger 3 over the thumb to play E. Keep the wrist level and still.',
    notes: parseNotes(`C4:1:1 D4:1:2 E4:1:3 F4:1:1 | E4:1:3 D4:1:2 C4:2:1 | C4:1:1 D4:1:2 E4:1:3 F4:1:1 | E4:1:3 D4:1:2 C4:2:1`),
  }),
  ex({
    id: 'ex-thumb-lh', title: 'Moving the hand: thumb under, finger over (left hand)', level: 2, hand: 'L', clef: 'bass', beatsPerBar: 4, tempo: 60,
    tip: 'Thumb on middle C. Going down, tuck the thumb under finger 3 to play G. Coming up, bring finger 3 over the thumb to play A.',
    notes: parseNotes(`C4:1:1 B3:1:2 A3:1:3 G3:1:1 | A3:1:3 B3:1:2 C4:2:1 | C4:1:1 B3:1:2 A3:1:3 G3:1:1 | A3:1:3 B3:1:2 C4:2:1`),
  }),
  ex({
    id: 'ex-reach-rh', title: 'Reach A and B (right hand)', level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 60,
    tip: 'Three ways: first stretch finger 5 to A and come back; then move the hand (thumb on E) for A and B; then walk up with the thumb under on F.',
    notes: parseNotes(`C4:1:1 E4:1:3 G4:1:5 A4:1:5 | G4:1:5 E4:1:3 C4:2:1 | C4:1:1 E4:1:3 G4:2:5 | G4:1:3 A4:1:4 B4:2:5 |
      A4:1:4 G4:1:3 E4:2:1 | G4:1:5 E4:1:3 C4:2:1 | C4:1:1 D4:1:2 E4:1:3 F4:1:1 | G4:1:2 A4:1:3 B4:2:4 |
      A4:1:3 G4:1:2 F4:1:1 E4:1:3 | D4:1:2 C4:1:1 rest:2`),
  }),
  ex({
    id: 'ex-reach-lh', title: 'Reach A and B (left hand)', level: 2, hand: 'L', clef: 'bass', beatsPerBar: 4, tempo: 60,
    tip: 'Three ways: first stretch the thumb to A and come back; then move the hand (thumb on B) for A and B; then walk up with finger 3 over the thumb to A.',
    notes: parseNotes(`C3:1:5 E3:1:3 G3:1:1 A3:1:1 | G3:1:1 E3:1:3 C3:2:5 | C3:1:5 E3:1:3 G3:2:1 | G3:1:3 A3:1:2 B3:2:1 |
      A3:1:2 G3:1:3 E3:2:5 | G3:1:1 E3:1:3 C3:2:5 | C3:1:5 D3:1:4 E3:1:3 F3:1:2 | G3:1:1 A3:1:3 B3:2:2 |
      A3:1:3 G3:1:1 F3:1:2 E3:1:3 | D3:1:4 C3:1:5 rest:2`),
  }),
];

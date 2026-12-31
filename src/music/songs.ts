// Built-in pieces. All melodies are traditional or long out of copyright
// (public domain). Finger numbers are beginner suggestions in "C position":
// right hand thumb (1) on middle C, left hand little finger (5) on the C below.
import { MORE_SONGS } from './moreSongs';
import { EXERCISES } from './exercises';
import { midiToNote, noteToMidi } from './theory';
import { parseNotes, type Finger, type Song } from './song';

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
  {
    id: 'frere-jacques',
    title: 'Frère Jacques',
    composer: 'Traditional French',
    level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 90,
    tip: 'For "morning bells" finger 2 reaches up to E and 5 to A. For "ding dang dong" the thumb drops to the G below.',
    notes: parseNotes(`C4:1:1 D4:1:2 E4:1:3 C4:1:1 | C4:1:1 D4:1:2 E4:1:3 C4:1:1 |
      E4:1:3 F4:1:4 G4:2:5 | E4:1:3 F4:1:4 G4:2:5 |
      G4:0.5:4 A4:0.5:5 G4:0.5:4 F4:0.5:3 E4:1:2 C4:1:1 | G4:0.5:4 A4:0.5:5 G4:0.5:4 F4:0.5:3 E4:1:2 C4:1:1 |
      C4:1:4 G3:1:1 C4:2:4 | C4:1:4 G3:1:1 C4:2:4`),
  },
  {
    id: 'london-bridge',
    title: 'London Bridge Is Falling Down',
    composer: 'Traditional English',
    level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 90,
    tip: 'Thumb on D for most of the song; move it to C for the last two notes.',
    notes: parseNotes(`G4:1:4 A4:1:5 G4:1:4 F4:1:3 | E4:1:2 F4:1:3 G4:2:4 |
      D4:1:1 E4:1:2 F4:2:3 | E4:1:2 F4:1:3 G4:2:4 |
      G4:1:4 A4:1:5 G4:1:4 F4:1:3 | E4:1:2 F4:1:3 G4:2:4 |
      D4:2:1 G4:2:4 | E4:1:3 C4:3:1`),
  },
  {
    id: 'lightly-row',
    title: 'Lightly Row',
    composer: 'Traditional German',
    level: 1, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 90,
    notes: parseNotes(`G4:1:5 E4:1:3 E4:2:3 | F4:1:4 D4:1:2 D4:2:2 | C4:1:1 D4:1:2 E4:1:3 F4:1:4 | G4:1:5 G4:1:5 G4:2:5 |
      G4:1:5 E4:1:3 E4:2:3 | F4:1:4 D4:1:2 D4:2:2 | C4:1:1 E4:1:3 G4:1:5 G4:1:5 | C4:4:1`),
  },
  {
    id: 'lightly-row-lh',
    title: 'Lightly Row (left hand)',
    composer: 'Traditional German',
    level: 1, hand: 'L', clef: 'bass', beatsPerBar: 4, tempo: 90,
    tip: 'The same tune an octave lower. Left thumb (1) on G, little finger (5) on C.',
    notes: parseNotes(`G3:1:1 E3:1:3 E3:2:3 | F3:1:2 D3:1:4 D3:2:4 | C3:1:5 D3:1:4 E3:1:3 F3:1:2 | G3:1:1 G3:1:1 G3:2:1 |
      G3:1:1 E3:1:3 E3:2:3 | F3:1:2 D3:1:4 D3:2:4 | C3:1:5 E3:1:3 G3:1:1 G3:1:1 | C3:4:5`),
  },
  {
    id: 'mary-lamb-lh',
    title: 'Mary Had a Little Lamb (left hand)',
    composer: 'Traditional (1830)',
    level: 1, hand: 'L', clef: 'bass', beatsPerBar: 4, tempo: 90,
    notes: parseNotes(`E3:1:3 D3:1:4 C3:1:5 D3:1:4 | E3:1:3 E3:1:3 E3:2:3 |
      D3:1:4 D3:1:4 D3:2:4 | E3:1:3 G3:1:1 G3:2:1 |
      E3:1:3 D3:1:4 C3:1:5 D3:1:4 | E3:1:3 E3:1:3 E3:1:3 E3:1:3 |
      D3:1:4 D3:1:4 E3:1:3 D3:1:4 | C3:4:5`),
  },
  {
    id: 'au-clair-lh',
    title: 'Au Clair de la Lune (left hand)',
    composer: 'Traditional French',
    level: 1, hand: 'L', clef: 'bass', beatsPerBar: 4, tempo: 80,
    notes: parseNotes(`C3:1:5 C3:1:5 C3:1:5 D3:1:4 | E3:2:3 D3:2:4 |
      C3:1:5 E3:1:3 D3:1:4 D3:1:4 | C3:4:5`),
  },
  {
    id: 'ode-to-joy-lh',
    title: 'Ode to Joy (left hand)',
    composer: 'L. van Beethoven',
    level: 2, hand: 'L', clef: 'bass', beatsPerBar: 4, tempo: 90,
    notes: parseNotes(`E3:1:3 E3:1:3 F3:1:2 G3:1:1 | G3:1:1 F3:1:2 E3:1:3 D3:1:4 |
      C3:1:5 C3:1:5 D3:1:4 E3:1:3 | E3:1.5:3 D3:0.5:4 D3:2:4 |
      E3:1:3 E3:1:3 F3:1:2 G3:1:1 | G3:1:1 F3:1:2 E3:1:3 D3:1:4 |
      C3:1:5 C3:1:5 D3:1:4 E3:1:3 | D3:1.5:4 C3:0.5:5 C3:2:5`),
  },
  {
    id: 'camptown-races',
    title: 'Camptown Races',
    composer: 'Stephen Foster (1850)',
    level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 100,
    tip: 'Hand in C position, but finger 4 plays G and 5 plays A.',
    notes: parseNotes(`G4:1:4 G4:1:4 E4:1:3 G4:1:4 | A4:1:5 G4:1:4 E4:2:3 | E4:2:3 D4:2:2 | E4:2:3 D4:2:2 |
      G4:1:4 G4:1:4 E4:1:3 G4:1:4 | A4:1:5 G4:1:4 E4:2:3 | D4:1:2 D4:1:2 E4:1:3 D4:1:2 | C4:4:1`),
  },
  {
    id: 'old-macdonald',
    title: 'Old MacDonald Had a Farm',
    composer: 'Traditional',
    level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 100,
    tip: 'Thumb on C. Finger 3 plays F (skip E), so 4 is on G and 5 on A.',
    notes: parseNotes(`F4:1:3 F4:1:3 F4:1:3 C4:1:1 | D4:1:2 D4:1:2 C4:2:1 | A4:1:5 A4:1:5 G4:1:4 G4:1:4 | F4:3:3 C4:1:1 |
      F4:1:3 F4:1:3 F4:1:3 C4:1:1 | D4:1:2 D4:1:2 C4:2:1 | A4:1:5 A4:1:5 G4:1:4 G4:1:4 | F4:4:3`),
  },
  {
    id: 'oh-susanna',
    title: 'Oh! Susanna',
    composer: 'Stephen Foster (1848)',
    level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 100,
    tip: 'Thumb on C; finger 4 plays G and 5 plays A. Count the dotted notes carefully.',
    notes: parseNotes(`rest:3 C4:0.5:1 D4:0.5:2 | E4:1:3 G4:1:4 G4:1.5:4 A4:0.5:5 | G4:1:4 E4:1:3 C4:1.5:1 D4:0.5:2 |
      E4:1:3 E4:1:3 D4:1:2 C4:1:1 | D4:3:2 C4:0.5:1 D4:0.5:2 |
      E4:1:3 G4:1:4 G4:1.5:4 A4:0.5:5 | G4:1:4 E4:1:3 C4:1.5:1 D4:0.5:2 |
      E4:1:3 E4:1:3 D4:1:2 D4:1:2 | C4:4:1`),
  },
  {
    id: 'saints',
    title: 'When the Saints Go Marching In',
    composer: 'Traditional (spiritual)',
    level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 100,
    tip: 'Each line starts on the second beat: count "1" in the rest, then play.',
    notes: parseNotes(`rest:1 C4:1:1 E4:1:3 F4:1:4 | G4:4:5 | rest:1 C4:1:1 E4:1:3 F4:1:4 | G4:4:5 |
      rest:1 C4:1:1 E4:1:3 F4:1:4 | G4:2:5 E4:2:3 | C4:2:1 E4:2:3 | D4:4:2 |
      rest:1 E4:1:3 E4:1:3 D4:1:2 | C4:3:1 C4:1:1 | E4:2:3 G4:1:5 G4:1:5 | F4:4:4 |
      rest:1 E4:1:3 F4:1:4 G4:1:5 | E4:2:3 C4:2:1 | D4:4:2 | C4:4:1`),
  },
  {
    id: 'yankee-doodle',
    title: 'Yankee Doodle',
    composer: 'Traditional (18th century)',
    level: 3, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 100,
    tip: 'The thumb jumps down to G in bar 2, slides to B in bar 4, and the hand moves down to G for bar 7.',
    notes: parseNotes(`C4:1:1 C4:1:1 D4:1:2 E4:1:3 | C4:1:1 E4:1:3 D4:1:2 G3:1:1 |
      C4:1:1 C4:1:1 D4:1:2 E4:1:3 | C4:2:2 B3:2:1 |
      C4:1:1 C4:1:1 D4:1:2 E4:1:3 | F4:1:4 E4:1:3 D4:1:2 C4:1:1 |
      B3:1:3 G3:1:1 A3:1:2 B3:1:3 | C4:2:4 C4:2:4`),
  },
  {
    id: 'happy-birthday',
    title: 'Happy Birthday',
    composer: 'M. & P. Hill (1893), public domain',
    level: 3, hand: 'R', clef: 'treble', beatsPerBar: 3, tempo: 90,
    tip: 'Thumb on the G below middle C. For the high G, jump the thumb up to middle C.',
    notes: parseNotes(`rest:2 G3:0.5:1 G3:0.5:1 | A3:1:2 G3:1:1 C4:1:4 | B3:2:3 G3:0.5:1 G3:0.5:1 |
      A3:1:2 G3:1:1 D4:1:5 | C4:2:4 G3:0.5:1 G3:0.5:1 | G4:1:5 E4:1:3 C4:1:1 |
      B3:1:2 A3:1:1 F4:0.5:4 F4:0.5:4 | E4:1:3 C4:1:1 D4:1:2 | C4:3:1`),
  },
  {
    id: 'amazing-grace',
    title: 'Amazing Grace',
    composer: 'Traditional (tune "New Britain", 1829)',
    level: 3, hand: 'R', clef: 'treble', beatsPerBar: 3, tempo: 80,
    tip: 'Thumb on G below middle C; finger 3 plays C. For the high G, move the thumb to C.',
    notes: parseNotes(`rest:2 G3:1:1 | C4:2:3 E4:0.5:5 C4:0.5:3 | E4:2:5 D4:1:4 | C4:2:3 A3:1:2 | G3:2:1 G3:1:1 |
      C4:2:3 E4:0.5:5 C4:0.5:3 | E4:2:3 D4:1:2 | G4:3:5 | G4:2:5 E4:1:3 |
      G4:2:5 E4:0.5:3 G4:0.5:5 | E4:2:3 C4:1:1 | G3:2:1 A3:1:2 | C4:2:3 C4:0.5:3 A3:0.5:2 |
      G3:2:1 G3:1:1 | C4:2:3 E4:0.5:5 C4:0.5:3 | E4:2:5 D4:1:4 | C4:3:3`),
  },
  {
    id: 'minuet-in-g',
    title: 'Minuet in G',
    composer: 'C. Petzold (c. 1725)',
    level: 3, hand: 'R', clef: 'treble', beatsPerBar: 3, tempo: 90,
    tip: 'Thumb on G. In bar 3 the hand moves up (thumb on C); in bar 7 the thumb moves down to F#.',
    notes: parseNotes(`D5:1:5 G4:0.5:1 A4:0.5:2 B4:0.5:3 C5:0.5:4 | D5:1:5 G4:1:1 G4:1:1 |
      E5:1:3 C5:0.5:1 D5:0.5:2 E5:0.5:3 F#5:0.5:4 | G5:1:5 G4:1:1 G4:1:1 |
      C5:1:4 D5:0.5:5 C5:0.5:4 B4:0.5:3 A4:0.5:2 | B4:1:3 C5:0.5:4 B4:0.5:3 A4:0.5:2 G4:0.5:1 |
      F#4:1:1 G4:0.5:2 A4:0.5:3 B4:0.5:4 G4:0.5:2 | A4:3:3 |
      D5:1:5 G4:0.5:1 A4:0.5:2 B4:0.5:3 C5:0.5:4 | D5:1:5 G4:1:1 G4:1:1 |
      E5:1:3 C5:0.5:1 D5:0.5:2 E5:0.5:3 F#5:0.5:4 | G5:1:5 G4:1:1 G4:1:1 |
      C5:1:4 D5:0.5:5 C5:0.5:4 B4:0.5:3 A4:0.5:2 | B4:1:3 C5:0.5:4 B4:0.5:3 A4:0.5:2 G4:0.5:1 |
      A4:1:3 B4:0.5:4 A4:0.5:3 G4:0.5:2 F#4:0.5:1 | G4:3:2`),
  },
  {
    id: 'good-king-wenceslas',
    title: 'Good King Wenceslas',
    composer: 'Traditional (tune from Piae Cantiones, 1582)',
    level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 100,
    tip: 'Thumb on G below middle C for the first half. In the second half the hand jumps up (thumb on middle C) and back.',
    notes: parseNotes(`C4:1:4 C4:1:4 C4:1:4 D4:1:5 | C4:1:4 C4:1:4 G3:2:1 | A3:1:2 G3:1:1 A3:1:2 B3:1:3 | C4:2:4 C4:2:4 |
      C4:1:4 C4:1:4 C4:1:4 D4:1:5 | C4:1:4 C4:1:4 G3:2:1 | A3:1:2 G3:1:1 A3:1:2 B3:1:3 | C4:2:4 C4:2:4 |
      G4:1:5 F4:1:4 E4:1:3 D4:1:2 | E4:1:3 D4:1:2 C4:2:1 | A3:1:2 G3:1:1 A3:1:2 B3:1:3 | C4:2:4 C4:2:4 |
      G3:1:1 G3:1:1 A3:1:2 B3:1:3 | C4:1:4 C4:1:4 D4:2:5 | G4:1:5 F4:1:4 E4:1:3 D4:1:2 | C4:2:1 F4:2:4 | C4:4:1`),
  },
  {
    id: 'deck-the-halls',
    title: 'Deck the Halls',
    composer: 'Traditional Welsh',
    level: 3, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 100,
    tip: 'In "C B C" the hand moves down one key (thumb on B). In the third line the thumb passes under to A, then finger 3 crosses back over.',
    notes: parseNotes(`G4:1.5:5 F4:0.5:4 E4:1:3 D4:1:2 | C4:1:1 D4:1:2 E4:1:3 C4:1:1 |
      D4:0.5:2 E4:0.5:3 F4:0.5:4 D4:0.5:2 E4:1.5:3 D4:0.5:2 | C4:1:2 B3:1:1 C4:2:2 |
      G4:1.5:5 F4:0.5:4 E4:1:3 D4:1:2 | C4:1:1 D4:1:2 E4:1:3 C4:1:1 |
      D4:0.5:2 E4:0.5:3 F4:0.5:4 D4:0.5:2 E4:1.5:3 D4:0.5:2 | C4:1:2 B3:1:1 C4:2:2 |
      D4:1.5:1 E4:0.5:2 F4:1:3 D4:1:1 | E4:1.5:2 F4:0.5:3 G4:1:4 D4:1:1 |
      E4:0.5:1 F4:0.5:2 G4:1:3 A4:0.5:1 B4:0.5:2 C5:1:3 | B4:1:2 A4:1:1 G4:2:3 |
      G4:1.5:5 F4:0.5:4 E4:1:3 D4:1:2 | C4:1:1 D4:1:2 E4:1:3 C4:1:1 |
      A4:0.5:3 A4:0.5:3 A4:0.5:3 A4:0.5:3 G4:1.5:2 F4:0.5:1 | E4:1:3 D4:1:2 C4:2:1`),
  },
  {
    id: 'silent-night',
    title: 'Silent Night',
    composer: 'F. X. Gruber (1818)',
    level: 3, hand: 'R', clef: 'treble', beatsPerBar: 3, tempo: 80,
    tip: 'Slow and smooth. Each line has its own hand place: watch the hand picture move before the line starts.',
    notes: parseNotes(`G4:1.5:3 A4:0.5:4 G4:1:3 | E4:3:1 | G4:1.5:3 A4:0.5:4 G4:1:3 | E4:3:1 |
      D5:2:5 D5:1:5 | B4:3:3 | C5:2:4 C5:1:4 | G4:3:1 |
      A4:2:2 A4:1:2 | C5:1.5:4 B4:0.5:3 A4:1:2 | G4:1.5:1 A4:0.5:2 G4:1:1 | E4:3:1 |
      A4:2:2 A4:1:2 | C5:1.5:4 B4:0.5:3 A4:1:2 | G4:1.5:1 A4:0.5:2 G4:1:1 | E4:3:1 |
      D5:2:3 D5:1:3 | F5:1.5:5 D5:0.5:3 B4:1:1 | C5:3:2 | E5:3:4 |
      C5:1:5 G4:1:2 E4:1:1 | G4:1.5:5 F4:0.5:4 D4:1:2 | C4:3:1`),
  },
  {
    id: 'auld-lang-syne',
    title: 'Auld Lang Syne',
    composer: 'Traditional Scottish',
    level: 2, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 90,
    tip: 'Starts with a pick-up note on beat 4. Thumb plays the low G, then moves to middle C.',
    notes: parseNotes(`rest:3 G3:1:1 | C4:1.5:1 C4:0.5:1 C4:1:1 E4:1:3 | D4:1.5:2 C4:0.5:1 D4:1:2 E4:1:3 |
      C4:1.5:1 C4:0.5:1 E4:1:3 G4:1:4 | A4:3:5 A4:1:5 | G4:1.5:4 E4:0.5:3 E4:1:3 C4:1:1 |
      D4:1.5:2 C4:0.5:1 D4:1:2 E4:1:3 | C4:1.5:4 A3:0.5:2 A3:1:2 G3:1:1 | C4:3:4 rest:1`),
  },
  {
    id: 'joy-to-the-world',
    title: 'Joy to the World',
    composer: 'Tune "Antioch", L. Mason (1839), after Handel',
    level: 3, hand: 'R', clef: 'treble', beatsPerBar: 2, tempo: 90,
    tip: 'The first line is a whole scale down: finger 3 crosses over the thumb on E. Then the thumb jumps to G.',
    notes: parseNotes(`C5:1:5 B4:0.75:4 A4:0.25:3 | G4:1.5:2 F4:0.5:1 | E4:1:3 D4:1:2 | C4:1.5:1 G4:0.5:1 |
      A4:1.5:2 A4:0.5:2 | B4:1.5:3 B4:0.5:3 | C5:1.5:4 C5:0.5:4 |
      C5:0.5:4 B4:0.5:3 A4:0.5:2 G4:0.5:1 | G4:0.75:1 F4:0.25:3 E4:0.5:2 C5:0.5:5 |
      C5:0.5:5 B4:0.5:4 A4:0.5:3 G4:0.5:2 | G4:0.75:2 F4:0.25:1 E4:0.5:3 E4:0.5:3 |
      E4:0.5:3 E4:0.5:3 E4:0.5:3 E4:0.25:3 F4:0.25:4 | G4:1.5:5 F4:0.25:4 E4:0.25:3 |
      D4:0.5:2 D4:0.5:2 D4:0.5:2 D4:0.25:2 E4:0.25:3 | F4:1.5:4 E4:0.25:3 D4:0.25:2 |
      C4:0.5:1 C5:1:5 A4:0.5:3 | G4:0.75:2 F4:0.25:1 E4:0.5:3 F4:0.5:4 | E4:1:3 D4:1:2 | C4:2:1`),
  },
  {
    id: 'fur-elise',
    title: 'Für Elise (opening)',
    composer: 'L. van Beethoven (1810)',
    level: 3, hand: 'R', clef: 'treble', beatsPerBar: 1.5, timeSignature: '3/8', tempo: 50,
    tip: 'Right hand only: the rests are where the left hand would play. Rock gently between E and D# with fingers 5 and 4.',
    notes: parseNotes(`rest:1 E5:0.25:5 D#5:0.25:4 |
      E5:0.25:5 D#5:0.25:4 E5:0.25:5 B4:0.25:2 D5:0.25:4 C5:0.25:3 |
      A4:0.5:1 rest:0.25 C4:0.25:1 E4:0.25:2 A4:0.25:3 | B4:0.5:4 rest:0.25 E4:0.25:1 G#4:0.25:3 B4:0.25:4 |
      C5:0.5:5 rest:0.25 E4:0.25:1 E5:0.25:5 D#5:0.25:4 |
      E5:0.25:5 D#5:0.25:4 E5:0.25:5 B4:0.25:2 D5:0.25:4 C5:0.25:3 |
      A4:0.5:1 rest:0.25 C4:0.25:1 E4:0.25:2 A4:0.25:3 | B4:0.5:4 rest:0.25 E4:0.25:1 C5:0.25:4 B4:0.25:3 |
      A4:1.5:2`),
  },
];

/**
 * A left-hand copy of a right-hand song that stays in the C position
 * (C4 to G4, thumb on C): one octave lower, fingers mirrored (C is 5, G is 1).
 */
export function leftHandCopy(song: Song): Song {
  return {
    ...song,
    id: `${song.id}-lh`,
    title: `${song.title.replace(/ \((.*)\)$/, ' ($1, left hand)').replace(/^([^(]*)$/, '$1 (left hand)')}`,
    hand: 'L',
    clef: 'bass',
    tip: 'Left hand: little finger (5) on the C below middle C, thumb (1) on G.',
    notes: song.notes.map((n) => {
      if (n.pitch === 'rest') return n;
      const midi = noteToMidi(n.pitch);
      if (midi < 60 || midi > 67 || n.finger === undefined) throw new Error(`${song.id}: ${n.pitch} is outside the C position`);
      return { ...n, pitch: midiToNote(midi - 12), finger: (6 - n.finger) as Finger };
    }),
  };
}

SONGS.push(...MORE_SONGS);

/** Right-hand songs in the C position that also get a left-hand version. */
const MIRRORED = ['jingle-bells', 'saints', 'aunt-rhody', 'cuckoo', 'new-world-largo', 'spring'];
for (const id of MIRRORED) SONGS.push(leftHandCopy(SONGS.find((s) => s.id === id)!));

/** Finds a song or an exercise by id. */
export function findSong(id: string): Song | undefined {
  return SONGS.find((s) => s.id === id) ?? EXERCISES.find((s) => s.id === id);
}

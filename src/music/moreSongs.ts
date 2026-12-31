// More public-domain pieces (spec 0008). Same rules as songs.ts: old or
// traditional melodies only, with our own beginner fingering.
import { parseNotes, type Song } from './song';

const rh = (s: Omit<Song, 'hand' | 'clef' | 'notes'> & { notes: string }): Song =>
  ({ hand: 'R', clef: 'treble', ...s, notes: parseNotes(s.notes) });

export const MORE_SONGS: Song[] = [
  // --- Easy: the hand stays in the C position ---
  rh({
    id: 'aunt-rhody', title: 'Go Tell Aunt Rhody', composer: 'Traditional American', level: 1, beatsPerBar: 4, tempo: 70,
    tip: 'All five fingers in C position. The last two bars run down and up: keep them even.',
    notes: `E4:1:3 E4:0.5:3 D4:0.5:2 C4:1:1 C4:1:1 | D4:1:2 D4:1:2 F4:0.5:4 E4:0.5:3 D4:0.5:2 C4:0.5:1 |
      G4:1:5 G4:0.5:5 F4:0.5:4 E4:1:3 E4:1:3 | D4:0.5:2 C4:0.5:1 D4:0.5:2 E4:0.5:3 C4:2:1`,
  }),
  rh({
    id: 'new-world-largo', title: 'Largo from the "New World" Symphony', composer: 'A. Dvořák (1893)', level: 1, beatsPerBar: 4, tempo: 60,
    tip: 'Slow and singing. Long-short, long: the dotted note is one and a half beats.',
    notes: `E4:1.5:3 G4:0.5:5 G4:2:5 | E4:1.5:3 D4:0.5:2 C4:2:1 | D4:1.5:2 E4:0.5:3 G4:1.5:5 E4:0.5:3 | D4:4:2 |
      E4:1.5:3 G4:0.5:5 G4:2:5 | E4:1.5:3 D4:0.5:2 C4:2:1 | D4:1.5:2 E4:0.5:3 D4:1.5:2 C4:0.5:1 | C4:4:1`,
  }),
  rh({
    id: 'spring', title: 'Spring (opening)', composer: 'A. Vivaldi (1725)', level: 1, beatsPerBar: 4, tempo: 90,
    tip: 'Starts on beat 4. C position all the way: bright and light.',
    notes: `rest:3 C4:1:1 | E4:1:3 E4:1:3 E4:1:3 D4:0.5:2 C4:0.5:1 | G4:3:5 G4:0.5:5 F4:0.5:4 |
      E4:1:3 E4:1:3 E4:1:3 D4:0.5:2 C4:0.5:1 | G4:3:5 G4:0.5:5 F4:0.5:4 |
      E4:1:3 F4:0.5:4 G4:0.5:5 F4:1:4 E4:1:3 | D4:4:2`,
  }),
  rh({
    id: 'cuckoo', title: 'Cuckoo, Cuckoo', composer: 'Traditional German', level: 1, beatsPerBar: 3, tempo: 100,
    tip: 'The cuckoo calls with fingers 5 and 3: long, short. Count three in every bar.',
    notes: `G4:2:5 E4:1:3 | G4:2:5 E4:1:3 | D4:1:2 C4:1:1 D4:1:2 | C4:2:1 rest:1 |
      D4:1:2 D4:1:2 E4:1:3 | F4:2:4 D4:1:2 | E4:1:3 E4:1:3 F4:1:4 | G4:2:5 E4:1:3 |
      G4:2:5 E4:1:3 | G4:2:5 E4:1:3 | D4:1:2 C4:1:1 D4:1:2 | C4:2:1 rest:1`,
  }),

  // --- Medium: A, B or a low note outside the five fingers ---
  rh({
    id: 'this-old-man', title: 'This Old Man', composer: 'Traditional English', level: 2, beatsPerBar: 4, tempo: 100,
    tip: 'Finger 5 plays G, then moves up to A. The hand goes back to C position for "knick-knack".',
    notes: `G4:1:5 E4:1:3 G4:2:5 | G4:1:5 E4:1:3 G4:2:5 | A4:1:5 G4:1:4 F4:1:3 E4:1:2 | D4:1:1 E4:1:2 F4:1:3 E4:0.5:2 F4:0.5:3 |
      G4:1:5 C4:1:1 C4:0.5:1 C4:0.5:1 C4:1:1 | C4:0.5:1 D4:0.5:2 E4:0.5:3 F4:0.5:4 G4:2:5 | G4:1:5 D4:1:2 D4:1:2 F4:1:4 | E4:1:3 D4:1:2 C4:2:1`,
  }),
  rh({
    id: 'baa-baa', title: 'Baa, Baa, Black Sheep', composer: 'Traditional English', level: 2, beatsPerBar: 4, tempo: 90,
    tip: 'Finger 2 reaches G so that 3, 4 and 5 can play A, B and C. Then the hand moves back.',
    notes: `C4:1:1 C4:1:1 G4:1:2 G4:1:2 | A4:0.5:3 B4:0.5:4 C5:0.5:5 A4:0.5:3 G4:2:2 | F4:1:4 F4:1:4 E4:1:3 E4:1:3 | D4:1:2 D4:1:2 C4:2:1 |
      G4:1:5 G4:0.5:5 G4:0.5:5 F4:1:4 F4:1:4 | E4:1:3 E4:0.5:3 E4:0.5:3 D4:2:2 | G4:1:5 G4:0.5:5 G4:0.5:5 F4:0.5:4 F4:0.5:4 F4:0.5:4 F4:0.5:4 | E4:1:3 E4:0.5:3 E4:0.5:3 D4:2:2 |
      C4:1:1 C4:1:1 G4:1:2 G4:1:2 | A4:0.5:3 B4:0.5:4 C5:0.5:5 A4:0.5:3 G4:2:2 | F4:1:4 F4:1:4 E4:1:3 E4:1:3 | D4:1:2 D4:1:2 C4:2:1`,
  }),
  rh({
    id: 'skip-to-my-lou', title: 'Skip to My Lou', composer: 'Traditional American', level: 2, beatsPerBar: 4, tempo: 110,
    tip: 'In the second line the whole hand moves one key down (thumb on B), then back.',
    notes: `E4:2:3 C4:2:1 | E4:1:3 E4:0.5:3 E4:0.5:3 G4:2:5 | D4:2:3 B3:2:1 | D4:1:3 D4:0.5:3 D4:0.5:3 F4:2:5 |
      E4:2:3 C4:2:1 | E4:1:3 E4:0.5:3 E4:0.5:3 G4:2:5 | D4:1:2 E4:0.5:3 F4:0.5:4 E4:1:3 D4:1:2 | C4:2:1 C4:2:1`,
  }),
  rh({
    id: 'row-your-boat', title: 'Row, Row, Row Your Boat', composer: 'Traditional (1852)', level: 2, beatsPerBar: 3, timeSignature: '6/8', tempo: 80,
    tip: '6/8 time: feel two swings in each bar. "Merrily" jumps up to high C and comes down the chord with 5, 3, 2, 1.',
    notes: `C4:1.5:1 C4:1.5:1 | C4:1:1 D4:0.5:2 E4:1.5:3 | E4:1:3 D4:0.5:2 E4:1:3 F4:0.5:4 | G4:3:5 |
      C5:0.5:5 C5:0.5:5 C5:0.5:5 G4:0.5:3 G4:0.5:3 G4:0.5:3 | E4:0.5:2 E4:0.5:2 E4:0.5:2 C4:0.5:1 C4:0.5:1 C4:0.5:1 |
      G4:1:5 F4:0.5:4 E4:1:3 D4:0.5:2 | C4:3:1`,
  }),
  rh({
    id: 'pop-goes-the-weasel', title: 'Pop! Goes the Weasel', composer: 'Traditional English', level: 2, beatsPerBar: 3, timeSignature: '6/8', tempo: 90,
    tip: 'The "Pop!" is A: stretch finger 5 one key up.',
    notes: `C4:1:1 C4:0.5:1 D4:1:2 D4:0.5:2 | E4:0.5:3 G4:0.5:5 E4:0.5:3 C4:1.5:1 | C4:1:1 C4:0.5:1 D4:1:2 F4:0.5:4 | E4:1.5:3 C4:1.5:1 |
      C4:1:1 C4:0.5:1 D4:1:2 D4:0.5:2 | E4:0.5:3 G4:0.5:5 E4:0.5:3 C4:1.5:1 | A4:1.5:5 D4:1:2 F4:0.5:4 | E4:1.5:3 C4:1.5:1`,
  }),
  rh({
    id: 'farmer-in-the-dell', title: 'The Farmer in the Dell', composer: 'Traditional German/American', level: 2, beatsPerBar: 3, timeSignature: '6/8', tempo: 90,
    tip: 'The thumb plays the low G, then jumps to middle C. For "Heigh-ho" fingers 4 and 5 open out to G and A.',
    notes: `rest:1.5 rest:1 G3:0.5:1 | C4:1:1 C4:0.5:1 C4:1:1 C4:0.5:1 | C4:1.5:1 rest:1 D4:0.5:2 | E4:1:3 E4:0.5:3 E4:1:3 E4:0.5:3 | E4:1.5:3 rest:1.5 |
      G4:1.5:4 G4:1:4 A4:0.5:5 | G4:1:4 E4:0.5:3 C4:1:1 D4:0.5:2 | E4:1:3 E4:0.5:3 D4:1:2 D4:0.5:2 | C4:1.5:1 rest:1.5`,
  }),
  rh({
    id: 'surprise-symphony', title: 'Theme from the "Surprise" Symphony', composer: 'J. Haydn (1791)', level: 2, beatsPerBar: 4, tempo: 90,
    tip: 'In bar 3 the hand moves one key down (5 on F) and opens out to low G. Play softly; Haydn hid a loud chord at the end to wake people up.',
    notes: `C4:1:1 C4:1:1 E4:1:3 E4:1:3 | G4:1:5 G4:1:5 E4:2:3 | F4:1:5 F4:1:5 D4:1:4 D4:1:4 | B3:1:2 B3:1:2 G3:2:1 |
      C4:1:1 C4:1:1 E4:1:3 E4:1:3 | G4:1:5 G4:1:5 E4:2:3 | C5:1:5 C5:1:5 F#4:1:2 F#4:1:2 | G4:3:3 rest:1`,
  }),
  rh({
    id: 'sur-le-pont', title: "Sur le pont d'Avignon", composer: 'Traditional French', level: 2, beatsPerBar: 4, tempo: 110,
    tip: 'In bar 4 finger 3 crosses over the thumb to B, and the thumb lands on low G. At the end the hand sits one key lower, thumb on B.',
    notes: `C4:1:1 C4:1:1 C4:2:1 | D4:1:2 D4:1:2 D4:2:2 | E4:1:3 F4:1:4 G4:1:5 C4:1:1 | B3:1:3 C4:1:4 D4:1:5 G3:1:1 |
      C4:1:1 C4:1:1 C4:2:1 | D4:1:2 D4:1:2 D4:2:2 | E4:1:3 F4:1:4 G4:1:5 C4:1:1 | D4:1:3 B3:1:1 C4:2:2`,
  }),
  rh({
    id: 'alouette', title: 'Alouette (refrain)', composer: 'Traditional French-Canadian', level: 2, beatsPerBar: 4, tempo: 100,
    tip: 'Thumb on C; it drops down to G at the end of bar 2.',
    notes: `C4:1.5:1 D4:0.5:2 E4:1:3 E4:1:3 | D4:0.5:2 C4:0.5:1 D4:0.5:2 E4:0.5:3 C4:1:1 G3:1:1 |
      C4:1.5:1 D4:0.5:2 E4:1:3 E4:1:3 | D4:0.5:2 C4:0.5:1 D4:0.5:2 E4:0.5:3 C4:2:1`,
  }),
  rh({
    id: 'augustin', title: 'Ach, du lieber Augustin', composer: 'Traditional Austrian (c. 1800)', level: 2, beatsPerBar: 3, tempo: 120,
    tip: 'Finger 5 on A to start. For the low part the thumb is on G, 3 on C, 4 on D and 5 on E: an open hand.',
    notes: `G4:1.5:4 A4:0.5:5 G4:0.5:4 F4:0.5:3 | E4:1:2 C4:1:1 C4:1:1 | D4:1:4 G3:1:1 G3:1:1 | E4:1:5 C4:1:3 C4:1:3 |
      G4:1.5:4 A4:0.5:5 G4:0.5:4 F4:0.5:3 | E4:1:2 C4:1:1 C4:1:1 | D4:1:4 G3:1:1 G3:1:1 | C4:3:3 |
      D4:1:4 G3:1:1 G3:1:1 | E4:1:5 C4:1:3 C4:1:3 | D4:1:4 G3:1:1 G3:1:1 | E4:1:5 C4:1:3 C4:1:3 |
      G4:1.5:4 A4:0.5:5 G4:0.5:4 F4:0.5:3 | E4:1:2 C4:1:1 C4:1:1 | D4:1:4 G3:1:1 G3:1:1 | C4:3:3`,
  }),
  rh({
    id: 'clementine', title: 'Oh My Darling, Clementine', composer: 'P. Montrose (1884)', level: 2, beatsPerBar: 3, tempo: 100,
    tip: 'Starts on beat 3 with the thumb over low G and finger 3 on C. In bar 3 the hand moves up to C position.',
    notes: `rest:2 C4:0.5:3 C4:0.5:3 | C4:1:3 G3:1:1 E4:0.5:5 E4:0.5:5 | E4:1:5 C4:1:3 C4:0.5:1 E4:0.5:3 | G4:1:5 G4:1:5 F4:0.5:4 E4:0.5:3 | D4:2:2 D4:0.5:2 E4:0.5:3 |
      F4:1:4 F4:1:4 E4:0.5:3 D4:0.5:2 | E4:1:3 C4:1:1 C4:0.5:1 E4:0.5:3 | D4:1:4 G3:1:1 B3:0.5:2 D4:0.5:4 | C4:2:3 rest:1`,
  }),
  rh({
    id: 'bingo', title: 'Bingo', composer: 'Traditional English (1780)', level: 2, beatsPerBar: 4, tempo: 110,
    tip: 'Low hand place first (thumb on G), then C position from "Bingo was his name-o", and low again at the end.',
    notes: `rest:3 G3:1:1 | C4:1:4 C4:1:4 G3:1:1 G3:1:1 | A3:1:2 A3:1:2 G3:1:1 G3:1:1 | C4:1:1 C4:1:1 D4:1:2 D4:1:2 | E4:2:3 C4:2:1 |
      E4:1:3 E4:1:3 F4:0.5:4 F4:0.5:4 F4:1:4 | D4:1:2 D4:1:2 E4:0.5:3 E4:0.5:3 E4:1:3 | C4:1:1 C4:1:1 D4:0.5:2 D4:0.5:2 D4:0.5:2 C4:0.5:1 | B3:1:3 G3:1:1 A3:1:2 B3:1:3 | C4:2:4 C4:2:4`,
  }),
  rh({
    id: 'canon-in-d', title: 'Canon (theme, in C)', composer: 'J. Pachelbel (c. 1690)', level: 2, beatsPerBar: 4, tempo: 70,
    tip: 'One long walk down the white keys. After the thumb plays A, finger 2 crosses over to G; after the thumb plays F, finger 3 crosses over to E.',
    notes: `E5:2:5 D5:2:4 | C5:2:3 B4:2:2 | A4:2:1 G4:2:2 | A4:2:3 B4:2:4 | C5:2:5 B4:2:4 | A4:2:3 G4:2:2 | F4:2:1 E4:2:3 | F4:2:4 D4:2:2 | C4:4:1`,
  }),

  // --- Harder: several hand places ---
  rh({
    id: 'brahms-lullaby', title: 'Lullaby (Wiegenlied)', composer: 'J. Brahms (1868)', level: 3, beatsPerBar: 3, tempo: 70,
    tip: 'Rock gently. The leap from middle C to high C is a full octave: thumb and little finger wide open.',
    notes: `rest:2 E4:0.5:1 E4:0.5:1 | G4:1.5:3 E4:0.5:1 E4:1:1 | G4:1:3 rest:1 E4:0.5:1 G4:0.5:2 | C5:1:5 B4:1.5:4 A4:0.5:3 | A4:1:3 G4:1:2 D4:0.5:1 E4:0.5:2 |
      F4:1:3 D4:1:1 D4:0.5:1 E4:0.5:2 | F4:1:3 rest:1 D4:0.5:1 F4:0.5:2 | B4:0.5:5 A4:0.5:4 G4:1:3 B4:1:5 | C5:2:5 C4:0.5:1 C4:0.5:1 |
      C5:2:5 A4:0.5:4 F4:0.5:2 | G4:2:3 E4:0.5:2 C4:0.5:1 | F4:1:3 G4:1:4 A4:1:5 | G4:2:4 C4:0.5:1 C4:0.5:1 |
      C5:2:5 A4:0.5:3 F4:0.5:1 | G4:2:5 E4:0.5:3 C4:0.5:1 | F4:1:4 E4:1:3 D4:1:2 | C4:2:1 rest:1`,
  }),
  rh({
    id: 'can-can', title: 'Can-Can', composer: 'J. Offenbach (1858)', level: 3, beatsPerBar: 4, tempo: 100,
    tip: 'Start slowly! In bar 4 the hand jumps up an octave and runs down: finger 3 crosses over the thumb on E.',
    notes: `C4:2:1 D4:0.5:2 F4:0.5:4 E4:0.5:3 D4:0.5:2 | G4:1:4 G4:1:4 G4:0.5:4 A4:0.5:5 E4:0.5:2 F4:0.5:3 | D4:1:1 D4:1:1 D4:0.5:1 F4:0.5:3 E4:0.5:2 D4:0.5:1 |
      C4:0.5:1 C5:0.5:5 B4:0.5:4 A4:0.5:3 G4:0.5:2 F4:0.5:1 E4:0.5:3 D4:0.5:2 |
      C4:2:1 D4:0.5:2 F4:0.5:4 E4:0.5:3 D4:0.5:2 | G4:1:4 G4:1:4 G4:0.5:4 A4:0.5:5 E4:0.5:2 F4:0.5:3 | D4:1:1 D4:1:1 D4:0.5:1 F4:0.5:3 E4:0.5:2 D4:0.5:1 | C4:2:1 rest:2`,
  }),
  rh({
    id: 'eine-kleine', title: 'Eine kleine Nachtmusik (opening)', composer: 'W. A. Mozart (1787)', level: 3, beatsPerBar: 4, tempo: 90,
    tip: 'Strong and even, like a fanfare. Thumb on D; the little finger opens to high D, then plays C.',
    notes: `G4:1:2 rest:0.5 D4:0.5:1 G4:1:2 rest:0.5 D4:0.5:1 | G4:0.5:2 D4:0.5:1 G4:0.5:2 B4:0.5:3 D5:1:5 rest:1 |
      C5:1:5 rest:0.5 A4:0.5:3 C5:1:5 rest:0.5 A4:0.5:3 | C5:0.5:5 A4:0.5:3 F#4:0.5:2 A4:0.5:3 D4:1:1 rest:1`,
  }),
  rh({
    id: 'mountain-king', title: 'In the Hall of the Mountain King', composer: 'E. Grieg (1875)', level: 3, beatsPerBar: 4, tempo: 70,
    tip: 'Thumb on A. Creep along softly, then try it a little faster each time.',
    notes: `A4:0.5:1 B4:0.5:2 C5:0.5:3 D5:0.5:4 E5:0.5:5 C5:0.5:3 E5:1:5 | D#5:0.5:4 B4:0.5:2 D#5:1:4 D5:0.5:4 A#4:0.5:2 D5:1:4 |
      A4:0.5:1 B4:0.5:2 C5:0.5:3 D5:0.5:4 E5:0.5:5 C5:0.5:1 E5:0.5:2 A5:0.5:5 | G5:0.5:4 E5:0.5:2 C5:0.5:1 E5:0.5:2 G5:2:4 |
      A4:0.5:1 B4:0.5:2 C5:0.5:3 D5:0.5:4 E5:0.5:5 C5:0.5:3 E5:1:5 | D#5:0.5:4 B4:0.5:2 D#5:1:4 D5:0.5:4 A#4:0.5:2 D5:1:4 |
      A4:0.5:1 B4:0.5:2 C5:0.5:3 D5:0.5:4 E5:0.5:5 C5:0.5:1 E5:0.5:2 A5:0.5:5 | G5:0.5:4 E5:0.5:2 C5:0.5:1 E5:0.5:2 G5:2:4`,
  }),
  rh({
    id: 'greensleeves', title: 'Greensleeves', composer: 'Traditional English (1580)', level: 3, beatsPerBar: 3, tempo: 100,
    tip: 'Also known as "What Child Is This?". Thumb on A to start; at the first D the hand moves down so the thumb is on G. Watch for the black keys G# and F#.',
    notes: `rest:2 A4:1:1 | C5:2:2 D5:1:3 | E5:1.5:4 F5:0.5:5 E5:1:4 | D5:2:5 B4:1:3 | G4:1.5:1 A4:0.5:2 B4:1:3 |
      C5:2:4 A4:1:2 | A4:1.5:4 G#4:0.5:3 A4:1:4 | B4:2:5 G#4:1:3 | E4:2:1 A4:1:1 |
      C5:2:2 D5:1:3 | E5:1.5:4 F5:0.5:5 E5:1:4 | D5:2:5 B4:1:3 | G4:1.5:1 A4:0.5:2 B4:1:3 |
      C5:1.5:5 B4:0.5:4 A4:1:3 | G#4:1.5:2 F#4:0.5:1 G#4:1:2 | A4:3:3 | A4:3:3 |
      G5:3:5 | G5:1.5:5 F#5:0.5:4 E5:1:3 | D5:2:5 B4:1:3 | G4:1.5:1 A4:0.5:2 B4:1:3 |
      C5:2:4 A4:1:2 | A4:1.5:4 G#4:0.5:3 A4:1:4 | B4:2:5 G#4:1:3 | E4:3:1 |
      G5:3:5 | G5:1.5:5 F#5:0.5:4 E5:1:3 | D5:2:5 B4:1:3 | G4:1.5:1 A4:0.5:2 B4:1:3 |
      C5:1.5:5 B4:0.5:4 A4:1:3 | G#4:1.5:2 F#4:0.5:1 G#4:1:2 | A4:3:3 | A4:3:3`,
  }),
  rh({
    id: 'jasmine-flower', title: 'Jasmine Flower (Mo Li Hua)', composer: 'Traditional Chinese (18th century)', level: 3, beatsPerBar: 4, tempo: 70,
    tip: 'Smooth and flowing, on five notes only: C D E G A. The hand ends low, thumb on G.',
    notes: `E4:1:1 E4:0.5:1 G4:0.5:2 A4:0.5:3 C5:0.5:5 C5:0.5:5 A4:0.5:3 | G4:1:2 G4:0.5:2 A4:0.5:3 G4:2:2 |
      E4:1:1 E4:0.5:1 G4:0.5:2 A4:0.5:3 C5:0.5:5 C5:0.5:5 A4:0.5:3 | G4:1:2 G4:0.5:2 A4:0.5:3 G4:2:2 |
      G4:1:2 G4:1:2 G4:1:2 E4:0.5:1 G4:0.5:2 | A4:1:3 A4:1:3 G4:2:2 | E4:1:3 D4:0.5:2 E4:0.5:3 G4:1:5 E4:0.5:3 D4:0.5:2 | C4:1:1 C4:0.5:1 D4:0.5:2 C4:2:1 |
      E4:0.5:3 D4:0.5:2 C4:0.5:1 E4:0.5:3 D4:1.5:2 E4:0.5:3 | G4:1:2 A4:0.5:3 C5:0.5:5 G4:2:2 |
      D4:1:2 E4:0.5:3 G4:0.5:5 D4:0.5:4 E4:0.5:5 C4:0.5:3 A3:0.5:2 | G3:2:1 A3:1:2 C4:1:3 | D4:1.5:4 E4:0.5:5 C4:0.5:3 D4:0.5:4 C4:0.5:3 A3:0.5:2 | G3:4:1`,
  }),
  rh({
    id: 'sakura', title: 'Sakura (Cherry Blossoms)', composer: 'Traditional Japanese', level: 3, beatsPerBar: 4, tempo: 70,
    tip: 'Quiet and slow. Finger 3 on A to start; the hand moves down to C for the third line, and the thumb slides to B.',
    notes: `A4:1:3 A4:1:3 B4:2:4 | A4:1:3 A4:1:3 B4:2:4 | A4:1:3 B4:1:4 C5:1:5 B4:1:4 | A4:1:3 B4:0.5:4 A4:0.5:3 F4:2:1 |
      E4:1:3 C4:1:1 E4:1:3 F4:1:4 | E4:1:3 E4:0.5:3 C4:0.5:1 B3:2:1 | A4:1:3 B4:1:4 C5:1:5 B4:1:4 | A4:1:3 B4:0.5:4 A4:0.5:3 F4:2:1 |
      E4:1:3 C4:1:1 E4:1:3 F4:1:4 | E4:1:3 E4:0.5:3 C4:0.5:1 B3:2:1 | A4:1:3 A4:1:3 B4:2:4 | A4:1:3 A4:1:3 B4:2:4 |
      E4:1:1 F4:1:2 B4:0.5:5 A4:0.5:4 F4:1:2 | E4:4:1`,
  }),
  rh({
    id: 'three-blind-mice', title: 'Three Blind Mice', composer: 'Traditional English (1609)', level: 3, beatsPerBar: 3, timeSignature: '6/8', tempo: 80,
    tip: 'From the third line the hand moves up: thumb on G, finger 4 on high C. At the end finger 4 crosses over the thumb to F.',
    notes: `E4:1.5:3 D4:1.5:2 | C4:3:1 | E4:1.5:3 D4:1.5:2 | C4:3:1 |
      G4:1.5:5 F4:1:4 F4:0.5:4 | E4:3:3 | G4:1.5:5 F4:1:4 F4:0.5:4 | E4:1.5:3 rest:1 G4:0.5:1 |
      C5:1:4 C5:0.5:4 B4:0.5:3 A4:0.5:2 B4:0.5:3 | C5:1:4 G4:0.5:1 G4:1:1 G4:0.5:1 |
      C5:0.5:4 C5:0.5:4 C5:0.5:4 B4:0.5:3 A4:0.5:2 B4:0.5:3 | C5:1:4 G4:0.5:1 G4:1:1 G4:0.5:1 |
      C5:0.5:4 C5:0.5:4 C5:0.5:4 B4:0.5:3 A4:0.5:2 B4:0.5:3 | C5:0.5:4 G4:0.5:1 G4:0.5:1 G4:1:1 F4:0.5:4 | E4:1.5:3 D4:1.5:2 | C4:3:1`,
  }),
  rh({
    id: 'o-christmas-tree', title: 'O Christmas Tree (O Tannenbaum)', composer: 'Traditional German', level: 3, beatsPerBar: 3, tempo: 90,
    tip: 'Starts just before beat 1, with crisp long-short pairs. Change from finger 3 to 4 on the last E of bar 2: the hand is then ready for the low B.',
    notes: `rest:2 rest:0.5 G3:0.5:1 | C4:0.75:1 C4:0.25:1 C4:1:1 D4:1:2 | E4:0.75:3 E4:0.25:3 E4:1.5:3 E4:0.5:4 | D4:0.5:3 E4:0.5:4 F4:1:5 B3:1:1 | D4:1:3 C4:1:2 rest:0.5 G3:0.5:1 |
      C4:0.75:1 C4:0.25:1 C4:1:1 D4:1:2 | E4:0.75:3 E4:0.25:3 E4:1.5:3 E4:0.5:4 | D4:0.5:3 E4:0.5:4 F4:1:5 B3:1:1 | D4:1:3 C4:1:2 rest:0.5 G4:0.5:4 |
      G4:0.5:4 E4:0.5:2 A4:1.5:5 G4:0.5:4 | G4:0.75:4 F4:0.25:3 F4:1.5:3 F4:0.5:3 | F4:0.5:3 D4:0.5:1 G4:1.5:4 F4:0.5:3 | F4:0.75:3 E4:0.25:2 E4:1:2 rest:0.5 G3:0.5:1 |
      C4:0.75:1 C4:0.25:1 C4:1:1 D4:1:2 | E4:0.75:3 E4:0.25:3 E4:1.5:3 E4:0.5:4 | D4:0.5:3 E4:0.5:4 F4:1:5 B3:1:1 | D4:1:3 C4:1:2 rest:1`,
  }),
  rh({
    id: 'we-wish-you', title: 'We Wish You a Merry Christmas', composer: 'Traditional English', level: 3, beatsPerBar: 3, tempo: 120,
    tip: 'Each line climbs one step higher. The thumb moves G, A, B ... so look at the first note of each line.',
    notes: `rest:2 G3:1:1 | C4:1:3 C4:0.5:3 D4:0.5:4 C4:0.5:3 B3:0.5:2 | A3:1:1 A3:1:1 A3:1:1 | D4:1:4 D4:0.5:4 E4:0.5:5 D4:0.5:4 C4:0.5:3 | B3:1:2 G3:1:1 G3:1:1 |
      E4:1:4 E4:0.5:4 F4:0.5:5 E4:0.5:4 D4:0.5:3 | C4:1:2 A3:1:1 G3:0.5:1 G3:0.5:1 | A3:1:2 D4:1:5 B3:1:3 | C4:2:4 G3:1:1 |
      C4:1:4 C4:1:4 C4:1:4 | B3:2:3 B3:1:3 | C4:1:4 B3:1:3 A3:1:2 | G3:2:1 D4:1:2 | E4:1:3 D4:1:2 C4:1:1 | G4:1:5 G3:1:1 G3:0.5:1 G3:0.5:1 | A3:1:2 D4:1:5 B3:1:3 | C4:2:4 rest:1`,
  }),
  rh({
    id: 'first-noel', title: 'The First Noel', composer: 'Traditional English (1833)', level: 3, beatsPerBar: 3, tempo: 90,
    tip: 'Climbing past G: after finger 4 on F the thumb passes under to G, and the hand is ready for A, B and high C.',
    notes: `rest:2 E4:0.5:3 D4:0.5:2 | C4:1.5:1 D4:0.5:2 E4:0.5:3 F4:0.5:4 | G4:2:1 A4:0.5:2 B4:0.5:3 | C5:1:4 B4:1:3 A4:1:2 | G4:2:1 A4:0.5:2 B4:0.5:3 |
      C5:1:4 B4:1:3 A4:1:2 | G4:1:1 A4:1:2 B4:1:3 | C5:1:4 G4:1:1 F4:1:3 | E4:2:2 E4:0.5:3 D4:0.5:2 |
      C4:1.5:1 D4:0.5:2 E4:0.5:3 F4:0.5:4 | G4:2:1 C5:0.5:4 B4:0.5:3 | A4:2:2 A4:1:2 | G4:3:1 |
      C5:1:4 B4:1:3 A4:1:2 | G4:1:1 A4:1:2 B4:1:3 | C5:1:4 G4:1:1 F4:1:3 | E4:2:2 rest:1`,
  }),
  rh({
    id: 'bridal-chorus', title: 'Bridal Chorus ("Here Comes the Bride")', composer: 'R. Wagner (1850)', level: 2, beatsPerBar: 4, tempo: 70,
    tip: 'Stately and slow, with crisp long-short pairs. The thumb starts on low G each time.',
    notes: `G3:1:1 C4:0.75:3 C4:0.25:3 C4:2:3 | G3:1:1 D4:0.75:4 B3:0.25:2 C4:2:3 | G3:1:1 C4:0.75:2 F4:0.25:5 F4:1:5 E4:0.75:4 D4:0.25:3 | C4:1:2 B3:0.75:1 C4:0.25:2 D4:2:3 |
      G3:1:1 C4:0.75:3 C4:0.25:3 C4:2:3 | G3:1:1 D4:0.75:4 B3:0.25:2 C4:2:3 | G3:1:1 C4:0.75:1 E4:0.25:3 G4:1:5 E4:0.75:3 C4:0.25:1 | A3:1:1 D4:0.75:4 E4:0.25:5 C4:2:3`,
  }),
];

// Lesson: how the hand moves when the notes leave its five-finger place
// (spec 0005). Each move has a short explanation and a keyboard demo that
// plays the notes and shows the hand picture moving.
import { handPositions, movesIn, sectionAt } from '../../music/handPosition';
import { parseNotes, type Hand, type SongNote } from '../../music/song';
import { noteToMidi } from '../../music/theory';
import { playMidi } from '../../audio/synth';
import { h } from '../dom';
import { Keyboard, keyboardRange } from '../keyboard';
import { icon, type IconName } from '../icons';

interface Demo {
  icon: IconName;
  title: string;
  text: string[];
  notes: string;
  hand: Hand;
  practice: { label: string; id: string }[];
}

export const MOVE_DEMOS: Demo[] = [
  {
    icon: 'shift', title: '1. Shift: move the whole hand',
    text: [
      'Lift the hand, keep its shape, and put it down on a new five-finger place. Here the thumb moves from C to G.',
      'Move during a long note or a rest, and look at the music ahead so you know where the hand goes next.',
    ],
    notes: 'C4:1:1 E4:1:3 G4:1:5 rest:1 | G4:1:1 B4:1:3 D5:1:5 rest:1',
    hand: 'R',
    practice: [{ label: 'Right hand', id: 'ex-shift-rh' }, { label: 'Left hand', id: 'ex-shift-lh' }],
  },
  {
    icon: 'stretch', title: '2. Stretch: reach one key further',
    text: [
      'The hand stays where it is; only the little finger (or the thumb) opens out to the next key, then comes back.',
      'Use it when a song goes just one key past your five fingers, like the A in Twinkle Twinkle.',
    ],
    notes: 'C4:1:1 E4:1:3 G4:1:5 A4:1:5 | G4:1:5 E4:1:3 C4:2:1',
    hand: 'R',
    practice: [{ label: 'Right hand', id: 'ex-stretch-rh' }, { label: 'Left hand', id: 'ex-stretch-lh' }],
  },
  {
    icon: 'under', title: '3. Thumb under',
    text: [
      'To keep going past finger 3, tuck the thumb under the hand and play the next key with it; the hand then follows.',
      'Right hand: going up (to the right). Left hand: going down (to the left). This is how scales are played.',
    ],
    notes: 'C4:1:1 D4:1:2 E4:1:3 F4:1:1 | G4:1:2 A4:1:3 rest:2',
    hand: 'R',
    practice: [{ label: 'Right hand', id: 'ex-thumb-rh' }, { label: 'Left hand', id: 'ex-thumb-lh' }, { label: 'C major scale', id: 'ex-scale-c-rh' }],
  },
  {
    icon: 'over', title: '4. Finger over the thumb',
    text: [
      'The opposite of thumb under: after the thumb, bring finger 2, 3 or 4 over it to the next key.',
      'Right hand: going down (to the left). Left hand: going up (to the right). Keep the wrist level; do not twist it.',
    ],
    notes: 'A4:1:3 G4:1:2 F4:1:1 E4:1:3 | D4:1:2 C4:1:1 rest:2',
    hand: 'R',
    practice: [{ label: 'Right hand', id: 'ex-thumb-rh' }, { label: 'Left hand', id: 'ex-thumb-lh' }],
  },
];

const BEAT_MS = 700;

/** Plays a demo on the keyboard: the hand picture moves and each move is named. Returns a stop function. */
export function playDemo(kb: Keyboard, notes: SongNote[], hand: Hand, say: (text: string) => void, done: () => void): () => void {
  const sections = handPositions(notes, hand);
  const moves = new Map(movesIn(notes, hand).map((m) => [m.index, m.move.label]));
  let stopped = false;
  const timers: number[] = [];
  let t = 0;
  notes.forEach((n, i) => {
    timers.push(window.setTimeout(() => {
      if (stopped) return;
      if (n.pitch === 'rest') { kb.setTarget(null); return; }
      const sec = sectionAt(sections, i);
      if (sec) kb.setPosition(sec.pos, hand);
      if (moves.has(i)) say(moves.get(i)!);
      else if (i === 0) say('✋ Start here');
      const midi = noteToMidi(n.pitch);
      kb.setTarget(midi, n.finger);
      kb.flash(midi, true);
      playMidi(midi, (n.beats * BEAT_MS) / 1000);
    }, t));
    t += n.beats * BEAT_MS;
  });
  timers.push(window.setTimeout(() => { if (!stopped) { kb.setTarget(null); say(''); done(); } }, t + 200));
  return () => { stopped = true; timers.forEach(clearTimeout); };
}

export function movesLesson(root: HTMLElement): () => void {
  const stops: (() => void)[] = [];
  const card = (d: Demo) => {
    const notes = parseNotes(d.notes);
    const midis = notes.filter((n) => n.pitch !== 'rest').map((n) => noteToMidi(n.pitch));
    const [lo, hi] = keyboardRange(midis, true);
    const kb = new Keyboard(lo, hi, { hands: true });
    const first = handPositions(notes, d.hand)[0];
    const reset = () => { if (first) kb.setPosition(first.pos, d.hand); kb.setTarget(null); };
    reset();
    const said = h('div', { class: 'move-say', 'aria-live': 'polite' }, '');
    let stop: (() => void) | undefined;
    const btn = h('button', { class: 'btn primary' }, icon('play', 16), 'Show me') as HTMLButtonElement;
    btn.onclick = () => {
      stop?.();
      reset();
      btn.replaceChildren(icon('restart', 18), 'Again');
      stop = playDemo(kb, notes, d.hand, (s) => { said.textContent = s; }, () => reset());
    };
    stops.push(() => stop?.());
    return h('section', { class: 'card move-card' },
      h('h2', { class: 'icon-title' }, h('span', { class: 'tip-icon' }, icon(d.icon, 24)), d.title),
      ...d.text.map((p) => h('p', {}, p)),
      h('div', { class: 'kb-wrap' }, kb.el),
      h('div', { class: 'row' }, btn, said),
      h('p', { class: 'muted' }, 'Practise it: ', ...d.practice.flatMap((p, i) => [i ? ' · ' : '', h('a', { href: `#/practice/${p.id}` }, p.label)])));
  };
  root.append(
    h('p', { class: 'lead' }, 'Many songs need more than five keys. There are four ways to get to the notes outside your hand. ',
      'When practising, the app tells you which one comes next (for example "👍 Thumb under"), and the hand picture shows where to go.'),
    ...MOVE_DEMOS.map(card),
    h('section', { class: 'card' },
      h('h2', { class: 'icon-title' }, h('span', { class: 'tip-icon' }, icon('bulb', 24)), 'Tips for every move'),
      h('ul', {},
        h('li', {}, 'Look ahead: find the next hand place before you need it.'),
        h('li', {}, 'Move early, during a long note or a rest, not at the last moment.'),
        h('li', {}, 'Keep the hand curved and the wrist level while it moves.'),
        h('li', {}, 'Practise the move slowly on its own first, then in the song.'))),
  );
  return () => stops.forEach((s) => s());
}

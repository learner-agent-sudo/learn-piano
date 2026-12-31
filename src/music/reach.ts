// How to reach a note outside the five fingers (spec 0008): stay, stretch,
// move the hand, or pass the thumb under / a finger over. Pure logic, so the
// lesson's answer, its demo and its quiz always agree.
import type { Finger, Hand, SongNote } from './song';
import { isWhiteKey, midiToNote, noteToMidi } from './theory';

export type ReachPlan = 'stay' | 'stretch' | 'move' | 'thumb-under' | 'finger-over';

/** What the tune does after the note: turns straight back, goes further, or walks up/down key by key. */
export type Next = 'back' | 'on' | 'steps';

export interface Reach {
  plan: ReachPlan;
  /** The finger that plays the note. */
  finger: Finger;
  /** Where the five fingers are when they play it. */
  pos: Map<Finger, number>;
}

/** The white key `steps` keys to the right (or left, when negative). */
export function whiteStep(midi: number, steps: number): number {
  let m = midi;
  for (let left = Math.abs(steps); left > 0;) {
    m += Math.sign(steps);
    if (isWhiteKey(m)) left--;
  }
  return m;
}

/** C position: right hand from middle C, left hand from the C below. */
export function homeOf(hand: Hand): number {
  return noteToMidi(hand === 'R' ? 'C4' : 'C3');
}

/** Five fingers on five neighbouring white keys, starting at `low`. */
export function fiveFrom(low: number, hand: Hand): Map<Finger, number> {
  const pos = new Map<Finger, number>();
  for (let i = 0; i < 5; i++) pos.set((hand === 'R' ? i + 1 : 5 - i) as Finger, whiteStep(low, i));
  return pos;
}

const fingerOn = (pos: Map<Finger, number>, midi: number): Finger | undefined =>
  [...pos].find(([, m]) => m === midi)?.[0];

/** How many white keys `midi` lies outside the five keys (negative = to the left). */
export function keysOutside(pos: Map<Finger, number>, midi: number): number {
  const lo = Math.min(...pos.values()), hi = Math.max(...pos.values());
  let n = 0;
  for (let m = hi; m < midi; m = whiteStep(m, 1)) n++;
  for (let m = lo; m > midi; m = whiteStep(m, -1)) n--;
  return n;
}

/** The thumb opens wider than the little finger: two keys against one. */
export const STRETCH_KEYS: Record<1 | 5, number> = { 1: 2, 5: 1 };

/**
 * The rule. `tune` is the note to reach and the notes after it (white keys):
 *  1. under the hand already: stay;
 *  2. just outside, and the tune comes straight back: stretch the end finger;
 *  3. otherwise: move the hand, no further than needed to get the note and as
 *     many of the following notes as possible under the five fingers.
 */
export function planReach(hand: Hand, low: number, tune: number[]): Reach {
  const home = fiveFrom(low, hand);
  const [note, next] = tune;
  const f = fingerOn(home, note);
  if (f) return { plan: 'stay', finger: f, pos: home };

  const out = keysOutside(home, note);
  const end: 1 | 5 = (out > 0) === (hand === 'R') ? 5 : 1;
  if (Math.abs(out) <= STRETCH_KEYS[end] && next !== undefined && fingerOn(home, next)) {
    return { plan: 'stretch', finger: end, pos: new Map(home).set(end, note) };
  }
  let best = home, most = 0;
  // Nearest places first, so a tie goes to the shortest move.
  for (let d = 1; d <= Math.abs(out) + 4; d++) {
    const pos = fiveFrom(whiteStep(low, Math.sign(out) * d), hand);
    if (!fingerOn(pos, note)) continue;
    let n = 0;
    while (n < tune.length && fingerOn(pos, tune[n])) n++;
    if (n > most) { most = n; best = pos; }
  }
  return { plan: 'move', finger: fingerOn(best, note)!, pos: best };
}

const letter = (midi: number) => midiToNote(midi)[0];
const list = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
const FINGER_NAME: Record<Finger, string> = { 1: 'thumb', 2: 'finger 2', 3: 'finger 3', 4: 'finger 4', 5: 'little finger' };
const keys = (n: number) => `${n} key${n === 1 ? '' : 's'}`;

export interface Advice extends Reach {
  headline: string;
  why: string;
  /** A short tune that shows it, starting in C position. */
  demo: SongNote[];
}

const play = (midi: number, finger: Finger, beats = 1): SongNote => ({ pitch: midiToNote(midi), beats, finger });

/** Explain a plan for `tune` (the note to reach first) from C position, with a demo. */
export function explainReach(hand: Hand, tune: number[]): Advice {
  const low = homeOf(hand);
  const home = fiveFrom(low, hand);
  const r = planReach(hand, low, tune);
  const out = keysOutside(home, tune[0]);
  const name = letter(tune[0]);
  const side = out > 0 ? 'right' : 'left';
  const edge: Finger = (out > 0) === (hand === 'R') ? 5 : 1;
  const after = tune.slice(1);
  // Start with the end finger, then the middle one, so the hand is seen in place first.
  const lead = [play(home.get((6 - edge) as Finger)!, (6 - edge) as Finger), play(home.get(edge)!, edge), play(home.get(3)!, 3)];

  if (r.plan === 'stay') {
    return {
      ...r, headline: `✋ Stay: ${FINGER_NAME[r.finger]} plays ${name}`,
      why: `${name} is already under your hand. Do not move.`,
      demo: tune.map((m) => play(m, fingerOn(home, m) ?? r.finger)),
    };
  }
  if (r.plan === 'stretch') {
    return {
      ...r, headline: `↔️ Stretch: ${FINGER_NAME[r.finger]} (${r.finger}) reaches ${name}`,
      why: `${name} is ${keys(Math.abs(out))} past your ${FINGER_NAME[edge]}, and the tune comes straight back to ${letter(after[0])}. ` +
        `Keep the hand where it is, open the ${FINGER_NAME[edge]} out to ${name}, then let it go home to ${letter(home.get(edge)!)}.`,
      demo: [...lead, play(tune[0], r.finger, 2), ...after.map((m, i) => play(m, fingerOn(home, m)!, i === after.length - 1 ? 2 : 1))],
    };
  }
  const thumb = letter(r.pos.get(1)!);
  const covered = after.filter((m, i) => fingerOn(r.pos, m) && after.indexOf(m) === i).map(letter);
  const far = Math.abs(out) > STRETCH_KEYS[edge];
  const shift = Math.abs(keysOutside(home, out > 0 ? Math.max(...r.pos.values()) : Math.min(...r.pos.values())));
  return {
    ...r, headline: `${out > 0 ? '➡️' : '⬅️'} Move the hand: thumb on ${thumb}, ${FINGER_NAME[r.finger]} plays ${name}`,
    why: (far
      ? `${name} is ${keys(Math.abs(out))} past your ${FINGER_NAME[edge]}: too far for a comfortable stretch. `
      : `${name} is only ${keys(Math.abs(out))} away, but the tune goes on to ${letter(after[0])}. If you stretch, you have no finger left for it. `) +
      `Lift the whole hand and put it down ${keys(shift)} to the ${side}, thumb on ${thumb}. ` +
      `Now ${list([name, ...covered])} ${covered.length ? 'are' : 'is'} under your fingers.`,
    demo: [...lead, { pitch: 'rest', beats: 1 }, ...tune.map((m, i) => play(m, fingerOn(r.pos, m) ?? r.finger, i === tune.length - 1 ? 2 : 1))],
  };
}

/** The tune walks key by key past the five fingers: pass the thumb under, or a finger over it. */
export function explainSteps(hand: Hand, target: number): Advice {
  const home = fiveFrom(homeOf(hand), hand);
  const up = keysOutside(home, target) > 0;
  const start = up ? Math.min(...home.values()) : Math.max(...home.values());
  // Away from the thumb the hand runs out of fingers: thumb under after 3.
  // Towards the thumb: play down to 1, then bring 3 over it.
  const under = up === (hand === 'R');
  const fingers: Finger[] = under ? [1, 2, 3, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 3, 2, 1];
  const walk = fingers.map((f, i) => ({ midi: whiteStep(start, up ? i : -i), f }));
  const stop = walk.findIndex((w) => w.midi === target);
  const at = walk[stop];
  const turn = under ? 3 : 5; // index of the first note after the pass
  const pos = new Map<Finger, number>();
  walk.slice(turn).forEach((w) => pos.set(w.f, w.midi));
  const name = letter(target), turnName = letter(walk[turn].midi), before = letter(walk[turn - 1].midi);
  const end = Math.min(walk.length, Math.max(stop + 1, turn + 3));
  return {
    plan: under ? 'thumb-under' : 'finger-over', finger: at.f, pos,
    headline: under ? `👍 Thumb under after ${before}: ${FINGER_NAME[at.f]} plays ${name}` : `🤞 Finger 3 over the thumb: ${FINGER_NAME[at.f]} plays ${name}`,
    why: under
      ? `The tune walks key by key, so do not wait until you run out of fingers. After finger 3 plays ${before}, tuck the thumb under and play ${turnName} with it. The hand follows, and ${name} is under ${FINGER_NAME[at.f]}.`
      : `The tune walks key by key past your thumb. Leave the thumb on ${before}, bring finger 3 over it to ${turnName}, and the hand follows: ${name} is under ${FINGER_NAME[at.f]}.`,
    demo: walk.slice(0, end).map((w, i) => play(w.midi, w.f, i === end - 1 ? 2 : 1)),
  };
}

/** The notes the lesson offers, nearest first, for each hand (names in C position). */
export function outsideNotes(hand: Hand): { up: number[]; down: number[] } {
  const low = homeOf(hand);
  return { up: [5, 6, 7].map((n) => whiteStep(low, n)), down: [-1, -2].map((n) => whiteStep(low, n)) };
}

/** Example tune for "comes straight back" or "goes on further". */
export function tuneFor(hand: Hand, target: number, next: 'back' | 'on'): number[] {
  const home = fiveFrom(homeOf(hand), hand);
  const up = keysOutside(home, target) > 0;
  const edge = up ? Math.max(...home.values()) : Math.min(...home.values());
  if (next === 'back') return [target, edge];
  return [target, whiteStep(target, up ? 1 : -1), whiteStep(target, up ? 2 : -2)];
}

export function adviseReach(hand: Hand, target: number, next: Next): Advice {
  return next === 'steps' ? explainSteps(hand, target) : explainReach(hand, tuneFor(hand, target, next));
}

/** Quiz tunes, as distances in white keys from the lowest of the five keys. */
export const REACH_QUIZ: Record<Hand, number[][]> = {
  R: [[2, 3, 4], [4, 2, 0], [1, 3, 2], [5, 4, 3], [5, 4, 2], [5, 3, 1], [-1, 0, 2], [-2, 0, 1], [5, 6, 7], [6, 7, 8], [6, 5, 4], [7, 6, 5], [5, 7, 8], [-1, -2, -3], [-3, -2, -1]],
  L: [[2, 1, 0], [4, 3, 2], [0, 2, 4], [-1, 0, 1], [-1, 0, 2], [5, 4, 3], [6, 4, 2], [5, 6, 7], [7, 6, 5], [6, 7, 8], [-1, -2, -3], [-2, -1, 0], [-3, -2, -1]],
};

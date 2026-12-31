// Work out which key each finger rests on, from a song's finger numbers.
import type { Finger, SongNote } from './song';
import { midiToNote, noteToMidi } from './theory';

/** Widest reach of one hand position, in semitones: a sixth (C to A), comfortable for a beginner. */
const MAX_SPAN = 9;

/**
 * Widest comfortable gap in semitones between two fingers of one hand,
 * roughly after the comfortable spans in piano-fingering research
 * (Parncutt et al., 1997), with neighbouring fingers allowed a third.
 */
const REACH: Record<string, number> = {
  '1-2': 8, '1-3': 10, '1-4': 12, '1-5': 13,
  '2-3': 4, '2-4': 6, '2-5': 7,
  '3-4': 4, '3-5': 5,
  '4-5': 4,
};
function reach(a: Finger, b: Finger): number {
  if (a === b) return 0;
  return REACH[`${Math.min(a, b)}-${Math.max(a, b)}`];
}

/**
 * The hand position in effect at note `start`: finger -> MIDI key.
 * Reads ahead until a finger moves to a different key, fingers cross, or a
 * note is out of reach (more than a sixth): the hand shifts there.
 */
export function handPositionAt(notes: SongNote[], start: number, hand: 'R' | 'L' = 'R'): Map<Finger, number> {
  const dir = hand === 'R' ? 1 : -1;
  const pos = new Map<Finger, number>();
  const used = new Set<number>();
  let last: { midi: number; finger: Finger } | undefined;
  for (let i = start; i < notes.length; i++) {
    const n = notes[i];
    if (n.pitch === 'rest' || !n.finger) continue;
    const midi = noteToMidi(n.pitch);
    // A leap wider than the fingers between them can span: the hand jumps.
    if (last && Math.abs(midi - last.midi) > reach(last.finger, n.finger)) break;
    last = { midi, finger: n.finger };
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

/** The four ways a hand leaves its place (see spec 0005). */
export type MoveKind = 'thumb-under' | 'finger-over' | 'stretch' | 'back' | 'shift';

export interface Move {
  kind: MoveKind;
  /** The finger that plays first after the move. */
  finger: Finger;
  /** Towards higher notes (to the right on the keyboard). */
  right: boolean;
  /** Short cue for the screen. */
  label: string;
  /** For a shift: how far the hand moves, in semitones (1 = a finger slides to the next key). */
  semitones?: number;
}

/** Furthest a thumb or little finger reaches past its place: two white keys at most. */
const STRETCH_MAX = 4;

/**
 * Name the move between two hand positions. `from` is the last note played
 * before the move, `to` the first note after it; `before` and `after` are the
 * two positions (finger -> key).
 */
export function classifyMove(
  from: { midi: number; finger: Finger },
  to: { midi: number; finger: Finger },
  before: Map<Finger, number>,
  after: Map<Finger, number>,
  hand: 'R' | 'L' = 'R',
): Move {
  const dir = hand === 'R' ? 1 : -1;
  const f = to.finger;
  const right = to.midi > from.midi;
  // Towards the little finger's side ("outwards" for the hand).
  const outward = (to.midi - from.midi) * dir > 0;
  // Passing under or over only reaches the next key (a step); further is a hand move.
  const step = Math.abs(to.midi - from.midi) <= 2;
  if (f === 1 && from.finger !== 1 && outward && step) return { kind: 'thumb-under', finger: f, right, label: '👍 Thumb under' };
  if (from.finger === 1 && f !== 1 && !outward && to.midi !== from.midi && step) {
    return { kind: 'finger-over', finger: f, right, label: `🤞 Finger ${f} over the thumb` };
  }
  // Fingers in both positions that stay on their keys.
  const common = [...after.keys()].filter((g) => before.has(g));
  const moved = common.filter((g) => before.get(g) !== after.get(g));
  const others = moved.filter((g) => g !== f);
  // The other fingers, from either position (a position only lists the
  // fingers it uses; unlisted fingers are taken to stay where they were).
  const rest = [...before.entries(), ...after.entries()].filter(([g]) => g !== f).map(([, m]) => m);
  if (others.length === 0 && (f === 1 || f === 5) && rest.length) {
    const lo = Math.min(...rest), hi = Math.max(...rest);
    const was = before.get(f) ?? (from.finger === f ? from.midi : undefined);
    // How far past the other fingers a key is (towards this finger's side).
    const past = (m: number) => ((f === 5) === (dir === 1) ? m - hi : lo - m);
    if (was === undefined) {
      if (past(to.midi) > 0 && past(to.midi) <= STRETCH_MAX + 2) return { kind: 'stretch', finger: f, right, label: `↔️ Stretch finger ${f}` };
    } else if (Math.abs(to.midi - was) <= STRETCH_MAX) {
      return past(to.midi) > past(was)
        ? { kind: 'stretch', finger: f, right, label: `↔️ Stretch finger ${f}` }
        : { kind: 'back', finger: f, right, label: `↩️ Finger ${f} back in place` };
    }
  }
  const delta = moved.length ? after.get(moved[0])! - before.get(moved[0])! : to.midi - from.midi;
  const shiftRight = delta === 0 ? right : delta > 0;
  return { kind: 'shift', finger: f, right: shiftRight, semitones: Math.abs(delta), label: shiftRight ? '➡️ Move your hand right' : '⬅️ Move your hand left' };
}

/** Every hand move in a piece: the index of the first note after it, and what kind of move it is. */
export function movesIn(notes: SongNote[], hand: 'R' | 'L' = 'R'): { index: number; move: Move }[] {
  const sections = handPositions(notes, hand);
  const out: { index: number; move: Move }[] = [];
  for (let k = 1; k < sections.length; k++) {
    const to = notes[sections[k].start];
    let i = sections[k].start - 1;
    while (i >= 0 && notes[i].pitch === 'rest') i--;
    const from = notes[i];
    if (!to?.finger || !from?.finger || to.pitch === 'rest') continue;
    out.push({
      index: sections[k].start,
      move: classifyMove({ midi: noteToMidi(from.pitch), finger: from.finger }, { midi: noteToMidi(to.pitch), finger: to.finger }, sections[k - 1].pos, sections[k].pos, hand),
    });
  }
  return out;
}

/**
 * Hand positions as they should be drawn. A section only lists the fingers it
 * uses; when the move into it is a stretch (or coming back from one), the
 * other fingers stay where they were, instead of the whole hand sliding along.
 */
export function shownPositions(notes: SongNote[], hand: 'R' | 'L' = 'R'): PositionSection[] {
  const dir = hand === 'R' ? 1 : -1;
  const moves = new Map(movesIn(notes, hand).map((m) => [m.index, m.move.kind]));
  let before = new Map<Finger, number>();
  return handPositions(notes, hand).map(({ start, pos }) => {
    const kind = moves.get(start);
    // Resting fingers first: neighbours are placed next to them, not next to the stretched one.
    const resting = kind === 'stretch' || kind === 'back'
      ? [...before].filter(([g, m]) => [...pos].every(([f, key]) => f !== g && (g - f) * dir * (m - key) > 0))
      : [];
    const shown = new Map([...resting, ...pos]);
    before = shown;
    return { start, pos: shown };
  });
}

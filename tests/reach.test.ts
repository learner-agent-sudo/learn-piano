import { afterEach, describe, expect, test, vi } from 'vitest';

vi.mock('../src/audio/synth', () => ({ playMidi: vi.fn() }));
vi.mock('../src/ui/score', () => ({ drawSingleNote: vi.fn(async () => {}) }));
import { adviseReach, explainReach, fiveFrom, homeOf, keysOutside, outsideNotes, planReach, REACH_QUIZ, whiteStep, type Next } from '../src/music/reach';
import { movesIn, shownPositions } from '../src/music/handPosition';
import { blackGroup, describeKey, KEY_RULES, keysNamed, LETTERS } from '../src/music/findKeys';
import { parseNotes, type Finger, type Hand } from '../src/music/song';
import { isWhiteKey, noteToMidi } from '../src/music/theory';
import { reachLesson } from '../src/ui/screens/reachLesson';
import { keyExplorer } from '../src/ui/screens/lessons';
import type { Ctx } from '../src/ui/app';

const n = noteToMidi;
const plan = (hand: Hand, tune: string) => {
  const r = planReach(hand, homeOf(hand), tune.split(' ').map(n));
  return `${r.plan} ${r.finger} ${r.pos.get(1)}`;
};

describe('the rule', () => {
  test.each([
    // Right hand from middle C.
    ['R', 'E4 F4', 'stay 3', 'C4'],
    ['R', 'A4 G4', 'stretch 5', 'C4'],
    ['R', 'A4 B4 C5', 'move 3', 'F4'],
    ['R', 'A4 B4 A4', 'move 4', 'E4'],
    ['R', 'B4 G4', 'move 5', 'E4'], // two keys is too far for the little finger
    ['R', 'B4 C5 D5', 'move 3', 'G4'],
    ['R', 'B3 C4', 'stretch 1', 'B3'],
    ['R', 'A3 C4', 'stretch 1', 'A3'], // but not for the thumb
    ['R', 'B3 A3 G3', 'move 3', 'G3'],
    // Left hand from the C below: the thumb is on the other side.
    ['L', 'A3 G3', 'stretch 1', 'A3'],
    ['L', 'B3 G3', 'stretch 1', 'B3'],
    ['L', 'A3 B3 C4', 'move 3', 'C4'],
    ['L', 'B2 C3', 'stretch 5', 'G3'],
    ['L', 'A2 C3', 'move 5', 'E3'],
  ] as [Hand, string, string, string][])('%s hand, %s: %s', (hand, tune, want, thumb) => {
    expect(plan(hand, tune)).toBe(`${want} ${n(thumb)}`);
  });
  test('counting keys', () => {
    expect(whiteStep(n('G4'), 1)).toBe(n('A4'));
    expect(whiteStep(n('C4'), -2)).toBe(n('A3'));
    const home = fiveFrom(homeOf('R'), 'R');
    expect(['B4', 'A4', 'G4', 'C4', 'B3'].map((x) => keysOutside(home, n(x)))).toEqual([2, 1, 0, 0, -1]);
  });
});

const KIND = { stay: undefined, stretch: 'stretch', move: 'shift', 'thumb-under': 'thumb-under', 'finger-over': 'finger-over' };
const cases = (['R', 'L'] as Hand[]).flatMap((hand) => {
  const { up, down } = outsideNotes(hand);
  return [...up, ...down].flatMap((m) => (['back', 'on', 'steps'] as Next[]).map((next) => [hand, m, next] as const));
});
test.each(cases)('advice and demo agree: %s %i %s', (hand, target, next) => {
  const a = adviseReach(hand, target, next);
  expect(movesIn(a.demo, hand)[0]?.move.kind).toBe(KIND[a.plan]);
  // The demo plays the note with the finger the text names, and the hand shown has it there.
  expect(a.demo.some((d) => d.pitch !== 'rest' && n(d.pitch) === target && d.finger === a.finger)).toBe(true);
  expect(a.pos.get(a.finger)).toBe(target);
  expect(a.why).not.toMatch(/undefined|NaN|\b1 keys/);
});

test('quiz tunes cover all three answers for both hands, and their demos agree', () => {
  for (const hand of ['R', 'L'] as Hand[]) {
    const plans = REACH_QUIZ[hand].map((steps) => {
      const a = explainReach(hand, steps.map((s) => whiteStep(homeOf(hand), s)));
      expect(movesIn(a.demo, hand)[0]?.move.kind, `${hand} ${steps}`).toBe(KIND[a.plan]);
      return a.plan;
    });
    for (const p of ['stay', 'stretch', 'move']) expect(plans.filter((x) => x === p).length, `${hand} ${p}`).toBeGreaterThanOrEqual(3);
  }
});

test('in a stretch only the end finger leaves its key', () => {
  const at = (text: string, hand: Hand) => shownPositions(parseNotes(text), hand).map((s) => Object.fromEntries([...s.pos]) as Partial<Record<Finger, number>>);
  const r = at('C4:1:1 E4:1:3 G4:1:5 A4:1:5 G4:1:5 E4:1:3', 'R');
  expect(r[1]).toEqual({ 1: n('C4'), 3: n('E4'), 5: n('A4') });
  expect(r[2]).toEqual({ 1: n('C4'), 3: n('E4'), 5: n('G4') });
  // A real move takes the whole hand along.
  expect(at('C4:1:1 E4:1:3 G4:1:5 A4:1:3 B4:1:4', 'R')[1]).toEqual({ 3: n('A4'), 4: n('B4') });
});

describe('finding keys', () => {
  test('each rule is true on the keyboard', () => {
    const two = blackGroup(2, 60, 71), three = blackGroup(3, 60, 71);
    const at = (l: string) => keysNamed(l, 60, 71)[0];
    expect(at('C')).toBe(two[0] - 1);
    expect(at('D')).toBe(two[0] + 1);
    expect(at('E')).toBe(two[1] + 1);
    expect(at('F')).toBe(three[0] - 1);
    expect(at('G')).toBe(three[0] + 1);
    expect(at('A')).toBe(three[1] + 1);
    expect(at('B')).toBe(three[2] + 1);
    for (const l of LETTERS) expect(KEY_RULES[l].rule).toContain(KEY_RULES[l].group === 2 ? 'TWO' : 'THREE');
  });
  test('black keys get both names', () => {
    expect(describeKey(n('F#4'))).toContain('F♯');
    expect(describeKey(n('F#4'))).toContain('G♭');
    expect(describeKey(60)).toContain('middle C');
    for (let m = 48; m <= 72; m++) expect(describeKey(m).startsWith('A black key')).toBe(!isWhiteKey(m));
  });
  test('tapping a letter lights every key with that name', () => {
    const el = keyExplorer();
    [...el.querySelectorAll('button')].find((b) => b.textContent === 'A')!.click();
    expect([...el.querySelectorAll('.found')].map((k) => Number(k.getAttribute('data-midi')))).toEqual([57, 69]);
    expect(el.textContent).toContain('between the 2nd and the 3rd');
  });
});

afterEach(() => vi.useRealTimers());
test('the lesson answers, and the quiz keeps score', () => {
  const recordQuiz = vi.fn();
  const root = document.createElement('div');
  const stop = reachLesson(root, { store: { recordQuiz }, profile: { id: 'p' } } as unknown as Ctx);
  const press = (text: string) => [...root.querySelectorAll('button')].find((b) => b.textContent!.includes(text))!.click();
  expect(root.querySelector('.ask-answer')!.textContent).toContain('Stretch: little finger (5) reaches A');
  press('goes on to B C');
  expect(root.querySelector('.ask-answer')!.textContent).toContain('thumb on F, finger 3 plays A');
  press('left hand');
  press('comes back to G');
  expect(root.querySelector('.ask-answer')!.textContent).toContain('Stretch: thumb (1) reaches A');
  press('✋ Stay');
  press('✋ Stay'); // a second answer to the same question does not count
  expect(recordQuiz).toHaveBeenCalledTimes(1);
  expect(root.textContent).toContain('/ 1 right');
  press('Next question');
  press('✋ Stay');
  expect(recordQuiz).toHaveBeenCalledTimes(2);
  stop();
});

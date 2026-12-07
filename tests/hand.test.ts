import { expect, test } from 'vitest';
import type { Finger } from '../src/music/song';
import { completePosition, fingerPath, handShape } from '../src/ui/hand';
import { keyboardRange } from '../src/ui/keyboard';
import { isWhiteKey, noteToMidi } from '../src/music/theory';

const whites = Array.from({ length: 40 }, (_, i) => 48 + i).filter(isWhiteKey);
const tipsAt = (xs: number[]) => new Map(xs.map((x, i) => [(i + 1) as Finger, { x, y: 95 }]));

test('fingertips are exactly where they were asked to be', () => {
  const tips = tipsAt([15, 45, 75, 105, 135]);
  const shape = handShape(tips, 'R', 95);
  for (const f of shape.fingers) expect(f.tip).toEqual(tips.get(f.finger));
});

test('right hand: knuckles run left to right, thumb on the left; left hand mirrored', () => {
  const r = handShape(tipsAt([15, 45, 75, 105, 135]), 'R', 95);
  const kx = (s: typeof r, f: number) => s.fingers.find((x) => x.finger === f)!.knuckle.x;
  expect(kx(r, 2)).toBeLessThan(kx(r, 3));
  expect(kx(r, 4)).toBeLessThan(kx(r, 5));
  expect(kx(r, 1)).toBeLessThan(kx(r, 2));
  const l = handShape(tipsAt([135, 105, 75, 45, 15]), 'L', 95);
  expect(kx(l, 2)).toBeGreaterThan(kx(l, 3));
  expect(kx(l, 1)).toBeGreaterThan(kx(l, 2));
  // Knuckles are below the keys (towards the player).
  for (const f of r.fingers) expect(f.knuckle.y).toBeGreaterThan(95 + 40);
});

test('finger outline is a closed path with a rounded tip', () => {
  const d = fingerPath({ x: 0, y: 100 }, { x: 0, y: 0 }, 20);
  expect(d).toMatch(/^M .* A .* Z$/);
});

test('missing fingers are filled in next to known ones', () => {
  const pos = new Map<Finger, number>([[1, noteToMidi('C4')], [4, noteToMidi('G4')], [5, noteToMidi('A4')]]);
  const full = completePosition(pos, 'R', whites);
  expect(full.get(2)).toBe(noteToMidi('D4'));
  expect(full.get(3)).toBe(noteToMidi('F4'));
  const lh = completePosition(new Map<Finger, number>([[5, noteToMidi('C3')]]), 'L', whites);
  expect(lh.get(1)).toBe(noteToMidi('G3'));
});

test('keyboard range covers the notes with room for the hand', () => {
  const [lo, hi] = keyboardRange([60, 67]);
  expect(lo).toBeLessThanOrEqual(53);
  expect(hi).toBeGreaterThanOrEqual(74);
  expect(isWhiteKey(lo) && isWhiteKey(hi)).toBe(true);
  const [clo, chi] = keyboardRange([60, 67], true);
  expect(chi - clo).toBeLessThan(hi - lo);
});

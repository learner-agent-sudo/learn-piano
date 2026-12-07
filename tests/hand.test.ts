import { expect, test } from 'vitest';
import type { Finger } from '../src/music/song';
import { completePosition, drawHand, drawnTip, HAND_IMAGE, placeHand } from '../src/ui/hand';
import { keyboardRange } from '../src/ui/keyboard';
import { isWhiteKey, noteToMidi } from '../src/music/theory';

const whites = Array.from({ length: 40 }, (_, i) => 48 + i).filter(isWhiteKey);
const tipsAt = (xs: number[]) => new Map(xs.map((x, i) => [(i + 1) as Finger, { x, y: 95 }]));

test('picture fingertips land on their keys (five neighbouring white keys)', () => {
  const xs = [15, 45, 75, 105, 135];
  const p = placeHand(tipsAt(xs), 'R');
  for (const f of [1, 2, 3, 4, 5] as Finger[]) {
    // Within a third of a key (30 wide) of the key centre.
    expect(Math.abs(drawnTip(p, f).x - xs[f - 1])).toBeLessThan(10);
    // Somewhere on the key, not above or below it.
    expect(drawnTip(p, f).y).toBeGreaterThan(30);
    expect(drawnTip(p, f).y).toBeLessThan(120);
  }
  expect(p.mirror).toBe(false);
});

test('left hand is the mirrored picture, thumb on the right', () => {
  const xs = [135, 105, 75, 45, 15];
  const p = placeHand(tipsAt(xs), 'L');
  expect(p.mirror).toBe(true);
  for (const f of [1, 2, 3, 4, 5] as Finger[]) expect(Math.abs(drawnTip(p, f).x - xs[f - 1])).toBeLessThan(10);
});

test('a stretched hand gets bigger, but only within limits', () => {
  const small = placeHand(tipsAt([15, 45, 75, 105, 135]), 'R');
  const wide = placeHand(tipsAt([15, 60, 105, 150, 195]), 'R');
  expect(wide.w).toBeGreaterThan(small.w);
  const silly = placeHand(tipsAt([15, 200, 400, 600, 800]), 'R');
  expect(silly.w).toBeLessThan(HAND_IMAGE.w * 0.5);
});

test('drawn hand has the picture and a number badge per finger', () => {
  const tips = tipsAt([15, 45, 75, 105, 135]);
  const g = drawHand(placeHand(tips, 'R'), tips, { active: 3 });
  expect(g.querySelector('image')).not.toBeNull();
  expect(g.querySelectorAll('.tip-number').length).toBe(5);
  expect(g.querySelector('.tip-number.active')!.textContent).toBe('3');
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

test('each drawn hand is named on its wrist', () => {
  const tips = tipsAt([15, 45, 75, 105, 135]);
  expect(drawHand(placeHand(tips, 'R'), tips).querySelector('.hand-name')!.textContent).toBe('Right hand');
  const lt = tipsAt([135, 105, 75, 45, 15]);
  const l = drawHand(placeHand(lt, 'L'), lt);
  expect(l.classList.contains('left')).toBe(true);
  expect(l.querySelector('.hand-name')!.textContent).toBe('Left hand');
});

import { describe, expect, test } from 'vitest';
import { planStage, rangeOfWhites, whitesNeeded } from '../src/ui/stage';
import { LINE_H, lineHeight } from '../src/ui/score';
import { SONGS } from '../src/music/songs';
import { EXERCISES } from '../src/music/exercises';

describe('planStage', () => {
  // Width and height left for music + keyboard, after the header and buttons.
  const screens: [string, number, number][] = [
    ['iPad upright', 804, 950], ['iPad on its side', 1164, 600], ['Mac', 1400, 720],
    ['phone upright', 374, 500], ['phone on its side', 740, 270],
  ];
  test.each(screens)('%s: music and keyboard fit, music is readable', (_n, w, h) => {
    for (const needed of [5, 12, 18]) {
      const p = planStage(w, h, needed);
      expect(p.whites).toBeGreaterThanOrEqual(needed);
      const music = p.lines * LINE_H * p.zoom;
      expect(music + p.kbHeight).toBeLessThanOrEqual(h + 0.5);
      expect(p.zoom).toBeGreaterThanOrEqual(0.8);
    }
  });
  test('upright iPad shows several lines, on its side one', () => {
    expect(planStage(804, 950, 9).lines).toBeGreaterThanOrEqual(2);
    expect(planStage(1164, 600, 9).lines).toBe(1);
  });
  test('the keyboard is much taller than the old 230-240 px on an iPad', () => {
    expect(planStage(1164, 600, 9).kbHeight).toBeGreaterThan(380);
    expect(planStage(804, 950, 9).kbHeight).toBeGreaterThan(440);
  });
});

describe('rangeOfWhites', () => {
  test('centres the keys and has the asked number of white keys', () => {
    const [lo, hi] = rangeOfWhites([60, 67], 11);
    expect([lo, hi]).toEqual([55, 72]);
    expect(whitesNeeded([lo, hi])).toBe(11);
  });
  test('black keys at the edge get the white key beside them', () => {
    expect(rangeOfWhites([61, 66], 5)).toEqual([60, 67]);
  });
  test('never leaves the piano', () => {
    expect(rangeOfWhites([21, 24], 12)[0]).toBe(21);
    expect(rangeOfWhites([105, 108], 12)[1]).toBe(108);
  });
});

test('lines are taller only when notes go far above the staff', () => {
  const song = (id: string) => SONGS.concat(EXERCISES).find((s) => s.id === id)!;
  expect(lineHeight(song('ode-to-joy'))).toBe(LINE_H);
  expect(lineHeight(song('ex-hanon1-lh'))).toBeGreaterThan(LINE_H);
});

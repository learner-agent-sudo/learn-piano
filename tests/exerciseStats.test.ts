import { expect, test } from 'vitest';
import { exerciseComments, exerciseStats, type Hit } from '../src/practice/exerciseStats';

const run = (vels: number[], gaps: number[], fingers = [1, 2, 3, 4, 5]): Hit[] => {
  let t = 0;
  return vels.map((v, i) => {
    t += gaps[i % gaps.length];
    return { index: i, time: t, velocity: v, finger: fingers[i % fingers.length], beats: 1 };
  });
};

test('even, steady playing scores high', () => {
  const s = exerciseStats(run([0.6, 0.6, 0.61, 0.59, 0.6, 0.6, 0.6, 0.6], [1000]));
  expect(s.evenness).toBeGreaterThan(0.95);
  expect(s.steadiness).toBeGreaterThan(0.95);
  expect(s.playedTempo).toBe(60);
});

test('finds the weakest finger', () => {
  const s = exerciseStats(run([0.7, 0.7, 0.7, 0.3, 0.7, 0.7, 0.7, 0.7, 0.3, 0.7], [500]));
  expect(s.weakestFinger).toBe(4);
  expect(s.evenness!).toBeLessThan(0.8);
  expect(exerciseComments(s, 120, 'midi').join(' ')).toMatch(/ring \(4\)/);
});

test('uneven timing lowers steadiness and tempo is reported', () => {
  const s = exerciseStats(run([0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5], [400, 900]));
  expect(s.steadiness!).toBeLessThan(0.7);
  const c = exerciseComments(s, 50, 'mic').join(' ');
  expect(c).toMatch(/faster than the metronome/);
  expect(c).toMatch(/rough/);
});

test('no velocity: no evenness, and a hint for MIDI', () => {
  const hits = run([0, 0, 0, 0, 0], [500]);
  const s = exerciseStats(hits);
  expect(s.evenness).toBeUndefined();
  expect(exerciseComments(s, 120, 'midi').join(' ')).toMatch(/fixed/);
});

test('beats normalise timing for longer notes', () => {
  const hits: Hit[] = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ index: i, time: i * 1000, beats: 2 }));
  expect(exerciseStats(hits).playedTempo).toBe(120);
});

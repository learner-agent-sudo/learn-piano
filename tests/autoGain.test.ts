import { expect, test } from 'vitest';
import { AutoGain, NOISE_TARGET } from '../src/audio/autoGain';

test('a quiet microphone is boosted so its notes pass the thresholds', () => {
  const g = new AutoGain(50);
  // iPad-like: background noise 0.0002, a played note 0.0022.
  for (let i = 0; i < 40; i++) g.push(0.0002);
  const gain = g.push(0.0022);
  expect(gain).toBeCloseTo(NOISE_TARGET / 0.0002, 5);
  expect(0.0022 * gain).toBeGreaterThan(0.01); // NoteTracker's minimum level
});

test('a loud microphone is left alone', () => {
  const g = new AutoGain(50);
  for (let i = 0; i < 40; i++) g.push(0.004);
  expect(g.push(0.1)).toBe(1);
});

test('boost is limited, even in digital silence', () => {
  const g = new AutoGain(50);
  for (let i = 0; i < 10; i++) g.push(0);
  expect(g.push(0)).toBe(30);
});

test('noise floor follows the quietest recent frame', () => {
  const g = new AutoGain(3);
  [0.001, 0.05, 0.05, 0.05].forEach((l) => g.push(l));
  // 0.001 has left the window.
  expect(g.floor()).toBe(0.05);
});

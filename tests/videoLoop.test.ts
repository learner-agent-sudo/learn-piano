import { expect, test } from 'vitest';
import { VideoLoop, validLoop } from '../src/practice/videoLoop';

test('plays the section the chosen number of times, then stops', () => {
  const loop = new VideoLoop({ a: 10, b: 20, times: 3 });
  expect(loop.restart()).toBe(10);
  expect(loop.update(15)).toEqual({ kind: 'none' });
  expect(loop.label()).toBe('Repeat 1 of 3');
  expect(loop.update(20.1)).toEqual({ kind: 'seek', to: 10, repeat: 2 });
  expect(loop.update(12)).toEqual({ kind: 'none' });
  expect(loop.update(20.2)).toEqual({ kind: 'seek', to: 10, repeat: 3 });
  expect(loop.label()).toBe('Repeat 3 of 3');
  expect(loop.update(20.05)).toEqual({ kind: 'done' });
});

test('until stopped keeps going', () => {
  const loop = new VideoLoop({ a: 0, b: 5, times: 0 });
  for (let i = 2; i <= 20; i++) expect(loop.update(5)).toEqual({ kind: 'seek', to: 0, repeat: i });
  expect(loop.label()).toBe('Repeat 20 (until you stop)');
});

test('dragging back before A does not count a repeat', () => {
  const loop = new VideoLoop({ a: 30, b: 40, times: 2 });
  expect(loop.update(5)).toEqual({ kind: 'none' });
  expect(loop.repeat).toBe(1);
});

test('a section must be at least a second long', () => {
  expect(validLoop(10, 20)).toBe(true);
  expect(validLoop(10, 10.5)).toBe(false);
  expect(validLoop(20, 10)).toBe(false);
  expect(validLoop(-1, 10)).toBe(false);
  expect(validLoop(NaN, 10)).toBe(false);
});

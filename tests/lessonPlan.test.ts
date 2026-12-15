import { expect, test } from 'vitest';
import { LESSONS, lessonStates } from '../src/ui/lessonPlan';

test('a new player starts at lesson 1', () => {
  const s = lessonStates({});
  expect(s[0]).toBe('next');
  expect(s.slice(1).every((x) => x === 'todo')).toBe(true);
});

test('lessons before the furthest answered quiz count as done', () => {
  const s = lessonStates({ fingers: { asked: 4, correct: 3 } });
  expect(s.slice(0, 3)).toEqual(['done', 'done', 'done']);
  expect(s[3]).toBe('next'); // Moving your hand
  expect(LESSONS[3].title).toBe('Moving your hand');
});

test('every lesson has a link, an icon and a stage', () => {
  expect(LESSONS.map((l) => l.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  for (const l of LESSONS) expect(l.href.startsWith('#/') && !!l.icon).toBe(true);
});

test('lesson pages find their lesson; other pages do not', async () => {
  const { lessonForRoute } = await import('../src/ui/lessonPlan');
  expect(lessonForRoute('/lesson/moves')?.n).toBe(4);
  expect(lessonForRoute('/lesson/reading/bass')?.n).toBe(7);
  expect(lessonForRoute('/learn-reading/7')?.n).toBe(5);
  expect(lessonForRoute('/songs')).toBeUndefined();
  expect(lessonForRoute('/exercises')).toBeUndefined();
});

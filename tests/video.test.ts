// @vitest-environment jsdom
import { expect, test } from 'vitest';
import { RESUME_LEAD, resumePoint } from '../src/ui/screens/video';
import { progressText } from '../src/ui/screens/videos';
import { playerErrorText } from '../src/ui/youtubePlayer';

test('resume a little before where you stopped', () => {
  expect(resumePoint({ lastTime: 754, duration: 1500 })).toBe(754 - RESUME_LEAD);
  expect(resumePoint({ lastTime: 1, duration: 1500 })).toBe(0);
  expect(resumePoint({ lastTime: 1498, duration: 1500 })).toBe(0); // finished: start again
  expect(resumePoint({ lastTime: 100 })).toBe(97); // length not known yet
});

test('progress text on the list', () => {
  const base = { id: 'x', title: 't', addedAt: 0, markers: [] };
  expect(progressText({ ...base, lastTime: 0 })).toBe('Not started');
  expect(progressText({ ...base, lastTime: 754, duration: 1510 })).toBe('Stopped at 12:34 of 25:10');
});

test('player errors are explained', () => {
  expect(playerErrorText(150)).toMatch(/doesn’t allow/);
  expect(playerErrorText(100)).toMatch(/can’t be found/);
});

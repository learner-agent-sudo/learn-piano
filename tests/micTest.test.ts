import { expect, test } from 'vitest';
import { micTestPanel } from '../src/ui/micTest';

test('mic test shows a report with the app version, even when audio is missing', () => {
  const { el } = micTestPanel();
  // jsdom has no Web Audio: the panel must say so instead of crashing.
  (el.querySelector('button.primary') as HTMLButtonElement).click();
  const report = el.querySelector('textarea')!.value;
  expect(report).toContain('App version: ');
  expect(report).toContain('AudioContext failed');
});

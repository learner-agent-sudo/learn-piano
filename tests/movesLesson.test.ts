import { afterEach, expect, test, vi } from 'vitest';

vi.mock('../src/audio/synth', () => ({ playMidi: vi.fn() }));
import { MOVE_DEMOS, movesLesson, playDemo } from '../src/ui/screens/movesLesson';
import { Keyboard } from '../src/ui/keyboard';
import { parseNotes } from '../src/music/song';

afterEach(() => vi.useRealTimers());

test('the lesson shows the four moves, each with a keyboard and a demo button', () => {
  const root = document.createElement('div');
  const stop = movesLesson(root);
  expect(root.querySelectorAll('.move-card')).toHaveLength(4);
  expect(root.querySelectorAll('.move-card svg.keyboard')).toHaveLength(4);
  expect([...root.querySelectorAll('.move-card button')].every((b) => b.textContent!.includes('Show me'))).toBe(true);
  stop();
});

test.each([
  [0, '➡️ Move your hand right'],
  [1, '↔️ Stretch finger 5'],
  [2, '👍 Thumb under'],
  [3, '🤞 Finger 3 over the thumb'],
])('demo %i names its move while playing', (i, label) => {
  vi.useFakeTimers();
  const d = MOVE_DEMOS[i];
  const said: string[] = [];
  const done = vi.fn();
  playDemo(new Keyboard(48, 76, { hands: true }), parseNotes(d.notes), d.hand, (s) => said.push(s), done);
  vi.runAllTimers();
  expect(said[0]).toBe('✋ Start here');
  expect(said).toContain(label);
  expect(done).toHaveBeenCalled();
});

import { describe, expect, test } from 'vitest';
import { parseNotes, splitIntoBars } from '../src/music/song';
import { RHYTHM_ITEMS } from '../src/ui/screens/lessons';
import { STEPS } from '../src/ui/screens/readingCourse';

describe.each(STEPS.map((s, i) => [i + 1, s] as const))('reading step %i', (_n, step) => {
  test('example bars are full and the answer exists', () => {
    if (step.example) {
      const per = step.example.beatsPerBar ?? 4;
      for (const bar of splitIntoBars(parseNotes(step.example.notes), per)) {
        expect(bar.reduce((a, n) => a + n.beats, 0)).toBeCloseTo(per);
      }
    }
    expect(step.question.options[step.question.answer]).toBeDefined();
  });
});

test('rhythm quiz items use supported lengths', () => {
  for (const r of RHYTHM_ITEMS) expect([0.5, 1, 1.5, 2, 3, 4]).toContain(r.beats);
});

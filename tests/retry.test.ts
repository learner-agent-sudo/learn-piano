import { describe, expect, it } from 'vitest';
import { RestartWatcher } from '../src/practice/retry';

describe('RestartWatcher', () => {
  const E = 64, F = 65, G = 67;
  it('spots the first two notes played as mistakes', () => {
    const w = new RestartWatcher(E, F);
    expect(w.wrong(E, 5)).toBe(false);
    expect(w.wrong(F, 5)).toBe(true);
  });
  it('handles a song that starts with a repeated note', () => {
    const w = new RestartWatcher(E, E);
    expect(w.wrong(E, 4)).toBe(false);
    expect(w.wrong(E, 4)).toBe(true);
  });
  it('a correct note or another wrong note in between cancels it', () => {
    const w = new RestartWatcher(E, F);
    w.wrong(E, 5); w.correct();
    expect(w.wrong(F, 6)).toBe(false);
    w.wrong(E, 6); w.wrong(G, 6);
    expect(w.wrong(F, 6)).toBe(false);
  });
  it('does nothing near the start of the song', () => {
    const w = new RestartWatcher(E, F);
    w.wrong(E, 1);
    expect(w.wrong(F, 1)).toBe(false);
  });
  it('needs a second note', () => {
    const w = new RestartWatcher(E, undefined);
    w.wrong(E, 3);
    expect(w.wrong(E, 3)).toBe(false);
  });
});

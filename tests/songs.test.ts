import { describe, expect, test } from 'vitest';
import { parseNotes, splitIntoBars } from '../src/music/song';
import { SONGS } from '../src/music/songs';
import { noteToMidi } from '../src/music/theory';

describe('song format', () => {
  test('parses tokens', () => {
    expect(parseNotes('C4:1:1 | rest:0.5 D4:2')).toEqual([
      { pitch: 'C4', beats: 1, finger: 1 },
      { pitch: 'rest', beats: 0.5 },
      { pitch: 'D4', beats: 2 },
    ]);
    expect(() => parseNotes('C4:1:6')).toThrow();
    expect(() => parseNotes('C4')).toThrow();
  });
  test('rejects notes across bar lines', () => {
    expect(() => splitIntoBars(parseNotes('C4:3 D4:2'), 4)).toThrow();
  });
});

describe.each(SONGS.map((s) => [s.id, s] as const))('song %s', (_id, song) => {
  test('every bar is full', () => {
    const bars = splitIntoBars(song.notes, song.beatsPerBar);
    for (const bar of bars) {
      expect(bar.reduce((a, n) => a + n.beats, 0)).toBeCloseTo(song.beatsPerBar);
    }
  });
  test('pitches are valid and every note has a finger', () => {
    for (const n of song.notes) {
      if (n.pitch === 'rest') continue;
      expect(() => noteToMidi(n.pitch)).not.toThrow();
      expect(n.finger).toBeDefined();
    }
  });
  test('ids are unique', () => {
    expect(SONGS.filter((s) => s.id === song.id)).toHaveLength(1);
  });
});

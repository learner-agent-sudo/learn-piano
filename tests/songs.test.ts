import { describe, expect, test } from 'vitest';
import { parseNotes, splitIntoBars } from '../src/music/song';
import { EXERCISES } from '../src/music/exercises';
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

describe.each([...SONGS, ...EXERCISES].map((s) => [s.id, s] as const))('song %s', (_id, song) => {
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
    expect([...SONGS, ...EXERCISES].filter((s) => s.id === song.id)).toHaveLength(1);
  });
});

test('library has at least 20 songs and notes stay in C3..C6', () => {
  expect(SONGS.length).toBeGreaterThanOrEqual(20);
  for (const song of SONGS) {
    for (const n of song.notes) {
      if (n.pitch === 'rest') continue;
      const midi = noteToMidi(n.pitch);
      expect(midi).toBeGreaterThanOrEqual(48);
      expect(midi).toBeLessThanOrEqual(84);
    }
  }
});

test('Hanon No. 1 right hand pattern', () => {
  const h = EXERCISES.find((e) => e.id === 'ex-hanon1-rh')!;
  expect(h.notes.slice(0, 8).map((n) => n.pitch).join(' ')).toBe('C4 E4 F4 G4 A4 G4 F4 E4');
  expect(h.notes.slice(8, 16).map((n) => n.pitch).join(' ')).toBe('D4 F4 G4 A4 B4 A4 G4 F4');
  expect(h.notes.slice(0, 8).map((n) => n.finger).join('')).toBe('12345432');
});

import { handPositions } from '../src/music/handPosition';
describe.each([...SONGS, ...EXERCISES].map((s) => [s.id, s] as const))('fingering %s', (_id, song) => {
  test('in every hand position, finger order follows pitch order', () => {
    for (const sec of handPositions(song.notes, song.hand)) {
      const byFinger = [...sec.pos.entries()].sort((a, b) => a[0] - b[0]).map(([, m]) => m);
      const ordered = song.hand === 'R' ? byFinger : [...byFinger].reverse();
      for (let i = 1; i < ordered.length; i++) expect(ordered[i], `section at note ${sec.start}`).toBeGreaterThan(ordered[i - 1]);
      // A hand spans at most about an octave (thumb to little finger).
      expect(Math.max(...byFinger) - Math.min(...byFinger)).toBeLessThanOrEqual(12);
    }
  });
});

import { leftHandCopy } from '../src/music/songs';
import { timeSignatureOf } from '../src/music/song';
test('left-hand copies are an octave lower with mirrored fingers', () => {
  const rh = SONGS.find((s) => s.id === 'saints')!;
  const lh = SONGS.find((s) => s.id === 'saints-lh')!;
  expect(lh).toEqual(leftHandCopy(rh));
  expect(lh.hand).toBe('L');
  const firstR = rh.notes.find((n) => n.pitch !== 'rest')!, firstL = lh.notes.find((n) => n.pitch !== 'rest')!;
  expect(noteToMidi(firstL.pitch)).toBe(noteToMidi(firstR.pitch) - 12);
  expect(firstL.finger).toBe(6 - firstR.finger!);
  expect(SONGS.find((s) => s.id === 'jingle-bells-lh')!.title).toBe('Jingle Bells (chorus, left hand)');
  expect(lh.title).toBe('When the Saints Go Marching In (left hand)');
});

test('a time signature, when given, matches the bar length', () => {
  for (const s of [...SONGS, ...EXERCISES]) {
    const [top, bottom] = timeSignatureOf(s);
    expect(top * 4 / bottom, s.id).toBeCloseTo(s.beatsPerBar);
  }
  expect(timeSignatureOf(SONGS.find((s) => s.id === 'fur-elise')!)).toEqual([3, 8]);
});

import { MORE_SONGS } from '../src/music/moreSongs';
import { movesIn } from '../src/music/handPosition';
test('the new easy songs stay in one hand position', () => {
  const easy = MORE_SONGS.filter((s) => s.level === 1);
  expect(easy.length).toBeGreaterThanOrEqual(4);
  for (const s of easy) expect(movesIn(s.notes, s.hand), s.id).toHaveLength(0);
});

test('every new song has a tip, and a left-hand copy exists for the C-position ones', () => {
  for (const s of MORE_SONGS) expect(s.tip, s.id).toBeTruthy();
  for (const id of ['aunt-rhody', 'cuckoo', 'new-world-largo', 'spring']) expect(SONGS.some((s) => s.id === `${id}-lh`), id).toBe(true);
});

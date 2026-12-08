import { EXERCISES } from '../src/music/exercises';
import { expect, test } from 'vitest';
import { describePosition, handPositionAt, handPositions, sectionAt } from '../src/music/handPosition';
import { parseNotes } from '../src/music/song';
import { findSong } from '../src/music/songs';
import { noteToMidi } from '../src/music/theory';

test('C position from Mary Had a Little Lamb', () => {
  const pos = handPositionAt(findSong('mary-lamb')!.notes, 0);
  expect(pos.get(1)).toBe(noteToMidi('C4'));
  expect(pos.get(5)).toBe(noteToMidi('G4'));
  expect(describePosition(pos, 'R')).toMatch(/^Right hand: thumb \(1\) on C4 \(middle C\), finger 2 on D4/);
});

test('stops at a hand shift', () => {
  // G with 4 then A with 5, then F with 4: finger 4 moves, so the position ends.
  const notes = parseNotes('C4:1:1 G4:1:4 A4:1:5 F4:1:4');
  const pos = handPositionAt(notes, 0);
  expect([...pos.entries()]).toEqual([[1, 60], [4, 67], [5, 69]]);
  expect(handPositionAt(notes, 3).get(4)).toBe(65);
});

test('left hand position', () => {
  const pos = handPositionAt(findSong('lh-five-finger')!.notes, 0, 'L');
  expect(pos.get(5)).toBe(noteToMidi('C3'));
  expect(pos.get(1)).toBe(noteToMidi('G3'));
});

test('thumb-under scale fingering splits into two positions', () => {
  const notes = parseNotes('C4:1:1 D4:1:2 E4:1:3 F4:1:1 G4:1:2');
  expect(handPositionAt(notes, 0).size).toBe(3);
  expect(handPositionAt(notes, 3).get(1)).toBe(65);
});




test('finger taps are one hand position', () => {
  const s = handPositions(EXERCISES.find((e) => e.id === 'ex-taps-rh')!.notes, 'R');
  expect(s).toHaveLength(1);
  expect(s[0].pos.size).toBe(5);
});

test('sections for the thumb-under scale and Twinkle', () => {
  const scale = handPositions(EXERCISES.find((e) => e.id === 'ex-scale-c-rh')!.notes);
  expect(scale.map((x) => x.start)).toEqual([0, 3, 12]);
  const tw = handPositions(findSong('twinkle')!.notes);
  expect(sectionAt(tw, 0)!.pos.get(5)).toBe(noteToMidi('A4'));
  expect(sectionAt(tw, 7)!.pos.get(4)).toBe(noteToMidi('F4'));
});

test('Hanon moves one key per bar', () => {
  const s = handPositions(EXERCISES.find((e) => e.id === 'ex-hanon1-rh')!.notes);
  expect(s.map((x) => x.start)).toEqual([0, 8, 16, 24, 32]);
});

test('a finger crossing starts a new position', () => {
  const notes = parseNotes('C4:1:1 B3:1:2 A3:1:1');
  expect(handPositions(notes, 'R').map((x) => x.start)).toEqual([0, 1]);
});

test('a note out of reach (more than a sixth) starts a new position', () => {
  // Thumb on E4, then finger 3 on D5 and 5 on F5: too wide for one hand.
  const notes = parseNotes('E4:1:1 D5:1:3 F5:1:5 D5:1:3');
  const secs = handPositions(notes, 'R');
  expect(secs.map((s) => s.start)).toEqual([0, 1]);
});

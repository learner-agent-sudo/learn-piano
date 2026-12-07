import { describe, expect, test } from 'vitest';
import { freqToNearestMidi, isWhiteKey, midiToFreq, midiToNote, noteToMidi, toVexKey } from '../src/music/theory';

describe('theory', () => {
  test('note names and MIDI numbers', () => {
    expect(noteToMidi('C4')).toBe(60);
    expect(noteToMidi('A4')).toBe(69);
    expect(noteToMidi('F#3')).toBe(54);
    expect(noteToMidi('Bb2')).toBe(46);
    expect(midiToNote(61)).toBe('C#4');
    expect(midiToNote(21)).toBe('A0');
    expect(() => noteToMidi('H2')).toThrow();
  });
  test('frequencies', () => {
    expect(midiToFreq(69)).toBeCloseTo(440);
    expect(midiToFreq(60)).toBeCloseTo(261.63, 1);
    expect(freqToNearestMidi(261.63)).toEqual({ midi: 60, cents: 0 });
    expect(freqToNearestMidi(450).midi).toBe(69);
    expect(freqToNearestMidi(450).cents).toBe(39);
  });
  test('keys', () => {
    expect(isWhiteKey(60)).toBe(true);
    expect(isWhiteKey(61)).toBe(false);
    expect(toVexKey('C#4')).toBe('c#/4');
  });
});

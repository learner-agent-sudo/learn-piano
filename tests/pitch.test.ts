import { describe, expect, test } from 'vitest';
import { parseMidiMessage } from '../src/audio/input';
import { NoteTracker } from '../src/audio/noteTracker';
import { detectPitch } from '../src/audio/yin';
import { freqToNearestMidi, midiToFreq, noteToMidi } from '../src/music/theory';

const SR = 44100;

function tone(freq: number, harmonics = [1], n = 2048, noise = 0): Float32Array {
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let v = 0;
    harmonics.forEach((amp, k) => (v += amp * Math.sin((2 * Math.PI * freq * (k + 1) * i) / SR)));
    buf[i] = v * 0.3 + (Math.random() * 2 - 1) * noise;
  }
  return buf;
}

describe('YIN pitch detection', () => {
  test.each(['A2', 'C3', 'G3', 'C4', 'E4', 'A4', 'C5', 'G5', 'C6'])('pure tone %s', (name) => {
    const midi = noteToMidi(name);
    const p = detectPitch(tone(midiToFreq(midi)), { sampleRate: SR });
    expect(p).not.toBeNull();
    expect(freqToNearestMidi(p!.freq).midi).toBe(midi);
  });

  test.each(['C3', 'C4', 'E4', 'G4', 'A4'])('piano-like tone with harmonics %s', (name) => {
    const midi = noteToMidi(name);
    const p = detectPitch(tone(midiToFreq(midi), [1, 0.6, 0.4, 0.25, 0.15, 0.1], 2048, 0.02), { sampleRate: SR });
    expect(p).not.toBeNull();
    expect(freqToNearestMidi(p!.freq).midi).toBe(midi);
  });

  test('silence and noise give no pitch', () => {
    expect(detectPitch(new Float32Array(2048), { sampleRate: SR })).toBeNull();
    const noise = new Float32Array(2048).map(() => Math.random() * 2 - 1);
    expect(detectPitch(noise, { sampleRate: SR })).toBeNull();
  });
});

describe('NoteTracker', () => {
  const feed = (t: NoteTracker, frames: [number | null, number][]) =>
    frames.map(([midi, level]) => t.push({ midi, level })).filter((x) => x !== null);

  test('needs a stable pitch before firing, fires once per held note', () => {
    const t = new NoteTracker({ stableFrames: 3 });
    expect(feed(t, [[60, 0.2], [60, 0.18], [60, 0.17], [60, 0.15], [60, 0.12]])).toEqual([60]);
  });

  test('a pitch change is a new note', () => {
    const t = new NoteTracker({ stableFrames: 2 });
    expect(feed(t, [[60, 0.2], [60, 0.2], [62, 0.2], [62, 0.2]])).toEqual([60, 62]);
  });

  test('ignores a one-frame glitch', () => {
    const t = new NoteTracker({ stableFrames: 3 });
    expect(feed(t, [[60, 0.2], [72, 0.2], [60, 0.2], [60, 0.2]])).toEqual([]);
  });

  test('repeated note via a new attack without silence', () => {
    const t = new NoteTracker({ stableFrames: 2 });
    const out = feed(t, [
      [64, 0.3], [64, 0.25], [64, 0.15], [64, 0.08],
      [64, 0.3], [64, 0.28],
    ]);
    expect(out).toEqual([64, 64]);
  });

  test('repeated note with silence between', () => {
    const t = new NoteTracker({ stableFrames: 2 });
    const out = feed(t, [[64, 0.3], [64, 0.3], [null, 0.001], [64, 0.3], [64, 0.3]]);
    expect(out).toEqual([64, 64]);
  });

  test('quiet frames are ignored', () => {
    const t = new NoteTracker({ stableFrames: 2, minLevel: 0.05 });
    expect(feed(t, [[60, 0.01], [60, 0.01], [60, 0.01]])).toEqual([]);
  });
});

describe('MIDI messages', () => {
  test('note on / off', () => {
    expect(parseMidiMessage(new Uint8Array([0x90, 60, 100]))).toBe(60);
    expect(parseMidiMessage(new Uint8Array([0x93, 64, 1]))).toBe(64);
    expect(parseMidiMessage(new Uint8Array([0x90, 60, 0]))).toBeNull();
    expect(parseMidiMessage(new Uint8Array([0x80, 60, 64]))).toBeNull();
    expect(parseMidiMessage(new Uint8Array([0xfe]))).toBeNull();
  });
});

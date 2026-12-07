import { describe, expect, test } from 'vitest';
import { parseNotes, type Song } from '../src/music/song';
import { noteToMidi } from '../src/music/theory';
import { PracticeSession } from '../src/practice/engine';

const song: Song = {
  id: 't', title: 'T', composer: 'x', level: 1, hand: 'R', clef: 'treble', beatsPerBar: 4, tempo: 60,
  notes: parseNotes('E4:1:3 D4:1:2 C4:2:1 | rest:1 E4:1:3 E4:2:3'),
};
const m = noteToMidi;

describe('PracticeSession', () => {
  test('perfect run', () => {
    const s = new PracticeSession(song);
    expect(s.notes).toHaveLength(5);
    expect(s.barOf).toEqual([1, 1, 1, 2, 2]);
    let t = 0;
    for (const n of ['E4', 'D4', 'C4', 'E4']) expect(s.input(m(n), (t += 1000))).toBe('correct');
    expect(s.input(m('E4'), (t += 1000))).toBe('done');
    const r = s.result();
    expect(r.accuracy).toBe(1);
    expect(r.comments[0]).toMatch(/Perfect/);
  });

  test('wrong notes wait and are counted', () => {
    const s = new PracticeSession(song);
    expect(s.input(m('F4'), 0)).toBe('wrong');
    expect(s.position).toBe(0);
    expect(s.input(m('E4'), 1000)).toBe('correct');
    s.input(m('E4'), 5000); // wrong (not an echo: too late)
    s.input(m('D4'), 6000);
    s.input(m('D4'), 6100); // echo of the D just played: ignored as C4 expected
    expect(s.mistakes).toHaveLength(2);
    const r = s.result();
    expect(r.firstTry).toBe(0);
    expect(r.comments.join(' ')).toMatch(/Bars to practise: 1/);
  });

  test('echo of the previous note is ignored', () => {
    const s = new PracticeSession(song);
    s.input(m('E4'), 0);
    expect(s.input(m('E4'), 200)).toBe('ignored');
    expect(s.mistakes).toHaveLength(0);
  });

  test('comments spot a repeated confusion and the octave', () => {
    const s = new PracticeSession(song);
    s.input(m('E5'), 0);
    s.input(m('E5'), 1);
    expect(s.result().comments.join(' ')).toMatch(/E5 instead of E4 \(the same note in another octave\)/);
    expect(s.result().comments.join(' ')).toMatch(/finger 3/);
  });
});

test('records hits with time and velocity', () => {
  const s = new PracticeSession(song);
  s.input(m('E4'), 100, 0.5);
  s.input(m('C4'), 500, 0.9); // wrong
  s.input(m('D4'), 900, 0.7);
  expect(s.hits).toEqual([
    { index: 0, time: 100, velocity: 0.5, finger: 3, beats: 1 },
    { index: 1, time: 900, velocity: 0.7, finger: 2, beats: 1 },
  ]);
});

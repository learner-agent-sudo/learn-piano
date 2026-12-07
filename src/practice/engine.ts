// "Wait mode" practice: the app waits on each note until the right key is
// played, counting mistakes. Rhythm is not scored in stage 1.
import type { Song, SongNote } from '../music/song';
import { midiToNote, noteToMidi } from '../music/theory';
import type { Hit } from './exerciseStats';

export interface Mistake {
  /** Index into the playable notes. */
  index: number;
  expected: string;
  played: string;
}

export interface PracticeResult {
  total: number;
  /** Notes played right on the first try. */
  firstTry: number;
  accuracy: number;
  mistakes: Mistake[];
  comments: string[];
}

export type InputOutcome = 'correct' | 'wrong' | 'ignored' | 'done';

/** A mic often still hears the last note ringing; ignore it for this long. */
const ECHO_MS = 700;

export class PracticeSession {
  readonly notes: SongNote[];
  readonly barOf: number[];
  private pos = 0;
  private missedHere = false;
  private firstTry = 0;
  private lastCorrectAt = -Infinity;
  readonly mistakes: Mistake[] = [];
  /** Correct notes with their time and strength, for exercise feedback. */
  readonly hits: Hit[] = [];

  constructor(readonly song: Song) {
    this.notes = [];
    this.barOf = [];
    let beats = 0;
    for (const n of song.notes) {
      if (n.pitch !== 'rest') {
        this.notes.push(n);
        this.barOf.push(Math.floor(beats / song.beatsPerBar + 1e-9) + 1);
      }
      beats += n.beats;
    }
  }

  get position(): number {
    return this.pos;
  }

  get finished(): boolean {
    return this.pos >= this.notes.length;
  }

  get expected(): SongNote | undefined {
    return this.notes[this.pos];
  }

  input(midi: number, now = Date.now(), velocity?: number): InputOutcome {
    if (this.finished) return 'done';
    const note = this.notes[this.pos];
    const want = noteToMidi(note.pitch);
    if (midi === want) {
      this.hits.push({ index: this.pos, time: now, velocity, finger: note.finger, beats: note.beats });
      if (!this.missedHere) this.firstTry++;
      this.missedHere = false;
      this.pos++;
      this.lastCorrectAt = now;
      return this.finished ? 'done' : 'correct';
    }
    const prev = this.pos > 0 ? noteToMidi(this.notes[this.pos - 1].pitch) : null;
    if (midi === prev && now - this.lastCorrectAt < ECHO_MS) return 'ignored';
    this.missedHere = true;
    this.mistakes.push({ index: this.pos, expected: this.notes[this.pos].pitch, played: midiToNote(midi) });
    return 'wrong';
  }

  result(): PracticeResult {
    const total = this.notes.length;
    const accuracy = total ? this.firstTry / total : 0;
    return { total, firstTry: this.firstTry, accuracy, mistakes: [...this.mistakes], comments: makeComments(this, accuracy) };
  }
}

function makeComments(s: PracticeSession, accuracy: number): string[] {
  const out: string[] = [];
  const pct = Math.round(accuracy * 100);
  if (accuracy === 1) out.push('Perfect! Every note right on the first try. Try the next song, or play this one without looking at your hands.');
  else if (accuracy >= 0.85) out.push(`Great work: ${pct}% of notes right first time.`);
  else if (accuracy >= 0.6) out.push(`Good effort: ${pct}% right first time. Practise the tricky bars slowly.`);
  else out.push(`${pct}% right first time. Go slowly and say each note name out loud as you play it.`);

  // Which notes went wrong most often, and with what.
  const byNote = new Map<number, Mistake[]>();
  for (const m of s.mistakes) byNote.set(m.index, [...(byNote.get(m.index) ?? []), m]);
  const bars = [...new Set([...byNote.keys()].map((i) => s.barOf[i]))].sort((a, b) => a - b);
  if (bars.length) out.push(`Bars to practise: ${bars.slice(0, 5).join(', ')}${bars.length > 5 ? '…' : ''}.`);

  const confusions = new Map<string, number>();
  for (const m of s.mistakes) {
    const key = `${m.expected}→${m.played}`;
    confusions.set(key, (confusions.get(key) ?? 0) + 1);
  }
  const top = [...confusions.entries()].sort((a, b) => b[1] - a[1])[0];
  if (top && top[1] >= 2) {
    const [exp, played] = top[0].split('→');
    const diff = noteToMidi(played) - noteToMidi(exp);
    const where = Math.abs(diff) === 12 ? 'the same note in another octave' : diff > 0 ? 'a key too high' : 'a key too low';
    out.push(`You often played ${played} instead of ${exp} (${where}).`);
  }

  // A finger hint for the first mistaken note.
  const first = s.mistakes[0];
  const fingerNote = first ? s.notes[first.index] : undefined;
  if (fingerNote?.finger) out.push(`Tip: play ${fingerNote.pitch} with finger ${fingerNote.finger}, and keep your hand in position.`);
  return out;
}

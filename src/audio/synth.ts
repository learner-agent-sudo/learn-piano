// A soft piano-like tone so learners can hear a note or a whole song.
import { midiToFreq, noteToMidi } from '../music/theory';
import type { Song } from '../music/song';

let ctx: AudioContext | undefined;
function audio(): AudioContext {
  ctx ??= new AudioContext();
  void ctx.resume();
  return ctx;
}

export function playMidi(midi: number, seconds = 0.6, when = 0): void {
  const ac = audio();
  const t = ac.currentTime + when;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.25, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, t + seconds + 0.4);
  gain.connect(ac.destination);
  [1, 2, 3].forEach((h, i) => {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = i === 0 ? 'triangle' : 'sine';
    osc.frequency.value = midiToFreq(midi) * h;
    g.gain.value = [1, 0.3, 0.12][i];
    osc.connect(g).connect(gain);
    osc.start(t);
    osc.stop(t + seconds + 0.5);
  });
}

/** Play a song at its tempo. Calls onNote(index of playable note) as it goes. Returns a stop function. */
export function playSong(song: Song, onNote?: (i: number) => void, tempoScale = 1): () => void {
  const beat = 60 / (song.tempo * tempoScale);
  let t = 0.1;
  let idx = 0;
  const timers: number[] = [];
  for (const n of song.notes) {
    if (n.pitch !== 'rest') {
      playMidi(noteToMidi(n.pitch), n.beats * beat * 0.9, t);
      const i = idx++;
      timers.push(window.setTimeout(() => onNote?.(i), t * 1000));
    }
    t += n.beats * beat;
  }
  // -1 tells the caller playback has finished.
  timers.push(window.setTimeout(() => onNote?.(-1), t * 1000));
  return () => {
    timers.forEach(clearTimeout);
    // Closing the context silences notes already scheduled.
    void ctx?.close();
    ctx = undefined;
  };
}

/**
 * Metronome. The click is a short burst of noise with no pitch, so the mic's
 * pitch detector does not mistake it for a note. Returns a stop function.
 */
export function startMetronome(tempo: number, beatsPerBar: number): () => void {
  const ac = audio();
  const noise = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.03), ac.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const beat = 60 / tempo;
  let next = ac.currentTime + 0.1;
  let count = 0;
  const schedule = () => {
    while (next < ac.currentTime + 0.3) {
      const src = ac.createBufferSource();
      src.buffer = noise;
      const g = ac.createGain();
      g.gain.value = count % beatsPerBar === 0 ? 0.5 : 0.25; // accent the first beat
      src.connect(g).connect(ac.destination);
      src.start(next);
      next += beat;
      count++;
    }
  };
  schedule();
  const timer = window.setInterval(schedule, 100);
  return () => clearInterval(timer);
}

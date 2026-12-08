// Note input sources: microphone (pitch detection) and Web MIDI.
import { freqToNearestMidi } from '../music/theory';
import { AutoGain } from './autoGain';
import { NoteTracker } from './noteTracker';
import { detectPitch, rms } from './yin';

/** velocity is 0..1: MIDI velocity / 127, or the mic loudness at the attack. */
export type NoteListener = (midi: number, velocity?: number) => void;
export type LevelListener = (level: number, heardMidi: number | null) => void;

export interface NoteInput {
  readonly kind: 'mic' | 'midi';
  start(): Promise<void>;
  stop(): void;
}

export function midiSupported(): boolean {
  return typeof navigator !== 'undefined' && 'requestMIDIAccess' in navigator;
}

export function micSupported(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
}

export class MicInput implements NoteInput {
  readonly kind = 'mic' as const;
  private ctx?: AudioContext;
  private stream?: MediaStream;
  private timer?: number;
  private tracker = new NoteTracker();
  private autoGain = new AutoGain();

  constructor(private onNote: NoteListener, private onLevel?: LevelListener) {}

  async start(): Promise<void> {
    // iPad/iPhone Safari only lets audio run when the AudioContext is created
    // and resumed straight from the user's tap, before anything is awaited
    // (the microphone permission prompt would end the tap).
    const ctx = new AudioContext();
    this.ctx = ctx;
    const resumed = ctx.resume();
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        // Turn off speech processing: it distorts musical notes.
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
    } catch (e) {
      void ctx.close();
      throw e;
    }
    // On Safari resume() can stay pending; don't wait for it forever.
    await Promise.race([resumed.catch(() => undefined), new Promise((r) => setTimeout(r, 1500))]);
    if (ctx.state !== 'running') await Promise.race([ctx.resume().catch(() => undefined), new Promise((r) => setTimeout(r, 500))]);
    const src = ctx.createMediaStreamSource(this.stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    src.connect(analyser);
    // Safari only processes nodes that lead to the speakers, so route the
    // analyser into a silent gain on the output (nothing is heard).
    const silent = ctx.createGain();
    silent.gain.value = 0;
    analyser.connect(silent);
    silent.connect(ctx.destination);
    const buf = new Float32Array(analyser.fftSize);
    const sampleRate = ctx.sampleRate;
    const tick = () => {
      analyser.getFloatTimeDomainData(buf);
      // Boost quiet microphones (iPad) so their notes pass the loudness checks.
      const raw = rms(buf);
      const level = raw * this.autoGain.push(raw);
      let midi: number | null = null;
      if (level > 0.005) {
        const p = detectPitch(buf, { sampleRate, minFreq: 60, maxFreq: 2100 });
        if (p && p.clarity > 0.8) midi = freqToNearestMidi(p.freq).midi;
      }
      this.onLevel?.(level, midi);
      const on = this.tracker.push({ midi, level });
      if (on !== null) this.onNote(on, level);
    };
    this.timer = window.setInterval(tick, 30);
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.stream?.getTracks().forEach((t) => t.stop());
    void this.ctx?.close();
    this.tracker.reset();
    this.autoGain.reset();
  }
}

export class MidiInput implements NoteInput {
  readonly kind = 'midi' as const;
  private access?: MIDIAccess;
  private handler = (e: MIDIMessageEvent) => {
    const midi = e.data ? parseMidiMessage(e.data) : null;
    if (midi !== null) this.onNote(midi, e.data![2] / 127);
  };

  constructor(private onNote: NoteListener, private onDevices?: (names: string[]) => void) {}

  async start(): Promise<void> {
    if (!midiSupported()) throw new Error('This browser has no Web MIDI. Try Chrome on Mac or Android.');
    this.access = await navigator.requestMIDIAccess();
    const attach = () => {
      const names: string[] = [];
      this.access!.inputs.forEach((input) => {
        input.onmidimessage = this.handler;
        names.push(input.name ?? 'MIDI device');
      });
      this.onDevices?.(names);
    };
    attach();
    this.access.onstatechange = attach;
  }

  stop(): void {
    this.access?.inputs.forEach((input) => (input.onmidimessage = null));
    if (this.access) this.access.onstatechange = null;
  }
}

/** Note-on with velocity > 0 gives the key; note-on with velocity 0 means note off. */
export function parseMidiMessage(data: Uint8Array): number | null {
  if (data.length < 3) return null;
  return (data[0] & 0xf0) === 0x90 && data[2] > 0 ? data[1] : null;
}

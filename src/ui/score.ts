// Draws a Song with VexFlow and lets the practice screen highlight notes.
import { Accidental, Annotation, Beam, Dot, Formatter, Renderer, Stave, StaveConnector, StaveNote, Voice } from 'vexflow/bravura';
import { splitIntoBars, timeSignatureOf, type Song } from '../music/song';
import { toVexKey } from '../music/theory';

const DURATIONS: Record<string, string> = {
  '4': 'w', '3': 'h', '2': 'h', '1.5': 'q', '1': 'q', '0.75': '8', '0.5': '8', '0.25': '16',
};
const DOTTED = new Set(['3', '1.5', '0.75']);

export type NoteState = 'current' | 'done' | 'wrong';

export interface ScoreOptions {
  showFingers?: boolean;
  showNoteNames?: boolean;
}

export class ScoreView {
  /** SVG group of each playable (non-rest) note, in order. */
  private els: SVGElement[] = [];

  constructor(private host: HTMLElement, private song: Song, private opts: ScoreOptions = {}) {}

  async render(): Promise<void> {
    if (document.fonts) await document.fonts.ready;
    const { song } = this;
    this.host.innerHTML = '';
    this.els = [];
    const width = Math.max(320, this.host.clientWidth || 800);
    const barsPerLine = width < 500 ? 2 : width < 900 ? 3 : 4;
    const bars = splitIntoBars(song.notes, song.beatsPerBar);
    const lines = Math.ceil(bars.length / barsPerLine);
    const lineH = 130;
    const renderer = new Renderer(this.host as HTMLDivElement, Renderer.Backends.SVG);
    renderer.resize(width, lines * lineH + 20);
    const ctx = renderer.getContext();
    const left = 10;

    bars.forEach((bar, b) => {
      const line = Math.floor(b / barsPerLine);
      const col = b % barsPerLine;
      const first = col === 0;
      const clefW = 60; // extra room for the clef at the start of each line
      const barW = (width - left * 2 - clefW) / barsPerLine;
      const x = left + (first ? 0 : clefW + col * barW);
      const stave = new Stave(x, 20 + line * lineH, barW + (first ? clefW : 0));
      if (first) stave.addClef(song.clef);
      if (b === 0) stave.addTimeSignature(timeSignatureOf(song).join('/'));
      if (b === bars.length - 1) stave.setEndBarType(3); // final double bar
      stave.setContext(ctx).draw();

      const notes = bar.map((n) => this.makeNote(n.pitch, n.beats, n.finger));
      const [numBeats, beatValue] = timeSignatureOf(song);
      const voice = new Voice({ numBeats, beatValue }).setStrict(false);
      voice.addTickables(notes);
      // Beam before formatting: beaming can flip stems, which moves the finger numbers.
      const beams = Beam.generateBeams(notes);
      new Formatter().joinVoices([voice]).formatToStave([voice], stave);
      voice.draw(ctx, stave);
      beams.forEach((bm) => bm.setContext(ctx).draw());
      bar.forEach((n, i) => {
        if (n.pitch === 'rest') return;
        const el = notes[i].getSVGElement();
        if (el) this.els.push(el);
      });
    });
  }

  private makeNote(pitch: string, beats: number, finger?: number): StaveNote {
    const key = String(beats);
    const dur = DURATIONS[key];
    if (!dur) throw new Error(`Unsupported note length: ${beats} beats`);
    const rest = pitch === 'rest';
    const note = new StaveNote({
      keys: [rest ? (this.song.clef === 'bass' ? 'd/3' : 'b/4') : toVexKey(pitch)],
      duration: dur + (DOTTED.has(key) ? 'd' : '') + (rest ? 'r' : ''),
      clef: this.song.clef,
      autoStem: true,
    });
    if (DOTTED.has(key)) Dot.buildAndAttach([note], { all: true });
    if (!rest && /[#b]/.test(pitch.slice(1, 2))) note.addModifier(new Accidental(pitch[1]), 0);
    if (!rest && finger && this.opts.showFingers !== false) {
      note.addModifier(new Annotation(String(finger)).setVerticalJustification(Annotation.VerticalJustify.TOP).setFont('Arial', 13, 'bold'), 0);
    }
    if (!rest && this.opts.showNoteNames) {
      note.addModifier(new Annotation(pitch.replace(/-?\d+$/, '')).setVerticalJustification(Annotation.VerticalJustify.BOTTOM).setFont('Arial', 11), 0);
    }
    return note;
  }

  setState(index: number, state: NoteState | null): void {
    const el = this.els[index];
    if (!el) return;
    el.classList.remove('current', 'done', 'wrong');
    if (state) el.classList.add(state);
    if (state === 'current') el.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }

  get noteCount(): number {
    return this.els.length;
  }
}

/** Draw one whole note on a short stave (for the note-reading quiz). */
export async function drawSingleNote(host: HTMLElement, pitch: string, clef: 'treble' | 'bass', beats = 4): Promise<void> {
  if (document.fonts) await document.fonts.ready;
  host.replaceChildren();
  const renderer = new Renderer(host as HTMLDivElement, Renderer.Backends.SVG);
  renderer.resize(270, 190);
  const ctx = renderer.getContext();
  ctx.scale(1.6, 1.6);
  const stave = new Stave(5, 5, 155).addClef(clef);
  stave.setContext(ctx).draw();
  const key = String(beats);
  const dotted = DOTTED.has(key);
  const rest = pitch === 'rest';
  const note = new StaveNote({
    keys: [rest ? 'b/4' : toVexKey(pitch)],
    duration: DURATIONS[key] + (dotted ? 'd' : '') + (rest ? 'r' : ''),
    clef, autoStem: true,
  });
  if (dotted) Dot.buildAndAttach([note], { all: true });
  Formatter.FormatAndDraw(ctx, stave, [note]);
  // VexFlow fixes the host's width to the drawing; centre the host itself.
  host.style.margin = '0 auto';
}

/** Treble and bass staves joined by a brace, with the given whole notes (e.g. middle C on both). */
export async function drawGrandStaff(host: HTMLElement, treble: string[], bass: string[]): Promise<void> {
  if (document.fonts) await document.fonts.ready;
  host.replaceChildren();
  const renderer = new Renderer(host as HTMLDivElement, Renderer.Backends.SVG);
  renderer.resize(360, 260);
  const ctx = renderer.getContext();
  ctx.scale(1.3, 1.3);
  const top = new Stave(25, 0, 240).addClef('treble');
  const bottom = new Stave(25, 90, 240).addClef('bass');
  top.setContext(ctx).draw();
  bottom.setContext(ctx).draw();
  new StaveConnector(top, bottom).setType('brace').setContext(ctx).draw();
  new StaveConnector(top, bottom).setType('singleLeft').setContext(ctx).draw();
  const whole = (keys: string[], clef: string) => keys.map((k) => new StaveNote({ keys: [toVexKey(k)], duration: 'w', clef }));
  if (treble.length) Formatter.FormatAndDraw(ctx, top, whole(treble, 'treble'));
  if (bass.length) Formatter.FormatAndDraw(ctx, bottom, whole(bass, 'bass'));
  host.style.margin = '0 auto';
}

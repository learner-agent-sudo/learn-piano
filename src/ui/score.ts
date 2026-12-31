// Draws a Song with VexFlow and lets the practice screen highlight notes.
import { Accidental, Annotation, Beam, Dot, Formatter, Renderer, Stave, StaveConnector, StaveNote, Voice } from 'vexflow/bravura';
import { splitIntoBars, timeSignatureOf, type Song } from '../music/song';
import { toVexKey } from '../music/theory';

const DURATIONS: Record<string, string> = {
  '4': 'w', '3': 'h', '2': 'h', '1.5': 'q', '1': 'q', '0.75': '8', '0.5': '8', '0.25': '16',
};
const DOTTED = new Set(['3', '1.5', '0.75']);

/** Height of one line of music, before zooming. */
export const LINE_H = 130;
/** Where the first line's own space starts: above it is only empty margin. */
const LINE_TOP = 24;

/** Line height for a song: notes far above the staff need more room, so their finger numbers are not cut off. */
export function lineHeight(song: Song): number {
  const step = (p: string) => 'CDEFGAB'.indexOf(p[0]) + 7 * Number(p.slice(-1));
  const top = step(song.clef === 'bass' ? 'A3' : 'F5');
  const above = Math.max(0, ...song.notes.map((n) => (n.pitch === 'rest' ? 0 : step(n.pitch) - top)));
  return LINE_H + Math.max(0, above - 2) * 5;
}

export type NoteState = 'current' | 'done' | 'wrong';

export interface ScoreOptions {
  showFingers?: boolean;
  showNoteNames?: boolean;
}

/** How the practice stage shows the music (spec 0007). */
export interface ScoreLayout {
  zoom: number;
  /** One long line that slides along, instead of lines like on paper. */
  oneLine: boolean;
}

export class ScoreView {
  /** SVG group of each playable (non-rest) note, in order. */
  private els: SVGElement[] = [];
  private states: (NoteState | null)[] = [];
  /** Where each playable note is: its line's top and its x, in pixels. */
  private places: { top: number; x: number }[] = [];

  constructor(private host: HTMLElement, private song: Song, private opts: ScoreOptions = {}) {}

  /** Draw the music. Can be called again (after a resize); note states are kept. */
  async render(layout?: ScoreLayout): Promise<void> {
    if (document.fonts) await document.fonts.ready;
    const { song } = this;
    this.layout = layout;
    this.host.innerHTML = '';
    this.els = [];
    this.places = [];
    const zoom = layout?.zoom ?? 1;
    const bars = splitIntoBars(song.notes, song.beatsPerBar);
    const left = 10;
    const clefW = 60; // extra room for the clef at the start of each line
    // On one long line every bar gets the room its notes need.
    const barWidths = bars.map((bar, b) => Math.max(130, 30 + bar.length * 46) + (b === 0 ? 30 : 0));
    const sum = (ns: number[]) => ns.reduce((a, n) => a + n, 0);
    const width = layout?.oneLine ? left * 2 + clefW + sum(barWidths) : Math.max(320, this.host.clientWidth || 800) / zoom;
    const barsPerLine = layout?.oneLine ? bars.length : layout ? Math.max(1, Math.min(4, Math.round((width - 80) / 230))) : width < 500 ? 2 : width < 900 ? 3 : 4;
    const lines = Math.ceil(bars.length / barsPerLine);
    const lineH = layout ? lineHeight(song) : LINE_H;
    const staveY = 20 + lineH - LINE_H;
    let host = this.host;
    if (layout) {
      // The stage scrolls by whole lines, so leave out the margin above the first one.
      const roll = document.createElement('div');
      roll.className = 'roll';
      host = document.createElement('div');
      host.style.marginTop = `${-LINE_TOP * zoom}px`;
      roll.append(host);
      roll.style.height = `${lines * lineH * zoom}px`;
      if (layout.oneLine) roll.append(this.pinnedClef(zoom, staveY));
      this.host.append(roll);
      this.host.scrollTo?.({ top: 0, left: 0 });
    }
    const renderer = new Renderer(host as HTMLDivElement, Renderer.Backends.SVG);
    renderer.resize(width * zoom, (lines * lineH + LINE_TOP) * zoom);
    const ctx = renderer.getContext();
    ctx.scale(zoom, zoom);

    bars.forEach((bar, b) => {
      const line = Math.floor(b / barsPerLine);
      const col = b % barsPerLine;
      const first = col === 0;
      const evenW = (width - left * 2 - clefW) / barsPerLine;
      const barW = layout?.oneLine ? barWidths[b] : evenW;
      const x = left + (first ? 0 : clefW + (layout?.oneLine ? sum(barWidths.slice(0, b)) : col * evenW));
      const stave = new Stave(x, staveY + line * lineH, barW + (first ? clefW : 0));
      if (first) stave.addClef(song.clef);
      if (b === 0) stave.addTimeSignature(timeSignatureOf(song).join('/'));
      if (b === bars.length - 1) stave.setEndBarType(3); // final double bar
      stave.setContext(ctx).draw();

      const notes = bar.map((n) => this.makeNote(n.pitch, n.beats, n.finger));
      const [numBeats, beatValue] = timeSignatureOf(song);
      const voice = new Voice({ numBeats, beatValue }).setStrict(false);
      voice.addTickables(notes);
      // Beam before formatting: beaming can flip stems, which moves the finger numbers.
      const beams = Beam.generateBeams(notes, { groups: Beam.getDefaultBeamGroups(timeSignatureOf(song).join('/')) });
      new Formatter().joinVoices([voice]).formatToStave([voice], stave);
      voice.draw(ctx, stave);
      beams.forEach((bm) => bm.setContext(ctx).draw());
      bar.forEach((n, i) => {
        if (n.pitch === 'rest') return;
        const el = notes[i].getSVGElement();
        if (!el) return;
        this.els.push(el);
        this.places.push({ top: line * lineH * zoom, x: notes[i].getAbsoluteX() * zoom });
      });
    });
    this.els.forEach((_, i) => this.setState(i, this.states[i] ?? null));
  }

  private layout?: ScoreLayout;

  /** The clef, kept in view while a long line slides underneath it. */
  private pinnedClef(zoom: number, staveY: number): HTMLElement {
    const width = 46; // just the clef, not the time signature after it
    const pin = document.createElement('div');
    pin.className = 'pinned-clef';
    const inner = document.createElement('div');
    inner.style.marginTop = `${-LINE_TOP * zoom}px`;
    pin.append(inner);
    const renderer = new Renderer(inner, Renderer.Backends.SVG);
    renderer.resize(width * zoom, (staveY - 20 + LINE_H + LINE_TOP) * zoom);
    const ctx = renderer.getContext();
    ctx.scale(zoom, zoom);
    new Stave(10, staveY, width).addClef(this.song.clef).setContext(ctx).draw();
    return pin;
  }

  /** Bring a note into view: its line on top, or near the left of a long line. */
  private follow(index: number): void {
    const at = this.places[index];
    if (!at) return;
    if (!this.layout) this.els[index].scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    else if (this.layout.oneLine) this.host.scrollTo?.({ left: at.x - this.host.clientWidth * 0.28, behavior: 'smooth' });
    else this.host.scrollTo?.({ top: at.top, behavior: 'smooth' });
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
    this.states[index] = state;
    const el = this.els[index];
    if (!el) return;
    el.classList.remove('current', 'done', 'wrong');
    if (state) el.classList.add(state);
    if (state === 'current') this.follow(index);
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

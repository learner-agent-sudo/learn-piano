// A simple SVG piano keyboard that can mark a target key and flash played keys.
import type { Finger, Hand } from '../music/song';
import { isWhiteKey, midiToNote } from '../music/theory';
import { completePosition, drawHand, placeHand, type Point } from './hand';

const SVG = 'http://www.w3.org/2000/svg';
/** Room below the keys for the hands' wrists (keyboard units). */
const HAND_ROOM = 80;
/** Height of the key-name strip above the keys when hands are shown. */
const LABEL_STRIP = 16;
export const WHITE_KEY_W = 30;
const WHITE_KEY_H = 120;
/** Full height of a keyboard with hands, in keyboard units. */
export const KEYBOARD_UNITS_H = LABEL_STRIP + WHITE_KEY_H + HAND_ROOM;

/** A keyboard range (white keys at both ends) around these notes, with room for a hand. */
export function keyboardRange(midis: number[], compact = false): [number, number] {
  const min = Math.min(...midis), max = Math.max(...midis);
  const margin = compact ? 4 : 7, span = compact ? 16 : 24;
  let lo = min - margin, hi = max + margin;
  while (hi - lo < span) { lo--; hi++; }
  while (!isWhiteKey(lo)) lo--;
  while (!isWhiteKey(hi)) hi++;
  return [lo, hi];
}

export class Keyboard {
  readonly el: SVGSVGElement;
  private keys = new Map<number, SVGRectElement>();
  private labels = new Map<number, SVGTextElement>();

  private whites: number[] = [];
  private handLayer?: SVGGElement;
  private hands: { hand: Hand; pos: Map<Finger, number> }[] = [];
  private lastHandX = new Map<Hand, number>();

  /** With `hands`, the keyboard gets room below the keys for the hands' wrists. */
  constructor(private low = 48, private high = 72, opts: { labels?: boolean; hands?: boolean } = {}) {
    const whites = this.whites;
    for (let m = low; m <= high; m++) if (isWhiteKey(m)) whites.push(m);
    const W = WHITE_KEY_W, H = WHITE_KEY_H;
    this.el = document.createElementNS(SVG, 'svg');
    // With hands, the key names go in a strip above the keys, where the hands can't hide them.
    const strip = opts.hands ? LABEL_STRIP : 0;
    this.el.setAttribute('viewBox', `0 ${-strip} ${whites.length * W} ${H + strip + (opts.hands ? HAND_ROOM : 0)}`);
    this.el.setAttribute('class', 'keyboard' + (opts.hands ? ' with-hands' : ''));
    const blackLayer: [number, number][] = [];
    let x = 0;
    for (let m = low; m <= high; m++) {
      if (isWhiteKey(m)) {
        this.addKey(m, x, 0, W, H, 'white');
        const name = midiToNote(m);
        if (opts.labels !== false) this.addLabel(m, x + W / 2, opts.hands ? -5 : H - 10, name.startsWith('C') ? name : name[0]);
        x += W;
      } else blackLayer.push([m, x]);
    }
    for (const [m, bx] of blackLayer) this.addKey(m, bx - W * 0.3, 0, W * 0.6, H * 0.62, 'black');
    if (opts.hands) {
      this.handLayer = document.createElementNS(SVG, 'g');
      this.handLayer.setAttribute('class', 'hand-layer');
      this.el.appendChild(this.handLayer);
    }
  }

  private addKey(m: number, x: number, y: number, w: number, h: number, cls: string) {
    const r = document.createElementNS(SVG, 'rect');
    Object.entries({ x, y, width: w, height: h, rx: 3, class: `key ${cls}` }).forEach(([k, v]) => r.setAttribute(k, String(v)));
    r.dataset.midi = String(m);
    this.el.appendChild(r);
    this.keys.set(m, r);
  }

  private addLabel(m: number, x: number, y: number, text: string) {
    const t = document.createElementNS(SVG, 'text');
    t.setAttribute('x', String(x));
    t.setAttribute('y', String(y));
    t.setAttribute('class', 'key-label');
    t.textContent = text;
    this.el.appendChild(t);
    this.labels.set(m, t);
  }

  private position = new Map<number, number>();
  private target: number | null = null;
  private targetFinger?: number;

  /** Show a hand resting on the keyboard (finger -> MIDI key). */
  setPosition(pos: Map<Finger, number>, hand: Hand = 'R'): void {
    this.setHands(pos.size ? [{ hand, pos }] : []);
  }

  /** Show one or two hands; missing fingers are placed on neighbouring keys. */
  setHands(hands: { hand: Hand; pos: Map<Finger, number> }[]): void {
    this.hands = hands.map((h) => ({ hand: h.hand, pos: completePosition(h.pos, h.hand, this.whites) }));
    this.position = new Map();
    for (const h of this.hands) for (const [f, m] of h.pos) this.position.set(m, f);
    this.drawFingers();
  }

  private keyTip(midi: number): Point {
    const k = this.keys.get(midi);
    if (!k) {
      // Off the keyboard: put the finger just past the nearest edge.
      const edge = midi < this.low ? -15 : this.whites.length * 30 + 15;
      return { x: edge, y: 110 };
    }
    return { x: Number(k.getAttribute('x')) + Number(k.getAttribute('width')) / 2, y: isWhiteKey(midi) ? 110 : 48 };
  }

  private drawHands(): void {
    const layer = this.handLayer;
    if (!layer) return;
    layer.replaceChildren();
    for (const h of this.hands) {
      const tips = new Map([...h.pos.entries()].map(([f, m]) => [f, this.keyTip(m)] as [Finger, Point]));
      const active = this.target !== null && h.pos.get(this.targetFinger as Finger) === this.target ? (this.targetFinger as Finger) : undefined;
      const place = placeHand(tips, h.hand);
      const g = drawHand(place, tips, { active });
      layer.appendChild(g);
      // Slide from where this hand was before, so a hand move is easy to follow.
      const x = place.x;
      const before = this.lastHandX.get(h.hand);
      this.lastHandX.set(h.hand, x);
      if (before !== undefined && before !== x && g.animate) {
        g.animate([{ transform: `translateX(${before - x}px)` }, { transform: 'translateX(0)' }], { duration: 450, easing: 'ease-out' });
      }
    }
  }

  /** Mark the key to play next, optionally with its finger number. */
  setTarget(midi: number | null, finger?: number): void {
    this.target = midi;
    this.targetFinger = finger;
    this.drawFingers();
  }

  private drawFingers(): void {
    this.keys.forEach((k) => k.classList.remove('target', 'in-position'));
    this.el.querySelectorAll('.finger-badge, .pos-finger').forEach((b) => b.remove());
    if (this.handLayer) {
      // The drawn hand carries the finger numbers.
      this.labels.forEach((l) => l.classList.remove('in-position'));
      for (const midi of this.position.keys()) {
        this.keys.get(midi)?.classList.add('in-position');
        this.labels.get(midi)?.classList.add('in-position');
      }
      if (this.target !== null) this.keys.get(this.target)?.classList.add('target');
      this.drawHands();
      return;
    }
    for (const [midi, finger] of this.position) {
      this.keys.get(midi)?.classList.add('in-position');
      if (midi !== this.target) this.addBadge(midi, finger, 'pos-finger');
    }
    if (this.target === null) return;
    this.keys.get(this.target)?.classList.add('target');
    const f = this.targetFinger ?? this.position.get(this.target);
    if (f) this.addBadge(this.target, f, 'finger-badge');
  }

  private addBadge(midi: number, finger: number, cls: string): void {
    const k = this.keys.get(midi);
    if (!k) return;
    const t = document.createElementNS(SVG, 'text');
    t.setAttribute('x', String(Number(k.getAttribute('x')) + Number(k.getAttribute('width')) / 2));
    t.setAttribute('y', isWhiteKey(midi) ? '80' : '45');
    t.setAttribute('class', cls);
    t.textContent = String(finger);
    this.el.appendChild(t);
  }

  /** Give these keys, and only these, an extra CSS class (for explanations). */
  tint(midis: number[], cls: string): void {
    this.keys.forEach((k, m) => k.classList.toggle(cls, midis.includes(m)));
  }

  /** Highlight several keys at once (for explanations). */
  mark(midis: number[]): void {
    midis.forEach((m) => this.keys.get(m)?.classList.add('target'));
  }

  /** Briefly show a played key as right or wrong. */
  flash(midi: number, ok: boolean): void {
    const k = this.keys.get(midi);
    if (!k) return;
    const cls = ok ? 'hit' : 'miss';
    k.classList.add(cls);
    setTimeout(() => k.classList.remove(cls), 350);
  }

  onPress(cb: (midi: number) => void): void {
    this.el.addEventListener('pointerdown', (e) => {
      const m = (e.target as Element).getAttribute?.('data-midi');
      if (m) cb(Number(m));
    });
  }

  get range(): [number, number] {
    return [this.low, this.high];
  }
}

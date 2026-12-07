// A simple SVG piano keyboard that can mark a target key and flash played keys.
import { isWhiteKey, midiToNote } from '../music/theory';

const SVG = 'http://www.w3.org/2000/svg';

export class Keyboard {
  readonly el: SVGSVGElement;
  private keys = new Map<number, SVGRectElement>();
  private labels = new Map<number, SVGTextElement>();

  constructor(private low = 48, private high = 72, opts: { labels?: boolean } = {}) {
    const whites = [];
    for (let m = low; m <= high; m++) if (isWhiteKey(m)) whites.push(m);
    const W = 30, H = 120;
    this.el = document.createElementNS(SVG, 'svg');
    this.el.setAttribute('viewBox', `0 0 ${whites.length * W} ${H}`);
    this.el.setAttribute('class', 'keyboard');
    const blackLayer: [number, number][] = [];
    let x = 0;
    for (let m = low; m <= high; m++) {
      if (isWhiteKey(m)) {
        this.addKey(m, x, 0, W, H, 'white');
        const name = midiToNote(m);
        if (opts.labels !== false) this.addLabel(m, x + W / 2, H - 10, name.startsWith('C') ? name : name[0]);
        x += W;
      } else blackLayer.push([m, x]);
    }
    for (const [m, bx] of blackLayer) this.addKey(m, bx - W * 0.3, 0, W * 0.6, H * 0.62, 'black');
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

  /** Show which finger rests on which key (finger -> MIDI key). */
  setPosition(pos: Map<number, number>): void {
    this.setKeyFingers(new Map([...pos.entries()].map(([f, m]) => [m, f])));
  }

  /** Same, keyed by MIDI key (key -> finger); lets both hands show at once. */
  setKeyFingers(keyFingers: Map<number, number>): void {
    this.position = new Map(keyFingers);
    this.drawFingers();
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

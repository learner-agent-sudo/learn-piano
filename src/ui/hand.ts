// A hand seen from above, drawn in SVG. Fingertips sit on given points (key
// centres); knuckles, palm and wrist are placed below them, towards the player.
import type { Finger, Hand } from '../music/song';

export interface Point { x: number; y: number }

export interface FingerShape {
  finger: Finger;
  tip: Point;
  knuckle: Point;
  width: number;
}

export interface HandShape {
  fingers: FingerShape[];
  palm: string;
}

const SVG = 'http://www.w3.org/2000/svg';
const FINGERS: Finger[] = [1, 2, 3, 4, 5];

/** Distance below the tips line where each knuckle sits (longer finger = further). */
const KNUCKLE_DROP: Record<number, number> = { 2: 74, 3: 82, 4: 76, 5: 62 };
const KNUCKLE_GAP = 22;
const WIDTH: Record<number, number> = { 1: 25, 2: 22, 3: 23, 4: 21, 5: 18 };

/**
 * Work out the shape of a hand whose fingertips touch `tips`.
 * `baseY` is the y of a white-key fingertip; knuckles are measured from it so a
 * finger on a black key simply reaches further.
 */
export function handShape(tips: Map<Finger, Point>, hand: Hand, baseY: number): HandShape {
  // Right hand: fingers 2..5 run left to right and the thumb is on the left.
  const dir = hand === 'R' ? 1 : -1;
  const xs = [2, 3, 4, 5].map((f) => tips.get(f as Finger)!.x);
  const centre = xs.reduce((a, b) => a + b, 0) / 4;
  const knuckles = new Map<Finger, Point>();
  for (const f of [2, 3, 4, 5] as Finger[]) {
    const ideal = centre + (f - 3.5) * KNUCKLE_GAP * dir;
    // Lean a little towards the fingertip so stretched fingers fan out.
    const x = ideal * 0.75 + tips.get(f)!.x * 0.25;
    knuckles.set(f, { x, y: baseY + KNUCKLE_DROP[f] });
  }
  const k2 = knuckles.get(2)!, k5 = knuckles.get(5)!;
  // The thumb grows from the side of the palm, below the index knuckle.
  knuckles.set(1, { x: k2.x - dir * 14, y: baseY + 128 });

  const fingers = FINGERS.map((f) => ({ finger: f, tip: tips.get(f)!, knuckle: knuckles.get(f)!, width: WIDTH[f] }));

  // Palm, drawn over the finger bases so the fingers grow out of its top edge.
  const top = Math.min(...[2, 3, 4, 5].map((f) => knuckles.get(f as Finger)!.y)) - 14;
  const a = { x: k2.x - dir * 15, y: k2.y - 4 };
  const b = { x: k5.x + dir * 12, y: k5.y - 4 };
  const wrist = baseY + 215;
  const palm = [
    `M ${a.x} ${a.y}`,
    `Q ${(a.x + b.x) / 2} ${top - 6} ${b.x} ${b.y}`,
    `Q ${k5.x + dir * 20} ${k5.y + 40} ${k5.x + dir * 13} ${baseY + 150}`,
    `L ${k5.x + dir * 4} ${wrist}`,
    `L ${k2.x - dir * 6} ${wrist}`,
    `Q ${k2.x - dir * 8} ${baseY + 160} ${k2.x - dir * 30} ${baseY + 132}`,
    `Q ${k2.x - dir * 30} ${k2.y + 16} ${a.x} ${a.y}`,
    'Z',
  ].join(' ');
  return { fingers, palm };
}

/** Outline of one finger: wider at the knuckle, rounded at the tip. */
export function fingerPath(knuckle: Point, tip: Point, width: number): string {
  const len = Math.hypot(tip.x - knuckle.x, tip.y - knuckle.y) || 1;
  const ux = (tip.x - knuckle.x) / len, uy = (tip.y - knuckle.y) / len;
  const px = -uy, py = ux;
  const bw = width * 0.55, tw = width * 0.45;
  const c = { x: tip.x - ux * tw, y: tip.y - uy * tw }; // centre of the rounded tip
  const f = (n: number) => n.toFixed(1);
  // Extend the base into the palm so no gap shows.
  const k = { x: knuckle.x - ux * 12, y: knuckle.y - uy * 12 };
  return `M ${f(k.x + px * bw)} ${f(k.y + py * bw)} L ${f(c.x + px * tw)} ${f(c.y + py * tw)} ` +
    `A ${f(tw)} ${f(tw)} 0 0 0 ${f(c.x - px * tw)} ${f(c.y - py * tw)} L ${f(k.x - px * bw)} ${f(k.y - py * bw)} Z`;
}

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>): SVGElementTagNameMap[K] {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
}

export interface DrawOptions {
  /** Finger that should play now: drawn highlighted. */
  active?: Finger;
  /** Show finger numbers on the fingertips. */
  numbers?: boolean;
}

/** Draw a hand into an SVG group. */
export function drawHand(shape: HandShape, opts: DrawOptions = {}): SVGGElement {
  const g = el('g', { class: 'hand' });
  const finger = (fs: FingerShape) => {
    const { tip, knuckle, width } = fs;
    const fg = el('g', { class: `finger f${fs.finger}${opts.active === fs.finger ? ' active' : ''}` });
    fg.append(el('path', { d: fingerPath(knuckle, tip, width), class: 'finger-skin' }));
    const len = Math.hypot(tip.x - knuckle.x, tip.y - knuckle.y) || 1;
    const ux = (knuckle.x - tip.x) / len, uy = (knuckle.y - tip.y) / len;
    const px = -uy, py = ux;
    // Nail near the tip, aligned with the finger.
    const angle = (Math.atan2(uy, ux) * 180) / Math.PI - 90;
    const nail = { x: tip.x + ux * width * 0.62, y: tip.y + uy * width * 0.62 };
    fg.append(el('ellipse', { cx: nail.x, cy: nail.y, rx: width * 0.27, ry: width * 0.34, class: 'nail', transform: `rotate(${angle} ${nail.x} ${nail.y})` }));
    // Two knuckle creases.
    for (const at of [0.42, 0.68]) {
      const c = { x: tip.x + ux * len * at, y: tip.y + uy * len * at };
      const w = width * 0.28;
      fg.append(el('path', { d: `M ${c.x - px * w} ${c.y - py * w} Q ${c.x + ux * 2} ${c.y + uy * 2} ${c.x + px * w} ${c.y + py * w}`, class: 'crease' }));
    }
    if (opts.numbers !== false) {
      const on = opts.active === fs.finger ? ' active' : '';
      fg.append(el('circle', { cx: tip.x, cy: tip.y - 14, r: 10, class: 'tip-badge' + on }));
      const t = el('text', { x: tip.x, y: tip.y - 9.5, class: 'tip-number' + on });
      t.textContent = String(fs.finger);
      fg.append(t);
    }
    return fg;
  };
  const parts = shape.fingers.map(finger);
  // Fingers and thumb go under the palm, so they grow out of its edge.
  const badges = parts.map((p) => [...p.querySelectorAll('.tip-badge, .tip-number')]);
  parts.forEach((p) => g.append(p));
  g.append(el('path', { d: shape.palm, class: 'palm' }));
  // Badges last so a finger never hides another finger's number.
  badges.forEach((bs) => bs.forEach((b) => g.append(b)));
  return g;
}

/**
 * Fill in fingers missing from a position (a piece may never use finger 3, say)
 * by placing them next to the nearest known finger, one white key per finger.
 * `whiteKeys` is the sorted list of white keys on the keyboard.
 */
export function completePosition(pos: Map<Finger, number>, hand: Hand, whiteKeys: number[]): Map<Finger, number> {
  const out = new Map(pos);
  if (!pos.size) return out;
  const dir = hand === 'R' ? 1 : -1;
  for (const f of FINGERS) {
    if (out.has(f)) continue;
    let best: Finger | undefined;
    for (const g of pos.keys()) if (best === undefined || Math.abs(g - f) < Math.abs(best - f)) best = g;
    const from = pos.get(best!)!;
    // Index of the known key among white keys (a black key counts as the white key below).
    let i = whiteKeys.findIndex((w) => w >= from);
    if (i < 0) i = whiteKeys.length - 1;
    if (whiteKeys[i] > from) i -= 1;
    const j = Math.min(whiteKeys.length - 1, Math.max(0, i + (f - best!) * dir));
    out.set(f, whiteKeys[j]);
  }
  return out;
}

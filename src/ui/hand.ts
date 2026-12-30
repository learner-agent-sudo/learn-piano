// A hand on the keyboard, drawn from a picture of a right hand seen from
// above, the way you see your own hand while playing: wrist towards you
// (below the keys), fingers pointing up the keys. The left hand is the same
// picture mirrored. The picture is scaled and moved so its fingertips land as
// close as possible to the keys they should play; the finger numbers are then
// drawn on those keys, at the fingertip.
import type { Finger, Hand } from '../music/song';
import handUrl from '../assets/hand-right.webp';

export interface Point { x: number; y: number }

const SVG = 'http://www.w3.org/2000/svg';
const FINGERS: Finger[] = [1, 2, 3, 4, 5];

/** The picture: size in pixels and fingertip points (thumb..little finger). */
export const HAND_IMAGE = {
  url: handUrl,
  w: 600,
  h: 687,
  // Nail centres. The thumb sits lower (nearer the player), as it does on a piano.
  tips: [[31, 266], [149, 91], [268, 26], [387, 47], [505, 113]] as const,
};

/** Where the four fingers rest on the keys (y, keys are 120 long): just in front of the black keys. */
const FINGERS_Y = 58;
/** The hand's name stays above the bottom edge of the picture (y 200), also on a wide-open hand. */
const NAME_MAX_Y = 188;
const MIN_SCALE = 0.2, MAX_SCALE = 0.34;

export interface HandPlacement {
  /** Left edge, top edge and size of the picture in keyboard units. */
  x: number; y: number; w: number; h: number;
  mirror: boolean;
}

/** Fingertip x in the picture, for this hand (mirrored for the left hand). */
function tipX(f: Finger, hand: Hand): number {
  const x = HAND_IMAGE.tips[f - 1][0];
  return hand === 'R' ? x : HAND_IMAGE.w - x;
}

/**
 * Where to draw the picture so its fingertips fit `tips` (least squares on x,
 * within a sensible range of sizes).
 */
export function placeHand(tips: Map<Finger, Point>, hand: Hand): HandPlacement {
  const fs = FINGERS.filter((f) => tips.has(f));
  const us = fs.map((f) => tipX(f, hand)), xs = fs.map((f) => tips.get(f)!.x);
  const mu = us.reduce((a, b) => a + b, 0) / us.length;
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  let num = 0, den = 0;
  us.forEach((u, i) => { num += (u - mu) * (xs[i] - mx); den += (u - mu) ** 2; });
  const raw = den > 0 ? num / den : 0.253;
  const s = Math.min(MAX_SCALE, Math.max(MIN_SCALE, raw));
  const meanTipY = HAND_IMAGE.tips.slice(1).reduce((a, t) => a + t[1], 0) / 4;
  return {
    x: mx - mu * s,
    y: FINGERS_Y - meanTipY * s,
    w: HAND_IMAGE.w * s,
    h: HAND_IMAGE.h * s,
    mirror: hand === 'L',
  };
}

/** Where a finger's tip is drawn for a placement. */
export function drawnTip(p: HandPlacement, f: Finger): Point {
  const s = p.w / HAND_IMAGE.w;
  const [u, v] = HAND_IMAGE.tips[f - 1];
  return { x: p.x + (p.mirror ? HAND_IMAGE.w - u : u) * s, y: p.y + v * s };
}

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>): SVGElementTagNameMap[K] {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
}

export interface DrawOptions {
  /** Finger that should play now: its number pulses. */
  active?: Finger;
}

/**
 * Draw the hand picture and a numbered badge on each finger's key, at the
 * drawn fingertip but never further down the key than `tips[f].y` (so a
 * badge for a black key stays on the black key).
 */
export function drawHand(p: HandPlacement, tips: Map<Finger, Point>, opts: DrawOptions = {}): SVGGElement {
  const g = el('g', { class: `hand ${p.mirror ? 'left' : 'right'}` });
  const img = el('image', { href: HAND_IMAGE.url, x: 0, y: 0, width: p.w, height: p.h, class: 'hand-img', preserveAspectRatio: 'none' });
  const t = p.mirror ? `translate(${p.x + p.w} ${p.y}) scale(-1 1)` : `translate(${p.x} ${p.y})`;
  const pic = el('g', { transform: t });
  pic.append(img);
  g.append(pic);
  for (const f of FINGERS) {
    const tip = tips.get(f);
    if (!tip) continue;
    const on = opts.active === f ? ' active' : '';
    const y = Math.min(drawnTip(p, f).y, tip.y);
    g.append(el('circle', { cx: tip.x, cy: y, r: 9, class: 'tip-badge' + on }));
    const n = el('text', { x: tip.x, y: y + 4.5, class: 'tip-number' + on });
    n.textContent = String(f);
    g.append(n);
  }
  // Name the hand on its wrist, so two hands are easy to tell apart.
  const s = p.w / HAND_IMAGE.w;
  const label = el('text', { x: p.x + p.w / 2 + (p.mirror ? -1 : 1) * 40 * s, y: Math.min(p.y + 560 * s, NAME_MAX_Y), class: 'hand-name' });
  label.textContent = p.mirror ? 'Left hand' : 'Right hand';
  g.append(label);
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

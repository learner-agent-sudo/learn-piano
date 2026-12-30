// Sizes for the full-screen practice stage (spec 0007): how large to draw the
// music and the keyboard in the space there is.
import { isWhiteKey } from '../music/theory';
import { KEYBOARD_UNITS_H, WHITE_KEY_W } from './keyboard';
import { LINE_H } from './score';

export interface StagePlan {
  /** White keys to show; the keyboard fills the width unless the screen is very low. */
  whites: number;
  /** Keyboard height in pixels. */
  kbHeight: number;
  /** Lines of music visible at once. 1 means one long sliding line. */
  lines: number;
  zoom: number;
}

const MAX_ZOOM = 1.7;
/** More keys than this only makes them smaller, so stop filling the width. */
const MAX_WHITES = 22;
/** Lowest and highest key of a piano. */
const PIANO_LOW = 21, PIANO_HIGH = 108;

/** White keys needed to show every one of these keys. */
export function whitesNeeded(midis: number[]): number {
  const [lo, hi] = edges(midis);
  let n = 0;
  for (let m = lo; m <= hi; m++) if (isWhiteKey(m)) n++;
  return n;
}

/** Share `height` between the music and a full-width keyboard. */
export function planStage(width: number, height: number, needed: number, lineH = LINE_H): StagePlan {
  const low = height < 350; // a phone on its side
  const small = width < 600 || low;
  const zoom = low ? 0.8 : small ? 1 : 1.3;
  // Music gets at least one line; the keyboard may use the rest, but on a tall
  // screen leave two lines, so the next line is there to read ahead.
  const tall = height > width * 0.8;
  const forMusic = lineH * zoom * (tall && !small ? 2 : 1);
  const kbMax = Math.max(height * 0.4, height - forMusic);
  const fill = Math.ceil((width * KEYBOARD_UNITS_H) / (WHITE_KEY_W * kbMax));
  const whites = Math.max(needed, small ? 9 : 11, Math.min(MAX_WHITES, fill));
  const kbHeight = Math.min(kbMax, (width * KEYBOARD_UNITS_H) / (WHITE_KEY_W * whites));
  const free = height - kbHeight;
  const lines = Math.max(1, Math.floor(free / (lineH * zoom)));
  return { whites, kbHeight, lines, zoom: Math.min(MAX_ZOOM, free / (lines * lineH)) };
}

/** A key range of `count` white keys with these keys in the middle. */
export function rangeOfWhites(midis: number[], count: number): [number, number] {
  let [lo, hi] = edges(midis);
  let n = whitesNeeded(midis);
  for (let up = true; n < count; up = !up) {
    if ((up && hi < PIANO_HIGH) || lo <= PIANO_LOW) do hi++; while (!isWhiteKey(hi));
    else do lo--; while (!isWhiteKey(lo));
    n++;
  }
  return [lo, hi];
}

/** Lowest and highest white key around these keys. */
function edges(midis: number[]): [number, number] {
  let lo = Math.min(...midis), hi = Math.max(...midis);
  while (!isWhiteKey(lo)) lo--;
  while (!isWhiteKey(hi)) hi++;
  return [lo, hi];
}

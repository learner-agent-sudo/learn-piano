# Spec 0007: Big keyboard practice screen

Status: Approved by owner, 2026-12-30 ("Option 1 pls", after the changes in
spec 0006 were too small to notice).

## Problem

The practice screen is a web page: small buttons at the top, a keyboard that
uses half the width of an iPad, and music too small to read from a piano
stool. The player sits an arm's length away and has their hands busy.

## What changes

The practice screen becomes a full-screen "stage" that never scrolls as a
page. From top to bottom:

1. **Header**: back, title, next note, what the app heard, progress. The
   line under the title shows the tip, or the message when there is one, so
   nothing jumps when a message appears.
2. **Music**, enlarged, following the player by itself:
   - *Tall screens* (iPad upright): whole lines, the current line on top and
     the next lines below, never a half-cut line.
   - *Wide screens* (iPad on its side, phone): there is only room for one
     line, so the music is one long line that slides along. The current note
     stays near the left, so the notes to come are always visible, and the
     clef stays pinned. Showing only one printed line would hide the next
     note at each line end.
   - It can still be swiped by hand to look ahead.
3. **Keyboard and hand, full width.** The number of keys is chosen so the
   keyboard is as large as the space allows, but always shows every key the
   song and the hand need.
4. **Large buttons fixed at the bottom**: listen, hear it, restart; for
   exercises also the metronome and speed.

The result appears as a card over the stage. Playing the first note again
still starts a new try.

Turning the device re-fits everything and keeps the player's place.

## How

- `src/ui/stage.ts`: `planStage()`, a pure function from the free space and
  the keys needed to: number of white keys, keyboard height, music lines,
  one-line or page mode, zoom. `rangeOfWhites()` picks the keys.
- `ScoreView` gets a layout (zoom, one-line mode) and keeps note states so
  it can be drawn again after a resize.
- Lessons keep their small keyboards.

## Limits

- Songs with a wide range (Fur Elise) need more keys, so their keys are
  smaller.
- A phone on its side has very little height: the music and keyboard fit,
  but small. Upright is better on a phone.

## Testing

Unit tests for `planStage` and `rangeOfWhites` (iPad both ways, phone both
ways). Playwright on the built app: every song fits with no page scroll at
each size, the current note is always visible while playing, rotation keeps
the place, the retry flow of spec 0006 still works. Screenshots.

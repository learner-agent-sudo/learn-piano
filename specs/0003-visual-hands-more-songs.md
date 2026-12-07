# Spec 0003: Visual hands on the keyboard, nicer UI, more songs

Status: Approved by owner, 2026-12-07.

## Goals

1. **Show, don't tell.** Draw a hand on the on-screen keyboard: each fingertip
   sits on its key, with its finger number. The finger to play next is
   highlighted and "pressed". When the hand must move, the drawn hand slides
   to the new place. Text instructions ("thumb on C4…") are removed from
   practice; a one-word cue ("Move!") remains for accessibility.
2. **Better hand drawing.** One reusable SVG hand (seen from above: palm,
   jointed fingers with nails, thumb at a natural angle), used on the keyboard
   and in the lessons. Left and right hands are mirror images.
3. **More songs.** Grow the library to about 25 public-domain pieces across
   levels 1 to 3 and both hands. Add search and filters (level, hand) to the
   song list.
4. **UI polish.** Clearer cards with colour per level, larger touch targets,
   and a compact practice layout so the score and keyboard fit on an iPad
   screen.

## Out of scope

Two hands together (needs chords on the mic), real hand photos, animation
beyond a simple slide.

## Testing

Unit tests: hand geometry (fingertip x positions match key centres), song
library checks (every bar full, fingers present, unique ids, range inside a
61-key keyboard). Screenshots of the practice screen on desktop, iPad and phone
sizes.

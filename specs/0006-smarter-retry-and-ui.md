# Spec 0006: Smarter "try again" and a tidier practice screen

Status: Requested by owner, 2026-12-09 ("Pls improve uxui. Also when i play
the recording, it means i want to try again. So maybe need to improve the
smartness").

## Problem

1. "🔊 Hear it" plays the song, but the player then has to work out what
   state the app is in: listening was switched off unless it was on before,
   progress is only reset at the very end, and the keyboard does not show
   the notes being played.
2. After finishing, or after getting lost half way, the player has to find
   and tap "Try again" / "Restart" before playing again.
3. On an iPad in landscape the keyboard with the hand falls below the
   screen; the status line is small and unlabelled.

## What changes

### Smarter retry (commit 1)

1. Tapping **Hear it** means "show me, then I try again":
   - progress resets to the first note straight away;
   - while the song plays, the score **and the keyboard** (target key, hand
     position, finger) follow the music, so it is a demonstration;
   - the button becomes **■ Stop**; stopping counts as "I'm ready";
   - listening starts in the same tap (needed on iPad), but anything heard
     during playback and for a short moment after is ignored, so the app
     does not grade its own sound;
   - when the song ends (or is stopped) a cue says **🎹 Your turn!** and
     the app waits on the first note.
   - With a MIDI piano (no echo problem) playing a key during the demo
     stops it and starts the try with that key.
2. **Starting over by playing**: if the player is lost and plays the first
   two notes of the song (as two wrong notes in a row), the app restarts
   from the top and counts them ("Starting again from the top").
3. **After finishing**, listening stays on; playing the song's first note
   starts a new try at once (no need to tap "Try again").

The detection rules live in a small pure module (`src/practice/retry.ts`)
with unit tests.

### Tidier UI (commit 2)

1. Practice: a progress bar ("Note 3 of 28"), a clearer status line, and a
   tighter layout so score + keyboard + hand fit on an iPad in landscape.
2. Result card: 1–3 stars and "New best!" when beaten.
3. Home: a "Continue" card for the last song played and the next lesson.
4. Small fixes: link-buttons are not underlined.

## Limits

- The mic cannot tell the player's piano from the app's own speaker, so
  during the demo the mic is muted on purpose: with the microphone you
  cannot play along with the demo.
- "Starting over" only triggers on two wrong notes that match the start;
  a song whose opening repeats later is unaffected because correct notes
  are never treated as a restart.

## Testing

Unit tests for the retry rules; Playwright: Hear it → Your turn → fake MIDI
notes are graded from the first note; screenshots on iPad landscape and phone.

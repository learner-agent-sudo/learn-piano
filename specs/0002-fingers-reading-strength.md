# Spec 0002: Hand placement, reading course, finger strength, hosting

Status: Approved by owner, 2026-12-07 (owner asked for these features).

## Owner's setup

Roland E-X10 arranger keyboard: 61 keys (C2 to C7), touch-sensitive, with a
USB COMPUTER port (USB-B) that sends MIDI. Devices: Mac Air, iPad, iPhone and
Android.

Consequences:
- Mac Air + USB cable + Chrome/Edge = exact notes and key velocity through Web
  MIDI. This is the best setup for this owner.
- iPad/iPhone: mic only (no Web MIDI in Safari) until the native wrapper.
- Middle C on a 61-key board is the **third C from the left**.
- For velocity feedback, the E-X10 key touch must not be set to "fixed".

## Features

1. **Where to put your fingers**
   - Before each song or exercise, a "Get ready" panel shows the starting hand
     position: which key each finger rests on, drawn on the keyboard.
   - While playing, the keyboard shows the finger number on every key of the
     current hand position. The next key is highlighted in bold.
   - A "Hand position and posture" lesson covers sitting, curved fingers,
     relaxed wrist, finding middle C on a 61-key board, and C position.
2. **How to read sheet music**: a step-by-step course with drawn examples and
   "hear it" buttons: the staff, treble clef, bass clef and the grand staff,
   note lengths, rests, bars and time signatures, sharps and flats, finger
   numbers, and steps and skips. A rhythm quiz asks how many beats a note gets.
3. **Finger strength and independence**: exercises with a metronome:
   repeated-note taps for each finger, finger pairs (trills, including the weak
   4-5), Hanon Exercise No. 1 (1873, public domain), and the C major scale
   with the thumb passing under. Results show:
   - right notes (as in songs),
   - **evenness of touch** (MIDI velocity; rough loudness from the mic),
   - **steadiness** (how even the time between notes is).
   Honest note: the app cannot build strength itself. It guides short daily
   exercises and measures evenness and steadiness, which improve as strength and
   control improve. Includes a stop-if-it-hurts warning.
4. **Hosting**: GitHub Pages deploy workflow. The site URL is
   https://learner-agent-sudo.github.io/learn-piano/ once the owner merges to
   `main` and turns on Pages (Settings → Pages → Source: GitHub Actions).

## Testing

Unit tests: hand-position derivation, exercise statistics (evenness and
steadiness), exercise data validity. Browser checks with screenshots for every
new screen.

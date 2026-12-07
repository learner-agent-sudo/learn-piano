# Spec 0001: Piano tutor MVP (stage 1)

Status: Approved by owner, 2026-12-07
Process: OpenStack style. This spec comes first, then a series of small
patches. Each patch builds and passes `npm test` before the next one starts.

## Problem

A complete beginner (later, their family) wants to learn which fingers to use
and how to read sheet music, practising on an acoustic or digital piano, using
an iPad, a MacBook Air, an iPhone and an Android phone.

## Decisions

| Topic | Decision | Why |
|-------|----------|-----|
| Platform | Installable web app (PWA), TypeScript + Vite, no framework | Runs on all 4 devices from one codebase; can be wrapped with Capacitor later |
| Notation | VexFlow, fed by our own small JSON song format | Simple, MIT-licensed, enough for beginner pieces |
| Audio input | Microphone + YIN pitch detection (our own code) | Works everywhere, no AI needed |
| MIDI input | Web MIDI API when the browser has it | Exact notes; Chrome/Edge on Mac and Android |
| User sheet music | Import PDF / photos; view only | Recognising notes in a PDF/photo (OMR) needs AI, so it is a later stage |
| Storage | On device only: localStorage (profiles, progress), IndexedDB (files) | Private, no account; cloud sync later |
| Songs | Public-domain melodies, entered by hand | No copyright issues |

## Known limitations (stated honestly)

1. The mic detects **one note at a time**. Chords, and fast or very soft
   playing, can be missed or misread. Room noise hurts accuracy.
2. **No MIDI on iPhone/iPad browsers**: Safari has no Web MIDI. That needs a
   native wrapper (stage 2).
3. The app **cannot see which finger** you used. It shows the suggested finger
   numbers and checks only the notes.
4. Imported PDFs/photos are **view only**. The app cannot listen against them
   until OMR is added (stage 3, AI).

## Stage 1 features

1. Profiles: create, choose and delete local profiles (family members).
2. Lessons for beginners:
   - The keyboard: find middle C, and the names of the white keys.
   - Finger numbers 1-5 for each hand, with finger-exercise patterns.
   - Reading notes: quiz on treble and bass clef notes.
3. Song library: public-domain songs with suggested finger numbers.
4. Practice mode: the app shows the score, highlights the next note, listens
   (mic or MIDI) and waits until the right note is played. At the end it says
   how accurate you were and which notes were missed.
5. My sheet music: import PDF or image files, view them page by page, kept on
   the device.
6. Works offline once installed.

## Later stages (not in this spec)

- Stage 2: Capacitor native wrapper (iOS MIDI), timing/rhythm scoring with a
  metronome, MusicXML import.
- Stage 3 (AI): OMR for PDFs/photos, polyphonic transcription from the mic,
  hand/finger tracking with the camera, spoken feedback.
- Optional cloud sync of profiles across devices.

## Testing

- Unit tests (Vitest) for the music theory helpers, the pitch detector
  (synthetic sine and piano-like waves), the practice engine and storage.
- Manual test on real devices: mic permission, and pitch accuracy on a real
  piano.

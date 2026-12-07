# Learn Piano

A web app for beginners learning **finger numbers** and **reading sheet music**.
It listens as you play (microphone or MIDI) and tells you how you did. Family
members each get their own profile, stored only on the device.

Runs in the browser on iPad, iPhone, Mac and Android, and can be installed to
the home screen and used offline.

## What it does (stage 1)

- **Profiles**: one per family member; progress is kept separately.
- **Lessons**: find the keys, finger numbers (with a hand diagram and a
  C-position drill), reading notes in the treble and bass clefs.
- **Songs**: public-domain pieces with suggested finger numbers. The app
  highlights the next note on the score and the keyboard, waits for you to play
  it, then gives a score and comments (bars to practise, common mix-ups,
  finger tips). "Hear it" plays the song.
- **My sheet music**: import PDFs or photos and read from them on the device.
- **Settings**: microphone or MIDI input; show or hide note names.

## Honest limitations

| Limitation | Why | Plan |
|---|---|---|
| Mic hears one note at a time | Chords need polyphonic transcription (AI) | Stage 3 |
| Mic accuracy depends on the room | Noise, echo, very soft or fast playing | Use MIDI where possible |
| No MIDI on iPhone/iPad | Safari has no Web MIDI | Stage 2: native wrapper (Capacitor) |
| Can't tell which finger you used | Needs camera hand tracking (AI) | Stage 3 |
| Imported PDFs/photos are view-only | Reading notes from images needs OMR (AI) | Stage 3 |
| Rhythm isn't scored | Wait mode checks notes only | Stage 2: metronome and timing |

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run build      # production build in dist/
npm run preview    # serve the build at http://localhost:4173
```

**Using it on iPad / iPhone / Android:** the browser only allows the microphone
on `https://` sites (or `localhost`), so for other devices the app must be
hosted over HTTPS, for example on GitHub Pages, Netlify or Cloudflare Pages
(serve the `dist/` folder). Then open the link and choose *Add to Home Screen*.

**MIDI:** connect the piano by USB (or Bluetooth MIDI) and use Chrome or Edge
on the Mac or Android, then pick *MIDI* in Settings.

## Project layout

```
specs/          design specs (written and agreed before coding)
src/music/      note theory, song format, song library
src/audio/      YIN pitch detection, note tracking, mic/MIDI input, synth
src/practice/   wait-mode practice engine and feedback comments
src/store/      profiles/progress (localStorage), sheet files (IndexedDB)
src/ui/         router, score (VexFlow), keyboard, screens
tests/          Vitest unit tests
```

## How we develop

OpenStack style: each feature starts as a spec in `specs/`, then lands as a
series of small commits. Each commit must pass typecheck, tests and build;
`.github/workflows/ci.yml` enforces this on every push.

## Adding a song

Add an entry to `src/music/songs.ts`. Notes use `pitch:beats:finger`, for
example `E4:1:3` is E above middle C, one beat, finger 3, and `rest:1` is a one-beat
rest. Use only public-domain music. The tests check that every bar adds up.

# Spec 0008: Practise along with YouTube videos

Status: Requested by owner, 2026-12-27 ("include Youtube content into this
app … each time it loads from the first minutes … have a marker somewhere
so i know my last play … I need it to be repeated few times in order for me
to practice the skills there").

## Problem

1. Lesson videos on YouTube are useful, but YouTube starts them from the
   beginning each time, so the player has to find their place again.
2. To learn a passage it must be watched several times in a row; doing
   that by hand (drag back, play, drag back) breaks concentration.

## What changes

A new **Videos** section (menu entry with a play icon). Each commit
keeps tests and the build green.

1. **Video list (commit 1).** Paste a YouTube link (watch, youtu.be,
   shorts, embed or live links; a `t=` time is kept) to add a video to
   your list. Each card shows the thumbnail, your title, where you
   stopped ("Stopped at 12:34 of 25:10") and a progress bar. Videos are
   kept per profile, on this device only, like everything else.
2. **Player with resume (commit 2).** The official YouTube player
   (IFrame Player API, privacy-enhanced `youtube-nocookie.com` host).
   The app saves where you are every few seconds, on pause and when you
   leave. When you come back it offers **Resume from 12:34** or **Start
   over**; resume starts 3 seconds early so you don't miss the phrase.
3. **Markers (commit 2).** *Add marker here* saves the current time with
   an optional name (e.g. "Left hand starts"). Tap a marker to jump to
   it; markers can be renamed or deleted. Shown as ticks on a timeline
   bar under the video too.
4. **Repeat a section (commit 3).** Set **A** (start) and **B** (end) from
   the current time, or from a marker; choose how many times (2, 3, 5,
   10 or until stopped) and a speed (0.5×, 0.75×, 1×). The app plays A→B,
   jumps back to A, counts the repeats ("Repeat 2 of 5") and stops at B
   on the last one. The section and settings are remembered per video.
   The loop rules are a small pure module (`src/practice/videoLoop.ts`)
   with unit tests.

## Rules and limits (honest)

- **Needs internet.** Videos stream from YouTube; offline, the page says
  so instead of showing a broken player. The rest of the app still works
  offline.
- **Some videos can't be embedded.** If the owner turned embedding off
  (or it is age-restricted), the player reports an error; the page then
  shows **Open on YouTube** (starting at your saved time) instead.
- **Timing is approximate.** The player is checked 4 times a second, so a
  loop may overshoot B by up to about a quarter of a second.
- The app never downloads or stores the video itself; only the link,
  title, times and markers are saved.
- Touch targets stay at least 44 px, except the menu on very narrow
  phones (≤ 400 px), where six menu icons are 40 px wide to fit.

## Not in scope

- Searching YouTube from inside the app (needs an API key).
- Listening to the piano while a video plays (the video's own sound
  would be graded).
- Sharing video lists between profiles or devices.

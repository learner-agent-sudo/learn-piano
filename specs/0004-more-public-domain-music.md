# Spec 0004: More public-domain music

Status: Requested by owner, 2026-12-08 ("Pls get me more music").

## Goal

Grow the built-in library with well-known public-domain pieces, each with
finger numbers, so the hand pictures and the practice checks work for them.

## Sources and copyright rules

- Only music whose composer died long ago, or traditional tunes, and only
  the original melody: no modern arrangement, lyrics or editions.
- Pieces are typed in by hand in the app's own format, with our own
  fingering. Nothing is copied from freemium sites (MuseScore.com, 8notes,
  Musicnotes); their editions can be copyrighted even when the music is not.
- Not included: songs that are still under copyright (for example
  Hallelujah, The Wheels on the Bus, Kookaburra).

## This round

1. Classical and seasonal melodies, right hand, levels 2 to 3:
   Good King Wenceslas, Deck the Halls, Silent Night, Auld Lang Syne,
   Joy to the World, Für Elise (opening, right hand only).
2. Left-hand versions of the right-hand songs that stay in the C position
   (C4 to G4, fingers 1-5): the melody an octave lower, fingers mirrored.
3. Time signatures with an eighth-note beat (Für Elise is in 3/8): songs
   may name their time signature for display; beats are still counted in
   quarter notes.

## Out of scope (later rounds)

- Importing MusicXML or MIDI files from free libraries (Mutopia, OpenScore,
  IMSLP), see the discussion of 2026-12-07.
- Two hands together.

## Testing

The existing library checks apply to every new piece: every bar is full,
every note has a finger, notes stay within C3 to C6, and in every hand
position the finger order follows the pitch order. New checks: left-hand
copies mirror the right-hand fingers, and a song's time signature, if given,
matches its bar length.

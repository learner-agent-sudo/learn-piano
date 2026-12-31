# Spec 0008: More songs, finding any key, and reaching A and B

Status: Requested by owner, 2026-12-31 ("Pls include more songs. Also some
music theory like how to find the keys and how to move hands say if i need to
press A or B").

## 1. More songs

About 30 more public-domain pieces, under the copyright rules of spec 0004:
nursery and folk songs, carols and famous classical themes, levels 1 to 3.
Left-hand copies of the ones that stay in the C position.

New this time: the notes of each melody (not the rhythm) are compared with
published tune collections, because the last round was typed from memory only:
the Essen, Ryan's Mammoth and O'Neill's collections in the `music21` package,
and the 214,000 public-domain tunes of the `irishman` data set. The comparison
is a development check; nothing is copied from those files.

Result: 23 of the 29 new pieces, and all the earlier songs except London
Bridge (close variants only) and Für Elise (not in the collections), match a
published tune (Jasmine Flower in a close variant). Not confirmed this way: Go Tell Aunt Rhody, Spring, the Canon,
the Mountain King, the Bridal Chorus and Eine kleine Nachtmusik (the last two
agree with web sources for their opening notes).

Songs in 6/8 get their notes beamed in threes, and the song list shows the
real time signature.

## 2. "Find the keys" becomes a lesson, not only a quiz

An explorer comes before the quiz: tap a letter and every key with that name
lights up, the groups of two and three black keys are coloured, and one
sentence says how to find it ("A: between the 2nd and 3rd of the three black
keys"). It also shows where that note is written on the staff.

## 3. New lesson: "Reaching A, B and beyond"

The player's question: my five fingers are on C D E F G; the music wants A or
B; what do I do?

1. **The rule**, three questions in order:
   - Is the note under my hand? Then play it, do not move.
   - Is it one key outside, and does the tune come straight back? Stretch.
   - Otherwise move the hand, so that the note *and the notes after it* are
     under the five fingers.
2. **Ask the app**: choose hand, note (A, B, C above; B, A below) and what
   the tune does next. The app answers with the move, the finger and the
   reason, and shows it on the keyboard with sound.
3. **Quiz**: "Stay, stretch or move?" with the next notes given.
4. Links to exercises and songs that use A and B.

The rule is a pure function, `adviseReach()` in `src/music/reach.ts`, so the
answer, the demo and the quiz always agree.

New exercises: reach A and B, right and left hand.

## 4. A stretch must look like a stretch

Found while building this: on "Stretch finger 5" the drawn hand slid along
as a whole. `shownPositions()` keeps the resting fingers on their keys, in
practice and in the lessons.

## Out of scope

- Musical keys and scales (C major, G major, key signatures) as a theory
  topic: the reading course covers sharps and flats; ask the owner first.
- Two hands together; importing scores.

## Testing

The library checks for every piece; unit tests for `adviseReach` (each rule,
both hands) and that each demo's cue agrees with the advice; Playwright: every
song plays through on the stage at iPad and phone sizes; screenshots.

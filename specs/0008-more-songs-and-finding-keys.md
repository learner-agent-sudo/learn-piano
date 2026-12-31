# Spec 0008: More songs, finding any key, and reaching A and B

Status: Requested by owner, 2026-12-31 ("Pls include more songs. Also some
music theory like how to find the keys and how to move hands say if i need to
press A or B").

## 1. More songs

About 30 more public-domain pieces, under the copyright rules of spec 0004:
nursery and folk songs, carols and famous classical themes, levels 1 to 3.
Left-hand copies of the ones that stay in the C position.

New this time: each melody is compared with a published folk-tune collection
(the Essen, Ryan's Mammoth and O'Neill's collections in the `music21`
package) or with a web source, because the last round was typed from memory
only. The comparison is a development check; nothing is copied from those
files. Pieces that cannot be confirmed are left out or reported to the owner.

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

## Out of scope

- Musical keys and scales (C major, G major, key signatures) as a theory
  topic: the reading course covers sharps and flats; ask the owner first.
- Two hands together; importing scores.

## Testing

The library checks for every piece; unit tests for `adviseReach` (each rule,
both hands) and that each demo's cue agrees with the advice; Playwright: every
song plays through on the stage at iPad and phone sizes; screenshots.

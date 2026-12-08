# Spec 0005: Teach how the hand moves

Status: Requested by owner, 2026-12-08 ("You need to teach me how my hands
can move ... what if they are not in the default position").

## Problem

Songs leave the five-finger position often. The app shows the new hand
place and says "Move!", but never teaches the ways a hand gets there.

## The four moves (beginner technique)

1. **Shift**: lift the whole hand and put it down on a new five-finger
   place (e.g. thumb from C to G). Look ahead, move during a long note or
   rest.
2. **Stretch**: keep the hand where it is and reach one key further with the
   thumb or little finger, then come back.
3. **Thumb under**: the thumb passes under fingers 2-3-4 to play the next
   key on; right hand going up, left hand going down (C major scale: F).
4. **Finger over**: finger 2, 3 or 4 crosses over the thumb; right hand
   going down, left hand going up.

## What changes

1. `classifyMove(from, to, hand)`: given the last note before a hand move
   and the first note after it (finger and key), and the two hand
   positions, name the move: thumb under, finger over, stretch or shift
   (with direction: up or down).
2. Practice: the "Move!" cue names the move ("Thumb under", "Finger 3
   over", "Stretch", "Shift up"). The hand picture still shows where.
3. A new lesson, "Moving your hand", after "Finger numbers": one card per
   move with a short text and an animated keyboard demo (hand picture,
   pulsing finger, sound) the player can replay, and a link to an exercise.
4. Exercises for the moves, right and left hand where it makes sense:
   shift (C position to G position and back), stretch (C position, little
   finger reaches A), thumb under and finger over (C-D-E-F and back).

## Testing

Unit tests for `classifyMove` (one per kind, both hands); the exercise
library passes the existing song checks; the lesson renders and its demo
steps through the notes with the hand moving at the right note.

# Spec 0007: Visual redesign (icons, illustrations, light animation)

Status: Requested by owner, 2026-12-15 ("improve the design and layout of
this learning site … adding more icons, gifs, pictures"). Mock-ups approved
on the design canvas "Learn Piano redesign".

## Problem

1. Screens are plain cards with emoji icons; emoji look different on every
   device and cannot be coloured to match the app.
2. Navigation is a back button and a home button only; there is no way to
   jump between sections.
3. Lessons are one flat list of 10 cards: you can't see which are done or
   what comes next.
4. Song cards all look alike, so levels are hard to scan.

## What changes

Each step is one commit; tests and the build must pass after each.

1. **Look and navigation.** Self-hosted fonts (Inter for text, Bricolage
   Grotesque for headings, via `@fontsource-variable`, so they work
   offline). New colour tokens (navy ink, warm paper, orange = right hand,
   blue = left hand, green = done). A top bar with the logo and a menu with
   icons (Home, Lessons, Songs, Finger strength, My sheet music),
   Settings as a gear icon and the profile as a chip. Icons are inline
   stroke SVG from one module, `src/ui/icons.ts`.
2. **Home.** Greeting with a small animated piano (a key presses, notes
   float up); a large *Continue* card; a *Your learning path* strip for
   lessons 1–5; section cards with a drawn picture on top.
3. **Lessons.** A ring showing lessons done; an *Up next* panel with a
   looping hand-shift demo; lessons grouped into three stages, each with
   a done tick or its number and its own icon.
4. **Songs.** Search box with an icon, filter chips, and each card with a
   coloured strip and a level icon (sprout, leaf, tree).
5. **Practice.** Icons on the buttons, the next note and its finger in
   panels, a pulsing ring on the next key's finger number.

### Other screens (requested 2026-12-15: "Restyle other screens")

6. **Lesson pages.** Every lesson page and reading-course step opens with
   the same header (lesson number, stage, icon, title) and ends with
   *All lessons* and *Next: …* buttons; the router adds both, using
   `lessonForRoute()`. Emoji in lesson pages become icons; the reading
   course gets a step tracker (done steps green, current step dark).
7. **Finger strength.** Header, safety and technique tips as icon cards,
   exercise cards like song cards.
8. **Settings and profiles.** Input choices as selectable cards with
   icons; the profile screen gets a welcome illustration and profile cards.
9. **My sheet music and microphone test.** Icons on buttons, cards in the
   new style.

Cue text in practice ("👍 Thumb under", "➡️ Move your hand right") keeps its
symbols: they are part of the spoken-style cue, tested, and quick to read.

## Rules

- Animations are CSS only, loop quietly and stop under
  `prefers-reduced-motion: reduce`.
- No GIFs or photos are shipped: drawn SVG is smaller, sharp on every
  screen and matches the colours. Real photos (for example of posture)
  can be added later by the owner.
- "Done" for a lesson: its quiz has been answered at least once, or a
  later lesson's quiz has (the player moved past it). "Up next" is the
  first lesson after the last done one. Rule and lesson list live in
  `src/ui/lessonPlan.ts`, shared by Home and Lessons, with unit tests.
- Text contrast at least 4.5:1; touch targets at least 44 px.

## Not in scope

- Tracking which non-quiz lessons were visited (needs a store change).
- Dark mode.

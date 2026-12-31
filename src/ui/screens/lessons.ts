import type { Ctx } from '../app';
import type { Finger, Hand } from '../../music/song';
import { clear, h } from '../dom';
import { isWhiteKey, midiToNote, noteToMidi, pitchClassName } from '../../music/theory';
import type { NoteInput } from '../../audio/input';
import { playMidi } from '../../audio/synth';
import { Keyboard } from '../keyboard';
import { drawSingleNote } from '../score';
import { blackGroup, describeKey, KEY_RULES, keysNamed, LETTERS, type Letter } from '../../music/findKeys';

export function lessonsScreen(root: HTMLElement, ctx: Ctx): void {
  const quiz = ctx.data().quiz;
  const stat = (id: string) => {
    const q = quiz[id];
    return q ? h('span', { class: 'badge ok' }, `${q.correct}/${q.asked} right`) : '';
  };
  const card = (n: number, href: string, title: string, text: string, id?: string) =>
    h('a', { class: 'card', href }, h('span', { class: 'badge' }, `Lesson ${n}`), ' ', id ? stat(id) : '', h('h2', {}, title), h('p', { class: 'muted' }, text));
  root.append(
    h('h1', {}, 'Lessons'),
    h('p', { class: 'muted' }, 'Go in order. A few minutes a day works better than one long session.'),
    h('div', { class: 'grid' },
      card(1, '#/lesson/position', 'Hand position and posture', 'How to sit, how to shape your hand, and where each finger goes.'),
      card(2, '#/lesson/keyboard', 'Find the keys', 'Tap a letter to see where it is. The black keys show you the way, and then a quiz.', 'keys'),
      card(3, '#/lesson/fingers', 'Finger numbers', 'Thumb is 1, little finger is 5, on both hands. Drill them until it is automatic.', 'fingers'),
      card(4, '#/lesson/moves', 'Moving your hand', 'Shift, stretch, thumb under and finger over: how to reach notes outside your five fingers.'),
      card(5, '#/lesson/reach', 'Reaching A, B and beyond', 'Fingers on C to G, and the music wants A or B? Stay, stretch or move: ask, watch, then a quiz.', 'reach'),
      card(6, '#/learn-reading/1', 'How to read sheet music', 'Staff, clefs, note lengths, rests, bars, sharps and flats, step by step.', 'reading-course'),
      card(7, '#/lesson/reading/treble', 'Reading notes: treble clef', 'Right-hand notes from middle C up.', 'read-treble'),
      card(8, '#/lesson/reading/bass', 'Reading notes: bass clef', 'Left-hand notes below middle C.', 'read-bass'),
      card(9, '#/lesson/rhythm', 'Rhythm: how many beats?', 'Name the length of notes and rests.', 'rhythm'),
      card(10, '#/exercises', 'Finger strength', 'Short daily exercises for strong, even, independent fingers.'),
      card(11, '#/songs', 'Warm-ups and first songs', 'Five-finger warm-ups, then Hot Cross Buns and more.'),
    ),
  );
}

export const RHYTHM_ITEMS: { pitch: string; beats: number; name: string }[] = [
  { pitch: 'B4', beats: 4, name: 'whole note' },
  { pitch: 'B4', beats: 3, name: 'dotted half note' },
  { pitch: 'B4', beats: 2, name: 'half note' },
  { pitch: 'B4', beats: 1.5, name: 'dotted quarter note' },
  { pitch: 'B4', beats: 1, name: 'quarter note' },
  { pitch: 'B4', beats: 0.5, name: 'eighth note' },
  { pitch: 'rest', beats: 4, name: 'whole rest' },
  { pitch: 'rest', beats: 2, name: 'half rest' },
  { pitch: 'rest', beats: 1, name: 'quarter rest' },
];
const BEAT_LABEL: Record<number, string> = { 0.5: '½', 1: '1', 1.5: '1½', 2: '2', 3: '3', 4: '4' };

export function rhythmLesson(root: HTMLElement, ctx: Ctx): void {
  const box = h('div');
  const feedback = h('p');
  const tally = h('span', { class: 'muted' });
  let item = RHYTHM_ITEMS[0], right = 0, asked = 0, locked = false;
  const next = async () => {
    locked = false;
    item = pick(RHYTHM_ITEMS, item);
    await drawSingleNote(box, item.pitch, 'treble', item.beats);
  };
  const answer = (beats: number) => {
    if (locked) return;
    locked = true;
    const ok = beats === item.beats;
    asked++;
    if (ok) right++;
    ctx.store.recordQuiz(ctx.profile.id, 'rhythm', ok);
    feedback.className = ok ? 'feedback-ok' : 'feedback-bad';
    feedback.textContent = `${ok ? '✓ Yes!' : '✗ No.'} A ${item.name} lasts ${BEAT_LABEL[item.beats]} beat${item.beats === 1 ? '' : 's'} (in 4/4).`;
    tally.textContent = `${right} / ${asked} right`;
    setTimeout(next, ok ? 900 : 2200);
  };
  root.append(
    h('h1', {}, 'Rhythm: how many beats?'),
    h('p', {}, 'How many beats does this note or rest last? (The beat is a quarter note.) Not sure? See ', h('a', { href: '#/learn-reading/5' }, 'How long is a note?'), '.'),
    tally,
    h('div', { class: 'card' }, box),
    h('div', { class: 'row' }, ...Object.entries(BEAT_LABEL).sort((a, b) => Number(a[0]) - Number(b[0])).map(([v, l]) =>
      h('button', { class: 'btn', style: 'min-width:60px;font-weight:700', onclick: () => answer(Number(v)) }, l))),
    feedback,
  );
  void next();
}

/** Shared drill loop: shows a question, accepts a played or tapped note, keeps score. */
interface Question { prompt: Node; check: (midi: number) => boolean; target?: number; finger?: number; answerText: string }

function drill(root: HTMLElement, ctx: Ctx, quizId: string, intro: Node[], make: () => Question | Promise<Question>, kb: Keyboard, extra?: HTMLElement): { cleanup: () => void; answer: (midi: number) => void } {
  const promptBox = h('div', { class: 'card' });
  const feedback = h('p');
  const tally = h('span', { class: 'muted' });
  const listenBtn = h('button', { class: 'btn primary' }, '🎤 Answer by playing');
  let right = 0, asked = 0, q: Question | undefined, input: NoteInput | undefined, locked = false;

  const nextQ = async () => {
    locked = false;
    q = await make();
    clear(promptBox).append(q.prompt);
    kb.setTarget(null);
  };
  const answer = (midi: number) => {
    if (!q || locked) return;
    locked = true;
    const ok = q.check(midi);
    asked++;
    if (ok) right++;
    ctx.store.recordQuiz(ctx.profile.id, quizId, ok);
    kb.flash(midi, ok);
    feedback.className = ok ? 'feedback-ok' : 'feedback-bad';
    feedback.textContent = ok ? `✓ Yes! ${q.answerText}` : `✗ You played ${pitchClassName(midiToNote(midi))}. ${q.answerText}`;
    if (!ok && q.target !== undefined) kb.setTarget(q.target, q.finger);
    tally.textContent = `${right} / ${asked} right`;
    setTimeout(nextQ, ok ? 900 : 2200);
  };
  listenBtn.addEventListener('click', async () => {
    if (input) {
      input.stop();
      input = undefined;
      listenBtn.textContent = '🎤 Answer by playing';
      return;
    }
    try {
      input = await ctx.listen(answer);
      listenBtn.textContent = '■ Stop listening';
    } catch (e) {
      feedback.textContent = `Could not start: ${(e as Error).message}`;
    }
  });
  kb.onPress((m) => {
    playMidi(m, 0.4);
    answer(m);
  });
  root.append(...intro, h('div', { class: 'row' }, listenBtn, tally), promptBox, feedback, extra ?? '', kb.el);
  void nextQ();
  return { cleanup: () => input?.stop(), answer };
}

const WHITE = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const pick = <T,>(a: T[], not?: T): T => {
  let x: T;
  do x = a[Math.floor(Math.random() * a.length)]; while (a.length > 1 && x === not);
  return x;
};

/** Tap a letter (or a key): every key with that name lights up, with the rule for finding it. */
export function keyExplorer(): HTMLElement {
  const [lo, hi] = [48, 72];
  const kb = new Keyboard(lo, hi);
  kb.tint(blackGroup(2, lo, hi), 'grp2');
  kb.tint(blackGroup(3, lo, hi), 'grp3');
  const text = h('p', { class: 'explore-rule', 'aria-live': 'polite' });
  const staff = h('div');
  const staffName = h('div', { class: 'muted small' });
  const buttons = h('div', { class: 'quiz-answers' });
  const show = (midi: number, all: boolean) => {
    const name = pitchClassName(midiToNote(midi));
    kb.tint(all ? keysNamed(name, lo, hi) : [midi], 'found');
    text.textContent = describeKey(midi);
    buttons.querySelectorAll('button').forEach((b) => b.classList.toggle('primary', b.textContent === name));
    staffName.textContent = `${midiToNote(midi)} on the staff`;
    // The course teaches the treble clef from middle C up; lower keys are left-hand notes.
    void drawSingleNote(staff, midiToNote(midi), midi >= 60 ? 'treble' : 'bass', 1);
  };
  LETTERS.forEach((l) => buttons.append(h('button', { class: 'btn', onclick: () => {
    const midi = noteToMidi(`${l}4`);
    playMidi(midi, 0.5);
    show(midi, true);
  } }, l)));
  kb.onPress((m) => { playMidi(m, 0.5); show(m, isWhiteKey(m)); });
  show(noteToMidi('C4'), true);
  return h('div', { class: 'card explorer' }, h('p', { class: 'muted' }, 'Tap a letter, or any key:'), buttons, text, kb.el,
    h('div', { class: 'ask-note' }, staff, staffName));
}

export function keyboardLesson(root: HTMLElement, ctx: Ctx): () => void {
  const kb = new Keyboard(48, 72, { labels: false });
  let last = '';
  return drill(root, ctx, 'keys', [
    h('h1', {}, 'Find the keys'),
    h('p', {}, 'White keys all look the same, so look at the ', h('strong', {}, 'black keys'), ' first. They come in groups of ',
      h('span', { class: 'grp grp2' }, 'two'), ' and ', h('span', { class: 'grp grp3' }, 'three'), ', over and over, all along the piano.'),
    keyExplorer(),
    h('div', { class: 'card' },
      h('h2', {}, '🧭 Finding your way'),
      h('ul', {},
        h('li', {}, 'The white keys use only seven letters: A B C D E F G. After G it starts again with ', h('strong', {}, 'A'), '. So the key after G is A, and the next is B.'),
        h('li', {}, 'To the right the notes get higher, to the left lower.'),
        h('li', {}, h('strong', {}, 'Middle C'), ' is the third C from the left on a 61-key piano such as the Roland E-X10.'),
        h('li', {}, 'Learn C and F first (left of the two, left of the three). From there, count one or two keys to any other.'))),
    h('h2', {}, 'Now find them yourself'),
    h('p', { class: 'muted' }, 'No names this time. Play the key on your piano (any octave), or tap it below.'),
  ], () => {
    const name = (last = pick(WHITE, last));
    return {
      prompt: h('div', { style: 'font-size:2.4rem;font-weight:800;text-align:center' }, `Find ${name}`),
      check: (m) => pitchClassName(midiToNote(m)) === name,
      target: noteToMidi(`${name}4`),
      answerText: `${name} is ${KEY_RULES[name as Letter].rule}.`,
    };
  }, kb).cleanup;
}

/** Both hands in C position: left 5-1 on C3-G3, right 1-5 on C4-G4. */
export function cPosition(): { hand: Hand; pos: Map<Finger, number> }[] {
  const left = new Map<Finger, number>(), right = new Map<Finger, number>();
  ['C3', 'D3', 'E3', 'F3', 'G3'].forEach((n, i) => left.set((5 - i) as Finger, noteToMidi(n)));
  ['C4', 'D4', 'E4', 'F4', 'G4'].forEach((n, i) => right.set((i + 1) as Finger, noteToMidi(n)));
  return [{ hand: 'L', pos: left }, { hand: 'R', pos: right }];
}

export function positionLesson(root: HTMLElement): void {
  const kb = new Keyboard(45, 74, { hands: true });
  kb.setHands(cPosition());
  kb.setTarget(noteToMidi('C4'), 1);
  const tip = (icon: string, title: string, text: string) =>
    h('div', { class: 'card' }, h('div', { class: 'big' }, icon), h('h2', {}, title), h('p', {}, text));
  root.append(
    h('h1', {}, 'Hand position and posture'),
    h('div', { class: 'grid' },
      tip('🪑', '1. Sit well', 'Sit on the front half of the seat, back straight, feet flat. Set the height so your forearms are level with the keys and your elbows are a little in front of your body.'),
      tip('🖐️', '2. Shape your hand', 'Curve your fingers as if holding a ball. Play on the fingertips, and on the side tip of the thumb. Keep the wrist level and relaxed, not dropped or raised.'),
      tip('🔍', '3. Find middle C', 'On your 61-key Roland E-X10, middle C is the third C from the left. A C is the white key just left of each group of two black keys.'),
      tip('✋', '4. C position', 'Right thumb (1) on middle C, then fingers 2-5 on D, E, F, G. Left little finger (5) on the C below, fingers 4-1 on D, E, F, G.'),
    ),
    h('h2', {}, 'Both hands in C position'),
    h('p', { class: 'muted' }, 'Middle C (blue) is under the right thumb.'),
    kb.el,
    h('p', {}, 'Next: play the ', h('a', { href: '#/practice/rh-five-finger' }, 'right-hand warm-up'), ' and the ', h('a', { href: '#/practice/lh-five-finger' }, 'left-hand warm-up'), ', slowly, watching that each finger stays over its own key.'),
  );
}

export function fingersLesson(root: HTMLElement, ctx: Ctx): () => void {
  const kb = new Keyboard(45, 74, { hands: true });
  kb.setHands(cPosition());
  let last = '';
  return drill(root, ctx, 'fingers', [
    h('h1', {}, 'Finger numbers'),
    h('p', {}, 'Both hands are numbered from the thumb: ', h('strong', {}, 'thumb = 1'), ', index = 2, middle = 3, ring = 4, little finger = 5.'),
    h('p', {}, h('strong', {}, 'C position: '), 'right thumb on middle C, fingers on C D E F G. Left little finger on the C below, fingers on C D E F G (5 4 3 2 1).'),
    h('p', { class: 'muted' }, 'Drill: keep both hands in C position and play the key under the finger shown. Curve your fingers like holding a ball.'),
  ], () => {
    let q: string;
    do q = `${pick(['R', 'L'])}${1 + Math.floor(Math.random() * 5)}`; while (q === last);
    last = q;
    const hand = q[0], f = Number(q[1]);
    const name = hand === 'R' ? `${'CDEFG'[f - 1]}4` : `${'GFEDC'[f - 1]}3`;
    const midi = noteToMidi(name);
    return {
      prompt: h('div', { style: 'font-size:2rem;font-weight:800;text-align:center' }, `${hand === 'R' ? 'Right' : 'Left'} hand, finger ${f}`),
      check: (m) => m === midi,
      target: midi, finger: f,
      answerText: `${hand === 'R' ? 'Right' : 'Left'} finger ${f} plays ${name[0]}${hand === 'R' ? ' (middle C position)' : ' below middle C'}.`,
    };
  }, kb).cleanup;
}

const RANGES: Record<string, string[]> = {
  treble: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'],
  bass: ['F2', 'G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4'],
};

export function readingLesson(root: HTMLElement, ctx: Ctx, [clefParam]: string[]): () => void {
  const clef = clefParam === 'bass' ? 'bass' : 'treble';
  const kb = new Keyboard(clef === 'bass' ? 36 : 60, clef === 'bass' ? 60 : 84, { labels: false });
  let last = '';
  let current = '';
  const letterButtons = h('div', { class: 'quiz-answers' });
  let answer: (midi: number) => void = () => {};
  // A letter answer counts as that letter in the octave of the note shown.
  WHITE.forEach((l) => letterButtons.append(h('button', { class: 'btn', onclick: () => answer(noteToMidi(`${l}${current.slice(-1)}`)) }, l)));
  const d = drill(root, ctx, `read-${clef}`, [
    h('h1', {}, `Reading notes: ${clef} clef`),
    h('p', {}, clef === 'treble'
      ? 'Treble clef lines from the bottom: E G B D F ("Every Good Boy Does Fine"). Spaces: F A C E.'
      : 'Bass clef lines from the bottom: G B D F A ("Good Boys Do Fine Always"). Spaces: A C E G ("All Cows Eat Grass").'),
    h('p', { class: 'muted' }, 'Tap the letter, or play the exact key on your piano (this octave counts).'),
  ], async () => {
    current = last = pick(RANGES[clef], last);
    const box = h('div', { style: 'display:flex;justify-content:center' });
    await drawSingleNote(box, current, clef);
    const want = noteToMidi(current);
    return {
      prompt: box,
      check: (m) => m === want,
      target: want,
      answerText: `It was ${current[0]} (${current}).`,
    };
  }, kb, letterButtons);
  answer = d.answer;
  return d.cleanup;
}

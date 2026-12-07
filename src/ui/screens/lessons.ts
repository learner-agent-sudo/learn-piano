import type { Ctx } from '../app';
import { clear, h } from '../dom';
import { midiToNote, noteToMidi, pitchClassName } from '../../music/theory';
import type { NoteInput } from '../../audio/input';
import { playMidi } from '../../audio/synth';
import { Keyboard } from '../keyboard';
import { drawSingleNote } from '../score';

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
      card(2, '#/lesson/keyboard', 'Find the keys', 'Black keys come in groups of 2 and 3. Learn C, D, E… and find middle C.', 'keys'),
      card(3, '#/lesson/fingers', 'Finger numbers', 'Thumb is 1, little finger is 5, on both hands. Drill them until it is automatic.', 'fingers'),
      card(4, '#/learn-reading/1', 'How to read sheet music', 'Staff, clefs, note lengths, rests, bars, sharps and flats, step by step.', 'reading-course'),
      card(5, '#/lesson/reading/treble', 'Reading notes: treble clef', 'Right-hand notes from middle C up.', 'read-treble'),
      card(6, '#/lesson/reading/bass', 'Reading notes: bass clef', 'Left-hand notes below middle C.', 'read-bass'),
      card(7, '#/lesson/rhythm', 'Rhythm: how many beats?', 'Name the length of notes and rests.', 'rhythm'),
      card(8, '#/exercises', 'Finger strength', 'Short daily exercises for strong, even, independent fingers.'),
      card(9, '#/songs', 'Warm-ups and first songs', 'Five-finger warm-ups, then Hot Cross Buns and more.'),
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

export function keyboardLesson(root: HTMLElement, ctx: Ctx): () => void {
  const kb = new Keyboard(48, 72, { labels: false });
  let last = '';
  return drill(root, ctx, 'keys', [
    h('h1', {}, 'Find the keys'),
    h('p', {}, 'The black keys come in groups of two and three. ', h('strong', {}, 'C'), ' is the white key just left of each group of two. ',
      'Middle C is the C nearest the middle of your piano (usually right under the brand name).'),
    h('p', { class: 'muted' }, 'Play the named key on your piano (any octave), or tap it below.'),
  ], () => {
    const name = (last = pick(WHITE, last));
    return {
      prompt: h('div', { style: 'font-size:2.4rem;font-weight:800;text-align:center' }, `Find ${name}`),
      check: (m) => pitchClassName(midiToNote(m)) === name,
      target: noteToMidi(`${name}4`),
      answerText: `That was ${name}.`,
    };
  }, kb).cleanup;
}

/** Both hands in C position: left 5-1 on C3-G3, right 1-5 on C4-G4. */
export function cPositionMap(): Map<number, number> {
  const m = new Map<number, number>();
  ['C3', 'D3', 'E3', 'F3', 'G3'].forEach((n, i) => m.set(noteToMidi(n), 5 - i));
  ['C4', 'D4', 'E4', 'F4', 'G4'].forEach((n, i) => m.set(noteToMidi(n), i + 1));
  return m;
}

export function positionLesson(root: HTMLElement): void {
  const kb = new Keyboard(48, 72);
  kb.setKeyFingers(cPositionMap());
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
    h('p', { class: 'muted' }, 'Numbers on the keys show which finger rests there. Middle C (blue) is the right thumb.'),
    kb.el,
    h('p', {}, 'Next: play the ', h('a', { href: '#/practice/rh-five-finger' }, 'right-hand warm-up'), ' and the ', h('a', { href: '#/practice/lh-five-finger' }, 'left-hand warm-up'), ', slowly, watching that each finger stays over its own key.'),
  );
}

export function fingersLesson(root: HTMLElement, ctx: Ctx): () => void {
  const kb = new Keyboard(48, 72);
  kb.setKeyFingers(cPositionMap());
  let last = '';
  const hands = h('div', { class: 'hands' });
  hands.innerHTML = handSvg('Left hand', [5, 4, 3, 2, 1]) + handSvg('Right hand', [1, 2, 3, 4, 5]);
  return drill(root, ctx, 'fingers', [
    h('h1', {}, 'Finger numbers'),
    h('p', {}, 'Both hands are numbered from the thumb: ', h('strong', {}, 'thumb = 1'), ', index = 2, middle = 3, ring = 4, little finger = 5.'),
    hands,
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

function handSvg(label: string, nums: number[]): string {
  // Back of the hands as seen from above; the thumb sits low, beside the palm.
  const left = label.startsWith('Left');
  const heights = left ? [60, 78, 88, 80, 0] : [0, 80, 88, 78, 60];
  const palmX = left ? 26 : 60;
  const fingers = nums.map((n, i) => {
    const x = 30 + i * 34;
    if (n === 1) {
      return `<rect x="${x - (left ? -4 : 4)}" y="105" width="26" height="62" rx="13" fill="#fde2c8" stroke="#c48a5a"/>
        <text x="${x + 13 - (left ? -4 : 4)}" y="128" text-anchor="middle" font-size="18" font-weight="700" fill="#b45309">1</text>`;
    }
    const top = 110 - heights[i];
    return `<rect x="${x}" y="${top}" width="26" height="${heights[i] + 20}" rx="13" fill="#fde2c8" stroke="#c48a5a"/>
      <text x="${x + 13}" y="${top + 22}" text-anchor="middle" font-size="18" font-weight="700" fill="#b45309">${n}</text>`;
  }).join('');
  return `<svg viewBox="0 0 220 210" role="img" aria-label="${label}">
    <rect x="${palmX}" y="100" width="136" height="85" rx="30" fill="#fde2c8" stroke="#c48a5a"/>${fingers}
    <text x="110" y="203" text-anchor="middle" font-size="15" fill="#555">${label}</text></svg>`;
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

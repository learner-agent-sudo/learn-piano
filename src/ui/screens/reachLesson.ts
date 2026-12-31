// Lesson: my five fingers are on C D E F G and the music wants A or B.
// What now? (spec 0008)
import type { Ctx } from '../app';
import { clear, h } from '../dom';
import { Keyboard } from '../keyboard';
import { drawSingleNote } from '../score';
import { midiToNote, noteToMidi } from '../../music/theory';
import type { Hand } from '../../music/song';
import {
  adviseReach, explainReach, fiveFrom, homeOf, keysOutside, outsideNotes, REACH_QUIZ, tuneFor, whiteStep,
  type Advice, type Next, type ReachPlan,
} from '../../music/reach';
import { playDemo } from './movesLesson';

const letter = (m: number) => midiToNote(m)[0];
/** From two keys left of C position to two octaves up: room for every answer. */
const kbFor = (hand: Hand) => new Keyboard(...(hand === 'R' ? [53, 77] : [41, 65]) as [number, number], { hands: true });

/** A keyboard with a hand, one line that names each move, and a ▶ button that plays the advice. */
function demoBox(hand: Hand): { el: HTMLElement; show: (a: Advice, target: number) => void; stop: () => void } {
  const kb = kbFor(hand);
  const said = h('div', { class: 'move-say', 'aria-live': 'polite' });
  const btn = h('button', { class: 'btn primary' }, '▶ Show me') as HTMLButtonElement;
  let stop: (() => void) | undefined;
  let current: { a: Advice; target: number } | undefined;
  const rest = () => {
    if (!current) return;
    kb.setPosition(current.a.pos, hand);
    kb.setTarget(current.target, current.a.finger);
  };
  btn.onclick = () => {
    if (!current) return;
    stop?.();
    stop = playDemo(kb, current.a.demo, hand, (s) => { said.textContent = s; }, rest);
  };
  return {
    el: h('div', {}, h('div', { class: 'kb-wrap' }, kb.el), h('div', { class: 'row' }, btn, said)),
    show: (a, target) => { stop?.(); said.textContent = ''; current = { a, target }; rest(); },
    stop: () => stop?.(),
  };
}

function askCard(): { el: HTMLElement; stop: () => void } {
  let hand: Hand = 'R';
  let target = noteToMidi('A4');
  let next: Next = 'back';
  let box = demoBox(hand);
  const chips = h('div', { class: 'ask' });
  const boxHost = h('div', { class: 'ask-demo' });
  const headline = h('h3', { class: 'ask-answer', 'aria-live': 'polite' });
  const why = h('p');
  const staff = h('div', { class: 'ask-staff' });
  const staffName = h('div', { class: 'muted small' });

  const chip = (label: string, on: boolean, set: () => void) =>
    h('button', { class: 'chip' + (on ? ' on' : ''), 'aria-pressed': String(on), onclick: () => { set(); draw(); } }, label);
  const row = (label: string, ...items: HTMLElement[]) => h('div', { class: 'row' }, h('span', { class: 'ask-label' }, label), ...items);

  const draw = () => {
    const { up, down } = outsideNotes(hand);
    const above = keysOutside(fiveFrom(homeOf(hand), hand), target) > 0;
    const back = tuneFor(hand, target, 'back').slice(1).map(letter);
    const on = tuneFor(hand, target, 'on').slice(1).map(letter);
    clear(chips).append(
      row('My', ...(['R', 'L'] as Hand[]).map((x) => chip(x === 'R' ? '🫱 right hand' : '🫲 left hand', hand === x, () => {
        if (hand === x) return;
        target += x === 'L' ? -12 : 12;
        hand = x;
        box.stop();
        box = demoBox(hand);
        clear(boxHost).append(box.el);
      }))),
      row('is on C D E F G. I need', ...[...up, ...down].map((m) =>
        chip(up.includes(m) ? `${letter(m)} above` : `${letter(m)} below`, target === m, () => { target = m; }))),
      row('Then the tune', chip(`↩ comes back to ${back[0]}`, next === 'back', () => { next = 'back'; }),
        chip(`➜ goes on to ${on.join(' ')}`, next === 'on', () => { next = 'on'; }),
        chip(above ? '🚶 walks up key by key from C' : '🚶 walks down key by key from G', next === 'steps', () => { next = 'steps'; })),
    );
    const a = adviseReach(hand, target, next);
    headline.textContent = a.headline;
    why.textContent = a.why;
    box.show(a, target);
    staffName.textContent = `${letter(target)} on the staff${target === 60 ? ' (middle C)' : ''}`;
    void drawSingleNote(staff, midiToNote(target), hand === 'R' ? 'treble' : 'bass', 1);
  };
  boxHost.append(box.el);
  draw();
  const el = h('section', { class: 'card move-card' },
    h('h2', {}, '🙋 Ask: how do I reach…?'),
    chips, headline, why,
    h('div', { class: 'ask-show' }, boxHost, h('div', { class: 'ask-note' }, staff, staffName)));
  return { el, stop: () => box.stop() };
}

const PLAN_BUTTONS: [string, ReachPlan][] = [['✋ Stay', 'stay'], ['↔️ Stretch', 'stretch'], ['➡️ Move', 'move']];

function quizCard(ctx: Ctx): { el: HTMLElement; stop: () => void } {
  let hand: Hand = 'R';
  let tune: number[] = [];
  let right = 0, asked = 0, locked = false, last = '';
  let box = demoBox(hand);
  const boxHost = h('div');
  const question = h('div', { class: 'reach-question' });
  const feedback = h('div', { 'aria-live': 'polite' });
  const tally = h('span', { class: 'muted' });
  const nextBtn = h('button', { class: 'btn', onclick: () => ask() }, 'Next question →');

  const ask = () => {
    locked = false;
    let key: string;
    let steps: number[];
    do {
      hand = Math.random() < 0.65 ? 'R' : 'L';
      const pool = REACH_QUIZ[hand];
      steps = pool[Math.floor(Math.random() * pool.length)];
      key = hand + steps.join();
    } while (key === last);
    last = key;
    tune = steps.map((s) => whiteStep(homeOf(hand), s));
    const arrow = (a: number, b: number) => (b > a ? ' ↗ ' : b < a ? ' ↘ ' : ' → ');
    const where = tune[0] > whiteStep(homeOf(hand), 4) ? ' (above)' : tune[0] < homeOf(hand) ? ' (below)' : '';
    clear(question).append(
      h('div', {}, `${hand === 'R' ? '🫱 Right' : '🫲 Left'} hand on C D E F G. Next notes:`),
      h('div', { class: 'reach-notes' }, h('strong', {}, letter(tune[0]) + where), ...tune.slice(1).map((m, i) => arrow(tune[i], m) + letter(m))));
    clear(feedback);
    box.stop();
    clear(boxHost);
  };
  const answer = (plan: ReachPlan) => {
    if (locked) return;
    locked = true;
    const a = explainReach(hand, tune);
    const ok = a.plan === plan;
    asked++;
    if (ok) right++;
    ctx.store.recordQuiz(ctx.profile.id, 'reach', ok);
    tally.textContent = `${right} / ${asked} right`;
    clear(feedback).append(
      h('p', { class: ok ? 'feedback-ok' : 'feedback-bad' }, `${ok ? '✓ Yes!' : '✗ Not quite.'} ${a.headline}`),
      h('p', {}, a.why), nextBtn);
    box = demoBox(hand);
    clear(boxHost).append(box.el);
    box.show(a, tune[0]);
  };
  ask();
  const el = h('section', { class: 'card move-card' },
    h('h2', {}, '🧠 Quiz: stay, stretch or move?'),
    question,
    h('div', { class: 'row' }, ...PLAN_BUTTONS.map(([label, plan]) => h('button', { class: 'btn', onclick: () => answer(plan) }, label)), tally),
    feedback, boxHost);
  return { el, stop: () => box.stop() };
}

export function reachLesson(root: HTMLElement, ctx: Ctx): () => void {
  const ask = askCard();
  const quiz = quizCard(ctx);
  const rule = (icon: string, q: string, a: string) =>
    h('li', {}, h('span', { class: 'rule-icon' }, icon), h('div', {}, h('strong', {}, q), h('div', {}, a)));
  const link = (id: string, label: string) => h('a', { href: `#/practice/${id}` }, label);
  root.append(
    h('h1', {}, 'Reaching A, B and beyond'),
    h('p', {}, 'Your five fingers cover C D E F G. When the music asks for A or B, look at that note ', h('strong', {}, 'and the one after it'), ', then ask, in this order:'),
    h('section', { class: 'card' }, h('ol', { class: 'rules' },
      rule('✋', 'Is it under my hand already?', 'Play it. The hand stays.'),
      rule('↔️', 'Is it just outside, and does the tune come straight back?', 'Stretch the end finger and let it go home again. The little finger reaches 1 key further, the thumb 2.'),
      rule('➡️', 'Is it further away, or does the tune stay out there?', 'Move the whole hand, so that the note and the notes after it are under your five fingers. Move during a long note or a rest.')),
      h('p', { class: 'muted' }, '👍 One more way: when the tune walks key by key, like C D E F G A B, pass the thumb under after finger 3. See ', h('a', { href: '#/lesson/moves' }, 'Moving your hand'), '.')),
    ask.el,
    quiz.el,
    h('section', { class: 'card' },
      h('h2', {}, '🎹 Now play it'),
      h('p', {}, 'Exercise: ', link('ex-reach-rh', 'Reach A and B, right hand'), ' · ', link('ex-reach-lh', 'left hand')),
      h('p', {}, 'Stretch to A: ', link('pop-goes-the-weasel', 'Pop! Goes the Weasel')),
      h('p', {}, 'Move for A: ', link('this-old-man', 'This Old Man')),
      h('p', {}, 'Move for A, B and C: ', link('baa-baa', 'Baa, Baa, Black Sheep')),
      h('p', {}, 'Move down for B: ', link('skip-to-my-lou', 'Skip to My Lou')),
      h('p', { class: 'muted' }, 'These are our suggestions. Another fingering can be just as good if it feels easy and you do not run out of fingers.')),
  );
  return () => { ask.stop(); quiz.stop(); };
}

import type { Ctx } from '../app';
import { h } from '../dom';
import { EXERCISES } from '../../music/exercises';
import { CARD_ART } from '../art';
import { icon, type IconName } from '../icons';

/** A picture for each kind of exercise, from its id. */
export function exerciseIcon(id: string): IconName {
  const map: [string, IconName][] = [['shift', 'shift'], ['stretch', 'stretch'], ['thumb', 'under'], ['scale', 'staff'], ['hanon', 'keys'], ['pair', 'hand']];
  return map.find(([k]) => id.includes(k))?.[1] ?? 'pulse';
}

export function exercisesScreen(root: HTMLElement, ctx: Ctx): void {
  const progress = ctx.data().songs;
  const tip = (name: IconName, title: string, text: string, cls = '') =>
    h('div', { class: `card tip-card ${cls}` }, h('span', { class: 'tip-icon' }, icon(name, 24)), h('h2', {}, title), h('p', {}, text));
  root.append(
    h('section', { class: 'strength-hero' },
      h('div', {},
        h('p', { class: 'eyebrow' }, 'Lesson 9 · Daily'),
        h('h1', {}, 'Finger strength'),
        h('p', { class: 'lead' }, 'Strong, independent fingers come from ', h('strong', {}, 'short, slow, daily'), ' practice: 5 to 10 minutes is plenty. ',
          'The app can’t make your fingers stronger, but it checks the notes and measures how ', h('strong', {}, 'even'), ' your touch is and how ',
          h('strong', {}, 'steady'), ' your timing is. Both improve as your fingers get stronger.')),
      h('span', { class: 'strength-art' }, CARD_ART.strength())),
    h('div', { class: 'tips-grid' },
      tip('hand', 'How to press', 'Keep fingers curved. Press from the big knuckle, not by pushing the wrist down. Play on the fingertip, then relax straight away: strength is press-and-release, not squeezing.'),
      tip('metronome', 'Go slowly', 'Start with the metronome at 60 or slower. Speed up by 5 only when it feels easy and even. Make every note the same loudness.'),
      tip('warning', 'Stop if it hurts', 'Mild tiredness is normal. Pain, tingling or tension in the hand, wrist or arm is not: stop, shake out, and rest. Do not force a stretch.', 'tip-warn'),
    ),
    h('p', { class: 'notice' }, h('strong', {}, 'Roland E-X10 tip: '), 'connect its USB COMPUTER port to your Mac, use Chrome, and choose MIDI in Settings. The app can then read exactly how hard you press each key. Make sure key touch is not set to "fixed".'),
    h('h2', { class: 'stage-title' }, 'Exercises'),
    h('div', { class: 'grid' }, ...EXERCISES.map((e) => {
      const p = progress[e.id];
      return h('a', { class: `card song-card l${e.level}`, href: `#/practice/${e.id}` },
        h('span', { class: 'song-cover' }, h('span', { class: 'level-icon' }, icon(exerciseIcon(e.id), 22))),
        h('div', { class: 'row' },
          h('span', { class: `badge l${e.level}` }, ['', 'Easy', 'Medium', 'Harder'][e.level]),
          h('span', { class: `badge hand-${e.hand}` }, e.hand === 'R' ? 'Right hand' : 'Left hand'),
          p ? h('span', { class: 'badge ok' }, `Best ${Math.round(p.bestAccuracy * 100)}%`) : ''),
        h('h2', {}, e.title),
        h('p', { class: 'muted' }, e.tip ?? ''));
    })),
  );
}

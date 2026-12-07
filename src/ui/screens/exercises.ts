import type { Ctx } from '../app';
import { h } from '../dom';
import { EXERCISES } from '../../music/exercises';

export function exercisesScreen(root: HTMLElement, ctx: Ctx): void {
  const progress = ctx.data().songs;
  root.append(
    h('h1', {}, 'Finger strength'),
    h('p', {}, 'Strong, independent fingers come from ', h('strong', {}, 'short, slow, daily'), ' practice: 5 to 10 minutes is plenty. ',
      'The app cannot make your fingers stronger, but it checks the notes and measures how ', h('strong', {}, 'even'), ' your touch is and how ',
      h('strong', {}, 'steady'), ' your timing is. Both improve as your fingers get stronger.'),
    h('div', { class: 'grid' },
      h('div', { class: 'card' }, h('h2', {}, 'How to press'), h('p', {}, 'Keep fingers curved. Press from the big knuckle, not by pushing the wrist down. Play on the fingertip, then relax straight away: strength is press-and-release, not squeezing.')),
      h('div', { class: 'card' }, h('h2', {}, 'Go slowly'), h('p', {}, 'Start with the metronome at 60 or slower. Speed up by 5 only when it feels easy and even. Make every note the same loudness.')),
      h('div', { class: 'card' }, h('h2', {}, '⚠️ Stop if it hurts'), h('p', {}, 'Mild tiredness is normal. Pain, tingling or tension in the hand, wrist or arm is not: stop, shake out, and rest. Do not force a stretch.')),
    ),
    h('p', { class: 'notice' }, 'Roland E-X10 tip: connect its USB COMPUTER port to your Mac, use Chrome, and choose MIDI in Settings. The app can then read exactly how hard you press each key. Make sure key touch is not set to "fixed".'),
    h('h2', {}, 'Exercises'),
    h('div', { class: 'grid' }, ...EXERCISES.map((e) => {
      const p = progress[e.id];
      return h('a', { class: 'card', href: `#/practice/${e.id}` },
        h('div', { class: 'row' },
          h('span', { class: `badge l${e.level}` }, ['', 'Easy', 'Medium', 'Harder'][e.level]),
          h('span', { class: 'badge' }, e.hand === 'R' ? 'Right hand' : 'Left hand'),
          p ? h('span', { class: 'badge ok' }, `Best ${Math.round(p.bestAccuracy * 100)}%`) : ''),
        h('h2', {}, e.title),
        h('p', { class: 'muted' }, e.tip ?? ''));
    })),
  );
}

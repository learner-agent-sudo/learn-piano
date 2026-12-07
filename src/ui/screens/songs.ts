import type { Ctx } from '../app';
import { h } from '../dom';
import { SONGS } from '../../music/songs';

export function songsScreen(root: HTMLElement, ctx: Ctx): void {
  const progress = ctx.data().songs;
  root.append(
    h('h1', {}, 'Songs'),
    h('p', { class: 'muted' }, 'All pieces are public domain. Numbers above the notes are suggested fingers.'),
    h('div', { class: 'grid' }, ...SONGS.map((s) => {
      const p = progress[s.id];
      return h('a', { class: 'card', href: `#/practice/${s.id}` },
        h('div', { class: 'row' },
          h('span', { class: 'badge' }, `Level ${s.level}`),
          h('span', { class: 'badge' }, s.hand === 'R' ? 'Right hand' : 'Left hand'),
          p ? h('span', { class: 'badge ok' }, `Best ${Math.round(p.bestAccuracy * 100)}%`) : null),
        h('h2', {}, s.title),
        h('p', { class: 'muted' }, s.composer));
    })),
  );
}

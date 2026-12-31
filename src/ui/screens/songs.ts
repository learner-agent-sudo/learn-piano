import type { Ctx } from '../app';
import { clear, h } from '../dom';
import { SONGS } from '../../music/songs';
import { timeSignatureOf, type Song } from '../../music/song';

/** 0-3 stars from the best accuracy. */
export function stars(best: number | undefined): number {
  if (best === undefined) return 0;
  return best >= 0.9 ? 3 : best >= 0.7 ? 2 : 1;
}

export function filterSongs(songs: Song[], query: string, level: number | null, hand: 'R' | 'L' | null): Song[] {
  const q = query.trim().toLowerCase();
  return songs
    .filter((s) => (!q || `${s.title} ${s.composer}`.toLowerCase().includes(q)) && (level === null || s.level === level) && (hand === null || s.hand === hand))
    .sort((a, b) => a.level - b.level || a.title.localeCompare(b.title));
}

const signature = (s: Song) => timeSignatureOf(s).join('/');

export function songsScreen(root: HTMLElement, ctx: Ctx): void {
  const progress = ctx.data().songs;
  let level: number | null = null;
  let hand: 'R' | 'L' | null = null;
  const search = h('input', { type: 'search', placeholder: '🔍 Search songs', 'aria-label': 'Search songs' });
  const list = h('div', { class: 'grid' });
  const chipRow = h('div', { class: 'filters' });

  const chip = (label: string, on: () => boolean, set: () => void) => {
    const b = h('button', { class: 'chip' + (on() ? ' on' : ''), onclick: () => { set(); draw(); } }, label);
    return b;
  };

  const draw = () => {
    clear(chipRow).append(
      search,
      chip('All levels', () => level === null, () => (level = null)),
      ...[1, 2, 3].map((l) => chip(['', '🌱 Easy', '🌿 Medium', '🌳 Harder'][l], () => level === l, () => (level = level === l ? null : l))),
      chip('🫱 Right', () => hand === 'R', () => (hand = hand === 'R' ? null : 'R')),
      chip('🫲 Left', () => hand === 'L', () => (hand = hand === 'L' ? null : 'L')),
    );
    const songs = filterSongs(SONGS, search.value, level, hand);
    clear(list).append(...songs.map((s) => {
      const p = progress[s.id];
      const n = stars(p?.bestAccuracy);
      return h('a', { class: 'card song-card', href: `#/practice/${s.id}` },
        h('div', { class: 'row' },
          h('span', { class: `badge l${s.level}` }, ['', 'Easy', 'Medium', 'Harder'][s.level]),
          h('span', { class: 'badge' }, s.hand === 'R' ? '🫱 Right hand' : '🫲 Left hand'),
          signature(s) === '4/4' ? '' : h('span', { class: 'badge' }, signature(s))),
        h('h2', {}, s.title),
        h('div', { class: 'row' },
          h('span', { class: 'muted' }, s.composer),
          h('span', { class: 'stars', title: p ? `Best ${Math.round(p.bestAccuracy * 100)}%` : 'Not played yet' }, '★'.repeat(n) + '☆'.repeat(3 - n))));
    }));
    if (!songs.length) list.append(h('p', { class: 'muted' }, 'No songs match.'));
  };
  search.addEventListener('input', () => {
    draw();
    search.focus(); // the box is re-added to the row, so keep focus on it
  });

  root.append(
    h('h1', {}, 'Songs'),
    h('p', { class: 'muted' }, `${SONGS.length} public-domain pieces. Small numbers above the notes are fingers; the drawn hand shows where they go.`),
    chipRow,
    list,
  );
  draw();
}

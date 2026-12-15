import type { Ctx } from '../app';
import { clear, h } from '../dom';
import { SONGS } from '../../music/songs';
import type { Song } from '../../music/song';
import { icon, svgFrom, type IconName } from '../icons';

const LEVEL_ICON: IconName[] = ['sprout', 'sprout', 'leaf', 'tree'];
// Faint staff and three notes behind the level icon on each card.
const COVER = '<svg class="cover-art" viewBox="0 0 240 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 20h240M0 28h240M0 36h240M0 44h240M0 52h240" stroke="currentColor"/><g fill="currentColor"><ellipse cx="150" cy="40" rx="5" ry="4"/><ellipse cx="175" cy="32" rx="5" ry="4"/><ellipse cx="200" cy="24" rx="5" ry="4"/></g><path d="M155 40V18M180 32V10M205 24V4" stroke="currentColor" stroke-width="1.6"/></svg>';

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

export function songsScreen(root: HTMLElement, ctx: Ctx): void {
  const progress = ctx.data().songs;
  let level: number | null = null;
  let hand: 'R' | 'L' | null = null;
  const search = h('input', { type: 'search', placeholder: 'Search songs or composers', 'aria-label': 'Search songs' });
  const searchBox = h('label', { class: 'search-box' }, icon('search', 18), search);
  const list = h('div', { class: 'grid' });
  const chipRow = h('div', { class: 'filters' });

  const chip = (label: string, on: () => boolean, set: () => void) => {
    const b = h('button', { class: 'chip' + (on() ? ' on' : ''), 'aria-pressed': String(on()), onclick: () => { set(); draw(); } }, label);
    return b;
  };

  const draw = () => {
    clear(chipRow).append(
      searchBox,
      chip('All levels', () => level === null, () => (level = null)),
      ...[1, 2, 3].map((l) => chip(['', 'Easy', 'Medium', 'Harder'][l], () => level === l, () => (level = level === l ? null : l))),
      chip('Right hand', () => hand === 'R', () => (hand = hand === 'R' ? null : 'R')),
      chip('Left hand', () => hand === 'L', () => (hand = hand === 'L' ? null : 'L')),
    );
    const songs = filterSongs(SONGS, search.value, level, hand);
    clear(list).append(...songs.map((s) => {
      const p = progress[s.id];
      const n = stars(p?.bestAccuracy);
      return h('a', { class: `card song-card l${s.level}`, href: `#/practice/${s.id}` },
        h('span', { class: 'song-cover' }, svgFrom(COVER), h('span', { class: 'level-icon' }, icon(LEVEL_ICON[s.level], 22))),
        h('div', { class: 'row' },
          h('span', { class: `badge l${s.level}` }, ['', 'Easy', 'Medium', 'Harder'][s.level]),
          h('span', { class: `badge hand-${s.hand}` }, s.hand === 'R' ? 'Right hand' : 'Left hand'),
          s.beatsPerBar === 3 ? h('span', { class: 'badge' }, '3/4') : ''),
        h('h2', {}, s.title),
        h('div', { class: 'row song-foot' },
          h('span', { class: 'muted composer' }, s.composer),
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
    h('p', { class: 'lead' }, `${SONGS.length} public-domain pieces. Small numbers above the notes are fingers; the drawn hand shows where they go.`),
    chipRow,
    list,
  );
  draw();
}

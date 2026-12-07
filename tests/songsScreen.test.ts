import { expect, test } from 'vitest';
import { SONGS } from '../src/music/songs';
import { filterSongs, stars } from '../src/ui/screens/songs';

test('filters by text, level and hand, sorted by level', () => {
  expect(filterSongs(SONGS, 'twinkle', null, null).map((s) => s.id)).toEqual(['twinkle']);
  expect(filterSongs(SONGS, 'FOSTER', null, null).length).toBe(2);
  expect(filterSongs(SONGS, '', null, 'L').every((s) => s.hand === 'L')).toBe(true);
  const all = filterSongs(SONGS, '', null, null);
  expect(all.length).toBe(SONGS.length);
  expect(all.map((s) => s.level)).toEqual([...all.map((s) => s.level)].sort());
  expect(filterSongs(SONGS, '', 3, null).every((s) => s.level === 3)).toBe(true);
});

test('stars', () => {
  expect([undefined, 0.2, 0.75, 0.95].map(stars)).toEqual([0, 1, 2, 3]);
});

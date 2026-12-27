import { beforeEach, expect, test } from 'vitest';
import { ProfileStore } from '../src/store/profiles';

let store: ProfileStore;
beforeEach(() => {
  localStorage.clear();
  store = new ProfileStore();
});

test('create, select and remove profiles', () => {
  const a = store.create(' Fred ');
  const b = store.create('Kid', '🐱');
  expect(store.list().map((p) => p.name)).toEqual(['Fred', 'Kid']);
  store.select(b.id);
  expect(store.current()?.emoji).toBe('🐱');
  store.remove(b.id);
  expect(store.current()).toBeUndefined();
  expect(store.list()).toEqual([a]);
  expect(() => store.create('  ')).toThrow();
  expect(() => store.select('nope')).toThrow();
});

test('progress is kept per profile', () => {
  const a = store.create('A');
  const b = store.create('B');
  store.recordSong(a.id, 'twinkle', 0.5, 1);
  const p = store.recordSong(a.id, 'twinkle', 0.8, 2);
  expect(p).toEqual({ plays: 2, bestAccuracy: 0.8, lastAccuracy: 0.8, lastPlayed: 2 });
  store.recordSong(a.id, 'twinkle', 0.3, 3);
  expect(store.data(a.id).songs.twinkle.bestAccuracy).toBe(0.8);
  expect(store.data(b.id).songs).toEqual({});
  store.recordQuiz(b.id, 'treble', true);
  expect(store.recordQuiz(b.id, 'treble', false)).toEqual({ asked: 2, correct: 1 });
  expect(store.data(b.id).settings.input).toBe('mic');
});

test('survives corrupt storage', () => {
  localStorage.setItem('lp.profiles', '{not json');
  expect(store.list()).toEqual([]);
});

test('videos: add, update and remove, per profile', () => {
  const a = store.create('A');
  const b = store.create('B');
  const v = store.addVideo(a.id, 'tEtukfFv3Wk', 90, 5);
  expect(v).toEqual({ id: 'tEtukfFv3Wk', title: 'YouTube video', addedAt: 5, lastTime: 90, markers: [] });
  expect(store.addVideo(a.id, 'tEtukfFv3Wk').lastTime).toBe(90); // adding again keeps the place
  store.updateVideo(a.id, 'tEtukfFv3Wk', { lastTime: 300, markers: [{ t: 12, label: 'Left hand' }] });
  expect(store.data(a.id).videos.tEtukfFv3Wk.markers).toHaveLength(1);
  expect(store.data(b.id).videos).toEqual({});
  expect(store.updateVideo(a.id, 'missing', { lastTime: 1 })).toBeUndefined();
  store.removeVideo(a.id, 'tEtukfFv3Wk');
  expect(store.data(a.id).videos).toEqual({});
});

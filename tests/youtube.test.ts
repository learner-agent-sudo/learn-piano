import { expect, test } from 'vitest';
import { formatTime, parseTime, parseYouTube, watchUrl } from '../src/music/youtube';

test('reads every common kind of YouTube link', () => {
  const id = 'tEtukfFv3Wk';
  for (const url of [
    `https://www.youtube.com/watch?v=${id}`,
    `youtube.com/watch?v=${id}&list=PL123&index=2`,
    `https://m.youtube.com/watch?v=${id}`,
    `https://youtu.be/${id}?si=abc`,
    `https://www.youtube.com/shorts/${id}`,
    `https://www.youtube.com/embed/${id}`,
    `https://www.youtube.com/live/${id}`,
    `https://www.youtube-nocookie.com/embed/${id}`,
    id,
  ]) expect(parseYouTube(url)?.id, url).toBe(id);
});

test('keeps the start time', () => {
  expect(parseYouTube('https://youtu.be/tEtukfFv3Wk?t=754')?.start).toBe(754);
  expect(parseYouTube('https://www.youtube.com/watch?v=tEtukfFv3Wk&t=1m30s')?.start).toBe(90);
  expect(parseYouTube('https://www.youtube.com/watch?v=tEtukfFv3Wk')?.start).toBe(0);
});

test('rejects things that are not YouTube videos', () => {
  for (const bad of ['', 'hello', 'https://vimeo.com/123', 'https://www.youtube.com/watch?v=short', 'https://www.youtube.com/@channel', 'https://evil.com/watch?v=tEtukfFv3Wk'])
    expect(parseYouTube(bad), bad).toBeUndefined();
});

test('times', () => {
  expect([parseTime('90'), parseTime('90s'), parseTime('1h2m3s'), parseTime('x')]).toEqual([90, 90, 3723, 0]);
  expect([formatTime(0), formatTime(754.9), formatTime(3723)]).toEqual(['0:00', '12:34', '1:02:03']);
  expect(watchUrl('tEtukfFv3Wk', 754.2)).toBe('https://www.youtube.com/watch?v=tEtukfFv3Wk&t=754s');
});

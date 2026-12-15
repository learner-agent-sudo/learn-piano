// @vitest-environment jsdom
import { expect, test } from 'vitest';
import { navSection } from '../src/ui/app';
import { ICON_NAMES, icon } from '../src/ui/icons';

test('each route lights up the right menu entry', () => {
  expect(navSection('/')).toBe('#/');
  expect(navSection('/lessons')).toBe('#/lessons');
  expect(navSection('/lesson/moves')).toBe('#/lessons');
  expect(navSection('/learn-reading/3')).toBe('#/lessons');
  expect(navSection('/practice/twinkle')).toBe('#/songs');
  expect(navSection('/exercises')).toBe('#/exercises');
  expect(navSection('/settings')).toBeUndefined();
});

test('icons are hidden SVGs that draw something', () => {
  for (const name of ICON_NAMES) {
    const el = icon(name);
    expect(el.tagName.toLowerCase()).toBe('svg');
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.children.length).toBeGreaterThan(0);
  }
});

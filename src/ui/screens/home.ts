import type { Ctx } from '../app';
import { h } from '../dom';
import { SONGS, findSong } from '../../music/songs';
import { CARD_ART, pianoHero } from '../art';
import { icon } from '../icons';
import { LESSONS, lessonStates } from '../lessonPlan';

const LEVEL = ['', 'Easy', 'Medium', 'Harder'];

export function homeScreen(root: HTMLElement, ctx: Ctx): void {
  const data = ctx.data();
  const songs = data.songs;
  const played = SONGS.filter((s) => songs[s.id]).length;
  const states = lessonStates(data.quiz);
  const done = states.filter((s) => s === 'done').length;
  const nextIdx = Math.max(0, states.indexOf('next'));
  const next = LESSONS[nextIdx] ?? LESSONS[0];

  // Spec 0006: jump straight back to the last song played.
  const lastId = Object.entries(songs).sort((a, b) => (b[1].lastPlayed ?? 0) - (a[1].lastPlayed ?? 0))[0]?.[0];
  const last = lastId ? findSong(lastId) : undefined;
  const best = last ? Math.round(songs[last.id].bestAccuracy * 100) : 0;

  const feature = last
    ? h('a', { class: 'feature-card continue-card', href: `#/practice/${last.id}` },
      h('div', { class: 'feature-top' }, h('span', {}, 'Continue'), h('span', {}, `${LEVEL[last.level]} · ${last.hand === 'R' ? 'Right' : 'Left'} hand`)),
      h('div', {}, h('div', { class: 'feature-title' }, last.title), h('div', { class: 'feature-sub' }, last.composer)),
      h('div', { class: 'feature-progress' },
        h('div', { class: 'bar' }, h('div', { style: `width:${best}%` })), h('span', {}, `Best ${best}%`)),
      h('span', { class: 'feature-btn' }, icon('play', 16), 'Keep practising'))
    : h('a', { class: 'feature-card', href: next.href },
      h('div', { class: 'feature-top' }, h('span', {}, 'Start here'), h('span', {}, `Lesson ${next.n}`)),
      h('div', {}, h('div', { class: 'feature-title' }, next.title), h('div', { class: 'feature-sub' }, next.text)),
      h('span', { class: 'feature-btn' }, icon('play', 16), 'Start lesson'));

  // Five lessons around the next one.
  const from = Math.min(Math.max(0, nextIdx - 2), LESSONS.length - 5);
  const path = LESSONS.slice(from, from + 5).map((l, i) => {
    const st = states[from + i];
    return h('li', { class: `path-step ${st}` },
      h('a', { href: l.href },
        h('span', { class: 'path-bar' }),
        h('span', { class: 'path-state' }, st === 'done' ? 'Done' : st === 'next' ? 'Up next' : `Lesson ${l.n}`),
        h('span', { class: 'path-name' }, l.short)));
  });

  const tile = (href: string, art: SVGSVGElement, title: string, text: string, meta: string) =>
    h('a', { class: 'card tile', href }, h('span', { class: 'tile-art' }, art), h('h2', {}, title), h('p', { class: 'muted' }, text), h('span', { class: 'tile-meta' }, meta));

  root.append(
    h('section', { class: 'hero' },
      h('div', { class: 'hero-text' },
        h('p', { class: 'eyebrow' }, 'Today’s practice'),
        h('h1', {}, `Hi ${ctx.profile.name}, ready to play?`),
        h('p', { class: 'lead' }, played
          ? 'A few minutes a day works better than one long session. Pick up where you left off, or take the next lesson.'
          : 'New here? Start with the lessons, in order. A few minutes a day is plenty.'),
        pianoHero()),
      feature),
    h('section', { class: 'card path' },
      h('div', { class: 'section-head' }, h('h2', {}, 'Your learning path'), h('a', { href: '#/lessons' }, 'All lessons →')),
      h('ol', {}, ...path)),
    h('section', { class: 'tiles', 'aria-label': 'Sections' },
      tile('#/lessons', CARD_ART.lessons(), 'Lessons', 'The keyboard, finger numbers and reading notes.', `${done} of ${LESSONS.length} done`),
      tile('#/songs', CARD_ART.songs(), 'Songs', 'Play along: the app listens and tells you how you did.', `${played} of ${SONGS.length} played`),
      tile('#/exercises', CARD_ART.strength(), 'Finger strength', 'Short daily exercises with a metronome and touch feedback.', 'A few minutes a day'),
      tile('#/sheets', CARD_ART.sheets(), 'My sheet music', 'Import your own PDFs or photos to read from.', 'Stays on this device')),
  );
}

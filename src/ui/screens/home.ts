import type { Ctx } from '../app';
import { h } from '../dom';
import { SONGS, findSong } from '../../music/songs';

export function homeScreen(root: HTMLElement, ctx: Ctx): void {
  const songs = ctx.data().songs;
  const played = SONGS.filter((s) => songs[s.id]).length;
  const card = (href: string, icon: string, title: string, text: string) =>
    h('a', { class: 'card', href }, h('div', { class: 'big' }, icon), h('h2', {}, title), h('p', { class: 'muted' }, text));
  // Spec 0006: jump straight back to the last song played.
  const lastId = Object.entries(songs).sort((a, b) => (b[1].lastPlayed ?? 0) - (a[1].lastPlayed ?? 0))[0]?.[0];
  const last = lastId ? findSong(lastId) : undefined;
  const best = last ? Math.round(songs[last.id].bestAccuracy * 100) : 0;
  root.append(
    h('h1', {}, `Hi ${ctx.profile.name}!`),
    last ? h('a', { class: 'card continue-card', href: `#/practice/${last.id}` },
      h('div', { class: 'big' }, '▶️'),
      h('div', {}, h('div', { class: 'muted small' }, 'Continue'), h('h2', {}, last.title),
        h('div', { class: 'muted small' }, `Best ${best}%`))) : '',
    h('p', { class: 'muted' }, played ? `You've practised ${played} of ${SONGS.length} songs.` : 'New here? Start with the lessons, in order.'),
    h('div', { class: 'grid' },
      card('#/lessons', '📘', 'Lessons', 'The keyboard, finger numbers and reading notes.'),
      card('#/exercises', '💪', 'Finger strength', 'Short daily exercises with a metronome and touch feedback.'),
      card('#/songs', '🎵', 'Songs', 'Play along: the app listens and tells you how you did.'),
      card('#/sheets', '📄', 'My sheet music', 'Import your own PDFs or photos to read from.'),
      card('#/settings', '⚙️', 'Settings', 'Microphone or MIDI, and display options.'),
    ),
  );
}

// Videos list (spec 0008): paste a YouTube link, see where you stopped.
import type { Ctx } from '../app';
import { clear, go, h } from '../dom';
import { icon } from '../icons';
import { formatTime, parseYouTube, thumbnailUrl } from '../../music/youtube';
import type { VideoProgress } from '../../store/profiles';

/** "Stopped at 12:34 of 25:10", "Not started" … */
export function progressText(v: VideoProgress): string {
  if (v.lastTime < 1) return 'Not started';
  return `Stopped at ${formatTime(v.lastTime)}${v.duration ? ` of ${formatTime(v.duration)}` : ''}`;
}

export function videosScreen(root: HTMLElement, ctx: Ctx): void {
  const input = h('input', { type: 'url', placeholder: 'Paste a YouTube link', 'aria-label': 'YouTube link', inputmode: 'url' });
  const error = h('p', { class: 'feedback-bad', role: 'alert', hidden: true });
  const list = h('div', { class: 'grid video-grid' });

  const add = () => {
    const parsed = parseYouTube(input.value);
    if (!parsed) {
      error.textContent = 'That doesn’t look like a YouTube link. Copy it from the Share button or the address bar.';
      error.hidden = false;
      input.focus();
      return;
    }
    ctx.store.addVideo(ctx.profile.id, parsed.id, parsed.start);
    go(`/video/${parsed.id}`);
  };
  input.addEventListener('keydown', (e) => e.key === 'Enter' && add());
  input.addEventListener('input', () => { error.hidden = true; });

  const draw = () => {
    const videos = Object.values(ctx.data().videos)
      .sort((a, b) => (b.lastPlayed ?? b.addedAt) - (a.lastPlayed ?? a.addedAt));
    clear(list);
    if (!videos.length) {
      list.append(h('div', { class: 'card empty-state video-empty' },
        h('span', { class: 'up-next-icon' }, icon('video', 56)),
        h('strong', {}, 'No videos yet'),
        h('p', { class: 'muted' }, 'Paste a link to a lesson video above. The app remembers where you stopped and can repeat a part for you.')));
      return;
    }
    for (const v of videos) {
      const pct = v.duration ? Math.min(100, (v.lastTime / v.duration) * 100) : 0;
      list.append(h('div', { class: 'card video-card' },
        h('a', { class: 'video-thumb', href: `#/video/${v.id}`, 'aria-label': `Play ${v.title}` },
          h('img', { src: thumbnailUrl(v.id), alt: '', loading: 'lazy', width: 320, height: 180 }),
          h('span', { class: 'video-play' }, icon('play', 22)),
          v.duration ? h('span', { class: 'video-bar' }, h('span', { style: `width:${pct}%` })) : ''),
        h('a', { class: 'video-title', href: `#/video/${v.id}` }, v.title),
        h('div', { class: 'video-meta' },
          h('span', { class: 'muted small' }, progressText(v)),
          v.markers.length ? h('span', { class: 'badge' }, `${v.markers.length} marker${v.markers.length === 1 ? '' : 's'}`) : '',
          v.loop ? h('span', { class: 'badge ok' }, `Repeat ${formatTime(v.loop.a)}–${formatTime(v.loop.b)}`) : ''),
        h('button', { class: 'btn danger small video-remove', 'aria-label': `Remove ${v.title}`, onclick: () => {
          if (confirm(`Remove “${v.title}” and its markers?`)) { ctx.store.removeVideo(ctx.profile.id, v.id); draw(); }
        } }, icon('trash', 16), 'Remove')));
    }
  };

  root.append(
    h('div', { class: 'page-head' },
      h('div', {}, h('h1', {}, 'Videos'),
        h('p', { class: 'lead' }, 'Practise along with YouTube lessons. The app remembers where you stopped, lets you add markers, and repeats a part as many times as you like.'))),
    h('div', { class: 'card add-video' },
      h('div', { class: 'row' }, input, h('button', { class: 'btn primary', onclick: add }, icon('plus', 18), 'Add video')),
      error,
      h('p', { class: 'muted small' }, 'Needs an internet connection. Only the link, your place and markers are saved, on this device.')),
    list,
  );
  draw();
}

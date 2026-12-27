// One video (spec 0008): resume where you stopped, markers, repeat a section.
import type { Ctx } from '../app';
import { clear, h } from '../dom';
import { icon } from '../icons';
import { formatTime, watchUrl } from '../../music/youtube';
import type { VideoMarker, VideoProgress } from '../../store/profiles';
import { VideoLoop, validLoop } from '../../practice/videoLoop';
import { STATE, loadYouTubeApi, playerErrorText, type YTPlayer } from '../youtubePlayer';

/** Resume a little early so the phrase isn't cut. */
export const RESUME_LEAD = 3;
const SAVE_EVERY_MS = 5000;
const TICK_MS = 250;

/** Where to start: the saved place minus a lead-in, or 0 near the very end. */
export function resumePoint(v: Pick<VideoProgress, 'lastTime' | 'duration'>): number {
  if (v.duration && v.lastTime > v.duration - 5) return 0;
  return Math.max(0, v.lastTime - RESUME_LEAD);
}

export function videoScreen(root: HTMLElement, ctx: Ctx, [id]: string[]): () => void {
  const pid = ctx.profile.id;
  const saved = () => ctx.data().videos[id];
  let v = saved() ?? ctx.store.addVideo(pid, id);
  const save = (patch: Partial<Omit<VideoProgress, 'id'>>) => { v = ctx.store.updateVideo(pid, id, patch) ?? v; };

  const title = h('h1', { class: 'video-h1' }, v.title);
  const frameHost = h('div', { class: 'video-frame' }, h('div', { class: 'video-loading muted' }, 'Loading the video…'));
  const status = h('div', { class: 'video-status', role: 'status' });
  const clock = h('span', { class: 'video-clock' }, `${formatTime(v.lastTime)}`);
  const timeline = h('div', { class: 'timeline', role: 'slider', 'aria-label': 'Position in the video', tabindex: 0 });
  const markerList = h('ul', { class: 'marker-list' });
  const extra = h('div'); // the repeat panel goes here (commit 3)

  let player: YTPlayer | undefined;
  let tick: number | undefined;
  let lastSave = 0;
  let disposed = false;

  const now = () => player?.getCurrentTime() ?? v.lastTime;
  const duration = () => player?.getDuration() || v.duration || 0;
  const seek = (t: number, play = true) => {
    if (!player) return;
    player.seekTo(Math.max(0, t), true);
    if (play) player.playVideo();
  };
  const persistTime = () => {
    if (!player) return;
    const t = player.getCurrentTime();
    if (t > 0) save({ lastTime: t, lastPlayed: Date.now() });
    lastSave = Date.now();
  };

  // Timeline: progress, marker ticks and the repeat section, all as percentages.
  const drawTimeline = () => {
    const d = duration();
    clear(timeline);
    if (!d) return;
    const pct = (t: number) => `${Math.min(100, Math.max(0, (t / d) * 100))}%`;
    if (v.loop) timeline.append(h('span', { class: 'tl-loop', style: `left:${pct(v.loop.a)};width:calc(${pct(v.loop.b)} - ${pct(v.loop.a)})` }));
    timeline.append(h('span', { class: 'tl-fill', style: `width:${pct(now())}` }));
    for (const m of v.markers) timeline.append(h('span', { class: 'tl-mark', style: `left:${pct(m.t)}`, title: `${formatTime(m.t)} ${m.label}` }));
    timeline.setAttribute('aria-valuemin', '0');
    timeline.setAttribute('aria-valuemax', String(Math.round(d)));
    timeline.setAttribute('aria-valuenow', String(Math.round(now())));
    timeline.setAttribute('aria-valuetext', `${formatTime(now())} of ${formatTime(d)}`);
  };
  timeline.addEventListener('click', (e) => {
    const r = timeline.getBoundingClientRect();
    if (r.width) seek(((e.clientX - r.left) / r.width) * duration(), false);
  });
  timeline.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); seek(now() + (e.key === 'ArrowRight' ? 5 : -5), false); }
  });

  // Markers: tap the time to jump; the name is edited in place.
  const drawMarkers = () => {
    clear(markerList);
    if (!v.markers.length) {
      markerList.append(h('li', { class: 'muted small' }, 'No markers yet. Tap “Add marker here” at a spot you want to come back to.'));
      return;
    }
    v.markers.forEach((m, i) => {
      const name = h('input', { type: 'text', value: m.label, 'aria-label': `Name of marker at ${formatTime(m.t)}`, maxlength: 60 });
      name.addEventListener('change', () => setMarkers(v.markers.map((x, k) => (k === i ? { ...x, label: name.value.trim() || x.label } : x))));
      markerList.append(h('li', { class: 'marker-row' },
        h('button', { class: 'btn small marker-time', onclick: () => seek(m.t), 'aria-label': `Play from ${formatTime(m.t)}` }, icon('play', 14), formatTime(m.t)),
        name,
        h('button', { class: 'icon-btn', 'aria-label': `Delete marker at ${formatTime(m.t)}`, onclick: () => setMarkers(v.markers.filter((_, k) => k !== i)) }, icon('trash', 18))));
    });
  };
  const setMarkers = (markers: VideoMarker[]) => {
    save({ markers: [...markers].sort((a, b) => a.t - b.t) });
    drawMarkers();
    drawTimeline();
    onMarkersChanged();
  };
  let onMarkersChanged = () => {};
  const addMarker = () => {
    const t = Math.round(now() * 10) / 10;
    setMarkers([...v.markers, { t, label: `Marker ${v.markers.length + 1}` }]);
  };

  const fallback = (why: string) => {
    clear(frameHost).append(h('div', { class: 'video-fallback' },
      h('p', {}, why),
      h('a', { class: 'btn primary', href: watchUrl(id, v.lastTime), target: '_blank', rel: 'noopener' }, icon('external', 18),
        v.lastTime >= 1 ? `Open on YouTube at ${formatTime(v.lastTime)}` : 'Open on YouTube')));
  };

  const start = async () => {
    if (!navigator.onLine) { fallback('You’re offline. Videos need an internet connection; the rest of the app still works.'); return; }
    let YT;
    try { YT = await loadYouTubeApi(); } catch { if (!disposed) fallback('YouTube couldn’t be reached. Check the internet connection and try again.'); return; }
    if (disposed) return;
    const at = resumePoint(v);
    const el = h('div');
    clear(frameHost).append(el);
    player = new YT.Player(el, {
      host: 'https://www.youtube-nocookie.com',
      videoId: id,
      width: '100%', height: '100%',
      playerVars: { start: Math.floor(at), rel: 0, playsinline: 1 },
      events: {
        onReady: () => {
          const data = player!.getVideoData();
          if (data.title && data.title !== v.title) { save({ title: data.title }); title.textContent = data.title; }
          if (player!.getDuration()) save({ duration: player!.getDuration() });
          if (v.loop) player!.setPlaybackRate(v.loop.speed);
          status.textContent = at > 0 ? `Ready to resume at ${formatTime(at)} (you stopped at ${formatTime(v.lastTime)}).` : '';
          drawTimeline();
        },
        onStateChange: (e: { data: number }) => {
          if (e.data === STATE.PAUSED || e.data === STATE.ENDED) persistTime();
          if (e.data === STATE.PLAYING) status.textContent = '';
          onState(e.data);
        },
        onError: (e: { data: number }) => fallback(playerErrorText(e.data)),
      },
    });
    tick = window.setInterval(() => {
      if (!player?.getCurrentTime) return;
      clock.textContent = `${formatTime(now())}${duration() ? ` / ${formatTime(duration())}` : ''}`;
      drawTimeline();
      onTick(now());
      if (player.getPlayerState() === STATE.PLAYING && Date.now() - lastSave > SAVE_EVERY_MS) persistTime();
    }, TICK_MS);
  };
  // Repeat a section (spec 0008, step 4).
  const TIMES = [2, 3, 5, 10, 0];
  const SPEEDS = [0.5, 0.75, 1];
  let a = v.loop?.a ?? NaN, b = v.loop?.b ?? NaN;
  let times = v.loop?.times ?? 3, speed = v.loop?.speed ?? 1;
  let loop: VideoLoop | undefined;
  const aOut = h('output', { class: 'ab-time' }), bOut = h('output', { class: 'ab-time' });
  const loopMsg = h('p', { class: 'loop-msg', role: 'status' });
  const startBtn = h('button', { class: 'btn primary' }) as HTMLButtonElement;
  const fromMarker = (which: 'a' | 'b') => h('select', { 'aria-label': which === 'a' ? 'Set start from a marker' : 'Set end from a marker', class: 'marker-pick' }) as HTMLSelectElement;
  const aPick = fromMarker('a'), bPick = fromMarker('b');
  const choice = <T,>(label: string, opts: T[], get: () => T, set: (x: T) => void, text: (x: T) => string) => {
    const row = h('div', { class: 'chips', role: 'group', 'aria-label': label });
    const draw = () => { clear(row); for (const o of opts) row.append(h('button', { class: 'chip', 'aria-pressed': String(o === get()), onclick: () => { set(o); draw(); } }, text(o))); };
    draw();
    return row;
  };

  const storeLoop = () => save({ loop: validLoop(a, b) ? { a, b, times, speed } : undefined });
  const drawLoop = () => {
    aOut.textContent = Number.isFinite(a) ? formatTime(a) : '—';
    bOut.textContent = Number.isFinite(b) ? formatTime(b) : '—';
    startBtn.disabled = !validLoop(a, b);
    clear(startBtn).append(icon(loop ? 'stop' : 'repeat', 18), loop ? 'Stop repeating' : 'Start repeating');
    if (loop) loopMsg.textContent = loop.label();
    else if (Number.isFinite(a) && Number.isFinite(b) && !validLoop(a, b)) loopMsg.textContent = 'The end (B) must be at least a second after the start (A).';
    else if (!validLoop(a, b)) loopMsg.textContent = 'Play to where the part starts and tap “Set A here”, then to where it ends and tap “Set B here”.';
    else loopMsg.textContent = '';
    drawTimeline();
  };
  const setPoint = (which: 'a' | 'b', t: number) => {
    if (which === 'a') a = Math.round(t * 10) / 10; else b = Math.round(t * 10) / 10;
    if (loop) loop.settings = { a, b, times };
    storeLoop();
    drawLoop();
  };
  const fillPicks = () => {
    for (const [sel, which] of [[aPick, 'a'], [bPick, 'b']] as const) {
      clear(sel).append(h('option', { value: '' }, 'From a marker…'));
      v.markers.forEach((m, i) => sel.append(h('option', { value: String(i) }, `${formatTime(m.t)} ${m.label}`)));
      sel.disabled = !v.markers.length;
      sel.onchange = () => { const m = v.markers[Number(sel.value)]; if (m) setPoint(which, m.t); sel.value = ''; };
    }
  };
  onMarkersChanged = fillPicks;

  const stopLoop = (msg = '') => {
    loop = undefined;
    drawLoop();
    if (msg) loopMsg.textContent = msg;
  };
  startBtn.addEventListener('click', () => {
    if (loop) { stopLoop(); return; }
    if (!validLoop(a, b)) return;
    loop = new VideoLoop({ a, b, times });
    player?.setPlaybackRate(speed);
    seek(loop.restart());
    drawLoop();
  });

  const onTick = (t: number) => {
    if (!loop || player?.getPlayerState() !== STATE.PLAYING) return;
    const act = loop.update(t);
    if (act.kind === 'seek') { seek(act.to); drawLoop(); }
    else if (act.kind === 'done') {
      player.pauseVideo();
      stopLoop(`Done: played ${formatTime(a)}–${formatTime(b)} ${times} times. Tap “Start repeating” to go again.`);
    }
  };
  const onState = (st: number) => {
    // A video that ends inside the section counts as reaching B.
    if (st === STATE.ENDED && loop) onTick(Infinity);
  };

  extra.append(h('section', { class: 'card repeat-card' },
    h('h2', { class: 'icon-title' }, h('span', { class: 'tip-icon' }, icon('repeat', 22)), 'Repeat a part'),
    h('div', { class: 'ab-grid' },
      h('div', { class: 'ab-cell' }, h('span', { class: 'ab-label' }, 'A · start'), aOut,
        h('button', { class: 'btn small', onclick: () => setPoint('a', now()) }, 'Set A here'), aPick),
      h('div', { class: 'ab-cell' }, h('span', { class: 'ab-label' }, 'B · end'), bOut,
        h('button', { class: 'btn small', onclick: () => setPoint('b', now()) }, 'Set B here'), bPick)),
    h('div', { class: 'loop-opts' },
      h('div', {}, h('span', { class: 'ab-label' }, 'How many times'),
        choice('How many times', TIMES, () => times, (x) => { times = x; if (loop) loop.settings.times = x; storeLoop(); drawLoop(); }, (x) => (x ? `${x}×` : 'Until I stop'))),
      h('div', {}, h('span', { class: 'ab-label' }, 'Speed'),
        choice('Speed', SPEEDS, () => speed, (x) => { speed = x; player?.setPlaybackRate(x); storeLoop(); }, (x) => (x === 1 ? 'Normal' : `${x}×`)))),
    h('div', { class: 'row' }, startBtn),
    loopMsg));
  fillPicks();

  const onHide = () => { if (document.visibilityState === 'hidden') persistTime(); };
  document.addEventListener('visibilitychange', onHide);

  root.append(
    h('div', { class: 'video-head' }, h('p', { class: 'eyebrow' }, 'Video'), title),
    frameHost,
    h('div', { class: 'video-controls' },
      clock,
      h('button', { class: 'btn', onclick: () => seek(now() - 5, false), 'aria-label': 'Back 5 seconds' }, '−5 s'),
      h('button', { class: 'btn', onclick: () => seek(now() + 5, false), 'aria-label': 'Forward 5 seconds' }, '+5 s'),
      h('button', { class: 'btn', onclick: () => seek(0) }, icon('restart', 18), 'Start over'),
      h('button', { class: 'btn primary', onclick: addMarker }, icon('marker', 18), 'Add marker here')),
    timeline,
    status,
    extra,
    h('section', { class: 'card' }, h('h2', { class: 'icon-title' }, h('span', { class: 'tip-icon' }, icon('marker', 22)), 'Markers'), markerList),
  );
  drawMarkers();
  drawLoop();
  void start();

  return () => {
    disposed = true;
    persistTime();
    if (tick) clearInterval(tick);
    document.removeEventListener('visibilitychange', onHide);
    player?.destroy();
  };
}

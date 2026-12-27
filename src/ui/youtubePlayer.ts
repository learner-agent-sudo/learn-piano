// Loads the official YouTube IFrame Player API once, on demand (spec 0008).

/** The parts of the YouTube player this app uses. */
export interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
  setPlaybackRate(rate: number): void;
  getVideoData(): { title?: string };
  destroy(): void;
}

interface YTNamespace {
  Player: new (el: HTMLElement, opts: Record<string, unknown>) => YTPlayer;
  PlayerState: { PLAYING: number; PAUSED: number; ENDED: number };
}

declare global {
  interface Window { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void }
}

export const STATE = { ENDED: 0, PLAYING: 1, PAUSED: 2 } as const;

let loading: Promise<YTNamespace> | undefined;

export function loadYouTubeApi(timeoutMs = 15000): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  loading ??= new Promise<YTNamespace>((resolve, reject) => {
    const timer = setTimeout(() => { loading = undefined; reject(new Error('YouTube did not load')); }, timeoutMs);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); clearTimeout(timer); resolve(window.YT!); };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = () => { clearTimeout(timer); loading = undefined; s.remove(); reject(new Error('YouTube did not load')); };
    document.head.append(s);
  });
  return loading;
}

/** What a player error code means, in plain words. */
export function playerErrorText(code: number): string {
  if (code === 101 || code === 150) return 'The owner of this video doesn’t allow it to be played inside other apps.';
  if (code === 100) return 'This video can’t be found. It may have been removed or made private.';
  if (code === 2) return 'That link doesn’t point to a valid video.';
  return 'The video can’t be played here right now.';
}

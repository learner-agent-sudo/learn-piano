// YouTube links and times (spec 0008). Pure functions, no network.

const ID = /^[A-Za-z0-9_-]{11}$/;

/** The video id and start time (seconds) in a pasted YouTube link, or undefined if it isn't one. */
export function parseYouTube(input: string): { id: string; start: number } | undefined {
  const text = input.trim();
  if (ID.test(text)) return { id: text, start: 0 };
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return undefined;
  }
  const host = url.hostname.replace(/^(www|m|music)\./, '');
  let id: string | null = null;
  if (host === 'youtu.be') id = url.pathname.slice(1).split('/')[0];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const [, kind, rest] = url.pathname.split('/');
    if (kind === 'watch') id = url.searchParams.get('v');
    else if (['embed', 'shorts', 'live', 'v'].includes(kind)) id = rest ?? null;
  }
  if (!id || !ID.test(id)) return undefined;
  return { id, start: parseTime(url.searchParams.get('t') ?? url.searchParams.get('start') ?? '') };
}

/** "90", "90s", "1m30s", "1h2m3s" → seconds; anything else → 0. */
export function parseTime(t: string): number {
  if (/^\d+$/.test(t)) return Number(t);
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(t);
  if (!m || !t) return 0;
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
}

/** 754 → "12:34", 3723 → "1:02:03". */
export function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const two = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${two(m)}:${two(r)}` : `${m}:${two(r)}`;
}

export const thumbnailUrl = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
export const watchUrl = (id: string, at = 0) => `https://www.youtube.com/watch?v=${id}${at >= 1 ? `&t=${Math.floor(at)}s` : ''}`;

// Local, on-device profiles and progress (localStorage).

export interface Profile {
  id: string;
  name: string;
  emoji: string;
  createdAt: number;
}

export interface SongProgress {
  plays: number;
  bestAccuracy: number;
  lastAccuracy: number;
  lastPlayed: number;
}

export interface QuizProgress {
  asked: number;
  correct: number;
}

/** A saved point in a video (spec 0008). */
export interface VideoMarker {
  t: number;
  label: string;
}

/** A YouTube video in a profile's list, with where they stopped (spec 0008). */
export interface VideoProgress {
  id: string;
  title: string;
  addedAt: number;
  /** Seconds where playback last stopped. */
  lastTime: number;
  /** Length in seconds, once the player has reported it. */
  duration?: number;
  lastPlayed?: number;
  markers: VideoMarker[];
  /** Repeat section and its settings. */
  loop?: { a: number; b: number; times: number; speed: number };
}

export interface ProfileData {
  songs: Record<string, SongProgress>;
  quiz: Record<string, QuizProgress>;
  videos: Record<string, VideoProgress>;
  settings: { input: 'mic' | 'midi'; showNoteNames: boolean };
}

const KEY_PROFILES = 'lp.profiles';
const KEY_CURRENT = 'lp.current';
const dataKey = (id: string) => `lp.data.${id}`;

export class ProfileStore {
  constructor(private storage: Storage = localStorage) {}

  list(): Profile[] {
    return this.read<Profile[]>(KEY_PROFILES) ?? [];
  }

  create(name: string, emoji = '🎹'): Profile {
    const trimmed = name.trim();
    if (!trimmed) throw new Error('Name is required');
    const p: Profile = { id: Math.random().toString(36).slice(2, 10), name: trimmed.slice(0, 30), emoji, createdAt: Date.now() };
    this.write(KEY_PROFILES, [...this.list(), p]);
    return p;
  }

  remove(id: string): void {
    this.write(KEY_PROFILES, this.list().filter((p) => p.id !== id));
    this.storage.removeItem(dataKey(id));
    if (this.currentId() === id) this.storage.removeItem(KEY_CURRENT);
  }

  currentId(): string | null {
    return this.storage.getItem(KEY_CURRENT);
  }

  current(): Profile | undefined {
    const id = this.currentId();
    return this.list().find((p) => p.id === id);
  }

  select(id: string): void {
    if (!this.list().some((p) => p.id === id)) throw new Error('Unknown profile');
    this.storage.setItem(KEY_CURRENT, id);
  }

  data(id: string): ProfileData {
    const d = this.read<Partial<ProfileData>>(dataKey(id)) ?? {};
    return {
      songs: d.songs ?? {},
      quiz: d.quiz ?? {},
      videos: d.videos ?? {},
      settings: { input: 'mic', showNoteNames: true, ...d.settings },
    };
  }

  saveData(id: string, data: ProfileData): void {
    this.write(dataKey(id), data);
  }

  recordSong(id: string, songId: string, accuracy: number, now = Date.now()): SongProgress {
    const d = this.data(id);
    const prev = d.songs[songId];
    const next: SongProgress = {
      plays: (prev?.plays ?? 0) + 1,
      bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
      lastAccuracy: accuracy,
      lastPlayed: now,
    };
    d.songs[songId] = next;
    this.saveData(id, d);
    return next;
  }

  recordQuiz(id: string, quizId: string, correct: boolean): QuizProgress {
    const d = this.data(id);
    const q = d.quiz[quizId] ?? { asked: 0, correct: 0 };
    q.asked++;
    if (correct) q.correct++;
    d.quiz[quizId] = q;
    this.saveData(id, d);
    return q;
  }

  /** Add a video to the list (or return it if it's already there). */
  addVideo(id: string, videoId: string, start = 0, now = Date.now()): VideoProgress {
    const d = this.data(id);
    const v = d.videos[videoId] ?? { id: videoId, title: 'YouTube video', addedAt: now, lastTime: start, markers: [] };
    d.videos[videoId] = v;
    this.saveData(id, d);
    return v;
  }

  /** Change some fields of a saved video; unknown videos are ignored. */
  updateVideo(id: string, videoId: string, patch: Partial<Omit<VideoProgress, 'id'>>): VideoProgress | undefined {
    const d = this.data(id);
    const v = d.videos[videoId];
    if (!v) return undefined;
    Object.assign(v, patch);
    this.saveData(id, d);
    return v;
  }

  removeVideo(id: string, videoId: string): void {
    const d = this.data(id);
    delete d.videos[videoId];
    this.saveData(id, d);
  }

  private read<T>(key: string): T | null {
    try {
      const raw = this.storage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  private write(key: string, value: unknown): void {
    this.storage.setItem(key, JSON.stringify(value));
  }
}

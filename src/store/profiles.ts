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

export interface ProfileData {
  songs: Record<string, SongProgress>;
  quiz: Record<string, QuizProgress>;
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

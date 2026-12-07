// Measures for finger exercises: evenness of touch and steadiness of timing.

export interface Hit {
  /** Index of the playable note. */
  index: number;
  /** Time the key was played, in ms. */
  time: number;
  /** 0..1: MIDI velocity / 127, or loudness from the mic. */
  velocity?: number;
  finger?: number;
  /** Length of this note in beats. */
  beats: number;
}

export interface ExerciseStats {
  /** 0..1, 1 = every note equally strong. Undefined without velocity data. */
  evenness?: number;
  /** Average strength per finger (0..1), where known. */
  byFinger: Record<number, number>;
  weakestFinger?: number;
  /** 0..1, 1 = perfectly even timing. Undefined with too few notes. */
  steadiness?: number;
  /** Played tempo in beats per minute. */
  playedTempo?: number;
}

const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
const cv = (a: number[]) => {
  const m = mean(a);
  if (m === 0) return 0;
  return Math.sqrt(mean(a.map((x) => (x - m) ** 2))) / m;
};

export function exerciseStats(hits: Hit[]): ExerciseStats {
  const out: ExerciseStats = { byFinger: {} };
  const withVel = hits.filter((h) => h.velocity !== undefined && h.velocity > 0);
  if (withVel.length >= 4) {
    // CV of 0 = perfectly even; 0.5 or more counts as very uneven.
    out.evenness = Math.max(0, Math.min(1, 1 - cv(withVel.map((h) => h.velocity!)) * 2));
    const groups = new Map<number, number[]>();
    for (const h of withVel) if (h.finger) groups.set(h.finger, [...(groups.get(h.finger) ?? []), h.velocity!]);
    for (const [f, v] of groups) out.byFinger[f] = mean(v);
    if (groups.size >= 2) {
      out.weakestFinger = [...groups.keys()].reduce((a, b) => (out.byFinger[a] <= out.byFinger[b] ? a : b));
    }
  }
  // Time per beat between consecutive hits; skip the first gap (getting started).
  const perBeat: number[] = [];
  for (let i = 2; i < hits.length; i++) {
    const prev = hits[i - 1];
    if (hits[i].index !== prev.index + 1) continue;
    perBeat.push((hits[i].time - prev.time) / prev.beats);
  }
  if (perBeat.length >= 4) {
    out.steadiness = Math.max(0, Math.min(1, 1 - cv(perBeat) * 2));
    // Median is robust against one long pause.
    const sorted = [...perBeat].sort((a, b) => a - b);
    out.playedTempo = Math.round(60000 / sorted[Math.floor(sorted.length / 2)]);
  }
  return out;
}

const FINGER_NAMES: Record<number, string> = { 1: 'thumb (1)', 2: 'index (2)', 3: 'middle (3)', 4: 'ring (4)', 5: 'little finger (5)' };

export function exerciseComments(s: ExerciseStats, targetTempo: number, source: 'mic' | 'midi'): string[] {
  const out: string[] = [];
  if (s.evenness !== undefined) {
    const pct = Math.round(s.evenness * 100);
    out.push(`Evenness of touch: ${pct}%${source === 'mic' ? ' (rough: the mic hears loudness, which depends on the room)' : ''}. ` +
      (pct >= 80 ? 'Very even. Well done.' : pct >= 60 ? 'Fairly even. Listen for any note that sticks out or disappears.' : 'Uneven. Slow down and try to make every note the same loudness.'));
    if (s.weakestFinger) out.push(`Softest finger: ${FINGER_NAMES[s.weakestFinger]}. Give it extra attention: press from the knuckle, then relax.`);
  } else if (source === 'midi') {
    out.push('No touch data. On the E-X10, check that key touch is not set to "fixed".');
  }
  if (s.steadiness !== undefined) {
    const pct = Math.round(s.steadiness * 100);
    out.push(`Steadiness: ${pct}%. ` + (pct >= 80 ? 'Nice, steady timing.' : 'Try to keep each note the same length; play along with the metronome.'));
  }
  if (s.playedTempo) {
    const ratio = s.playedTempo / targetTempo;
    if (ratio > 1.15) out.push(`You played at about ${s.playedTempo} beats per minute, faster than the metronome (${targetTempo}). Slow and even builds control better than fast.`);
    else if (ratio < 0.85) out.push(`You played at about ${s.playedTempo} beats per minute, slower than the metronome (${targetTempo}). That's fine: speed comes later.`);
  }
  return out;
}

// The lesson list in one place, shared by Home and Lessons (spec 0007).
import type { QuizProgress } from '../store/profiles';
import type { IconName } from './icons';

export interface LessonInfo {
  n: number;
  href: string;
  title: string;
  /** Short name for the learning path strip. */
  short: string;
  text: string;
  icon: IconName;
  stage: 0 | 1 | 2;
  /** Quiz whose results mark this lesson as done. */
  quizId?: string;
  /** A note shown above the title, such as "11 steps". */
  extra?: string;
}

export const STAGES = ['Your hands and the keys', 'Reading music', 'Playing'];

export const LESSONS: LessonInfo[] = [
  { n: 1, href: '#/lesson/position', title: 'Hand position and posture', short: 'Hand position', text: 'How to sit, shape your hand, and where each finger goes.', icon: 'posture', stage: 0 },
  { n: 2, href: '#/lesson/keyboard', title: 'Find the keys', short: 'Find the keys', text: 'Black keys come in groups of 2 and 3. Learn C, D, E… and find middle C.', icon: 'keys', stage: 0, quizId: 'keys' },
  { n: 3, href: '#/lesson/fingers', title: 'Finger numbers', short: 'Finger numbers', text: 'Thumb is 1, little finger is 5, on both hands. Drill them until it is automatic.', icon: 'hand', stage: 0, quizId: 'fingers' },
  { n: 4, href: '#/lesson/moves', title: 'Moving your hand', short: 'Moving your hand', text: 'Shift, stretch, thumb under and finger over: how to reach notes outside your five fingers.', icon: 'shift', stage: 0 },
  { n: 5, href: '#/learn-reading/1', title: 'How to read sheet music', short: 'Read sheet music', text: 'Staff, clefs, note lengths, rests, bars, sharps and flats, step by step.', icon: 'staff', stage: 1, quizId: 'reading-course', extra: '11 steps' },
  { n: 6, href: '#/lesson/reading/treble', title: 'Reading notes: treble clef', short: 'Treble clef', text: 'Right-hand notes from middle C up.', icon: 'treble', stage: 1, quizId: 'read-treble' },
  { n: 7, href: '#/lesson/reading/bass', title: 'Reading notes: bass clef', short: 'Bass clef', text: 'Left-hand notes below middle C.', icon: 'bass', stage: 1, quizId: 'read-bass' },
  { n: 8, href: '#/lesson/rhythm', title: 'Rhythm: how many beats?', short: 'Rhythm', text: 'Name the length of notes and rests.', icon: 'metronome', stage: 1, quizId: 'rhythm' },
  { n: 9, href: '#/exercises', title: 'Finger strength', short: 'Finger strength', text: 'Short daily exercises for strong, even, independent fingers.', icon: 'pulse', stage: 2, extra: 'Daily' },
  { n: 10, href: '#/songs', title: 'Warm-ups and first songs', short: 'First songs', text: 'Five-finger warm-ups, then Hot Cross Buns and more.', icon: 'music', stage: 2 },
];

export type LessonState = 'done' | 'next' | 'todo';

/**
 * A lesson is done when its quiz has been answered, or when a later lesson's
 * quiz has (the player has moved past it). "Next" is the first lesson after
 * the last done one.
 */
export function lessonStates(quiz: Record<string, QuizProgress>, lessons: LessonInfo[] = LESSONS): LessonState[] {
  let last = -1;
  lessons.forEach((l, i) => { if (l.quizId && quiz[l.quizId]?.asked) last = i; });
  return lessons.map((_, i) => (i <= last ? 'done' : i === last + 1 ? 'next' : 'todo'));
}

/** The lesson a route belongs to: the /lesson/… pages and every step of the reading course. */
export function lessonForRoute(hash: string): LessonInfo | undefined {
  if (hash.startsWith('/learn-reading/')) return LESSONS.find((l) => l.href === '#/learn-reading/1');
  if (!hash.startsWith('/lesson/')) return undefined;
  return LESSONS.find((l) => l.href === `#${hash}`);
}

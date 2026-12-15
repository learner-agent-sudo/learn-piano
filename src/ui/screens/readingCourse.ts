// "How to read sheet music": a short step-by-step course with drawn examples.
import type { Ctx } from '../app';
import { go, h } from '../dom';
import { icon } from '../icons';
import { parseNotes, type Clef, type Song } from '../../music/song';
import { noteToMidi } from '../../music/theory';
import { playSong } from '../../audio/synth';
import { Keyboard } from '../keyboard';
import { drawGrandStaff, ScoreView } from '../score';

interface Example { notes: string; clef?: Clef; beatsPerBar?: number; names?: boolean; fingers?: boolean; tempo?: number; keys?: string[] }
interface Step {
  title: string;
  text: (string | HTMLElement)[];
  example?: Example;
  grand?: { treble: string[]; bass: string[] };
  question: { q: string; options: string[]; answer: number; why: string };
}

const b = (t: string) => h('strong', {}, t);

export const STEPS: Step[] = [
  {
    title: 'The staff',
    text: ['Music is written on a ', b('staff'), ': 5 lines with 4 spaces between them. Each line and each space is one white key. ',
      'The ', b('higher'), ' a note sits on the staff, the ', b('higher'), ' it sounds. Moving up one place (line to space) is moving one white key to the right.'],
    example: { notes: 'C4:1 D4:1 E4:1 F4:1 | G4:1 A4:1 B4:1 C5:1', names: true },
    question: { q: 'A note higher on the staff sounds…', options: ['Higher', 'Lower', 'Louder'], answer: 0, why: 'Up the staff = to the right on the keyboard = higher.' },
  },
  {
    title: 'The treble clef',
    text: ['The ', b('treble clef'), ' (𝄞) is used for higher notes, usually the right hand. It curls around the second line, which is ', b('G'), '. ',
      'Lines from the bottom: ', b('E G B D F'), ' ("Every Good Boy Does Fine"). Spaces: ', b('F A C E'), ' (spells "face"). ',
      b('Middle C'), ' sits on its own short line (a ledger line) just below the staff.'],
    example: { notes: 'E4:1 G4:1 B4:1 D5:1 | F4:1 A4:1 C5:1 E5:1', names: true },
    question: { q: 'Which note is on the second line of the treble clef?', options: ['E', 'G', 'B'], answer: 1, why: 'The treble clef curls around the G line, the second line from the bottom.' },
  },
  {
    title: 'The bass clef',
    text: ['The ', b('bass clef'), ' (𝄢) is used for lower notes, usually the left hand. Its two dots sit either side of the fourth line, which is ', b('F'), '. ',
      'Lines from the bottom: ', b('G B D F A'), ' ("Good Boys Do Fine Always"). Spaces: ', b('A C E G'), ' ("All Cows Eat Grass").'],
    example: { notes: 'G2:1 B2:1 D3:1 F3:1 | A2:1 C3:1 E3:1 G3:1', clef: 'bass', names: true },
    question: { q: 'The two dots of the bass clef are either side of which note?', options: ['G', 'C', 'F'], answer: 2, why: 'The bass clef is also called the F clef: its dots mark the F line.' },
  },
  {
    title: 'The grand staff and middle C',
    text: ['Piano music joins the two staves with a brace: treble on top for the right hand, bass below for the left. ',
      b('Middle C'), ' sits between them on a ledger line. It is the same key whether it is written just below the treble staff or just above the bass staff.'],
    grand: { treble: ['C4'], bass: ['C4'] },
    question: { q: 'Middle C written below the treble staff and above the bass staff is…', options: ['The same key', 'Two different keys', 'A black key'], answer: 0, why: 'Both are middle C, the third C from the left on your 61-key keyboard.' },
  },
  {
    title: 'How long is a note?',
    text: ['The shape of a note tells you how many ', b('beats'), ' to hold it. Count steadily: "1, 2, 3, 4". ',
      b('Whole note'), ' (open, no stem) = 4 beats. ', b('Half note'), ' (open, with stem) = 2. ', b('Quarter note'), ' (filled, with stem) = 1. ',
      b('Eighth note'), ' (with a flag, or joined by a beam) = ½: two of them make one beat. Press "Hear it" and count along.'],
    example: { notes: 'C4:4 | C4:2 C4:2 | C4:1 C4:1 C4:1 C4:1 | C4:0.5 C4:0.5 C4:0.5 C4:0.5 C4:0.5 C4:0.5 C4:0.5 C4:0.5', tempo: 80 },
    question: { q: 'How many quarter notes last as long as one half note?', options: ['1', '2', '4'], answer: 1, why: 'A half note is 2 beats; each quarter note is 1 beat.' },
  },
  {
    title: 'Dotted notes',
    text: ['A ', b('dot'), ' after a note adds half its length again. ', b('Dotted half'), ' = 2 + 1 = 3 beats. ',
      b('Dotted quarter'), ' = 1 + ½ = 1½ beats, and is often followed by an eighth note to finish the beat (as in Ode to Joy).'],
    example: { notes: 'D4:3 D4:1 | D4:1.5 D4:0.5 D4:2', tempo: 80 },
    question: { q: 'How many beats is a dotted half note?', options: ['2', '3', '4'], answer: 1, why: 'Half note = 2, plus half of 2 = 1, so 3 beats.' },
  },
  {
    title: 'Rests: counting silence',
    text: ['A ', b('rest'), ' means silence, but you keep counting. Each note length has a matching rest. ',
      'The ', b('quarter rest'), ' is a squiggle (1 beat). The ', b('half rest'), ' sits on a line like a hat (2 beats). The ',
      b('whole rest'), ' hangs below a line like a hole (a whole bar).'],
    example: { notes: 'C4:1 rest:1 C4:1 rest:1 | C4:2 rest:2 | rest:4 | C4:4', tempo: 80 },
    question: { q: 'During a rest you should…', options: ['Keep counting the beats', 'Stop counting', 'Play quietly'], answer: 0, why: 'Rests are part of the rhythm: count them just like notes.' },
  },
  {
    title: 'Bars and time signatures',
    text: [b('Bar lines'), ' split the music into equal groups called ', b('bars'), ' (or measures). The ', b('time signature'), ' at the start tells you how many beats are in each bar: the ',
      b('top number'), '. The bottom 4 means the beat is a quarter note. In ', b('4/4'), ' count "1 2 3 4"; in ', b('3/4'), ' (a waltz) count "1 2 3". The double bar at the end means "finish".'],
    example: { notes: 'C4:2 E4:1 | G4:3 | E4:2 D4:1 | C4:3', beatsPerBar: 3, tempo: 90 },
    question: { q: 'In 3/4 time, how many beats are in each bar?', options: ['2', '3', '4'], answer: 1, why: 'The top number is the number of beats per bar.' },
  },
  {
    title: 'Sharps and flats',
    text: ['A ', b('sharp'), ' (♯) raises a note to the very next key on the right, usually a black key. A ', b('flat'), ' (♭) lowers it to the next key on the left. ',
      'So F♯ is the black key just right of F, and B♭ is the black key just left of B. A ', b('natural'), ' (♮) cancels a sharp or flat.'],
    example: { notes: 'F4:1 F#4:1 G4:2 | B4:1 Bb4:1 A4:2', names: true, keys: ['F#4', 'Bb4'] },
    question: { q: 'F♯ is the key just…', options: ['Right of F', 'Left of F', 'Above F on the staff'], answer: 0, why: 'Sharp = one key higher = one key to the right.' },
  },
  {
    title: 'Steps, skips and finger numbers',
    text: ['Don\'t spell out every note: read the ', b('shape'), '. A ', b('step'), ' goes from a line to the next space (or space to line): the next key, the next finger. ',
      'A ', b('skip'), ' goes line to line or space to space: skip one key, skip one finger. Small numbers above the notes are ', b('finger numbers'), ': 1 = thumb … 5 = little finger.'],
    example: { notes: 'C4:1:1 D4:1:2 E4:1:3 F4:1:4 | C4:1:1 E4:1:3 G4:1:5 rest:1', fingers: true },
    question: { q: 'From E (a line) to G (the next line) is a…', options: ['Step', 'Skip', 'Rest'], answer: 1, why: 'Line to line skips one key (F), so it is a skip: finger 3 to finger 5.' },
  },
  {
    title: 'Putting it together',
    text: ['When you read a new piece: 1. look at the ', b('clef'), ', 2. the ', b('time signature'), ', 3. find the first note and its ', b('finger'), ', 4. place your hand, ',
      '5. play slowly, counting the beats out loud. Now practise with the quizzes and songs.'],
    question: { q: 'What should you check first on a new piece?', options: ['The clef', 'The last note', 'The title'], answer: 0, why: 'The clef tells you which notes the lines and spaces mean.' },
  },
];

function miniSong(ex: Example): Song {
  return {
    id: 'example', title: 'Example', composer: '', level: 1, hand: 'R',
    clef: ex.clef ?? 'treble', beatsPerBar: ex.beatsPerBar ?? 4, tempo: ex.tempo ?? 100, notes: parseNotes(ex.notes),
  };
}

export async function readingCourse(root: HTMLElement, ctx: Ctx, [nParam]: string[]): Promise<() => void> {
  const n = Math.min(Math.max(Number(nParam) || 1, 1), STEPS.length);
  const step = STEPS[n - 1];
  let stop: (() => void) | undefined;
  const exampleHost = h('div', { class: 'score' });
  const feedback = h('p');
  const progress = h('nav', { class: 'stepper', 'aria-label': 'Steps' }, ...STEPS.map((_, i) =>
    h('a', { href: `#/learn-reading/${i + 1}`, class: 'step-dot' + (i + 1 === n ? ' on' : i + 1 < n ? ' past' : ''),
      'aria-label': `Step ${i + 1}`, 'aria-current': i + 1 === n ? 'step' : undefined }, String(i + 1))));

  root.append(progress, h('h2', { class: 'step-title' }, `Step ${n} of ${STEPS.length}: ${step.title}`), h('p', { class: 'lead' }, ...step.text));

  if (step.example) {
    const song = miniSong(step.example);
    root.append(exampleHost, h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => {
      stop?.();
      stop = playSong(song, (i) => { for (let k = 0; k < view.noteCount; k++) view.setState(k, k === i ? 'current' : null); });
    } }, icon('speaker', 18), 'Hear it')));
    const view = new ScoreView(exampleHost, song, { showNoteNames: !!step.example.names, showFingers: !!step.example.fingers });
    await view.render();
    if (step.example.keys) {
      const kb = new Keyboard(60, 72);
      kb.mark(step.example.keys.map(noteToMidi));
      root.append(kb.el);
    }
  }
  if (step.grand) {
    const g = h('div', { class: 'card' });
    root.append(g);
    await drawGrandStaff(g, step.grand.treble, step.grand.bass);
  }

  const qz = step.question;
  root.append(h('div', { class: 'card quick-check' },
    h('strong', {}, 'Quick check: '), qz.q,
    h('div', { class: 'row', style: 'margin-top:8px' }, ...qz.options.map((o, i) => h('button', { class: 'btn', onclick: () => {
      const ok = i === qz.answer;
      ctx.store.recordQuiz(ctx.profile.id, 'reading-course', ok);
      feedback.className = ok ? 'feedback-ok' : 'feedback-bad';
      feedback.textContent = `${ok ? '✓ Right.' : '✗ Not quite.'} ${qz.why}`;
    } }, o))),
    feedback));

  root.append(h('div', { class: 'lesson-foot' },
    n > 1 ? h('button', { class: 'btn', onclick: () => go(`/learn-reading/${n - 1}`) }, icon('arrowLeft', 18), 'Back') : '',
    n < STEPS.length ? h('button', { class: 'btn primary', onclick: () => go(`/learn-reading/${n + 1}`) }, 'Next step', icon('arrowRight', 18))
      : h('a', { class: 'btn primary', href: '#/lesson/reading/treble' }, 'Next: Reading notes: treble clef', icon('arrowRight', 18))));
  return () => stop?.();
}

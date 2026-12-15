import type { Ctx } from '../app';
import { clear, h } from '../dom';
import { findSong } from '../../music/songs';
import { midiToNote, noteToMidi } from '../../music/theory';
import { PracticeSession } from '../../practice/engine';
import type { NoteInput } from '../../audio/input';
import { playMidi, playSong, startMetronome } from '../../audio/synth';
import { exerciseComments, exerciseStats } from '../../practice/exerciseStats';
import { Keyboard } from '../keyboard';
import { ScoreView } from '../score';
import { classifyMove, handPositions, sectionAt, type PositionSection } from '../../music/handPosition';
import { keyboardRange } from '../keyboard';
import { DEMO_TAIL_MS, RestartWatcher } from '../../practice/retry';
import { icon, type IconName } from '../icons';

/** Set a button's icon and words (spec 0007). */
function label(btn: HTMLElement, name: IconName, text: string): void {
  btn.replaceChildren(icon(name, 18), text);
}

export async function practiceScreen(root: HTMLElement, ctx: Ctx, [id]: string[]): Promise<() => void> {
  const song = findSong(id);
  if (!song) {
    root.append(h('p', {}, 'Song not found. '), h('a', { href: '#/songs' }, 'Back to songs'));
    return () => {};
  }
  const settings = ctx.data().settings;
  let session = new PracticeSession(song);
  let input: NoteInput | undefined;
  let stopPlayback: (() => void) | undefined;

  const heard = h('span', { class: 'heard' }, '–');
  const meterFill = h('div');
  // Loudness meter, shown only while listening.
  const meter = h('div', { class: 'meter off', title: 'Loudness' }, meterFill);
  const next = h('span');
  const message = h('span', { class: 'muted' });
  const listenBtn = h('button', { class: 'btn primary' }, icon('mic', 18), 'Start listening');
  const hearBtn = h('button', { class: 'btn', onclick: () => hear() }, icon('speaker', 18), 'Hear it');
  const scoreHost = h('div', { class: 'score' });
  const cue = h('div', { class: 'cue', 'aria-live': 'polite' });
  const resultBox = h('div', { class: 'result' });
  const progressFill = h('div');
  const progressText = h('span', { class: 'muted small' });
  const [lo, hi] = keyboardRange(song.notes.filter((n) => n.pitch !== 'rest').map((n) => noteToMidi(n.pitch)), window.innerWidth < 600);
  const kb = new Keyboard(lo, hi, { hands: true });
  const isExercise = song.kind === 'exercise';
  let tempo = song.tempo;
  let stopClick: (() => void) | undefined;
  const tempoLabel = h('span', {}, `${tempo} bpm`);
  const clickBtn = h('button', { class: 'btn' }, icon('metronome', 18), 'Metronome');
  const toggleClick = (on = !stopClick) => {
    stopClick?.();
    stopClick = on ? startMetronome(tempo, song.beatsPerBar) : undefined;
    clickBtn.classList.toggle('primary', !!stopClick);
  };
  clickBtn.addEventListener('click', () => toggleClick());
  const tempoInput = h('input', { type: 'range', min: 40, max: 120, step: 5, value: tempo, 'aria-label': 'Tempo' });
  tempoInput.addEventListener('input', () => {
    tempo = Number(tempoInput.value);
    tempoLabel.textContent = `${tempo} bpm`;
    if (stopClick) toggleClick(true);
  });

  root.append(
    h('div', { class: 'practice-head' },
      h('div', {}, h('h1', {}, song.title),
        h('p', { class: 'muted small' }, song.composer, song.tip ? ` · Tip: ${song.tip}` : '')),
      h('div', { class: 'row toolbar' },
      listenBtn,
      hearBtn,
      h('button', { class: 'btn', onclick: () => restart() }, icon('restart', 18), 'Restart'))),
    isExercise ? h('div', { class: 'row' }, clickBtn, h('span', {}, 'Speed: '), tempoInput, tempoLabel,
      h('span', { class: 'muted' }, settings.input === 'mic' ? 'Tip: MIDI gives the most accurate touch readings.' : '')) : '',
    h('div', { class: 'status' },
      h('span', { class: 'pill stat next-stat', title: 'Next note · finger' }, h('span', { class: 'stat-label' }, 'Next'), next),
      h('span', { class: 'pill stat', title: 'What the app heard' }, h('span', { class: 'stat-label' }, 'Heard'), heard),
      meter,
      h('div', { class: 'progress' }, h('div', { class: 'progress-bar' }, progressFill), progressText)),
    h('div', { class: 'message', 'aria-live': 'polite' }, message),
    scoreHost,
    h('div', { class: 'kb-wrap' }, kb.el, cue),
    settings.input === 'mic' ? h('p', { class: 'muted small' }, 'Play one note at a time, in a quiet room.') : '',
    resultBox,
  );

  const score = new ScoreView(scoreHost, song, { showNoteNames: settings.showNoteNames });
  await score.render();

  // Index into song.notes (which includes rests) for each playable note.
  const songIndex = song.notes.flatMap((n, i) => (n.pitch === 'rest' ? [] : [i]));
  const sections = handPositions(song.notes, song.hand);
  let lastSection: PositionSection | undefined | null = null;
  // What to call the move into a new hand position (spec 0005).
  const moveCue = (prev: PositionSection, now: PositionSection): string => {
    const toNote = song.notes[songIndex[session.position]];
    const fromNote = song.notes[songIndex[session.position - 1]];
    if (!toNote?.finger || !fromNote?.finger) return '↔️ Move!';
    const m = classifyMove({ midi: noteToMidi(fromNote.pitch), finger: fromNote.finger }, { midi: noteToMidi(toNote.pitch), finger: toNote.finger }, prev.pos, now.pos, song.hand);
    // A finger sliding to the very next key is not worth a cue; the hand picture shows it.
    return m.kind === 'shift' && (m.semitones ?? 2) <= 1 ? '' : m.label;
  };
  const say = (text: string) => {
    cue.textContent = text;
    cue.classList.remove('show');
    void cue.offsetWidth; // restart the animation
    if (text) cue.classList.add('show');
  };
  const showNext = () => {
    const n = session.expected;
    const section = n ? sectionAt(sections, songIndex[session.position]) : undefined;
    const pos = section?.pos ?? new Map();
    if (section !== lastSection) {
      const prev = lastSection;
      lastSection = section;
      kb.setPosition(pos, song.hand);
      // One short cue naming the move; the drawn hand shows where.
      say(!n ? '' : session.position === 0 || !prev || !section ? '✋ Place your hand' : moveCue(prev, section));
    }
    score.setState(session.position, n ? 'current' : null);
    kb.setTarget(n ? noteToMidi(n.pitch) : null, n?.finger);
    const total = session.notes.length;
    progressFill.style.width = `${(100 * session.position) / total}%`;
    progressText.textContent = n ? `Note ${session.position + 1} of ${total}` : 'Done!';
    next.textContent = n ? `${n.pitch.replace(/\d/, '')}${n.finger ? ` · ${n.finger}` : ''}` : '✓';
  };

  // Spec 0006: the song's opening, to notice the player starting again.
  const playable = session.notes.map((n) => noteToMidi(n.pitch));
  let watcher = new RestartWatcher(playable[0], playable[1]);
  /** Mic input is ignored until then (the app's own sound is still ringing). */
  let ignoreUntil = 0;

  // `direct` input (MIDI, on-screen keys) cannot be the app's own sound.
  const onNote = (midi: number, velocity?: number, direct = input?.kind === 'midi') => {
    if (stopPlayback) {
      // During the demo the mic hears the demo; a real key press means "my turn".
      if (!direct) return;
      endDemo(false);
    }
    if (!direct && Date.now() < ignoreUntil) return;
    heard.textContent = midiToNote(midi);
    if (session.finished) {
      // Finished: playing the first note again starts a new try.
      if (midi !== playable[0]) return;
      restart();
      say('🔁 New try!');
    }
    const pos = session.position;
    // A microphone often hears a piano note an octave off (strong overtones,
    // weak low notes). Give the player the benefit of the doubt; MIDI stays strict.
    const want = session.expected ? noteToMidi(session.expected.pitch) : midi;
    if (!direct && Math.abs(midi - want) === 12) midi = want;
    const outcome = session.input(midi, Date.now(), velocity);
    if (outcome === 'ignored') return;
    const ok = outcome === 'correct' || outcome === 'done';
    kb.flash(midi, ok);
    if (ok) {
      watcher.correct();
      score.setState(pos, 'done');
      message.textContent = '';
    } else if (watcher.wrong(midi, pos)) {
      // Lost, and played the opening again: start over and count those two notes.
      restart();
      session.input(playable[0], Date.now() - 1000);
      session.input(midi);
      score.setState(0, 'done');
      score.setState(1, 'done');
      message.textContent = 'Starting again from the top.';
      kb.flash(midi, true);
      showNext();
      return;
    } else {
      score.setState(pos, 'wrong');
      // Say what was heard, so a mis-hearing is easy to spot.
      const diff = midi - want;
      message.textContent = `Heard ${midiToNote(midi)}, wanted ${midiToNote(want)}: ` +
        (Math.abs(diff) === 12 ? 'right letter, wrong octave' : diff > 0 ? 'too high' : 'too low');
    }
    showNext();
    if (outcome === 'done') finish();
  };

  const finish = () => {
    const source = input?.kind ?? settings.input;
    toggleClick(false);
    if (input) message.textContent = 'Play the first note to go again.';
    const r = session.result();
    const comments = isExercise ? [...r.comments.slice(0, 2), ...exerciseComments(exerciseStats(session.hits), tempo, source)] : r.comments;
    const before = ctx.data().songs[song.id]?.bestAccuracy;
    const best = ctx.store.recordSong(ctx.profile.id, song.id, r.accuracy);
    const stars = r.accuracy >= 0.95 ? 3 : r.accuracy >= 0.8 ? 2 : 1;
    clear(resultBox).append(h('div', { class: 'card result-card' },
      h('div', { class: 'stars-big', 'aria-label': `${stars} of 3 stars` }, '★'.repeat(stars) + '☆'.repeat(3 - stars)),
      h('div', { class: 'score-big' }, `${Math.round(r.accuracy * 100)}%`,
        before !== undefined && r.accuracy > before ? h('span', { class: 'badge ok new-best' }, '🎉 New best!') : ''),
      h('div', { class: 'muted' }, `${r.firstTry} of ${r.total} notes right first time · best ${Math.round(best.bestAccuracy * 100)}% · played ${best.plays}×`),
      h('ul', {}, ...comments.map((c) => h('li', {}, c))),
      h('div', { class: 'row' },
        h('button', { class: 'btn primary', onclick: () => restart() }, 'Try again'),
        isExercise ? h('a', { class: 'btn', href: '#/exercises' }, 'More exercises') : h('a', { class: 'btn', href: '#/songs' }, 'More songs'))));
    resultBox.scrollIntoView({ behavior: 'smooth' });
  };

  const startListening = async () => {
    try {
      message.textContent = 'Starting…';
      let loudest = 0;
      input = await ctx.listen(onNote, (level) => {
        loudest = Math.max(loudest, level);
        meterFill.style.width = `${Math.min(100, level * 400)}%`;
      }, (names) => {
        message.textContent = names.length ? `MIDI: ${names.join(', ')}` : 'No MIDI device found. Connect your piano.';
      });
      message.textContent = input.kind === 'mic' ? 'Listening… play the highlighted note.' : message.textContent;
      if (input.kind === 'mic') {
        // A working microphone always picks up a little room noise.
        const started = input;
        window.setTimeout(() => {
          if (input === started && loudest < 0.0005) {
            message.textContent = 'I can’t hear anything from the microphone. Check the browser may use it ' +
              '(iPad: Settings › Apps › Chrome or Safari › Microphone), then tap Stop and Start listening again.';
          }
        }, 5000);
      }
      label(listenBtn, 'stop', 'Stop listening');
      meter.classList.remove('off');
    } catch (e) {
      message.textContent = `Could not start: ${(e as Error).message}. Allow microphone access in your browser settings.`;
      input = undefined;
    }
  };
  const stopListening = () => {
    input?.stop();
    input = undefined;
    label(listenBtn, 'mic', 'Start listening');
    meterFill.style.width = '0';
    meter.classList.add('off');
  };
  listenBtn.addEventListener('click', () => (input ? stopListening() : void startListening()));

  // Spec 0006: "Hear it" means "show me, then I try again".
  const hear = () => {
    if (stopPlayback) return endDemo();
    restart();
    // Start listening now, inside the tap (iPad needs that), but ignore what
    // it hears until the demo is over.
    if (!input) void startListening();
    label(hearBtn, 'stop', 'Stop playing');
    hearBtn.classList.add('primary');
    let demoSection: PositionSection | undefined | null = null;
    stopPlayback = playSong(song, (i) => {
      if (i === -1) return endDemo();
      const section = sectionAt(sections, songIndex[i]);
      if (section !== demoSection) kb.setPosition(section?.pos ?? new Map(), song.hand);
      demoSection = section;
      const n = session.notes[i];
      kb.setTarget(playable[i], n.finger);
      for (let k = 0; k < score.noteCount; k++) score.setState(k, k === i ? 'current' : k < i ? 'done' : null);
      next.textContent = `${n.pitch.replace(/\d/, '')}${n.finger ? ` · ${n.finger}` : ''}`;
    }, tempo / song.tempo);
  };
  const endDemo = (announce = true) => {
    stopPlayback?.();
    stopPlayback = undefined;
    label(hearBtn, 'speaker', 'Hear it');
    hearBtn.classList.remove('primary');
    ignoreUntil = Date.now() + DEMO_TAIL_MS;
    restart();
    if (announce) say('🎹 Your turn!');
  };

  const restart = () => {
    session = new PracticeSession(song);
    watcher = new RestartWatcher(playable[0], playable[1]);
    lastSection = null;
    for (let k = 0; k < score.noteCount; k++) score.setState(k, null);
    clear(resultBox);
    message.textContent = '';
    showNext();
  };

  // Tapping the on-screen keys plays the note and counts as input (handy without a piano).
  kb.onPress((m) => {
    playMidi(m, 0.4);
    onNote(m, undefined, true);
  });

  showNext();
  return () => {
    stopListening();
    stopPlayback?.();
    stopClick?.();
  };
}

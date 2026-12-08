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
  const next = h('span');
  const message = h('span', { class: 'muted' });
  const listenBtn = h('button', { class: 'btn primary' }, '🎤 Start listening');
  const scoreHost = h('div', { class: 'score' });
  const cue = h('div', { class: 'cue', 'aria-live': 'polite' });
  const resultBox = h('div', { class: 'result' });
  const [lo, hi] = keyboardRange(song.notes.filter((n) => n.pitch !== 'rest').map((n) => noteToMidi(n.pitch)), window.innerWidth < 600);
  const kb = new Keyboard(lo, hi, { hands: true });
  const isExercise = song.kind === 'exercise';
  let tempo = song.tempo;
  let stopClick: (() => void) | undefined;
  const tempoLabel = h('span', {}, `${tempo} bpm`);
  const clickBtn = h('button', { class: 'btn' }, '🥁 Metronome');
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
    h('h1', {}, song.title),
    h('p', { class: 'muted' }, song.composer, song.tip ? ` · 💡 ${song.tip}` : ''),
    h('div', { class: 'row toolbar' },
      listenBtn,
      h('button', { class: 'btn', onclick: () => hear() }, '🔊 Hear it'),
      h('button', { class: 'btn', onclick: () => restart() }, '↺ Restart')),
    isExercise ? h('div', { class: 'row' }, clickBtn, h('span', {}, 'Speed: '), tempoInput, tempoLabel,
      h('span', { class: 'muted' }, settings.input === 'mic' ? 'Tip: MIDI gives the most accurate touch readings.' : '')) : '',
    h('div', { class: 'status' },
      h('span', { class: 'pill' }, '▶ ', next), h('span', { class: 'pill' }, '👂 ', heard), h('div', { class: 'meter', title: 'Loudness' }, meterFill), message),
    scoreHost,
    h('div', { class: 'kb-wrap' }, kb.el, cue),
    settings.input === 'mic' ? h('p', { class: 'muted small' }, '🎤 Play one note at a time, in a quiet room.') : '',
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
  const showNext = () => {
    const n = session.expected;
    const section = n ? sectionAt(sections, songIndex[session.position]) : undefined;
    const pos = section?.pos ?? new Map();
    if (section !== lastSection) {
      const prev = lastSection;
      lastSection = section;
      kb.setPosition(pos, song.hand);
      // One short cue naming the move; the drawn hand shows where.
      cue.textContent = !n ? '' : session.position === 0 || !prev || !section ? '✋ Place your hand' : moveCue(prev, section);
      cue.classList.remove('show');
      void cue.offsetWidth; // restart the animation
      if (n && cue.textContent) cue.classList.add('show');
    }
    score.setState(session.position, n ? 'current' : null);
    kb.setTarget(n ? noteToMidi(n.pitch) : null, n?.finger);
    next.textContent = n ? `${n.pitch.replace(/\d/, '')}${n.finger ? ` · ${n.finger}` : ''}` : '✓';
  };

  const onNote = (midi: number, velocity?: number) => {
    heard.textContent = midiToNote(midi);
    const pos = session.position;
    const outcome = session.input(midi, Date.now(), velocity);
    if (outcome === 'ignored') return;
    const ok = outcome === 'correct' || outcome === 'done';
    kb.flash(midi, ok);
    if (ok) {
      score.setState(pos, 'done');
      message.textContent = '';
    } else {
      score.setState(pos, 'wrong');
      const want = session.expected!.pitch;
      const diff = midi - noteToMidi(want);
      message.textContent = Math.abs(diff) === 12 ? 'Right letter, wrong octave' : diff > 0 ? 'Too high' : 'Too low';
    }
    showNext();
    if (outcome === 'done') finish();
  };

  const finish = () => {
    const source = input?.kind ?? settings.input;
    stopListening();
    toggleClick(false);
    const r = session.result();
    const comments = isExercise ? [...r.comments.slice(0, 2), ...exerciseComments(exerciseStats(session.hits), tempo, source)] : r.comments;
    const best = ctx.store.recordSong(ctx.profile.id, song.id, r.accuracy);
    clear(resultBox).append(h('div', { class: 'card' },
      h('div', { class: 'score-big' }, `${Math.round(r.accuracy * 100)}%`),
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
      message.textContent = input.kind === 'mic' ? 'Listening… play the blue note.' : message.textContent;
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
      listenBtn.textContent = '■ Stop';
    } catch (e) {
      message.textContent = `Could not start: ${(e as Error).message}. Allow microphone access in your browser settings.`;
      input = undefined;
    }
  };
  const stopListening = () => {
    input?.stop();
    input = undefined;
    listenBtn.textContent = '🎤 Start listening';
    meterFill.style.width = '0';
  };
  listenBtn.addEventListener('click', () => (input ? stopListening() : void startListening()));

  const hear = () => {
    stopPlayback?.();
    // Don't let the mic grade the app's own playback.
    const wasListening = !!input;
    stopListening();
    stopPlayback = playSong(song, (i) => {
      for (let k = 0; k < score.noteCount; k++) score.setState(k, k === i ? 'current' : null);
      if (i === -1) {
        restart();
        if (wasListening) void startListening();
      }
    });
  };

  const restart = () => {
    session = new PracticeSession(song);
    lastSection = null;
    for (let k = 0; k < score.noteCount; k++) score.setState(k, null);
    clear(resultBox);
    message.textContent = '';
    showNext();
  };

  // Tapping the on-screen keys plays the note and counts as input (handy without a piano).
  kb.onPress((m) => {
    playMidi(m, 0.4);
    onNote(m);
  });

  showNext();
  return () => {
    stopListening();
    stopPlayback?.();
    stopClick?.();
  };
}

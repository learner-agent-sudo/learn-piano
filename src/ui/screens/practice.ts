import { goBack, type Ctx } from '../app';
import { clear, h } from '../dom';
import { findSong } from '../../music/songs';
import { isWhiteKey, midiToNote, noteToMidi } from '../../music/theory';
import { PracticeSession } from '../../practice/engine';
import type { NoteInput } from '../../audio/input';
import { playMidi, playSong, startMetronome } from '../../audio/synth';
import { exerciseComments, exerciseStats } from '../../practice/exerciseStats';
import { Keyboard } from '../keyboard';
import { lineHeight, ScoreView } from '../score';
import { classifyMove, handPositions, sectionAt, shownPositions, type PositionSection } from '../../music/handPosition';
import { completePosition } from '../hand';
import { planStage, rangeOfWhites, whitesNeeded } from '../stage';
import { DEMO_TAIL_MS, RestartWatcher } from '../../practice/retry';

/** Space between the music and the keyboard. */
const STAGE_GAP = 12;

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

  // --- The stage (spec 0007): header, music, keyboard, buttons. ---
  const heard = h('span', { class: 'heard' }, '–');
  const meterFill = h('div');
  // Loudness meter, shown only while listening.
  const meter = h('div', { class: 'meter off', title: 'Loudness' }, meterFill);
  const next = h('span');
  const message = h('span', { class: 'message', 'aria-live': 'polite' });
  const bigBtn = (onclick: () => void, icon: string, label: string) => {
    const btn = h('button', { class: 'btn big-btn', onclick });
    setBtn(btn, icon, label);
    return btn;
  };
  const setBtn = (btn: HTMLElement, icon: string, label: string) =>
    btn.replaceChildren(h('span', { class: 'icon', 'aria-hidden': 'true' }, icon), h('span', {}, label));
  const listenBtn = bigBtn(() => (input ? stopListening() : void startListening()), '🎤', 'Start listening');
  listenBtn.classList.add('primary');
  const hearBtn = bigBtn(() => hear(), '🔊', 'Hear it');
  const scoreHost = h('div', { class: 'score' });
  const cue = h('div', { class: 'cue', 'aria-live': 'polite' });
  const resultBox = h('div', { class: 'result' });
  const progressFill = h('div');
  const progressText = h('span', { class: 'muted small' });
  const isExercise = song.kind === 'exercise';
  let tempo = song.tempo;
  let stopClick: (() => void) | undefined;
  const tempoLabel = h('span', { class: 'small' }, `${tempo} bpm`);
  const clickBtn = bigBtn(() => toggleClick(), '🥁', 'Metronome');
  const toggleClick = (on = !stopClick) => {
    stopClick?.();
    stopClick = on ? startMetronome(tempo, song.beatsPerBar) : undefined;
    clickBtn.classList.toggle('primary', !!stopClick);
  };
  const tempoInput = h('input', { type: 'range', min: 40, max: 120, step: 5, value: tempo, 'aria-label': 'Speed' });
  tempoInput.addEventListener('input', () => {
    tempo = Number(tempoInput.value);
    tempoLabel.textContent = `${tempo} bpm`;
    if (stopClick) toggleClick(true);
  });

  const kbWrap = h('div', { class: 'kb-wrap' }, cue);
  const play = h('div', { class: 'stage-play' }, scoreHost, kbWrap);
  root.append(h('div', { class: 'stage' },
    h('header', { class: 'stage-head' },
      h('button', { class: 'btn', onclick: goBack, 'aria-label': 'Back' }, '←'),
      h('div', { class: 'stage-title' },
        h('h1', {}, song.title),
        // A message takes the place of the tip, so nothing moves when it appears.
        h('div', { class: 'stage-sub small' }, message,
          h('span', { class: 'muted' }, song.composer, song.tip ? ` · 💡 ${song.tip}` : ''))),
      h('div', { class: 'stage-status' },
        h('span', { class: 'pill', title: 'Next note · finger' }, 'Next ', next),
        h('span', { class: 'pill', title: 'What the app heard' }, '👂 ', heard),
        meter, progressText)),
    h('div', { class: 'progress-bar' }, progressFill),
    play,
    h('div', { class: 'stage-buttons' },
      listenBtn, hearBtn, bigBtn(() => restart(), '↺', 'Restart'),
      isExercise ? h('div', { class: 'tempo' }, clickBtn, h('label', {}, tempoInput, tempoLabel)) : ''),
    resultBox,
  ));

  // Index into song.notes (which includes rests) for each playable note.
  const songIndex = song.notes.flatMap((n, i) => (n.pitch === 'rest' ? [] : [i]));
  const sections = handPositions(song.notes, song.hand);
  // The same sections as drawn: in a stretch the resting fingers stay put.
  const drawn = shownPositions(song.notes, song.hand);
  const drawnPos = (s: PositionSection | undefined) => (s ? drawn[sections.indexOf(s)].pos : new Map());
  let lastSection: PositionSection | undefined | null = null;

  // The keyboard is built to fit the screen, and again when the device is
  // turned, so remember what it shows.
  const allKeys = Array.from({ length: 88 }, (_, i) => i + 21).filter(isWhiteKey);
  const keysNeeded = [
    ...song.notes.filter((n) => n.pitch !== 'rest').map((n) => noteToMidi(n.pitch)),
    ...drawn.flatMap((s) => [...completePosition(s.pos, song.hand, allKeys).values()]),
  ];
  let kb: Keyboard | undefined;
  let shown: { pos: PositionSection['pos']; midi: number | null; finger?: number } = { pos: new Map(), midi: null };
  const showHand = (pos: PositionSection['pos']) => {
    shown.pos = pos;
    kb?.setPosition(pos, song.hand);
  };
  const showTarget = (midi: number | null, finger?: number) => {
    shown = { ...shown, midi, finger };
    kb?.setTarget(midi, finger);
  };
  const score = new ScoreView(scoreHost, song, { showNoteNames: settings.showNoteNames });
  let fitted = [0, 0];
  const fit = async () => {
    const w = play.clientWidth, height = play.clientHeight;
    // A long message can make the header a little taller; that is not a new screen size.
    if (!w || (w === fitted[0] && Math.abs(height - fitted[1]) < 40)) return;
    fitted = [w, height];
    const plan = planStage(w, height - STAGE_GAP, whitesNeeded(keysNeeded), lineHeight(song));
    const [lo, hi] = rangeOfWhites(keysNeeded, plan.whites);
    if (!kb || kb.range[0] !== lo || kb.range[1] !== hi) {
      kb?.el.remove();
      kb = new Keyboard(lo, hi, { hands: true });
      kb.setPosition(shown.pos, song.hand);
      kb.setTarget(shown.midi, shown.finger);
      // Tapping the on-screen keys plays the note and counts as input (handy without a piano).
      kb.onPress((m) => {
        playMidi(m, 0.4);
        onNote(m, undefined, true);
      });
      kbWrap.prepend(kb.el);
    }
    kb.el.style.height = `${plan.kbHeight}px`;
    scoreHost.style.maxHeight = `${plan.lines * lineHeight(song) * plan.zoom}px`;
    await score.render({ zoom: plan.zoom, oneLine: plan.lines === 1 });
  };
  await fit();
  let fitTimer = 0;
  const resized = new ResizeObserver(() => {
    clearTimeout(fitTimer);
    fitTimer = window.setTimeout(() => void fit(), 150);
  });
  resized.observe(play);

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
    if (section !== lastSection) {
      const prev = lastSection;
      lastSection = section;
      showHand(drawnPos(section));
      // One short cue naming the move; the drawn hand shows where.
      say(!n ? '' : session.position === 0 || !prev || !section ? '✋ Place your hand' : moveCue(prev, section));
    }
    score.setState(session.position, n ? 'current' : null);
    showTarget(n ? noteToMidi(n.pitch) : null, n?.finger);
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
    kb?.flash(midi, ok);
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
      message.textContent = 'Starting again from the top 👍';
      kb?.flash(midi, true);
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
    message.textContent = '';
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
      input ? h('p', { class: 'muted' }, '🎹 Play the first note to go again, or choose:') : '',
      h('div', { class: 'row' },
        h('button', { class: 'btn primary', onclick: () => restart() }, 'Try again'),
        isExercise ? h('a', { class: 'btn', href: '#/exercises' }, 'More exercises') : h('a', { class: 'btn', href: '#/songs' }, 'More songs'))));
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
      message.textContent = input.kind === 'mic' ? 'Listening… play the blue key, one note at a time.' : message.textContent;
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
      setBtn(listenBtn, '■', 'Stop listening');
      meter.classList.remove('off');
    } catch (e) {
      message.textContent = `Could not start: ${(e as Error).message}. Allow microphone access in your browser settings.`;
      input = undefined;
    }
  };
  const stopListening = () => {
    input?.stop();
    input = undefined;
    setBtn(listenBtn, '🎤', 'Start listening');
    meterFill.style.width = '0';
    meter.classList.add('off');
  };

  // Spec 0006: "Hear it" means "show me, then I try again".
  const hear = () => {
    if (stopPlayback) return endDemo();
    restart();
    // Start listening now, inside the tap (iPad needs that), but ignore what
    // it hears until the demo is over.
    if (!input) void startListening();
    setBtn(hearBtn, '⏹', 'Stop playing');
    hearBtn.classList.add('primary');
    let demoSection: PositionSection | undefined | null = null;
    stopPlayback = playSong(song, (i) => {
      if (i === -1) return endDemo();
      const section = sectionAt(sections, songIndex[i]);
      if (section !== demoSection) showHand(drawnPos(section));
      demoSection = section;
      const n = session.notes[i];
      showTarget(playable[i], n.finger);
      for (let k = 0; k < score.noteCount; k++) score.setState(k, k === i ? 'current' : k < i ? 'done' : null);
      next.textContent = `${n.pitch.replace(/\d/, '')}${n.finger ? ` · ${n.finger}` : ''}`;
    }, tempo / song.tempo);
  };
  const endDemo = (announce = true) => {
    stopPlayback?.();
    stopPlayback = undefined;
    setBtn(hearBtn, '🔊', 'Hear it');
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

  showNext();
  return () => {
    resized.disconnect();
    clearTimeout(fitTimer);
    stopListening();
    stopPlayback?.();
    stopClick?.();
  };
}

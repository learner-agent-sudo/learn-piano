import type { Ctx } from '../app';
import { clear, h } from '../dom';
import { findSong } from '../../music/songs';
import { midiToNote, noteToMidi } from '../../music/theory';
import { PracticeSession } from '../../practice/engine';
import type { NoteInput } from '../../audio/input';
import { playMidi, playSong } from '../../audio/synth';
import { Keyboard } from '../keyboard';
import { ScoreView } from '../score';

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
  const resultBox = h('div', { class: 'result' });
  const [lo, hi] = song.clef === 'bass' ? [36, 60] : [55, 79];
  const kb = new Keyboard(lo, hi);

  root.append(
    h('h1', {}, song.title),
    h('p', { class: 'muted' }, song.composer, song.tip ? ` · Tip: ${song.tip}` : ''),
    settings.input === 'mic' ? h('p', { class: 'notice' }, 'Listening with the microphone: play one note at a time, clearly, in a quiet room. Chords cannot be checked yet.') : '',
    h('div', { class: 'row' },
      listenBtn,
      h('button', { class: 'btn', onclick: () => hear() }, '🔊 Hear it'),
      h('button', { class: 'btn', onclick: () => restart() }, '↺ Restart')),
    h('div', { class: 'status' },
      h('span', {}, 'Next: ', next), h('span', {}, 'Heard: ', heard), h('div', { class: 'meter', title: 'Loudness' }, meterFill), message),
    scoreHost,
    kb.el,
    resultBox,
  );

  const score = new ScoreView(scoreHost, song, { showNoteNames: settings.showNoteNames });
  await score.render();

  const showNext = () => {
    const n = session.expected;
    score.setState(session.position, n ? 'current' : null);
    kb.setTarget(n ? noteToMidi(n.pitch) : null, n?.finger);
    next.textContent = n ? `${n.pitch.replace(/\d/, '')}${n.finger ? ` (finger ${n.finger})` : ''}` : 'done!';
  };

  const onNote = (midi: number) => {
    heard.textContent = midiToNote(midi);
    const pos = session.position;
    const outcome = session.input(midi);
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
    if (outcome === 'done') finish();
    else showNext();
  };

  const finish = () => {
    stopListening();
    const r = session.result();
    const best = ctx.store.recordSong(ctx.profile.id, song.id, r.accuracy);
    clear(resultBox).append(h('div', { class: 'card' },
      h('div', { class: 'score-big' }, `${Math.round(r.accuracy * 100)}%`),
      h('div', { class: 'muted' }, `${r.firstTry} of ${r.total} notes right first time · best ${Math.round(best.bestAccuracy * 100)}% · played ${best.plays}×`),
      h('ul', {}, ...r.comments.map((c) => h('li', {}, c))),
      h('div', { class: 'row' },
        h('button', { class: 'btn primary', onclick: () => restart() }, 'Try again'),
        h('a', { class: 'btn', href: '#/songs' }, 'More songs'))));
    resultBox.scrollIntoView({ behavior: 'smooth' });
  };

  const startListening = async () => {
    try {
      message.textContent = 'Starting…';
      input = await ctx.listen(onNote, (level) => {
        meterFill.style.width = `${Math.min(100, level * 400)}%`;
      }, (names) => {
        message.textContent = names.length ? `MIDI: ${names.join(', ')}` : 'No MIDI device found. Connect your piano.';
      });
      message.textContent = input.kind === 'mic' ? 'Listening… play the blue note.' : message.textContent;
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
  };
}

// Microphone check for Settings: shows what the browser really receives, and
// builds a short report the player can copy and send when something is wrong.
import { freqToNearestMidi, midiToNote } from '../music/theory';
import { AutoGain } from '../audio/autoGain';
import { detectPitch, rms } from '../audio/yin';
import { h } from './dom';
import { icon } from './icons';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function micTestPanel(): { el: HTMLElement; stop: () => void } {
  const status = h('div', { class: 'muted' }, 'Tap “Test microphone”, then play or sing a note near the device.');
  const fill = h('div', { class: 'meter-fill' });
  const meter = h('div', { class: 'meter' }, fill);
  const heard = h('div', { class: 'big' }, '');
  const report = h('textarea', { class: 'report', rows: 9, readonly: true }) as HTMLTextAreaElement;
  report.style.display = 'none';
  const copyBtn = h('button', { class: 'btn', onclick: () => void copy() }, icon('copy', 18), 'Copy report');
  copyBtn.style.display = 'none';
  const startBtn = h('button', { class: 'btn primary', onclick: () => (running ? stop() : void start()) }, icon('mic', 18), 'Test microphone');

  let running = false;
  let ac: AudioContext | undefined;
  let stream: MediaStream | undefined;
  let timer: number | undefined;

  const stop = () => {
    running = false;
    if (timer) clearInterval(timer);
    stream?.getTracks().forEach((t) => t.stop());
    void ac?.close().catch(() => undefined);
    ac = undefined; stream = undefined;
    startBtn.replaceChildren(icon('mic', 18), 'Test microphone');
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(report.value); copyBtn.replaceChildren(icon('check', 18), 'Copied'); } catch {
      report.select(); copyBtn.textContent = 'Select all and copy';
    }
  };

  const start = async () => {
    // Same order as practice: the AudioContext is made right in the tap.
    const lines: string[] = [`App version: ${__APP_VERSION__}`, `Browser: ${navigator.userAgent}`];
    const show = () => { report.value = lines.join('\n'); };
    report.style.display = ''; copyBtn.style.display = ''; copyBtn.replaceChildren(icon('copy', 18), 'Copy report');
    running = true; startBtn.replaceChildren(icon('stop', 18), 'Stop test');
    try {
      ac = new AudioContext();
    } catch (e) {
      lines.push(`AudioContext failed: ${(e as Error).message}`); show(); stop(); return;
    }
    const ctx = ac;
    const resumed = ctx.resume();
    lines.push(`AudioContext right after tap: ${ctx.state}, ${ctx.sampleRate} Hz`);
    status.textContent = 'Asking for the microphone…';
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) {
      const err = e as Error;
      lines.push(`Microphone refused: ${err.name}: ${err.message}`); show();
      status.textContent = `The browser did not give the microphone (${err.name}). Check the microphone permission for this browser.`;
      stop(); return;
    }
    await Promise.race([resumed.catch(() => undefined), wait(1500)]);
    const track = stream.getAudioTracks()[0];
    lines.push(`AudioContext after permission: ${ctx.state}`);
    lines.push(`Mic: "${track?.label ?? '?'}" state=${track?.readyState} muted=${track?.muted} enabled=${track?.enabled}`);
    try {
      // Leave out the device ids: not useful, and the report may be shared.
      const { deviceId: _d, groupId: _g, ...settings } = track?.getSettings?.() ?? {};
      lines.push(`Mic settings: ${JSON.stringify(settings)}`);
    } catch { /* old browser */ }

    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    src.connect(analyser);
    const silent = ctx.createGain();
    silent.gain.value = 0;
    analyser.connect(silent);
    silent.connect(ctx.destination);
    // A second, older way of reading the sound, to see which one works here.
    let spCalls = 0, spMax = 0;
    try {
      const sp = ctx.createScriptProcessor(2048, 1, 1);
      sp.onaudioprocess = (e) => { spCalls++; spMax = Math.max(spMax, rms(e.inputBuffer.getChannelData(0))); };
      src.connect(sp); sp.connect(silent);
    } catch { /* not available */ }

    const buf = new Float32Array(analyser.fftSize);
    const notes: string[] = [];
    let max = 0, maxBoosted = 0, ticks = 0;
    const autoGain = new AutoGain(50); // 5 s of 100 ms ticks
    const base = lines.length;
    status.textContent = 'Listening… play or sing a note.';
    timer = window.setInterval(() => {
      if (!running) return;
      ticks++;
      analyser.getFloatTimeDomainData(buf);
      const raw = rms(buf);
      max = Math.max(max, raw);
      // Same boost as when practising.
      const level = raw * autoGain.push(raw);
      maxBoosted = Math.max(maxBoosted, level);
      fill.style.width = `${Math.min(100, level * 400)}%`;
      if (level > 0.005) {
        const p = detectPitch(buf, { sampleRate: ctx.sampleRate, minFreq: 60, maxFreq: 2100 });
        if (p && p.clarity > 0.8) {
          const n = midiToNote(freqToNearestMidi(p.freq).midi);
          heard.textContent = `Heard: ${n}`;
          if (notes[notes.length - 1] !== n) notes.push(n);
        }
      }
      lines.length = base;
      lines.push(`After ${(ticks / 10).toFixed(1)} s: AudioContext ${ctx.state}, mic state=${track?.readyState} muted=${track?.muted}`);
      lines.push(`Loudest (analyser): ${max.toFixed(4)}   Loudest (script): ${spMax.toFixed(4)}, ${spCalls} blocks`);
      lines.push(`Background noise: ${autoGain.floor().toFixed(5)}   boost: ×${autoGain.gain().toFixed(1)}   loudest boosted: ${maxBoosted.toFixed(4)}`);
      lines.push(`Notes heard: ${notes.slice(-12).join(' ') || 'none'}`);
      show();
      if (ticks === 50 && max < 0.0005) {
        status.textContent = spMax > 0.0005
          ? 'The sound arrives, but by a way the app does not use yet. Please copy the report and send it.'
          : 'No sound arrives from the microphone. Please copy the report and send it.';
      } else if (max >= 0.0005 && ticks % 10 === 0) {
        status.textContent = notes.length ? 'The microphone works.' : 'Sound arrives. Play a single clear note to check the pitch.';
      }
    }, 100);
  };

  const el = h('div', { class: 'card mic-test' }, h('div', { class: 'row' }, startBtn, copyBtn), status, meter, heard, report);
  return { el, stop };
}

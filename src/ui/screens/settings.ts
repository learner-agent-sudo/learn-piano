import type { Ctx } from '../app';
import { clear, h } from '../dom';
import { midiSupported, micSupported } from '../../audio/input';

export function settingsScreen(root: HTMLElement, ctx: Ctx): void {
  const draw = () => {
    clear(root);
    const data = ctx.data();
    const set = (patch: Partial<typeof data.settings>) => {
      ctx.store.saveData(ctx.profile.id, { ...data, settings: { ...data.settings, ...patch } });
      draw();
    };
    const opt = (value: 'mic' | 'midi', label: string, ok: boolean, note: string) =>
      h('label', { class: 'card row' },
        h('input', { type: 'radio', name: 'input', checked: data.settings.input === value, disabled: !ok, onchange: () => set({ input: value }) }),
        h('div', {}, h('strong', {}, label), h('div', { class: 'muted' }, note)));
    root.append(
      h('h1', {}, 'Settings'),
      h('h2', {}, 'How the app hears you'),
      opt('mic', '🎤 Microphone', micSupported(), 'Works on every device. Best for one note at a time in a quiet room. Put the device near the piano.'),
      opt('midi', '🎹 MIDI cable / Bluetooth MIDI', midiSupported(),
        midiSupported() ? 'Exact notes and touch from a digital piano. Roland E-X10: USB cable from its USB COMPUTER port to this computer, then refresh this page.'
          : 'Not available in this browser. iPhone and iPad browsers have no Web MIDI; use Chrome on Mac or Android. A native iPad app is planned.'),
      h('h2', {}, 'Display'),
      h('label', { class: 'card row' },
        h('input', { type: 'checkbox', checked: data.settings.showNoteNames, onchange: (e: Event) => set({ showNoteNames: (e.target as HTMLInputElement).checked }) }),
        h('div', {}, h('strong', {}, 'Show note names under the notes'), h('div', { class: 'muted' }, 'Helpful at first. Turn it off to practise reading.'))),
    );
  };
  draw();
}

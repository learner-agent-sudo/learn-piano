import { ProfileStore } from '../../store/profiles';
import { clear, go, h } from '../dom';

const EMOJIS = ['🎹', '🐱', '🐶', '🦊', '🐼', '🦄', '🌟', '🚀', '🌸', '🎈'];

export function profilesScreen(root: HTMLElement): void {
  const store = new ProfileStore();
  const draw = () => {
    clear(root);
    const list = store.list();
    let emoji = EMOJIS[list.length % EMOJIS.length];
    const name = h('input', { type: 'text', placeholder: 'Your name', maxlength: 30, 'aria-label': 'Name' });
    const picker = h('div', { class: 'row' }, ...EMOJIS.map((e) =>
      h('button', { class: 'btn small' + (e === emoji ? ' primary' : ''), onclick: (ev: Event) => {
        emoji = e;
        picker.querySelectorAll('button').forEach((b) => b.classList.remove('primary'));
        (ev.currentTarget as HTMLElement).classList.add('primary');
      } }, e)));
    const add = () => {
      try {
        const p = store.create(name.value, emoji);
        store.select(p.id);
        go('/');
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      } catch {
        name.focus();
      }
    };
    name.addEventListener('keydown', (e) => e.key === 'Enter' && add());

    root.append(
      h('h1', {}, '🎹 Learn Piano'),
      h('p', { class: 'muted' }, 'Who is practising? Each person keeps their own progress on this device.'),
      list.length ? h('div', { class: 'grid' }, ...list.map((p) =>
        h('div', { class: 'card' },
          h('div', { class: 'big' }, p.emoji),
          h('h2', {}, p.name),
          h('div', { class: 'row' },
            h('button', { class: 'btn primary', onclick: () => {
              store.select(p.id);
              go('/');
              window.dispatchEvent(new HashChangeEvent('hashchange'));
            } }, 'Start'),
            h('button', { class: 'btn danger small', onclick: () => {
              if (confirm(`Delete ${p.name} and all their progress?`)) { store.remove(p.id); draw(); }
            } }, 'Delete'),
          )))) : '',
      h('h2', {}, list.length ? 'Add someone' : 'Create your profile'),
      h('div', { class: 'card' }, h('div', { class: 'row' }, name, h('button', { class: 'btn primary', onclick: add }, 'Add')), h('p', { class: 'muted' }, 'Pick a picture:'), picker),
    );
  };
  draw();
}

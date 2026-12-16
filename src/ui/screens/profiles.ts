import { ProfileStore } from '../../store/profiles';
import { clear, go, h } from '../dom';
import { pianoHero } from '../art';
import { icon } from '../icons';

const EMOJIS = ['🎹', '🐱', '🐶', '🦊', '🐼', '🦄', '🌟', '🚀', '🌸', '🎈'];

export function profilesScreen(root: HTMLElement): void {
  const store = new ProfileStore();
  const draw = () => {
    clear(root);
    const list = store.list();
    let emoji = EMOJIS[list.length % EMOJIS.length];
    const name = h('input', { type: 'text', placeholder: 'Your name', maxlength: 30, 'aria-label': 'Name' });
    const picker = h('div', { class: 'avatar-picker', role: 'group', 'aria-label': 'Picture' }, ...EMOJIS.map((e) =>
      h('button', { class: 'avatar-btn' + (e === emoji ? ' primary' : ''), onclick: (ev: Event) => {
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
      h('section', { class: 'hero welcome' },
        h('div', { class: 'hero-text' },
          h('p', { class: 'eyebrow' }, 'Learn Piano'),
          h('h1', {}, list.length ? 'Who is practising?' : 'Welcome! Let’s learn piano.'),
          h('p', { class: 'lead' }, 'Each person keeps their own progress, stored only on this device.')),
        pianoHero()),
      list.length ? h('div', { class: 'grid' }, ...list.map((p) =>
        h('div', { class: 'card profile-card' },
          h('div', { class: 'profile-avatar', 'aria-hidden': 'true' }, p.emoji),
          h('h2', {}, p.name),
          h('div', { class: 'row' },
            h('button', { class: 'btn primary', onclick: () => {
              store.select(p.id);
              go('/');
              window.dispatchEvent(new HashChangeEvent('hashchange'));
            } }, icon('play', 16), 'Start'),
            h('button', { class: 'btn danger small', 'aria-label': `Delete ${p.name}`, onclick: () => {
              if (confirm(`Delete ${p.name} and all their progress?`)) { store.remove(p.id); draw(); }
            } }, icon('trash', 16), 'Delete'),
          )))) : '',
      h('h2', { class: 'stage-title' }, list.length ? 'Add someone' : 'Create your profile'),
      h('div', { class: 'card add-profile' }, h('div', { class: 'row' }, name, h('button', { class: 'btn primary', onclick: add }, icon('plus', 18), 'Add')), h('p', { class: 'muted' }, 'Pick a picture:'), picker),
    );
  };
  draw();
}

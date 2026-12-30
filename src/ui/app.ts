// Hash router and shared app context.
import { MicInput, MidiInput, midiSupported, type LevelListener, type NoteInput, type NoteListener } from '../audio/input';
import { ProfileStore, type Profile, type ProfileData } from '../store/profiles';
import { clear, go, h } from './dom';

export interface Ctx {
  store: ProfileStore;
  profile: Profile;
  data: () => ProfileData;
  /** Start the input the profile chose (mic or MIDI). */
  listen: (onNote: NoteListener, onLevel?: LevelListener, onDevices?: (names: string[]) => void) => Promise<NoteInput>;
}

/** A screen draws into root and may return a cleanup function. */
export type Screen = (root: HTMLElement, ctx: Ctx, params: string[]) => void | (() => void) | Promise<void | (() => void)>;

export interface Route {
  pattern: RegExp;
  title: string;
  screen: Screen;
  needsProfile?: boolean;
}

export function startApp(root: HTMLElement, routes: Route[], profileScreen: Screen): void {
  const store = new ProfileStore();
  let cleanup: void | (() => void);
  let seq = 0;

  const render = async () => {
    const my = ++seq;
    if (typeof cleanup === 'function') cleanup();
    cleanup = undefined;
    const hash = location.hash.replace(/^#/, '') || '/';
    const route = routes.find((r) => r.pattern.test(hash));
    const profile = store.current();
    clear(root);

    if (!route || (route.needsProfile !== false && !profile)) {
      cleanup = await profileScreen(root, undefined as unknown as Ctx, []);
      return;
    }
    const ctx: Ctx = {
      store,
      profile: profile!,
      data: () => store.data(profile!.id),
      listen: async (onNote, onLevel, onDevices) => {
        const kind = store.data(profile!.id).settings.input;
        const input = kind === 'midi' && midiSupported() ? new MidiInput(onNote, onDevices) : new MicInput(onNote, onLevel);
        await input.start();
        return input;
      },
    };
    const body = h('main');
    root.append(topbar(route.title, hash, profile), body);
    const c = await route.screen(body, ctx, route.pattern.exec(hash)!.slice(1));
    if (my === seq) cleanup = c;
    else if (typeof c === 'function') c();
  };
  window.addEventListener('hashchange', render);
  void render();
}

export const goBack = () => (history.length > 1 ? history.back() : go('/'));

function topbar(title: string, hash: string, profile?: Profile): HTMLElement {
  return h('div', { class: 'topbar' },
    hash !== '/' ? h('button', { class: 'btn small', onclick: goBack, 'aria-label': 'Back' }, '←') : null,
    h('a', { href: '#/', class: 'btn small', 'aria-label': 'Home' }, '🏠'),
    h('span', { class: 'title' }, title),
    profile ? h('a', { href: '#/profiles', class: 'btn small' }, `${profile.emoji} ${profile.name}`) : null,
  );
}

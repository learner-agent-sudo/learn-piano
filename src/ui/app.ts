// Hash router and shared app context.
import { MicInput, MidiInput, midiSupported, type LevelListener, type NoteInput, type NoteListener } from '../audio/input';
import { ProfileStore, type Profile, type ProfileData } from '../store/profiles';
import { clear, go, h } from './dom';
import { icon, svgFrom, type IconName } from './icons';
import { LESSONS, STAGES, lessonForRoute, type LessonInfo } from './lessonPlan';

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
      const main = h('main');
      root.append(main);
      cleanup = await profileScreen(main, undefined as unknown as Ctx, []);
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
    const lesson = lessonForRoute(hash);
    if (lesson) body.append(lessonHead(lesson));
    const c = await route.screen(body, ctx, route.pattern.exec(hash)!.slice(1));
    if (lesson && my === seq && !hash.startsWith('/learn-reading/')) body.append(lessonFoot(lesson));
    if (my === seq) cleanup = c;
    else if (typeof c === 'function') c();
  };
  window.addEventListener('hashchange', render);
  void render();
}

/** Main menu (spec 0007). `match` says which routes count as inside that section. */
export const NAV: { href: string; label: string; icon: IconName; match: RegExp }[] = [
  { href: '#/', label: 'Home', icon: 'home', match: /^\/$/ },
  { href: '#/lessons', label: 'Lessons', icon: 'book', match: /^\/(lessons|lesson\/|learn-reading\/)/ },
  { href: '#/songs', label: 'Songs', icon: 'music', match: /^\/(songs|practice\/)/ },
  { href: '#/exercises', label: 'Finger strength', icon: 'pulse', match: /^\/exercises/ },
  { href: '#/videos', label: 'Videos', icon: 'video', match: /^\/(videos|video\/)/ },
  { href: '#/sheets', label: 'My sheet music', icon: 'file', match: /^\/sheets/ },
];

/** The menu entry for a route, if any. */
export function navSection(hash: string): string | undefined {
  return NAV.find((n) => n.match.test(hash))?.href;
}

function topbar(title: string, hash: string, profile?: Profile): HTMLElement {
  const current = navSection(hash);
  // Pages below a section (a lesson, a song) keep a back button.
  const isTop = NAV.some((n) => n.href === `#${hash}`);
  return h('header', { class: 'topbar' },
    h('div', { class: 'topbar-inner' },
      !isTop && hash !== '/settings' && hash !== '/profiles'
        ? h('button', { class: 'icon-btn', onclick: () => history.length > 1 ? history.back() : go('/'), 'aria-label': 'Back' }, icon('back'))
        : null,
      h('a', { href: '#/', class: 'brand', 'aria-label': 'Learn Piano, home' }, logo(), h('span', {}, 'Learn Piano')),
      h('nav', { class: 'nav', 'aria-label': 'Main' },
        ...NAV.map((n) => h('a', { href: n.href, 'aria-current': n.href === current ? 'page' : undefined }, icon(n.icon, 18), h('span', {}, n.label)))),
      h('span', { class: 'sr-only' }, title),
      h('a', { href: '#/settings', class: 'icon-btn', 'aria-label': 'Settings', 'aria-current': hash === '/settings' ? 'page' : undefined }, icon('gear', 22)),
      profile ? h('a', { href: '#/profiles', class: 'profile-chip' }, h('span', { class: 'avatar', 'aria-hidden': 'true' }, profile.emoji), profile.name) : null,
    ),
  );
}

/** Every lesson page starts the same way (spec 0007): number, stage, icon and title. */
function lessonHead(l: LessonInfo): HTMLElement {
  return h('header', { class: 'lesson-head' },
    h('span', { class: 'lesson-head-icon' }, icon(l.icon, 30)),
    h('div', {},
      h('p', { class: 'eyebrow' }, `Lesson ${l.n} of ${LESSONS.length} · ${STAGES[l.stage]}`),
      h('h1', {}, l.title)));
}

/** …and ends with the way on. */
function lessonFoot(l: LessonInfo): HTMLElement {
  const next = LESSONS[l.n];
  return h('nav', { class: 'lesson-foot', 'aria-label': 'Lessons' },
    h('a', { class: 'btn', href: '#/lessons' }, icon('book', 18), 'All lessons'),
    next ? h('a', { class: 'btn primary', href: next.href }, `Next: ${next.title}`, icon('arrowRight', 18)) : null);
}

function logo(): SVGSVGElement {
  return svgFrom(`<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><rect x="1" y="1" width="32" height="32" rx="9" fill="#1F2A44"/>
<rect x="8" y="9" width="5" height="16" rx="1.5" fill="#fff"/><rect x="14.5" y="9" width="5" height="16" rx="1.5" fill="#fff"/><rect x="21" y="9" width="5" height="16" rx="1.5" fill="#fff"/>
<rect x="11.5" y="9" width="3.5" height="9" rx="1" fill="#E8793F"/><rect x="18.5" y="9" width="3.5" height="9" rx="1" fill="#E8793F"/></svg>`);
}

// Tell the player when a newer version of the app is online (the browser or
// an installed home-screen app can keep showing an old copy for a while).

/** The main script a built page loads, e.g. "assets/index-AbC123.js". */
export function mainScript(html: string): string | undefined {
  return /assets\/index-[\w-]+\.js/.exec(html)?.[0];
}

/** Fetch the page fresh and compare its main script with the running one. */
export async function newVersionOnline(): Promise<boolean> {
  const running = [...document.scripts].map((s) => mainScript(s.src)).find(Boolean);
  if (!running || !navigator.onLine) return false;
  try {
    const res = await fetch(`./?check=${Date.now()}`, { cache: 'no-store' });
    const online = mainScript(await res.text());
    return !!online && online !== running;
  } catch {
    return false;
  }
}

/** Check now and whenever the app comes back to the screen; show a banner. */
export function watchForUpdates(): void {
  let shown = false;
  const check = async () => {
    if (shown || !(await newVersionOnline())) return;
    shown = true;
    const bar = document.createElement('button');
    bar.className = 'update-bar';
    bar.textContent = '✨ A new version is ready. Tap here to update.';
    bar.onclick = () => location.reload();
    document.body.append(bar);
  };
  void check();
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && void check());
}

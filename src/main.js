import { mountPlayerGuide } from './help/PlayerGuide.js';
import { App } from './core/App.js';
import { LoadingScreen } from './ui/HUD.js';

/**
 * Entry point.
 *
 * Everything interesting lives in `core/App.js`; this file only wires the app
 * to the page and reports fatal boot errors somewhere the user can see them.
 */
const canvas = document.getElementById('viewport');
const playerGuide = mountPlayerGuide({ launcherHost: document.body, mode: new URLSearchParams(location.search).has('lab') ? 'lab' : 'strategy', floating: true });

async function boot() {
  try {
    const app = new App(canvas);
    const guideMenu = document.querySelector(app.isLabMode ? ".hud__scenario-nav" : ".scenario-switch");
    if (guideMenu) playerGuide.place(guideMenu);
    await app.load();

    // Handy for poking at the scene from the console.
    window.app = app;
    connectJunior(app);
  } catch (error) {
    console.error('[boot] failed to start', error);
    new LoadingScreen().fail(
      error?.message ? `Failed to start: ${error.message}` : 'Failed to start — see the console.'
    );
  }
}

boot();

function connectJunior(app) {
  const opener = document.querySelector('#mission-control a[data-junior-mode]');
  if (!opener || typeof HTMLDialogElement === 'undefined' ||
      typeof HTMLDialogElement.prototype.showModal !== 'function') return;

  opener.setAttribute('aria-haspopup', 'dialog');
  opener.setAttribute('aria-expanded', 'false');
  let opening;
  opener.addEventListener('click', async (event) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener.setAttribute('aria-busy', 'true');
    try {
      opening ??= import('./junior/Overlay.js').then(({ mountJuniorOverlay }) => mountJuniorOverlay(app));
      const show = await opening;
      show();
    } catch (error) {
      console.error('[junior] unable to open integrated mode', error);
      opening = undefined;
      location.assign(opener.href);
    } finally {
      opener.removeAttribute('aria-busy');
    }
  });
}


import { mountJuniorScreen } from './Screen.js';

export function mountJuniorOverlay(app) {
  const opener = document.querySelector('#mission-control a[data-junior-mode]');
  if (!opener || typeof HTMLDialogElement === 'undefined') return;

  // Entry point loads this module only on the first Junior visit.
  const dialog = document.createElement('dialog');
  dialog.className = 'junior-screen junior-dialog';
  dialog.lang = 'ms';
  dialog.setAttribute('aria-labelledby', 'junior-heading');
  const screen = mountJuniorScreen(dialog);
  document.body.append(dialog);

  dialog.addEventListener('keydown', (event) => event.stopPropagation());
  dialog.addEventListener('keyup', (event) => event.stopPropagation());
  screen.returnLink.addEventListener('click', (event) => {
    event.preventDefault();
    dialog.close();
  });
  dialog.addEventListener('close', () => {
    screen.setActive(false);
    opener.setAttribute('aria-expanded', 'false');
    app.start();
    opener.focus();
  });

  return () => {
    if (dialog.open) return;
    dialog.showModal();
    opener.setAttribute('aria-expanded', 'true');
    app.stop();
    screen.setActive(true);
    screen.heading.focus();
  };
}

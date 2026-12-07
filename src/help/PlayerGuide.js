import { GUIDE_CONTENT } from './guideContent.js';
import './playerGuide.css';
let nextId = 0;

/** Optional help, independent of WebGL; nested Junior dialogs keep their own focus. */
export function mountPlayerGuide({ launcherHost, dialogHost = launcherHost, mode = 'strategy', floating = false }) {
  const id = `player-guide-${++nextId}`;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'player-guide-launch' + (floating ? ' player-guide-launch--floating' : '');
  button.textContent = 'Cara Main';
  button.lang = 'ms';
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-controls', id);
  button.setAttribute('aria-expanded', 'false');
  launcherHost.append(button);

  const dialog = document.createElement('dialog');
  dialog.id = id;
  dialog.className = 'player-guide';
  dialog.lang = 'ms';
  dialog.setAttribute('aria-labelledby', `${id}-title`);
  dialog.innerHTML = `
    <header class="player-guide__header"><h2 id="${id}-title">Cara Main</h2><button type="button" data-guide-close aria-label="Tutup panduan Cara Main">Tutup <span aria-hidden="true">×</span></button></header>
    <div class="player-guide__body">
      <label for="${id}-mode">Panduan mod</label>
      <select id="${id}-mode">${Object.entries(GUIDE_CONTENT).map(([key, value]) => `<option value="${key}">${value.title}</option>`).join('')}</select>
      <section aria-live="polite" aria-atomic="true" data-player-guide-content></section>
      <p class="player-guide__keyboard">Papan kekunci: Tab untuk bergerak antara kawalan, Enter atau Space untuk butang, Esc untuk tutup panduan. Membuka panduan tidak menjeda simulasi.</p>
    </div>`;
  dialogHost.append(dialog);
  const picker = dialog.querySelector('select');
  const closeButton = dialog.querySelector('[data-guide-close]');
  const content = dialog.querySelector('[data-player-guide-content]');
  const render = () => {
    const guide = GUIDE_CONTENT[picker.value] ?? GUIDE_CONTENT.strategy;
    content.innerHTML = `<h3>${guide.title}</h3><p>${guide.intro}</p><ol>${guide.steps.map(text => `<li>${text}</li>`).join('')}</ol><p class="player-guide__tip">${guide.tip}</p>`;
  };
  picker.value = mode;
  render();
  const restoreFocus = () => {
    button.setAttribute('aria-expanded', 'false');
    if (button.isConnected) button.focus({ preventScroll: true });
  };
  const close = () => {
    if (typeof dialog.close === 'function') dialog.close();
    else { dialog.removeAttribute('open'); restoreFocus(); }
  };
  button.addEventListener('click', () => {
    if (dialog.open) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else { dialog.setAttribute('open', ''); dialog.setAttribute('role', 'dialog'); }
    button.setAttribute('aria-expanded', 'true');
    closeButton.focus();
  });
  picker.addEventListener('change', render);
  closeButton.addEventListener('click', close);
  dialog.addEventListener('close', event => { event.stopPropagation(); restoreFocus(); });
  dialog.addEventListener('cancel', event => { event.preventDefault(); event.stopPropagation(); close(); });
  // Prevent lab shortcuts and Junior's parent dialog from reacting to help input.
  dialog.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.key === 'Escape') { event.preventDefault(); close(); }
  });
  dialog.addEventListener('keyup', event => event.stopPropagation());
  for (const type of ['pointerdown', 'pointerup', 'pointermove', 'wheel']) dialog.addEventListener(type, event => event.stopPropagation());
  return {
    button, dialog,
    place(host) { host.append(button); button.classList.remove('player-guide-launch--floating'); },
    dispose() { if (dialog.open) close(); dialog.remove(); button.remove(); }
  };
}

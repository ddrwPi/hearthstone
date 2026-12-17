// What the player sees of offline play (systems/offline.js): a small note in the corner of the title screen,
// a toast if it happens mid-game, and a section of the System tab.
import { G, Events } from '../core/state.js';
import { Offline } from '../systems/offline.js';
import { el } from './dom.js';

const pct = () => (Offline.total ? Math.floor((100 * Offline.done) / Offline.total) : 0);

// ---------- title screen ----------
let note = null, hide = 0, told = '';
function drawNote() {
  if (!note?.isConnected) return;
  clearTimeout(hide); note.innerHTML = ''; note.className = 'offline-note';
  const s = Offline.state;
  if (s === 'saving') note.textContent = `Saving the game for offline play · ${pct()}%`;
  else if (s === 'ready' && Offline.fresh) { note.textContent = 'Saved on this device · plays offline'; hide = setTimeout(() => note.classList.add('gone'), 7000); }
  else if (s === 'update') {
    const b = el('button', '', 'New version ready · Reload');
    b.addEventListener('click', () => { b.disabled = true; Offline.apply(); });
    note.appendChild(b);
  }
}
export function offlineNote(scr) { note = el('div', 'offline-note'); scr.appendChild(note); drawNote(); }

Events.on('offline', (s) => {
  drawNote();
  // In the game there is no corner to put it in: say it once, as a toast.
  if (!G.started || told === s) return;
  if (s === 'ready' && Offline.fresh) { told = s; Events.emit('toast', { text: 'The game is saved on this device. It plays offline now.', kind: 'info' }); }
  else if (s === 'update') { told = s; Events.emit('toast', { text: 'A new version is ready. Reload from the System tab when you like.', kind: 'info' }); }
});

// ---------- System tab ----------
export function offlineSection(c) {
  if (Offline.state === 'off') return; // not offered here (the dev server, or a browser without service workers)
  c.appendChild(el('div', 'section-t', 'Offline play'));
  const box = el('div', 'xfer'); c.appendChild(box);
  const line = (html) => box.appendChild(el('div', 'xfer-t', html));
  const btn = (label, fn, cls = 'btn ghost') => { const b = el('button', cls, label); b.addEventListener('click', () => fn(b)); const r = el('div', 'xfer-btns'); r.appendChild(b); box.appendChild(r); return b; };
  const draw = () => {
    box.innerHTML = '';
    const s = Offline.state;
    if (s === 'saving') line(`Saving the game on this device: <b>${pct()}%</b>. Once it is done the game opens and plays with no connection.`);
    else if (s === 'failed') { line('The game could not be saved on this device. It tries again on your next visit.'); btn('Try again', (b) => { b.disabled = true; Offline.start(); }); }
    else {
      line('The whole game is saved on this device: it opens and plays with no connection. Cloud sync catches up when you are back online.');
      if (s === 'update') {
        line('<b>A new version is downloaded and ready.</b> Reloading saves your game and returns to the title.');
        const b = btn('Reload now', (x) => { x.disabled = true; Offline.apply(); }, 'btn');
        if (G.game.bossActive || G.game.busyFlow) b.disabled = true; // the moments the game will not save
      }
    }
  };
  draw();
  const off = Events.on('offline', () => { if (box.isConnected) draw(); else off(); });
}

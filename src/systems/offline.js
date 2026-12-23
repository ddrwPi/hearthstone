// Offline play, the page's side. The built game comes with a service worker (src/sw.js, written to dist/sw.js
// by the build) that keeps a copy of every file on the device; after one visit with a connection the game opens
// and plays with none. This registers it and follows what it is doing, for ui/offlineui.js to show.
//
// A new build downloads in the background (only the files that changed) and then waits: the running game is
// never swapped underneath the player. On the title menu, with no game running, it takes over at once (one
// reload); in the game it waits until they reload from the notice, or every copy of the game has closed.
//
// Builds only: the dev server has no service worker. On this computer's own addresses (localhost, 127.0.0.1,
// [::1]) a build registers one only when asked, so a preview on a port never lingers and answers for whatever
// is served there next:  ?offline=1 turns it on for that address,  ?offline=0 removes it again (anywhere).
import { Events } from '../core/state.js';

const FLAG = 'hearthmark.offline';
const AUTO = 'hearthmark.autoUpdate'; // when this tab last reloaded into a new build by itself (guards against a loop)
const CACHE = 'hearthmark-files-1'; // the name src/sw.js keeps the files under
const LOOPBACK = /^(localhost|127\.0\.0\.1|\[::1\])$|\.localhost$/.test(location.hostname);
const sw = navigator.serviceWorker; // undefined where the browser has none (or the page is not served securely)
const flag = (v) => { try { if (v === undefined) return localStorage.getItem(FLAG); if (v) localStorage.setItem(FLAG, v); else localStorage.removeItem(FLAG); } catch { /* ignore */ } return null; };

export const Offline = {
  state: 'off', // off (not offered here) | saving (first download) | ready | update (a new build is waiting) | failed (first download did not finish)
  done: 0, total: 0, // files kept so far, while saving
  fresh: false, // ready became true during this visit: worth telling the player once
  reg: null, applying: false, beforeReload: null, idle: null, lastCheck: 0,
  set(state) { this.state = state; Events.emit('offline', state); },

  async init({ beforeReload, idle } = {}) {
    this.beforeReload = beforeReload; this.idle = idle;
    if (!import.meta.env.PROD || !sw) return;
    const want = new URLSearchParams(location.search).get('offline');
    if (want === '0') return this.forget();
    if (LOOPBACK) { if (want === '1') flag('1'); if (flag() !== '1') return; }
    sw.addEventListener('message', (e) => {
      const m = e.data; if (!m || m.type !== 'progress') return;
      this.done = m.done; this.total = m.total; if (this.state === 'saving') Events.emit('offline', 'saving');
    });
    sw.addEventListener('controllerchange', () => { if (this.applying) location.reload(); });
    window.addEventListener('online', () => { if (this.state === 'failed') this.start(); });
    // A game left open (a phone keeps the page for days): look for a new build when the player comes back to it.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden || !this.reg || Date.now() - this.lastCheck < 30 * 60_000) return;
      this.lastCheck = Date.now(); this.reg.update().catch(() => {});
    });
    await this.start();
  },

  async start() {
    let reg; try { reg = await sw.register('sw.js'); } catch { return; } // relative to the game's address; its scope is that folder
    this.lastCheck = Date.now();
    if (reg !== this.reg) { this.reg = reg; reg.addEventListener('updatefound', () => this.watch(reg.installing)); }
    if (reg.waiting && reg.active) { this.set('update'); this.autoApply(); }
    else if (reg.active) this.ready(false);
    this.watch(reg.installing);
  },

  // Follow a service worker through its install. With none in charge yet this is the first download.
  watch(w) {
    if (!w || w === this.watching) return; this.watching = w;
    const first = !this.reg.active;
    if (first) { this.done = this.total = 0; this.set('saving'); }
    w.addEventListener('statechange', () => {
      if (w.state === 'installed' && !first) { this.set('update'); this.autoApply(); }
      else if (w.state === 'activated' && first) this.ready(true);
      else if (w.state === 'redundant' && first && this.state === 'saving') this.set('failed'); // the connection dropped, or the device is out of room
    });
  },

  ready(fresh) {
    this.fresh = fresh; this.set('ready');
    // Ask the browser not to clear this site's storage when the device runs short: the kept game, and the save beside it.
    try { navigator.storage?.persisted?.().then((kept) => { if (!kept) navigator.storage.persist?.().catch(() => {}); }).catch(() => {}); } catch { /* ignore */ }
  },

  // With no game running (the title menu, nothing being typed), take the waiting build at once. Once a minute at
  // most: if the new build somehow does not take over, the reload falls back to the notice instead of looping.
  autoApply() {
    if (this.state !== 'update' || !this.idle?.()) return;
    let last = 0; try { last = +sessionStorage.getItem(AUTO) || 0; sessionStorage.setItem(AUTO, String(Date.now())); } catch { return; }
    if (Date.now() - last < 60_000) return;
    this.apply();
  },

  // Reload into the build that is downloaded and waiting.
  apply() {
    if (this.applying) return; this.applying = true;
    this.beforeReload?.();
    const w = this.reg?.waiting; if (!w) return location.reload();
    w.postMessage({ type: 'apply' }); // it takes over, 'controllerchange' fires, and the page reloads
    setTimeout(() => location.reload(), 4000);
  },

  // ?offline=0: drop the service worker and the kept files from this address.
  async forget() {
    flag('');
    try { for (const r of await sw.getRegistrations()) await r.unregister(); await caches.delete(CACHE); } catch { /* ignore */ }
  },
};

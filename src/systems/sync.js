// Cloud sync: one save kept in step across a player's devices by the game's server (server/server.mjs).
// A device is linked by a 12-character code; every device holding the same code shares one save.
//
// The server numbers each save it accepts (rev). This device remembers the rev it last agreed with and whether
// it has saved since (dirty). From those two, sort() tells the cases apart:
//   same      nothing to do
//   push      this device has the newer game: upload it
//   newer     the server has a newer game and nothing here is unsent: safe to take
//   conflict  both sides moved on: the player has to choose
// Nothing is ever taken from the server under a running game without the player choosing it.
import { G, Events } from '../core/state.js';
import { SaveSys, validSave } from './save.js';

const API = new URL('api', document.baseURI).href; // same address as the game; dev and preview proxy it (vite.config.js)
const KEY = 'hearthmark.sync';
const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export function tidyCode(s) {
  const t = String(s || '').toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
  return t.length === 12 && [...t].every((c) => ABC.includes(c)) ? t : null;
}
const stampNow = () => Math.random().toString(36).slice(2, 12) + Date.now().toString(36);

let st = null; // { code, rev, dirty, stamp } while linked
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && tidyCode(s.code)) st = s; } catch { /* not linked */ }
const store = () => { try { if (st) localStorage.setItem(KEY, JSON.stringify(st)); else localStorage.removeItem(KEY); } catch { /* ignore */ } };

let timer = 0, busy = false, lastCheck = 0;

async function call(method, route, body, { code = st?.code, keepalive = false } = {}) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 9000);
  try {
    const headers = {}; if (code) headers.Authorization = 'Bearer ' + code; if (body) headers['Content-Type'] = 'application/json';
    const r = await fetch(API + route, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: 'no-store', keepalive, signal: ctl.signal });
    let j = null; try { j = await r.json(); } catch { /* not the sync server answering */ }
    return { status: j ? r.status : 0, j };
  } catch { return { status: 0, j: null }; } finally { clearTimeout(t); }
}

export const Sync = {
  state: 'off', // off | ok | pending | offline | conflict | gone (the server no longer knows the code)
  remote: null, // what the server last said it holds: { rev, at, device, stamp, save } or, after a refused upload, { ..., line }
  get on() { return !!st; },
  get code() { return st ? st.code.replace(/(.{4})(?=.)/g, '$1-') : ''; },
  set(state) { this.state = state; Events.emit('sync', state); return state; },

  init() {
    this.state = st ? (st.dirty ? 'pending' : 'ok') : 'off';
    SaveSys.onSave = () => this.changed();
  },

  // ----- linking -----
  // Start syncing from this device: a new code, and this device's save (if any) goes up under it.
  async enable() {
    const r = await call('POST', '/profile', null, { code: null });
    if (r.status !== 200 || !tidyCode(r.j.code)) return false;
    st = { code: r.j.code, rev: 0, dirty: SaveSys.exists(), stamp: stampNow() }; store();
    this.remote = null; this.set(st.dirty ? 'pending' : 'ok');
    if (st.dirty) await this.push();
    return true;
  },
  // Join a code made on another device. Resolves 'bad' | 'unknown' | 'offline', or how the two saves stand (see sort).
  async link(input) {
    const code = tidyCode(input); if (!code) return 'bad';
    const r = await call('GET', '/save', null, { code });
    if (r.status === 401) return 'unknown'; if (r.status !== 200) return 'offline';
    st = { code, rev: 0, dirty: SaveSys.exists(), stamp: stampNow() }; store();
    return this.sort(r.j);
  },
  unlink() { clearTimeout(timer); st = null; store(); this.remote = null; this.set('off'); },

  // ----- telling the two sides apart -----
  sort(j) {
    this.remote = j;
    const local = SaveSys.exists();
    let kind;
    if (j.stamp && j.stamp === st.stamp) { st.rev = j.rev; st.dirty = false; store(); kind = 'same'; } // our own upload, whose answer never arrived
    else if (!j.save) kind = local ? 'push' : 'same';
    else if (j.rev > st.rev) kind = st.dirty && local ? 'conflict' : 'newer';
    else if (j.rev === st.rev) kind = st.dirty && local ? 'push' : 'same';
    else kind = local ? 'push' : 'newer'; // the server holds less than this device has seen (it was reset)
    if (kind === 'push') { st.rev = j.rev; st.dirty = true; store(); } // upload on top of whatever the server has now
    this.set(kind === 'same' ? 'ok' : kind === 'push' ? 'pending' : 'conflict'); // 'newer' waits for a decision too
    return kind;
  },
  // Ask the server what it holds. Resolves 'same' | 'push' | 'newer' | 'conflict' | 'offline' | 'gone' | 'off'.
  async check() {
    if (!st) return 'off';
    lastCheck = Date.now();
    const r = await call('GET', '/save');
    if (!st) return 'off';
    if (r.status === 401) return this.set('gone');
    if (r.status !== 200) { if (this.state !== 'conflict') this.set('offline'); return 'offline'; }
    return this.sort(r.j);
  },

  // ----- this device -> server -----
  changed() { // the game just saved
    if (!st) return;
    st.dirty = true; st.stamp = stampNow(); store();
    if (this.state === 'conflict' || this.state === 'gone') return;
    this.set('pending'); this.soon(1500);
  },
  soon(ms) { clearTimeout(timer); timer = setTimeout(() => this.push(), ms); },
  async push({ keepalive = false } = {}) {
    clearTimeout(timer);
    if (!st || !st.dirty || busy || this.state === 'conflict' || this.state === 'gone') return false;
    const save = SaveSys.load(); if (!save) return false;
    const sent = st.stamp, body = { base: st.rev, device: G.touch ? 'phone' : 'computer', stamp: sent, save };
    busy = true;
    const r = await call('PUT', '/save', body, { keepalive: keepalive && JSON.stringify(body).length < 60000 }); // a keepalive body is capped near 64 kB
    busy = false;
    if (!st) return false;
    if (r.status === 200 || (r.status === 409 && r.j.stamp === sent)) { // the second: an earlier try did land
      st.rev = r.j.rev; if (st.stamp === sent) st.dirty = false; store();
      this.remote = { rev: r.j.rev, at: r.j.at, device: body.device, stamp: sent, save };
      this.set(st.dirty ? 'pending' : 'ok'); if (st.dirty) this.soon(1500);
      return true;
    }
    if (r.status === 409) { // another device saved since this one last agreed with the server
      this.remote = r.j; this.set('conflict');
      if (G.started) Events.emit('toast', { text: 'The cloud has a different save. Open Menu, System to choose one.', kind: 'warn' });
      return false;
    }
    if (r.status === 401) { this.set('gone'); return false; }
    this.set('offline'); this.soon(30000); // try again while the page stays open
    return false;
  },
  flush() { if (st && st.dirty) this.push({ keepalive: true }); }, // the page is going away

  // ----- server -> this device -----
  // Make the server's save this device's save. `lock` when a game is running (the caller reloads the page).
  async adopt(lock) {
    if (!st) return false;
    let j = this.remote;
    if (!j || !j.save) { const r = await call('GET', '/save'); if (r.status !== 200) return false; j = r.j; }
    if (!validSave(j.save) || !SaveSys.replace(j.save, lock)) return false;
    st.rev = j.rev; st.dirty = false; st.stamp = j.stamp || stampNow(); store();
    this.remote = j; this.set('ok');
    return true;
  },
  // Keep this device's save and put it over the server's.
  async keep() {
    if (!st || !this.remote) return false;
    st.rev = this.remote.rev; st.dirty = true; st.stamp = stampNow(); store();
    this.set('pending');
    return this.push();
  },
  // This device's stored save was changed by something other than the game saving (the spare put back).
  touched() { if (st) { st.dirty = true; st.stamp = stampNow(); store(); } },

  // The page came back to the front in the middle of a game: has another device played since?
  async wake() {
    if (!st || !G.started || this.state === 'conflict' || Date.now() - lastCheck < 20000) return;
    const kind = await this.check();
    if (kind === 'push') this.push();
    else if (kind === 'newer' || kind === 'conflict') Events.emit('toast', { text: 'A newer save is in the cloud. Open Menu, System to load it.', kind: 'warn' });
  },
};

// The controls for cloud sync (systems/sync.js): a section of the System tab, and what the title screen
// shows about it (a place to enter a code on a new device, and the choice when two devices disagree).
import { G, Events } from '../core/state.js';
import { SaveSys } from '../systems/save.js';
import { Sync } from '../systems/sync.js';
import { el, esc, fmt } from './dom.js';

const num = (n) => (Number.isFinite(+n) ? +n : 0); // a save from the server: nothing from it goes into HTML unescaped
const saveLine = (s) => (s ? `${esc(String(s.name))} · Lv ${fmt(num(s.level))} · Day ${fmt(num(s.day ?? s.time?.day))} · ${fmt(num(s.gold))}g` : 'no save');
const cloudLine = (r) => saveLine(r && (r.line || r.save));
const who = (r) => (r.device === 'phone' ? 'the phone' : 'the computer');
const here = () => (G.touch ? 'phone' : 'computer');
function ago(at) {
  const m = Math.max(0, Math.round((Date.now() - at) / 60000));
  if (m < 1) return 'just now'; if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60); if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24); return `${d} day${d === 1 ? '' : 's'} ago`;
}
const from = (r) => (r && r.at ? `, saved from ${who(r)} ${ago(r.at)}` : '');
const LINK_SAID = { bad: 'That is not a sync code: it is 12 letters and digits.', unknown: 'No profile is kept under that code.', offline: 'Could not reach the sync server.' };

// A code field and its button. `done(kind)` runs once the code is accepted, with how the two saves stand.
function codeEntry(done) {
  const box = el('div', 'codebox'), input = el('input'), go = el('button', 'btn', 'Link'), msg = el('div', 'xfer-t');
  Object.assign(input, { type: 'text', placeholder: 'XXXX-XXXX-XXXX', maxLength: 16, autocomplete: 'off', spellcheck: false });
  input.setAttribute('autocapitalize', 'characters'); input.setAttribute('autocorrect', 'off'); input.setAttribute('aria-label', 'Sync code');
  const submit = async () => {
    go.disabled = true; msg.textContent = 'Checking…';
    const kind = await Sync.link(input.value);
    if (LINK_SAID[kind]) { msg.textContent = LINK_SAID[kind]; go.disabled = false; return; }
    done(kind);
  };
  go.addEventListener('click', submit); input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
  const row = el('div', 'xfer-btns'); row.append(input, go); box.append(row, msg);
  setTimeout(() => input.focus(), 0);
  return box;
}

// ---------- System tab ----------
export function syncSection(c) {
  c.appendChild(el('div', 'section-t', 'Cloud sync'));
  const box = el('div', 'xfer'); c.appendChild(box);
  const frozen = () => G.game.bossActive || G.game.busyFlow; // the moments the game will not save
  const line = (html) => box.appendChild(el('div', 'xfer-t', html));
  const btn = (label, fn, cls = 'btn ghost') => { const b = el('button', cls, label); b.addEventListener('click', () => fn(b)); return b; };
  const row = (...bs) => { const r = el('div', 'xfer-btns'); r.append(...bs); box.appendChild(r); return r; };
  const saveNow = () => { if (!frozen()) SaveSys.save(); };
  const failed = (text) => { Events.emit('toast', { text, kind: 'warn' }); draw(); };
  // Replace this device's save with the cloud's, then back to the title.
  const loadCloud = async (b) => { b.disabled = true; saveNow(); if (await Sync.adopt(true)) location.reload(); else failed('Could not load the cloud save.'); };
  const ask = (html, yes, act) => { box.innerHTML = ''; line(html); row(btn(yes, act, 'btn'), btn('Cancel', () => draw())); };

  async function draw(recheck = false) {
    box.innerHTML = '';
    if (!Sync.on) {
      line('Keeps one save in step between your devices. Turn it on here, then enter the code it gives you on the other device.');
      row(btn('Turn on sync', async (b) => {
        b.disabled = true; saveNow();
        if (await Sync.enable()) draw(); else failed('Could not reach the sync server.');
      }, 'btn'), btn('I have a code', () => {
        saveNow(); // so this game counts as a save of its own, and is never replaced without the question below
        box.innerHTML = ''; line('Enter the code shown in this section on your other device.');
        box.appendChild(codeEntry((kind) => { if (kind === 'push') Sync.push(); draw(); }));
        row(btn('Cancel', () => draw()));
      }));
      if (frozen()) for (const b of box.querySelectorAll('button')) b.disabled = true;
    } else {
      if (recheck && Sync.state !== 'conflict') { line('Checking…'); const kind = await Sync.check(); if (!box.isConnected) return; if (kind === 'push') await Sync.push(); if (!box.isConnected) return; box.innerHTML = ''; }
      line(`Sync code <b class="code">${esc(Sync.code)}</b>. Enter it on another device to share this save: title screen, Sync Code.`);
      const r = Sync.remote, s = Sync.state;
      if (s === 'conflict') {
        line(`The cloud holds a different save: <b>${cloudLine(r)}</b>${from(r)}. This ${here()} has <b>${saveLine(G.save)}</b>. Nothing is uploaded until you choose.`);
        row(btn('Load the cloud save', (b) => ask(`Replace the save on this ${here()}, <b>${saveLine(G.save)}</b>, with the cloud's, <b>${cloudLine(r)}</b>? The one here now is kept as a spare.`, 'Replace and reload', loadCloud), 'btn'),
          btn('Keep this one', () => ask(`Put this ${here()}'s save, <b>${saveLine(G.save)}</b>, over the cloud's, <b>${cloudLine(r)}</b>? Your other devices will get this one.`, 'Overwrite the cloud', async (b) => { b.disabled = true; saveNow(); if (await Sync.keep()) draw(); else failed('Could not upload the save.'); })));
      } else {
        line(s === 'ok' ? `In step with the cloud${from(r)}.` : s === 'pending' ? 'Changes here are waiting to upload.' : s === 'gone' ? 'The server no longer knows this code. Stop syncing here, then turn it on again.' : 'Could not reach the sync server. The game is saved on this device and uploads when it can.');
        row(btn('Sync now', async (b) => { b.disabled = true; saveNow(); await Sync.push(); draw(true); }, 'btn'),
          btn('Stop syncing here', () => ask(`Stop syncing on this ${here()}? The save stays on this device and in the cloud; to sync again you need the code <b class="code">${esc(Sync.code)}</b>.`, 'Stop syncing', () => { Sync.unlink(); draw(); })));
      }
    }
    const sp = SaveSys.spare();
    if (sp) {
      line(`Spare, from before the last swap: <b>${saveLine(sp)}</b>.`);
      const back = btn('Put the spare back', () => ask(`Put the spare, <b>${saveLine(sp)}</b>, back on this ${here()}? The save here now, <b>${saveLine(G.save)}</b>, becomes the spare${Sync.on ? ', and the spare is uploaded' : ''}.`, 'Swap and reload', () => {
        saveNow(); if (SaveSys.swapSpare()) { Sync.touched(); location.reload(); } else failed('Could not swap the saves.');
      }));
      back.disabled = frozen(); row(back);
    }
  }
  draw(true);
}

// ---------- Title screen ----------
// `add` is the title's own button maker; `redo(note)` rebuilds its menu from the stored save and shows the note.
export async function titleSync(menu, add, redo, note) {
  const cap = (html) => { let c = menu.querySelector('.cap'); if (!c) { c = el('div', 'cap'); menu.appendChild(c); menu.classList.add('offer'); } c.innerHTML = html; return c; };
  if (note) { cap(note); return; }
  if (!Sync.on) {
    add('Sync Code', () => {
      if (menu.querySelector('.codebox')) return;
      const box = codeEntry(async (kind) => {
        if (kind === 'newer') { const ok = await Sync.adopt(false); redo(ok ? `Synced: ${cloudLine(Sync.remote)}${from(Sync.remote)}.` : 'Linked, but the save could not be loaded.'); }
        else if (kind === 'push') { Sync.push(); redo('Linked. The save on this device is being uploaded.'); }
        else if (kind === 'conflict') redo();
        else redo('Linked. There is no save under this code yet.');
      });
      menu.appendChild(box); menu.classList.add('offer');
    });
    return;
  }
  const kind = await Sync.check(); if (!menu.isConnected) return;
  const r = Sync.remote;
  if (kind === 'newer') { if (await Sync.adopt(false)) redo(`Synced: ${cloudLine(r)}${from(r)}.`); else cap('The cloud has a newer save, but it could not be loaded.'); }
  else if (kind === 'conflict') {
    const local = SaveSys.load();
    add('Use Cloud Save', async () => { redo((await Sync.adopt(false)) ? `Synced: ${cloudLine(r)}${from(r)}. The save that was here is kept as a spare (Menu, System).` : 'Could not load the cloud save.'); });
    add('Keep This Save', async () => { redo((await Sync.keep()) ? 'This save is now the one in the cloud.' : 'Could not upload the save.'); });
    cap(`Cloud: ${cloudLine(r)}${from(r)}. This ${here()}: ${saveLine(local)}, with changes that were never uploaded.`);
  }
  else if (kind === 'push') { Sync.push(); }
  else if (kind === 'offline') cap('Sync: could not reach the server. Playing from the save on this device.');
  else if (kind === 'gone') cap('Sync: the server no longer knows this code.');
}

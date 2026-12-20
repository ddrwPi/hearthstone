// UI root: HUD, interaction prompt, floating numbers, toasts, System notices, banners; owns dialogue, panels and menu.
import * as THREE from 'three';
import { G, Events } from '../core/state.js';
import { Input } from '../core/input.js';
import { ITEMS } from '../data/items.js';
import { fallbackItemIcon } from '../art/sprites.js';
import { QUESTS } from '../data/story.js';
import { Time } from '../systems/time.js';
import { Inv } from '../systems/inventory.js';
import { derived, xpToNext, ARTS, RANK_COLORS } from '../systems/stats.js';
import { Callings } from '../systems/callings.js';
import { Kindle } from '../systems/kindle.js';
import { Dialogue } from './dialogue.js';
import { Panels } from './panels.js';
import { Menu, TAB } from './menu.js';
import { Quests } from '../systems/quests.js';
import { Chapters } from '../systems/chapters.js';
import { LandMap } from './landmap.js';
import { el, esc, iconImg, skillIcon, fmt, portraitURL } from './dom.js';

const WX = { sun: '☀\uFE0E', cloud: '☁\uFE0E', rain: '☂\uFE0E' }; // FE0E: a phone would draw these as colour emoji

export function createUI() {
  const root = document.getElementById('ui');
  // Capture load failures even when a menu has just rebuilt its item rows.
  root.addEventListener('error', ({ target }) => {
    if (target.matches('img.item-icon') && !target.src.startsWith('data:')) target.src = fallbackItemIcon(target.dataset.item);
  }, true);
  const hud = el('div', 'hud hidden'); root.appendChild(hud);
  const fx = el('div'); root.appendChild(fx); // floating text layer (under dialogs)
  const layer = el('div'); root.appendChild(layer);

  // --- HUD pieces
  const status = el('div', 'hud-status frame nodia', `<div class="hud-portrait"></div><div class="hud-bars"><div class="hud-name"><span class="nm"></span><span class="rank-badge"></span><span class="hud-lv"></span></div>
    <div class="bar hp"><i class="lag"></i><i class="v"></i><b>HP</b><span></span></div><div class="bar rp"><i class="v"></i><b>RP</b><span></span></div><div class="bar kd" title="Kindle"><i class="v"></i></div><div class="bar xp"><i class="v"></i></div></div>`);
  const clock = el('div', 'hud-clock frame nodia', '<div class="date"></div><div class="time"><span class="wx"></span><span class="t"></span></div><div class="gold"></div>');
  const quest = el('div', 'hud-quest frame nodia');
  const actions = el('div', 'hud-actions');
  const help = el('div', 'hud-help', '<b>WASD</b>move <b>J</b>attack <b>Space</b>dodge <b>K</b><b>L</b>arts <b>K+L</b>kindled <b>E</b>interact <b>Q</b>item <b>Tab</b>menu');
  const prompt = el('div', 'prompt'); prompt.style.opacity = 0;
  const boss = el('div', 'bossbar', '<div class="bn">RIFT WARDEN</div><div class="bar"><i class="lag"></i><i class="v"></i></div>'); boss.hidden = true;
  const toasts = el('div', 'toasts'); const sysmsg = el('div', 'sysmsg');
  hud.append(status, clock, quest, actions, help, boss);
  fx.append(prompt, toasts, sysmsg);
  const slots = ['K', 'L', 'Q'].map((k) => { const a = el('div', 'act frame nodia', `<div class="ico"></div><div class="key">${k}</div><div class="cost"></div><div class="cd"></div><div class="nm"></div>`); actions.appendChild(a); return a; });
  // The signature, shown only while Kindled. On a keyboard it is K and L together; on a phone this circle is tapped.
  const sig = el('div', 'act frame nodia sig', '<div class="ico"></div><div class="key">K+L</div><div class="nm"></div>'); actions.appendChild(sig);
  function setArt(slot, id, name = '') {
    if (slot.dataset.art === (id || '')) return;
    slot.dataset.art = id || '';
    slot.querySelector('.ico').innerHTML = skillIcon(id, name);
    slot.querySelector('.nm').textContent = name;
  }

  const dialogue = new Dialogue(layer);
  const panels = new Panels(layer); const landMap = new LandMap(panels);
  const menu = new Menu(layer);

  // --- Floating numbers
  const floats = [];
  function damage(x, y, z, val, kind = 'hit') {
    const d = el('div', 'dmg ' + kind, kind === 'gold' ? `+${val}g` : String(val)); fx.appendChild(d);
    floats.push({ d, p: new THREE.Vector3(x + (Math.random() - 0.5) * 0.4, y, z), t: 0, life: kind === 'crit' ? 1.0 : 0.85, vx: (Math.random() - 0.5) * 0.6 });
  }

  // --- Toasts / System / banners
  let lastItem = null;
  function toast({ text, kind = 'info', icon = null, skill = null }) {
    const pic = skill ? skillIcon(skill) : icon ? iconImg(icon) : '';
    const t = el('div', 'toast ' + kind, pic + esc(text));
    toasts.appendChild(t); while (toasts.children.length > 6) toasts.firstChild.remove();
    setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3700);
    return t;
  }
  function system(text) {
    const s = el('div', 'sys', esc(text)); sysmsg.appendChild(s); while (sysmsg.children.length > 3) sysmsg.firstChild.remove();
    const hold = Math.max(3600, text.length * 60); // a long line stays up long enough to read
    setTimeout(() => s.classList.add('out'), hold); setTimeout(() => s.remove(), hold + 600);
  }
  // Banners take turns: one raised while another is up (a level gained on the blow that clears a gate) waits for it.
  let bannerFree = 0;
  function banner(t, s = '', kind = '') {
    const now = performance.now(), wait = Math.max(0, bannerFree - now); bannerFree = now + wait + 3300;
    setTimeout(() => { const b = el('div', 'banner ' + kind, `<div class="t">${esc(t)}</div><div class="s">${esc(s)}</div>`); fx.appendChild(b); setTimeout(() => b.remove(), 3300); }, wait);
  }
  function mapName(n) { const b = el('div', 'mapname', `<div class="t">${esc(n)}</div>`); fx.appendChild(b); setTimeout(() => b.remove(), 3700); }

  Events.on('toast', toast);
  Events.on('system', system);
  Events.on('gold', (n) => { if (G.player && n > 0) damage(G.player.pos.x, G.player.pos.y + 1.85, G.player.pos.z, n, 'gold'); });
  Events.on('item_gained', ({ id, n, silent }) => {
    if (silent) return;
    if (lastItem && lastItem.id === id && performance.now() - lastItem.at < 2000 && lastItem.el.isConnected) { lastItem.n += n; lastItem.at = performance.now(); lastItem.el.lastChild.textContent = `${ITEMS[id].name} ×${lastItem.n}`; return; }
    const t = toast({ text: `${ITEMS[id].name} ×${n}`, kind: 'item', icon: id }); lastItem = { id, n, at: performance.now(), el: t };
  });
  Events.on('quests', () => { questDirty = true; });

  // --- Keys for menus
  // One dispatcher, topmost layer first: dialogue > panel/fishing > menu. Each key goes to exactly one layer,
  // so e.g. the Escape that closes a shop can never also open the menu.
  window.addEventListener('keydown', (e) => {
    if (dialogue.active) { dialogue.onKey(e); return; }
    if (panels.fishing || panels.cur) { panels.onKey(e); return; }
    if (!G.started || G.cutscene) return;
    if (menu.onKey(e)) return;
    if (e.code === 'Tab' || e.code === 'KeyI') { e.preventDefault(); menu.toggle(); }
    else if (e.code === 'Escape') menu.toggle(menu.open ? null : TAB.System);
    else if (e.code === 'KeyM' && !menu.open) landMap.open(); // Bram's map, to look at (travel only from the house wall)
  });

  // --- HUD refresh
  let questDirty = true, slow = 0, lastRank = null, lastPortrait = null;
  const $ = (q, r = hud) => r.querySelector(q);
  function refreshQuest() {
    questDirty = false;
    const act = G.save.quests.active; const ids = Object.keys(act);
    // The story quest with something to do now comes first: one that only waits for its day does not hide another.
    const main = ids.filter((i) => QUESTS[i].kind === 'main'), doable = (i) => (QUESTS[i].turnIn && act[i].done.every(Boolean)) || QUESTS[i].objectives.some((o, k) => !act[i].done[k] && Quests.live(i, k));
    const id = main.find(doable) || main[0] || ids[0];
    // What the story has promised next, by its day (systems/chapters.js): shown under the quest in hand, or alone.
    const up = Chapters.upcoming(), today = G.save.time.day, WEEK = ['Sun', 'Moon', 'Ember', 'Root', 'Gale', 'Hearth', 'Star'];
    const when = !up || up.day == null ? '' : up.day <= today + 1 ? 'Tomorrow morning · ' : `${WEEK[(up.day - 1) % 7]}-day · `;
    const coming = up && !(up.rests && id) ? `<div class="obj" style="color:var(--gold);font-size:12px">${when}${esc(up.text)}</div>` : ''; // "the story rests here" is shown only when nothing else is in hand
    if (!id) { quest.style.display = up ? '' : 'none'; if (up) quest.innerHTML = `<div class="qk">${up.rests ? 'STORY' : 'COMING'}</div>${coming}`; return; }
    quest.style.display = '';
    const def = QUESTS[id], a = act[id];
    let html = `<div class="qk">${def.kind === 'main' ? 'STORY' : def.kind === 'favour' ? 'FAVOUR' : 'REQUEST'}</div><div class="qt">${esc(def.title)}</div>`;
    if (def.turnIn && a.done.every(Boolean)) html += `<div class="obj">${esc(Quests.reportNote(id) || 'Report back')}</div>`;
    else def.objectives.forEach((o, i) => { if (def.seq && !a.done.slice(0, i).every(Boolean)) return; if (!def.seq && o.ready && !o.ready(G.save)) return; html += `<div class="obj ${a.done[i] ? 'done' : ''}">${esc(o.text)}${o.count > 1 ? ` (${Math.min(a.prog[i], o.count)}/${o.count})` : ''}</div>`; });
    const others = ids.length - 1; if (others > 0) html += `<div class="obj" style="color:var(--ink-faint);font-size:12px">+${others} more in Journal</div>`;
    quest.innerHTML = html + coming;
  }

  function update(dt) {
    dialogue.update(dt); panels.update(dt);
    const wasPaused = G.paused;
    G.paused = dialogue.active || panels.open || menu.open;
    if (wasPaused && !G.paused) Input.clear();
    hud.classList.toggle('hidden', !G.started || (dialogue.active && G.cutscene));
    // floats
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i]; f.t += dt; f.p.y += dt * 1.4; f.p.x += f.vx * dt;
      const s = G.engine.worldToScreen(f.p); const k = f.t / f.life;
      f.d.style.left = s.x + 'px'; f.d.style.top = s.y + 'px'; f.d.style.opacity = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      f.d.style.transform = `translate(-50%,-50%) scale(${f.t < 0.08 ? 1.6 - f.t * 7 : 1})`;
      if (f.t >= f.life) { f.d.remove(); floats.splice(i, 1); }
    }
    if (!G.started || !G.save) return;
    const s = G.save, d = derived();
    // bars (every frame)
    $('.bar.hp .v').style.transform = `scaleX(${Math.max(0, s.hp / d.maxHp)})`; $('.bar.hp .lag').style.transform = `scaleX(${Math.max(0, s.hp / d.maxHp)})`;
    $('.bar.rp .v').style.transform = `scaleX(${Math.max(0, s.rp / d.maxRp)})`;
    $('.bar.xp .v').style.transform = `scaleX(${s.xp / xpToNext(s.level)})`;
    { // Kindle
      const kb = $('.bar.kd'), full = Kindle.full; kb.firstChild.style.transform = `scaleX(${Kindle.v / 100})`;
      if (kb.dataset.c !== (s.calling?.id || '')) { kb.dataset.c = s.calling?.id || ''; const col = s.calling ? Callings.color() : '#ff8a2a'; hud.style.setProperty('--kc', col); }
      kb.classList.toggle('full', full); actions.classList.toggle('kindled', full); sig.classList.toggle('on', full);
    }
    // cooldowns
    const p = G.player;
    for (let i = 0; i < 2; i++) {
      const id = s.arts[i], a = slots[i];
      const cd = id && p ? Math.max(0, p.artCd[i] / Callings.cd(id)) : 0;
      a.querySelector('.cd').style.transform = `scaleY(${cd})`;
      a.classList.toggle('dim', !id || !Callings.usable(id) || s.rp < Callings.rp(id));
    }
    // prompt
    const f = G.game.focus;
    if (f && !G.paused) {
      const y = (f.type === 'npc' ? f.npc.pos.y + 2.25 : G.world.heightAt(f.x, f.z) + (f.type === 'fish' ? 0.6 : 1.9));
      const sc = G.engine.worldToScreen(new THREE.Vector3(f.x, y, f.type === 'npc' ? f.npc.pos.z : f.z));
      prompt.style.left = sc.x + 'px'; prompt.style.top = sc.y + 'px'; prompt.style.opacity = 1;
      const key = `${f.label}|${f.name}`; if (prompt.dataset.k !== key) { prompt.dataset.k = key; prompt.innerHTML = `<span class="k">E</span><span class="l">${esc(f.label)}</span><span class="n">${esc(f.name || '')}</span>`; }
    } else prompt.style.opacity = 0;
    // boss
    const b = G.game.boss;
    boss.hidden = !G.game.bossActive || !b || b.dead;
    if (!boss.hidden) { const r = Math.max(0, b.hp / b.maxHp); boss.querySelector('.v').style.transform = `scaleX(${r})`; boss.querySelector('.lag').style.transform = `scaleX(${r})`; }
    // slow refresh (text)
    slow -= dt; if (slow > 0) return; slow = 0.15;
    $('.nm', status).textContent = s.name;
    const rb = $('.rank-badge', status); if (lastRank !== s.rank) { lastRank = s.rank; rb.textContent = `RANK ${s.rank}`; rb.style.color = RANK_COLORS[s.rank]; }
    $('.hud-lv', status).textContent = `Lv ${s.level}`;
    $('.bar.hp span').textContent = `${Math.ceil(s.hp)} / ${d.maxHp}`; $('.bar.rp span').textContent = `${Math.floor(s.rp)} / ${d.maxRp}`;
    const pu = portraitURL('player'); if (pu !== lastPortrait) { lastPortrait = pu; $('.hud-portrait').innerHTML = `<img class="pix" src="${pu}" style="width:100%;height:100%">`; }
    $('.date', clock).textContent = `${Time.weekday()} · ${Time.season()} ${Time.dayOfSeason()}`;
    $('.t', clock).textContent = Time.clock(); $('.wx', clock).textContent = WX[s.time.weather] || '';
    $('.gold', clock).textContent = fmt(s.gold);
    for (let i = 0; i < 2; i++) {
      const id = s.arts[i], a = slots[i];
      setArt(a, id, ARTS[id]?.name);
      a.querySelector('.cost').textContent = id ? Callings.rp(id) : '';
    }
    if (s.calling) { const { id, name } = Callings.cur().def.signature; setArt(sig, id, name); }
    const q = s.quick, qa = slots[2];
    const qk = q ? `${q}:${Inv.count(q)}` : '';
    if (qa.dataset.k !== qk) { qa.dataset.k = qk; qa.querySelector('.ico').innerHTML = q ? iconImg(q, ITEMS[q].name) : ''; qa.querySelector('.cost').textContent = q ? Inv.count(q) : ''; qa.querySelector('.cost').className = 'cost n'; qa.querySelector('.nm').textContent = q ? ITEMS[q].name : ''; qa.classList.toggle('dim', !q || !Inv.count(q)); }
    if (questDirty) refreshQuest();
  }

  function closeAll() { if (dialogue.active) { dialogue.lines = []; dialogue.finish(); } panels.close(true); if (panels.fishing) panels.fishEnd(false); menu.hide(); }

  return { landMap, root, layer, els: { hud, slots, sig, status, quest, clock, prompt }, damage, toast, system, banner, mapName, dialogue, panels, menu, update, closeAll, refreshQuest: () => { questDirty = true; } };
}

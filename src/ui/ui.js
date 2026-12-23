// UI root: HUD, interaction prompt, floating numbers, toasts, System notices, banners; owns dialogue, panels and menu.
import * as THREE from 'three';
import { G, Events } from '../core/state.js';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { ITEMS } from '../data/items.js';
import { fallbackItemIcon } from '../art/sprites.js';
import { QUESTS } from '../data/story.js';
import { Time } from '../systems/time.js';
import { Inv } from '../systems/inventory.js';
import { createHotbar } from './hotbar.js';
import { derived, xpToNext, ARTS, RANK_COLORS } from '../systems/stats.js';
import { Callings } from '../systems/callings.js';
import { Kindle } from '../systems/kindle.js';
import { Dialogue } from './dialogue.js';
import { Panels } from './panels.js';
import { Menu, TAB, questSteps } from './menu.js';
import { tracked } from '../systems/tracking.js';
import { npcLocation } from '../systems/questguide.js';
import { Chapters } from '../systems/chapters.js';
import { LandMap } from './landmap.js';
import { el, esc, iconImg, skillIcon, fmt, portraitURL } from './dom.js';

const WX = { sun: '☀\uFE0E', cloud: '☁\uFE0E', rain: '☂\uFE0E' }; // FE0E: a phone would draw these as colour emoji
const TASTE = { love: 'Loves this', like: 'Likes this', neutral: 'Neutral', dislike: 'Dislikes this' };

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
  const help = el('div', 'hud-help', '<b>WASD</b>move <b>J</b>attack <b>Space</b>dodge <b>K</b><b>L</b>arts <b>K+L</b>kindled <b>E</b>interact <b>Q</b>use <b>Scroll</b>hold <b>I</b>items <b>Tab</b>menu');
  const prompt = el('div', 'prompt'); prompt.style.opacity = 0;
  if (import.meta.env.DEV) prompt.addEventListener('click', () => {
    if (!G.touch && G.game.focus?.type === 'townPortal') G.game.focus.use();
  });
  const picking = el('div', 'moon-pick', iconImg('moonpetal') + '<div class="bar" role="progressbar" aria-label="Lio picking a Moonpetal"><i></i></div><span></span>');
  const meter = picking.querySelector('.bar'), pickLabel = picking.lastChild;
  picking.hidden = true;
  const boss = el('div', 'bossbar', '<div class="bn">RIFT WARDEN</div><div class="bar"><i class="lag"></i><i class="v"></i></div>'); boss.hidden = true;
  const toasts = el('div', 'toasts'); const sysmsg = el('div', 'sysmsg');
  hud.append(status, clock, quest, actions, help, boss);
  const hotbar = createHotbar(hud);
  fx.append(prompt, picking, toasts, sysmsg);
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
  function mapName(n, district) {
    const b = el('div', 'mapname', `<div class="t">${esc(n)}</div>`);
    if (district) b.append(el('div', 'district', esc(district)));
    fx.appendChild(b);
    setTimeout(() => b.remove(), 3700);
  }

  Events.on('toast', toast);
  Events.on('system', system);
  Events.on('gold', (n) => { if (G.player && n > 0) damage(G.player.pos.x, G.player.pos.y + 1.85, G.player.pos.z, n, 'gold'); });
  Events.on('item_gained', ({ id, n, silent }) => {
    if (silent) return;
    if (lastItem && lastItem.id === id && performance.now() - lastItem.at < 2000 && lastItem.el.isConnected) { lastItem.n += n; lastItem.at = performance.now(); lastItem.el.lastChild.textContent = `${ITEMS[id].name} ×${lastItem.n}`; return; }
    const t = toast({ text: `${ITEMS[id].name} ×${n}`, kind: 'item', icon: id }); lastItem = { id, n, at: performance.now(), el: t };
  });
  for (const event of ['quests', 'newday', 'hour', 'flag', 'build', 'gate_clear', 'supper', 'kill', 'used']) {
    Events.on(event, () => { questDirty = true; });
  }
  Events.on('reach', ({ id }) => { if (id.startsWith('map:')) questDirty = true; });

  // --- Keys for menus
  // One dispatcher, topmost layer first: dialogue > panel/fishing > menu. Each key goes to exactly one layer,
  // so e.g. the Escape that closes a shop can never also open the menu.
  window.addEventListener('keydown', (e) => {
    if (dialogue.active) { dialogue.onKey(e); return; }
    if (e.code === 'KeyM' && panels.cur?.p.classList.contains('map-panel')) { if (!e.repeat) panels.close(); return; }
    if (panels.fishing || panels.cur) { panels.onKey(e); return; }
    if (!G.started || G.cutscene) return;
    if (menu.onKey(e) || hotbar.onKey(e)) return;
    if (import.meta.env.DEV && e.code === 'KeyT' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey &&
        !e.target.matches?.('input, textarea, [contenteditable]')) G.game.castTownPortal?.();
    if (e.code === 'Tab' || e.code === 'KeyI') {
      e.preventDefault();
      if (e.repeat) return;
      if (e.code === 'KeyI' && menu.open && menu.tab !== TAB.Items) menu.switchTab(TAB.Items);
      else menu.toggle(e.code === 'KeyI' ? TAB.Items : null);
    } else if (e.code === 'Escape' && !e.repeat) {
      menu.toggle(menu.open ? null : TAB.System);
    }
    else if (e.code === 'KeyM' && !e.repeat && !menu.open) landMap.open(); // Bram's map, to look at (travel only from the house wall)
  });

  // --- HUD refresh
  let questDirty = true, questOpen = false, slow = 0, lastRank = null, lastPortrait = null;
  const $ = (q, r = hud) => r.querySelector(q);
  // The quest card top left holds the quest in hand. A click or tap opens it out to every quest you have, each with
  // what is left to do, and a way into the Journal; another click or tap, or a foe coming near, folds it back.
  const KIND = { main: 'STORY', favour: 'FAVOUR' };
  quest.addEventListener('click', (e) => {
    if (!G.started || G.cutscene || dialogue.active || panels.open || menu.open) return;
    if (e.target.closest('.qmap')) {
      questOpen = false; questDirty = true; landMap.open(); return;
    }
    if (e.target.closest('.qj, .rank-link')) {
      questOpen = false; questDirty = true;
      menu.show(e.target.closest('.rank-link') ? TAB.Rank : TAB.Journal);
      return;
    }
    questOpen = !questOpen; Audio.sfx('ui_move'); refreshQuest();
  });
  function refreshQuest() {
    questDirty = false;
    const ids = Object.keys(G.save.quests.active), current = tracked(), id = current?.key;
    // What the story has promised next, by its day (systems/chapters.js): shown under the quest in hand, or alone.
    const up = Chapters.upcoming();
    quest.classList.toggle('story-next', !ids.some((k) => QUESTS[k].kind === 'main') && (!id || !up?.rests));
    const coming = up && !(up.rests && id) ? `<div class="obj coming">${esc(Chapters.nextNote(up))}</div>` : '';
    const journal = questOpen ? `<button class="qj">Open the Journal</button>` : '';
    quest.classList.toggle('open', questOpen);
    if (!id) { quest.style.display = up || questOpen ? '' : 'none'; quest.innerHTML = `<div class="qk">${up?.rests ? 'STORY' : up ? 'COMING' : 'JOURNAL'}</div>${coming}${journal}`; return; }
    quest.style.display = '';
    const { title, contract, guide } = current;
    const kind = contract ? 'CONTRACT' : KIND[QUESTS[id].kind] || 'REQUEST';
    const map = questOpen ? '<button class="qmap">Show on map</button>' : '';
    const where = contract?.to && guide.ready ? npcLocation(contract.to) : '';
    const step = contract ? `<div class="obj">${esc([guide.progress, guide.hint, guide.terms].filter(Boolean).join(' · '))}${where ? `<div class="quest-place">${esc(where)}</div>` : ''}</div>` : questSteps(id);
    let html = journal + `<div class="qk">${kind}</div><div class="qt">${esc(title)}<span class="qx">${questOpen ? '▴' : '▾'}</span></div>${step}${map}`;
    const others = ids.filter((i) => i !== id).sort((x, y) => (QUESTS[x].kind === 'main' ? 0 : 1) - (QUESTS[y].kind === 'main' ? 0 : 1)); // as the Journal orders them
    if (questOpen) for (const o of others) html += `<div class="qo"><div class="qk">${KIND[QUESTS[o].kind] || 'REQUEST'}</div><div class="qt">${esc(QUESTS[o].title)}</div>${questSteps(o)}</div>`;
    else if (others.length) html += `<div class="obj more">+${others.length} more</div>`;
    quest.innerHTML = html + coming;
  }

  function update(dt) {
    dialogue.update(dt); panels.update(dt);
    const wasPaused = G.paused;
    G.paused = dialogue.active || panels.open || menu.open;
    if (wasPaused && !G.paused) { Input.clear(); questDirty = true; }
    hud.classList.toggle('hidden', !G.started || (G.cutscene && (dialogue.active || G.game.opening || G.save.ch1?.arrive === 'scene')));
    // floats
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i]; f.t += dt; f.p.y += dt * 1.4; f.p.x += f.vx * dt;
      const s = G.engine.worldToScreen(f.p); const k = f.t / f.life;
      f.d.style.left = s.x + 'px'; f.d.style.top = s.y + 'px'; f.d.style.opacity = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      f.d.style.transform = `translate(-50%,-50%) scale(${f.t < 0.08 ? 1.6 - f.t * 7 : 1})`;
      if (f.t >= f.life) { f.d.remove(); floats.splice(i, 1); }
    }
    const pick = G.errands?.moonPick;
    picking.hidden = !G.started || G.paused || G.cutscene || !pick?.foes;
    if (!picking.hidden) {
      const pos = pick.lio.pos, sc = G.engine.worldToScreen(new THREE.Vector3(pos.x, pos.y + 1.75, pos.z));
      picking.style.left = sc.x + 'px'; picking.style.top = sc.y + 'px';
      const progress = pick.elapsed / pick.duration;
      meter.hidden = progress >= 1;
      meter.firstChild.style.transform = `scaleX(${progress})`;
      meter.setAttribute('aria-valuenow', Math.round(progress * 100));
      const label = meter.hidden ? 'Guard Lio' : Math.ceil(pick.duration - pick.elapsed - 1e-6) + 's';
      if (pickLabel.textContent !== label) pickLabel.textContent = label;
    }
    hotbar.update();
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
    const f = G.game.focus || G.game.doorHint;
    if (import.meta.env.DEV && !G.touch) {
      const clickable = f?.type === 'townPortal' && !G.paused;
      prompt.classList.toggle('ia', clickable);
      prompt.style.cursor = clickable ? 'pointer' : '';
    }
    if (f && !G.paused) {
      const y = (f.type === 'npc' ? f.npc.pos.y + 2.25 + f.npc.bubbleLift : G.world.heightAt(f.x, f.z) + (f.promptHeight ?? (f.type === 'fish' ? 0.6 : 1.9)));
      const sc = G.engine.worldToScreen(new THREE.Vector3(f.x, y, f.type === 'npc' ? f.npc.pos.z : f.z));
      if (f.npc?.bubbleLift) sc.y -= 3; // leave a small gap above the marker
      if (f.promptHeight) {
        // Keep a tall doorway clear of speech bubbles on a landscape phone.
        sc.y = G.touch && innerHeight < 520
          ? Math.min(innerHeight - 78, G.engine.worldToScreen(new THREE.Vector3(f.x, y - f.promptHeight, f.z + 1.55)).y + 37)
          : Math.max(42, sc.y);
      }
      if (p.gift?.visible) {
        const top = p.gift.localToWorld(new THREE.Vector3(0, p.gift.geometry.parameters.height / 2, 0));
        sc.y = Math.max(64, Math.min(sc.y, G.engine.worldToScreen(top).y - 5));
      }
      // Keep the full item and recipient on screen, even near the edge of a portrait view.
      const giftPrompt = !!(f.gift || f.note);
      const inset = giftPrompt || f.promptHeight ? Math.min(150, innerWidth * 0.4) + 8 : 0;
      prompt.style.left = (inset ? Math.max(inset, Math.min(innerWidth - inset, sc.x)) : sc.x) + 'px';
      prompt.style.top = sc.y + 'px'; prompt.style.opacity = 1;
      const key = `${f.label}|${f.name}|${f.gift}|${f.taste}|${f.note}`;
      if (prompt.dataset.k !== key) {
        prompt.dataset.k = key;
        const button = f.enter ? '' : '<span class="k">E</span>';
        const name = f.gift ? `${ITEMS[f.gift].name} to ${f.name}` : f.name;
        const note = TASTE[f.taste] || f.note;
        prompt.classList.toggle('giving', giftPrompt);
        prompt.innerHTML = `${button}<span class="l">${esc(f.label)}</span><span class="n">${esc(name || '')}${note ? `<small class="gift-taste ${f.taste || ''}">${esc(note)}</small>` : ''}</span>`;
      }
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
    if (questOpen && p?.nearestEnemy(7)) { questOpen = false; questDirty = true; } // a fight wants the corner clear
    if (questDirty) refreshQuest();
  }

  function closeAll() { if (dialogue.active) { dialogue.lines = []; dialogue.finish(); } panels.close(true); if (panels.fishing) panels.fishEnd(false); menu.hide(); }

  return { landMap, root, layer, els: { hud, slots, sig, status, quest, clock, prompt }, damage, toast, system, banner, mapName, dialogue, panels, menu, update, closeAll, refreshQuest: () => { questDirty = true; } };
}

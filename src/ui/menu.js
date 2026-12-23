// Pause menu: Status, Rank, Skills, Calling (and its Arts), Items, Wardrobe, Bonds, Journal, System.
import { G, Events } from '../core/state.js';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { ITEMS, worth } from '../data/items.js';
import { EQUIP_LABELS, EQUIP_SLOTS, VISIBLE_SLOTS, isEquipment } from '../data/equipment.js';
import { NPCS } from '../data/npcs.js';
import { QUESTS, STORY_RESTS } from '../data/story.js';
import { Inv, MAX_SLOTS } from '../systems/inventory.js';
import { SaveSys } from '../systems/save.js';
import { Time } from '../systems/time.js';
import { HOUSE_LEVELS } from '../systems/base.js';
import { derived, xpToNext, skillXpToNext, hearthPower, heartsOf, SKILLS, TRAITS, ARTS, artDesc, RANK_COLORS, PERKS } from '../systems/stats.js';
import { playerLook } from '../entities/player.js';
import { Callings } from '../systems/callings.js';
import { Bonds } from '../systems/bonds.js';
import { Romance } from '../systems/romance.js';
import { CALLINGS, FORKS, rankXp, MAX_RANK } from '../data/callings.js';
import { el, esc, iconImg, skillIcon, fmt, portraitURL, frameCanvas, gearStats, gearChips, gearCompare, coin } from './dom.js';
import { syncSection } from './syncui.js';
import { offlineSection } from './offlineui.js';
import { Land } from '../systems/land.js';
import { LAND_TEXT } from '../data/land.js';
import { Rank } from '../systems/rank.js';
import { Errands } from '../systems/errands.js';
import { npcLocation } from '../systems/questguide.js';
import { Chapters } from '../systems/chapters.js';
import { Quests } from '../systems/quests.js';
import { track, tracked, contractKey } from '../systems/tracking.js';
import { rankLink, rankPage } from './rankpage.js';
import { wardrobe } from './wardrobe.js';

const GIFT_ICON = '<svg class="gift-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M2 7h16v4H2zM4 11v7h12v-7M10 7v11M10 7C1 7 4 0 7 3c1 1 2 2 3 4Zm0 0c9 0 6-7 3-4-1 1-2 2-3 4Z"/></svg>';
const TABS = ['Status', 'Rank', 'Skills', 'Calling', 'Items', 'Wardrobe', 'Bonds', 'Journal', 'System'];
export const TAB = Object.fromEntries(TABS.map((t, k) => [t, k])); // by name, for whoever opens the menu at a tab

// The tracker and the Journal use the same action and landmark. Keep completed steps below the action.
export function questSteps(id, history = false) {
  const rows = Quests.steps(id, history);
  const actions = rows.filter((step) => !step.done).map((step) => {
    const where = npcLocation(step.npc, id);
    return `<div class="obj">${esc(step.text)}${where ? `<div class="quest-place">${esc(where)}</div>` : ''}</div>${rankLink(step.checklist)}`;
  }).join('');
  const done = rows.filter((step) => step.done);
  if (!done.length) return actions;
  return actions + `<details class="quest-history"><summary>${done.length} ${done.length === 1 ? 'step' : 'steps'} completed</summary>${done.map((step) => `<div class="obj done">${esc(step.text)}</div>`).join('')}</details>`;
}

export class Menu {
  constructor(root) { this.root = root; this.openFlag = false; this.tab = 0; this.sel = null; this.artPick = null; }
  get open() { return this.openFlag; }
  show(tab = null) {
    if (tab !== null) this.tab = tab;
    this.wardrobeSlot = undefined; this.returnToItems = false;
    this.openFlag = true; this.veil = el('div', 'veil'); this.wrap = el('div', 'menu');
    this.side = el('div', 'side frame nodia'); this.content = el('div', 'content frame nodia');
    this.content.addEventListener('click', (e) => { if (e.target.closest('.rank-link')) this.switchTab(TAB.Rank); });
    this.wrap.append(this.side, this.content); this.root.append(this.veil, this.wrap);
    Audio.sfx('ui_ok'); this.render();
  }
  // The Calling tab, opened from your own hearth: there a choice already made can be changed.
  showCalling(atHearth = false) { this.atHearth = atHearth; this.artPick = null; this.show(TAB.Calling); }
  showWardrobe() { this.show(TAB.Wardrobe); }
  hide(silent = false) { if (!this.openFlag) return; this.openFlag = false; this.atHearth = false; this.veil.remove(); this.wrap.remove(); Input.clear(); if (!silent) Audio.sfx('ui_back'); }
  toggle(tab = null) { if (this.openFlag) this.hide(); else this.show(tab); }
  switchTab(tab, { item = null, slot } = {}) {
    this.returnToItems = tab === TAB.Wardrobe && this.tab === TAB.Items;
    this.wardrobeSlot = slot;
    this.tab = tab; this.sel = this.returnToItems ? this.sel : item; this.content.scrollTop = 0;
    Audio.sfx('ui_move'); this.render();
  }
  render() {
    this.side.innerHTML = `<div class="mt">MENU</div>`;
    TABS.forEach((t, k) => { const b = el('button', k === this.tab ? 'on' : '', t); b.addEventListener('click', () => this.switchTab(k)); this.side.appendChild(b); });
    if (G.touch) { const x = el('button', 'mclose', '✕ Close'); x.addEventListener('click', () => this.hide()); this.side.appendChild(x); } // no Tab or Esc on a phone
    else this.side.appendChild(el('div', 'hint', 'Tab / Esc to close<br>← → to switch tabs'));
    if (G.touch && this.side.scrollWidth > this.side.clientWidth) {
      const active = this.side.querySelector('.on');
      this.side.scrollLeft = active.offsetLeft - (this.side.clientWidth - active.offsetWidth) / 2;
    }
    const y = this.content.scrollTop; this.content.innerHTML = '';
    this['tab' + TABS[this.tab]](this.content);
    this.content.scrollTop = y;
  }
  onKey(e) {
    if (!this.openFlag) return false;
    if (this.tab === TAB.Items) {
      if (e.code === 'KeyG') {
        if (!e.repeat) this.content.querySelector('.hold-gift')?.click();
        return true;
      }
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
        const grid = this.content.querySelector('.bag .grid'), slots = [...grid.querySelectorAll('button')];
        const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
        const i = slots.findIndex((slot) => slot.classList.contains('sel'));
        const next = i < 0 ? 0 : i + { KeyW: -cols, KeyA: -1, KeyS: cols, KeyD: 1 }[e.code];
        slots[next]?.click();
        this.content.querySelector('.bag .sel')?.scrollIntoView({ block: 'nearest' });
        return true;
      }
    }
    if (e.code === 'ArrowRight') { this.switchTab((this.tab + 1) % TABS.length); return true; }
    if (e.code === 'ArrowLeft') { this.switchTab((this.tab + TABS.length - 1) % TABS.length); return true; }
    return false;
  }

  tabRank(c) { c.appendChild(el('h3', '', 'Rank')); rankPage(c); }

  tabWardrobe(c) {
    c.appendChild(wardrobe(G.save.look, G.save.equip, (apply) => {
      if (apply) G.player.refreshLook();
      if (this.returnToItems) this.switchTab(TAB.Items, { item: this.sel });
      else this.switchTab(TAB.Status);
    }, this.wardrobeSlot));
  }

  // Visible slots open their own wardrobe page. For accessories,
  // select a spare in the bag when available.
  equipment(c) {
    const { equip, inv } = G.save, list = el('div', 'equip-list');
    for (const slot of EQUIP_SLOTS) {
      const id = equip[slot], label = EQUIP_LABELS[slot], visible = VISIBLE_SLOTS.includes(slot);
      const spare = !visible && inv.find((q) => q.id !== id && ITEMS[q.id].type === slot);
      const row = el('div', 'equip-entry');
      row.dataset.slot = slot;
      const pick = el('button', 'equip-choice', `<span class="equip-icon">${id ? iconImg(id) : '◇'}</span>
        <span class="equip-info"><span class="equip-label">${esc(label)}</span>
        <span class="equip-name">${id ? esc(ITEMS[id].name) : 'Empty'}</span>
        ${id ? `<span class="statl">${esc(gearStats(id))}</span>` : ''}</span>`);
      pick.disabled = !visible && !spare;
      if (!pick.disabled) {
        pick.title = `${label} · ${visible ? 'Open wardrobe' : 'Compare in Items'}`;
        pick.onclick = () => visible ? this.switchTab(TAB.Wardrobe, { slot }) : this.switchTab(TAB.Items, { item: spare.id });
      }
      row.append(pick);
      if (id) {
        const remove = el('button', 'equip-remove', 'Unequip');
        remove.setAttribute('aria-label', `Unequip ${ITEMS[id].name}`);
        remove.onclick = () => {
          const ok = Inv.unequip(slot);
          if (ok && this.tab === TAB.Items) this.sel = id;
          Audio.sfx(ok ? 'equip' : 'ui_error'); this.render();
        };
        row.append(remove);
      }
      list.append(row);
    }
    c.append(el('div', 'section-t', 'Equipment'), list);
  }

  tabStatus(c) {
    const s = G.save, d = derived(), hp = hearthPower(), next = G.game.nextRank();
    const top = el('div', 'status-top');
    const spr = el('div', 'sprite-big'); spr.appendChild(frameCanvas(playerLook()));
    const info = el('div');
    info.innerHTML = `<h3 style="margin:0">${esc(s.name)}</h3><div class="t2" style="color:var(--ink-dim)">Awakened · Hearthmark bearer · ${esc(HOUSE_LEVELS[s.home.level].name)}</div>
      <div style="display:flex;gap:26px;align-items:center;margin-top:10px"><div class="rank-big" style="color:${RANK_COLORS[s.rank]}">${s.rank}</div>
      <div><div class="power"><small>HEARTH POWER</small>${fmt(hp)}</div>${next && Rank.registered() ? rankLink(Rank.checklist(next)) : ''}</div></div>`;
    top.append(spr, info); c.appendChild(top);
    const dress = el('button', 'btn ghost open-wardrobe', 'Wardrobe');
    dress.onclick = () => this.switchTab(TAB.Wardrobe);
    info.append(dress);
    const g = el('div', 'stat-grid');
    const rows = [['LEVEL', s.level], ['EXP', `${fmt(s.xp)}/${fmt(xpToNext(s.level))}`], ['HP', `${Math.ceil(s.hp)}/${d.maxHp}`], ['RP', `${Math.floor(s.rp)}/${d.maxRp}`],
      ['STR', d.str], ['VIT', d.vit], ['INT', d.int], ['AGI', d.agi], ['ATK', d.atk], ['MATK', d.matk], ['DEF', d.def], ['CRIT', Math.round(d.crit * 100) + '%'],
      ['SPEED', (d.speed / 4.4 * 100).toFixed(0) + '%'], ['BOND', '×' + d.bondMult.toFixed(2)], ['GOLD', fmt(s.gold)], ['DAY', `${s.time.day} · ${Time.season()}`]];
    for (const [k, v] of rows) g.appendChild(el('div', '', `<span>${k}</span>${v}`));
    c.appendChild(g);
    this.equipment(c);
    c.appendChild(el('div', 'section-t', 'Traits'));
    const tw = el('div'); for (const t of s.traits) tw.appendChild(el('span', 'trait', `<b>${esc(TRAITS[t].name)}</b> — ${esc(TRAITS[t].desc)}`)); c.appendChild(tw);
  }

  tabSkills(c) {
    c.appendChild(el('h3', '', 'Skills'));
    c.appendChild(el('div', 'sub', 'Skills grow by doing. Every two levels raise an attribute and your Hearth Power.'));
    const list = el('div', 'skill-list'); c.appendChild(list);
    for (const [k, def] of Object.entries(SKILLS)) {
      const sk = G.save.skills[k];
      const perks = (PERKS[k] || []).map(([lv, , name, what]) => `<div class="sd${sk.lv >= lv ? ' earned' : ''}">${sk.lv >= lv ? '◆' : '◇'} Lv ${lv} · ${esc(name)}: ${esc(what)}</div>`).join('');
      list.appendChild(el('div', 'skill-row', `${skillIcon(k)}<div>
        <div class="sn">${esc(def.name)}<span class="sl">Lv ${sk.lv}</span></div>
        <div class="bar xp"><i style="transform:scaleX(${sk.xp / skillXpToNext(sk.lv)})"></i></div>
        <div class="sd">${esc(def.desc)}</div>${perks}</div>`));
    }
  }

  // The Calling you wear (HERO_PLAN.md §3): its rank, the Arts in your two slots, every Art with its forks,
  // the passives, the signature, and the ways not yet learned. A new fork can be chosen anywhere; changing one
  // already chosen needs your own hearth (opened from there with showCalling(true)).
  tabCalling(c) {
    const s = G.save, { def, st } = Callings.cur(), here = this.atHearth, max = st.rank >= MAX_RANK;
    c.appendChild(el('div', 'calling-head', `<div class="cg" style="color:${def.color}">✦</div><div><h3 style="margin:0">The ${esc(def.name)} Calling <span class="ct">${esc(def.title)}</span></h3><div class="t2">${esc(def.keeper)}'s way · it grows faster on ${def.day}-day</div></div>`));
    c.appendChild(el('div', 'sub', esc(def.desc)));
    const need = rankXp(st.rank), g = Callings.gate(), held = g && st.xp >= need;
    c.appendChild(el('div', 'calling-rank', `<div class="cr"><b>Rank ${st.rank}</b><span>of ${MAX_RANK}</span></div><div class="bar xp"><i style="transform:scaleX(${max ? 1 : Math.min(1, st.xp / need)});background:${def.color}"></i></div>
      <div class="t2">${max ? 'Mastered.' : held ? `<b style="color:var(--gold-hi)">A lesson:</b> ${esc(g.text)}` : esc(def.grows)}</div>
      <div class="t2">Points to spend: <b style="color:var(--gold-hi)">${Callings.points()}</b> · ${here ? 'At your hearth you can change any choice.' : 'A new choice can be made anywhere; to change one, sit at your own hearth.'}</div>`));

    c.appendChild(el('div', 'section-t', 'Art slots'));
    const slots = el('div', 'grid'); slots.style.gridTemplateColumns = 'repeat(2, minmax(0, 300px))';
    ['K', 'L'].forEach((key, i) => {
      const id = s.arts[i];
      const r = el('div', 'row frame nodia', `<div class="ic skill-tile">${skillIcon(id)}</div><div class="main"><div class="t2">Slot ${G.touch ? i + 1 : key}</div><div class="t1">${id ? ARTS[id].name : '— empty —'}</div></div>`);
      r.style.cursor = 'pointer'; if (this.artPick) r.style.borderColor = 'var(--gold-hi)';
      r.addEventListener('click', () => { if (this.artPick) { const o = s.arts.indexOf(this.artPick); if (o >= 0) s.arts[o] = s.arts[i]; s.arts[i] = this.artPick; this.artPick = null; Audio.sfx('ui_ok'); this.render(); } });
      slots.appendChild(r);
    });
    c.appendChild(slots);
    c.appendChild(el('div', 'sub', this.artPick ? 'Now choose a slot.' : 'Choose an Art, then a slot. Arts cost RP, which comes back over time.'));

    c.appendChild(el('div', 'section-t', 'Arts'));
    const mine = Object.entries(def.arts).sort((a, b) => a[1] - b[1]).map(([a]) => a);
    for (const a of [...mine, ...Object.keys(ARTS).filter((k) => !ARTS[k].calling)]) {
      const A = ARTS[a], known = s.unlockedArts.includes(a), r = def.arts[a];
      const where = r ? `${def.name} rank ${r}` : A.hearth ? 'the first fire in your hearth' : `Level ${A.unlock}`;
      const row = el('div', 'row', `<div class="ic skill-tile${known ? '' : ' locked'}">${skillIcon(known ? a : 'locked')}</div><div class="main"><div class="t1">${known ? A.name : '???'} ${this.artPick === a ? '<span class="req ok">selected</span>' : ''}<span class="t2" style="margin-left:8px">${r ? def.name : 'Any Calling'}</span></div><div class="t2">${known ? `${esc(artDesc(a))} · <span class="statl">RP ${Callings.rp(a)} · CD ${+Callings.cd(a).toFixed(2)}s</span>` : `Comes at ${where}`}</div></div>`);
      if (known) { row.style.cursor = 'pointer'; row.addEventListener('click', () => { this.artPick = a; Audio.sfx('ui_move'); this.render(); }); }
      c.appendChild(row);
      if (!known || !FORKS[a]) continue;
      const fw = el('div', 'forks');
      FORKS[a].forEach((opts, tier) => {
        const tr = el('div', 'fork-tier', `<span class="fl">${tier ? 'II' : 'I'}</span>`);
        for (const o of opts) {
          const on = Callings.fork(a, tier) === o.id, can = Callings.canPick(a, tier, o.id, here);
          const b = el('button', 'fork' + (on ? ' on' : '') + (can ? ' can' : ''), `<b>${esc(o.name)}</b><span>${esc(o.desc)}</span>`);
          if (can) b.addEventListener('click', () => { if (Callings.pick(a, tier, o.id, here)) { Audio.sfx('ui_ok'); this.render(); } });
          else if (!on) b.disabled = true;
          tr.appendChild(b);
        }
        fw.appendChild(tr);
      });
      c.appendChild(fw);
    }

    c.appendChild(el('div', 'section-t', 'Passives'));
    for (const p of def.passives) c.appendChild(el('div', 'row' + (st.rank >= p.rank ? '' : ' dimrow'), `<div class="ic skill-tile">${skillIcon(p.id)}</div><div class="main"><div class="t1">${esc(p.name)} <span class="t2">rank ${p.rank}</span></div><div class="t2">${esc(p.desc)}</div></div>`));

    c.appendChild(el('div', 'section-t', 'Signature'));
    const sg = def.signature, how = G.touch ? 'When your Kindle is full, tap the glowing circle.' : 'When your Kindle is full, press K and L together.';
    c.appendChild(el('div', 'row', `<div class="ic skill-tile">${skillIcon(sg.id)}</div><div class="main"><div class="t1">${esc(sg.name)}</div><div class="t2">${esc(sg.desc)} ${how}</div><div class="t2" style="color:${max ? def.color : 'var(--ink-faint)'}">${esc(sg.mastered)}</div></div>`));
    c.appendChild(el('div', 'sub', 'Kindle fills as you fight cleanly. A hit you take costs a third of it.'));

    c.appendChild(el('div', 'section-t', 'Other Callings'));
    for (const [k, C] of Object.entries(CALLINGS)) {
      if (k === Callings.cur().id) continue;
      c.appendChild(el('div', 'row dimrow', `<div class="ic" style="font-size:16px;color:${C.color}">✦</div><div class="main"><div class="t1">${esc(C.name)} <span class="t2">${esc(C.title)}</span></div><div class="t2">${esc(C.locked || '')}</div></div>`));
    }
  }

  tabItems(c) {
    const s = G.save, id = this.sel && Inv.count(this.sel) ? this.sel : null;
    const slot = ITEMS[id]?.type;
    const selected = s.inv[this.bagIndex]?.id === id ? this.bagIndex : s.inv.findIndex((st) => st.id === id);
    const head = el('div', 'items-head', `<h3>Items <span>${s.inv.length}/${MAX_SLOTS}</span></h3>`);
    const dress = el('button', 'btn ghost open-wardrobe', 'Wardrobe');
    dress.onclick = () => this.switchTab(TAB.Wardrobe, { slot: VISIBLE_SLOTS.includes(slot) ? slot : undefined });
    if (!G.touch) head.append(el('span', 'bag-keys', 'WASD to select · G to hold a gift'));
    head.append(dress); c.append(head);
    if (s.aside?.length) c.appendChild(el('div', 'sub', esc(`Set aside until there is room: ${s.aside.map((q) => `${ITEMS[q.id].name}${q.n > 1 ? ' ×' + q.n : ''}`).join(', ')}`)));
    const cols = el('div', 'cols bag');
    const g = el('div', 'grid');
    for (let i = 0; i < Math.max(MAX_SLOTS, s.inv.length); i++) { // a key item may sit past the last slot (Inv.add)
      const st = s.inv[i];
      const related = st && isEquipment(slot) && ITEMS[st.id].type === slot;
      const d = el(st ? 'button' : 'div', 'slot' + (!st ? ' empty' : i === selected ? ' sel' : related ? ' same-slot' : ''), st ? `${iconImg(st.id, ITEMS[st.id].name)}<span class="n">${st.n}</span>${s.quick === st.id ? '<span class="q">Q</span>' : ''}` : '');
      if (st) {
        d.title = ITEMS[st.id].name;
        if (st.id === Bonds.held) {
          d.innerHTML += GIFT_ICON;
          d.setAttribute('aria-label', d.title + ', held as a gift');
        }
        d.addEventListener('click', () => {
          this.sel = st.id; this.bagIndex = i; Audio.sfx('ui_move'); this.render();
          if (G.touch) this.content.querySelector('.detail .acts')?.scrollIntoView({ block: 'nearest' });
        });
      }
      g.appendChild(d);
    }
    const det = el('div', 'detail');
    if (id) {
      const it = ITEMS[id];
      const compare = gearCompare(id);
      const use = it.use ? [it.use.hp && `<span class="fact good">HP +${it.use.hp}</span>`, it.use.rp && `<span class="fact stat">RP +${it.use.rp}</span>`, it.use.buff && `<span class="fact stat">Buff ${it.use.buff.secs}s</span>`].filter(Boolean).join('') : '';
      const chips = gearChips(id) + use;
      det.innerHTML = `<div class="item-heading">${iconImg(id)}<div><div class="dn">${esc(it.name)}</div><div class="dt">${esc(EQUIP_LABELS[slot] || slot)} · ${worth(id) ? `sells for ${coin(worth(id))}` : 'priceless'}</div></div></div>${chips ? `<div class="facts">${chips}</div>` : ''}${compare ? `<div class="facts">${compare}</div>` : ''}<div class="dd">${esc(it.desc)}</div>`;
      const acts = el('div', 'acts');
      const btn = (t, fn) => { const b = el('button', 'btn', t); b.addEventListener('click', () => { fn(); this.render(); }); acts.appendChild(b); };
      if (it.use) { btn('Use', () => { Audio.sfx(Inv.use(id) ? 'heal' : 'ui_error'); }); btn(s.quick === id ? 'Quick ✓' : G.touch ? 'Set Quick' : 'Set Quick (Q)', () => { s.quick = id; Audio.sfx('ui_ok'); }); }
      if (isEquipment(slot) && s.equip[slot] !== id) btn('Equip', () => {
        const old = s.equip[slot], ok = Inv.equip(id);
        if (ok && !Inv.count(id)) this.sel = old;
        Audio.sfx(ok ? 'equip' : 'ui_error');
      });
      if (Bonds.canHold(id)) {
        const holding = Bonds.held === id;
        const hold = el('button', 'btn ghost hold-gift', GIFT_ICON + (holding ? 'Put away' : 'Hold as gift'));
        hold.onclick = () => {
          if (holding) { Bonds.putAway(); Audio.sfx('ui_back'); this.render(); }
          else if (Bonds.hold(id)) { Audio.sfx('ui_ok'); this.hide(true); }
        };
        acts.append(hold);
      }
      det.appendChild(acts);
      // Only show reactions the player has learned from gifts or supper.
      for (const [taste, label] of [['love', 'Loved by'], ['like', 'Liked by'], ['dislike', 'Disliked by']]) {
        const names = Object.keys(NPCS).filter((k) => s.bonds[k]?.known?.[id] === taste).map((k) => NPCS[k].name);
        if (names.length) det.append(el('div', 'gift-taste ' + taste, label + ' ' + esc(names.join(', '))));
      }
    } else det.innerHTML = '<div class="dd">Select an item to see its details or hold it as a gift.</div>';
    const right = el('div'); right.appendChild(det);
    this.equipment(right);
    cols.append(g, right); c.appendChild(cols);
  }

  tabBonds(c) {
    c.appendChild(el('h3', '', 'Bonds'));
    c.appendChild(el('div', 'sub', 'Hearts raise your Hearth Power and open stories. Pick an item on the hotbar, then walk up to someone and use Give. One gift per person each day.'));
    for (const [id, def] of Object.entries(NPCS)) {
      const b = G.save.bonds[id], met = b.met, h = heartsOf(id);
      const card = el('div', 'bond-card');
      const pic = el('div', 'bp'); if (met) pic.innerHTML = `<img class="pix" src="${portraitURL(id)}" alt="">`; else pic.innerHTML = '<div style="display:flex;height:100%;align-items:center;justify-content:center;font:700 30px var(--display);color:var(--ink-faint)">?</div>';
      const prefs = Object.entries(b.known || {}).map(([iid, p]) => `<span class="pref ${p}">${esc(ITEMS[iid].name)}</span>`).join('');
      const info = el('div', 'main');
      info.innerHTML = met ? `<div style="display:flex;justify-content:space-between;align-items:baseline"><div><span style="font-family:var(--display);font-size:17px;color:${def.color}">${esc(def.name)}</span> <span class="t2" style="color:var(--ink-dim)">${esc(def.title)}</span>${(() => { const r = Romance.road(id); return r ? ` <span class="t2" style="color:var(--bond)">· ${r}</span>` : ''; })()}</div>
        <div style="font:600 12px var(--tech);color:var(--ink-dim)">${b.talked === G.save.time.day ? '✓ talked' : '○ talk'} · ${b.gifted === G.save.time.day ? '✓ gift' : '○ gift'}</div></div>
        <div class="hearts">${'♥\uFE0E'.repeat(h)}<i>${'♥\uFE0E'.repeat(10 - h)}</i></div><div class="bar" style="height:4px;margin-top:2px;width:200px"><i style="background:var(--bond);transform:scaleX(${(b.pts % 100) / 100})"></i></div>
        <div style="margin-top:6px">${prefs || '<span class="t2" style="color:var(--ink-faint)">Gift reactions you learn appear here.</span>'}</div>${(() => { const e = Bonds.eventStatus(id); if (!e.total) return ''; const tail = e.next == null ? 'every heart story seen' : e.locked ? `the next waits for the story to move on` : `next at ${e.next} hearts`; return `<div class="t2" style="margin-top:4px;color:var(--ink-faint)">✦ ${e.seen} of ${e.total} heart stories · ${tail}</div>`; })()}`
        : `<div style="font-family:var(--display);font-size:17px;color:var(--ink-faint)">???</div><div class="t2" style="color:var(--ink-faint)">You haven't met this person yet.</div>`;
      card.append(pic, info); c.appendChild(card);
    }
  }

  tabJournal(c) {
    const q = G.save.quests, current = tracked();
    const controls = (card, key) => {
      const selected = current?.key === key, pinned = selected && current.pinned;
      card.classList.toggle('tracked', selected);
      const actions = el('div', 'quest-controls');
      const pin = el('button', 'btn ghost track-quest', pinned ? '◆ Tracking' : 'Track');
      pin.setAttribute('aria-pressed', String(!!pinned));
      pin.title = pinned ? 'Return to automatic tracking' : 'Keep this quest on the tracker and map';
      pin.addEventListener('click', () => { track(pinned ? null : key); Audio.sfx('ui_move'); this.render(); });
      actions.appendChild(pin);
      if (selected) {
        const map = el('button', 'btn ghost quest-map', 'Show on map');
        map.addEventListener('click', () => { this.hide(true); G.ui.landMap.open({ focus: true }); });
        actions.appendChild(map);
      }
      card.appendChild(actions);
    };
    c.appendChild(el('h3', '', 'Journal'));
    { const row = el('div'); row.style.marginBottom = '8px'; for (const [label, fn] of [['Today', 'today'], ['Calendar', 'calendar']]) { const b = el('button', 'btn ghost', label); b.style.marginRight = '8px'; b.addEventListener('click', () => { this.hide(true); setTimeout(() => G.ui.panels[fn](), 60); }); row.appendChild(b); } c.appendChild(row); } // what the morning holds, and the weeks ahead (systems/day.js)
    if (G.touch) { const b = el('button', 'btn ghost', "Bram's map"); b.style.marginBottom = '8px'; b.addEventListener('click', () => { this.hide(true); setTimeout(() => G.ui.landMap.open(), 60); }); c.appendChild(b); } // a phone has no M key
    const ids = [...Quests.storyOrder(), ...Object.keys(q.active).filter((id) => QUESTS[id].kind !== 'main')];
    const up = Chapters.upcoming();
    if (up) c.appendChild(el('div', 'sub quest-next', esc(up.rests ? STORY_RESTS.journal : Chapters.nextNote(up))));
    if (!ids.length && !up) c.appendChild(el('div', 'sub', 'No active quests. Talk to the villagers.'));
    for (const id of ids) {
      const def = QUESTS[id];
      const card = el('div', 'qcard k-' + def.kind, `<div class="kind">${def.kind === 'main' ? 'STORY' : def.kind === 'favour' ? 'FAVOUR' : 'REQUEST'}</div><div class="qn">${esc(def.title)}</div><div class="qd">${esc(typeof def.desc === 'function' ? def.desc(G.save) : def.desc)}</div>${questSteps(id, true)}`);
      controls(card, id); c.appendChild(card);
    }
    const bounties = G.save.bounty.list.filter((b) => b.taken && !b.claimed);
    if (bounties.length) c.appendChild(el('div', 'section-t', 'Contracts for today'));
    for (const b of bounties) {
      const { text, progress, ready, hint, terms, expired } = Errands.contract(b);
      const place = b.to && !expired ? npcLocation(b.to) : '';
      const status = expired ? `<span class="req no">${esc(expired)}</span>` : `<span class="req ${ready ? 'ok' : ''}">${esc(progress)} · ${b.gold}g</span>`;
      const rules = terms ? `<div class="req">${esc(terms)}</div>` : '';
      const delivery = place ? `<div class="t2">${ready ? '' : esc(Errands.names(b.to)) + ' · '}${esc(place)}</div>` : '';
      const card = el('div', 'row', `<div class="main"><div class="t1">${esc(text)} ${status}</div>${rules}${hint ? `<div class="t2">${esc(hint)}</div>` : ''}${delivery}</div>`);
      if (!expired) controls(card.firstElementChild, contractKey(b));
      c.appendChild(card);
    }
    // What you have found out in the land (systems/land.js): names read aloud, and Hearth Fragments by seal.
    const roll = Land.hearthroll(), frags = Land.fragmentsBySeal();
    if (roll.length) { c.appendChild(el('div', 'section-t', 'Your Hearthroll')); for (const line of roll) c.appendChild(el('div', 'row', `<div class="main"><div class="t2">${esc(line)}</div></div>`)); }
    const mill = G.save.land.areas.millwater, cave = LAND_TEXT.cave;
    if (mill.cave) {
      c.appendChild(el('div', 'section-t', 'Millwater Cave'));
      const lines = mill.secret ? cave.reply : mill.cave === 'penny' ? cave.clue : [cave.opened];
      c.appendChild(el('div', 'row', `<div class="main"><div class="t1">The second penny</div>${lines.map(line => `<div class="t2">${esc(line)}</div>`).join('')}</div>`));
    }
    if (frags.length) {
      c.appendChild(el('div', 'section-t', 'Hearth Fragments'));
      for (const g of frags) { c.appendChild(el('div', 'statl', `${esc(g.name)} seal · ${g.list.length} of ${g.of}`)); for (const f of g.list) c.appendChild(el('div', 'row', `<div class="main"><div class="t1">${esc(f.kind)}</div><div class="t2">${esc(f.where)}. ${esc(f.text)}</div></div>`)); }
    }
    if (q.completed.length) { c.appendChild(el('div', 'section-t', 'Completed')); c.appendChild(el('div', 't2', q.completed.map((i) => `◆ ${esc(QUESTS[i].title)}`).join('<br>'))); }
  }

  tabSystem(c) {
    const st = G.settings;
    c.appendChild(el('h3', '', 'System'));
    const save = el('button', 'btn', 'Save Game'); save.addEventListener('click', () => { const ok = SaveSys.save(); Audio.sfx(ok ? 'save' : 'ui_error'); Events.emit('toast', { text: ok ? 'Game saved.' : 'Could not save.', kind: ok ? 'quest' : 'warn' }); });
    const title = el('button', 'btn ghost', 'Save & Return to Title'); title.style.marginLeft = '8px';
    title.addEventListener('click', () => {
      if (!G.game.bossActive && !SaveSys.save()) {
        Audio.sfx('ui_error');
        Events.emit('toast', { text: 'Could not save.', kind: 'warn' });
        return;
      }
      title.disabled = true;
      Audio.sfx('ui_back');
      // Let the short exit cue finish before the page drops its audio context.
      setTimeout(() => location.reload(), 180);
    });
    c.append(save, title);
    if (G.game.bossActive) c.appendChild(el('div', 'sub', 'You cannot save during a boss battle.'));
    syncSection(c);
    offlineSection(c);
    c.appendChild(el('div', 'section-t', 'Difficulty'));
    { const l = el('label', 'toggle', `<input type="checkbox" ${G.save.help ? 'checked' : ''}> The Hearth's help: each time you fall somewhere, you take a tenth less harm there (up to four tenths), until you win there`); l.querySelector('input').addEventListener('change', (e) => { G.save.help = e.target.checked; Audio.sfx('ui_move'); }); c.appendChild(l); }
    c.appendChild(el('div', 'section-t', 'Graphics'));
    const tog = (label, key) => { const l = el('label', 'toggle', `<input type="checkbox" ${st[key] ? 'checked' : ''}> ${label}`); l.querySelector('input').addEventListener('change', (e) => { st[key] = e.target.checked; Audio.sfx('ui_move'); localStorage.setItem('hearthmark.settings', JSON.stringify(st)); }); c.appendChild(l); };
    tog('Depth of field (tilt-shift diorama blur)', 'dof'); tog('Bloom & glow', 'bloom');
    tog('Slow motion on a close dodge and the last foe', 'slowmo');
    c.appendChild(el('div', 'section-t', 'Audio'));
    const sl = (label, key) => { const l = el('label', 'slider', `<span style="width:70px">${label}</span><input type="range" min="0" max="1" step="0.05" value="${st[key]}">`); l.querySelector('input').addEventListener('input', (e) => { st[key] = +e.target.value; Audio.setVolumes(); localStorage.setItem('hearthmark.settings', JSON.stringify(st)); }); if (key === 'sfx') l.querySelector('input').addEventListener('change', () => Audio.sfx('ui_move')); c.appendChild(l); };
    sl('Music', 'music'); sl('Effects', 'sfx');
    c.appendChild(el('div', 'section-t', 'Controls'));
    if (G.touch) c.appendChild(el('div', 'kbd', ['<b>Left thumb</b>', 'Drag on the left half to move. Push farther to run. Walk through doors to go inside.', '<b>Sword button</b>', 'Attack (hold to keep the combo going)', '<b>The same button</b>', 'Talk, give a held gift, gather or fish depending on what you face', '<b>Chevrons</b>', 'Dodge roll (invulnerable)', '<b>Hotbar</b>', 'Swipe to cycle through gifts or tap an item to hold it. Tap it again to put it away.', '<b>Art and item circles</b>', 'Your two Arts and your quick item', '<b>Name bubble</b>', 'Tap the bubble over a person or thing to use it, even mid-fight', '<b>Top left</b>', 'Tap your portrait for the menu, the quest to see every quest you have', '<b>Two fingers, right half</b>', 'Pinch to zoom the camera'].map((x) => `<div>${x}</div>`).join('')));
    else c.appendChild(el('div', 'kbd', ['<b>WASD / Arrows</b>', 'Move (Shift to sprint). Walk through doors to go inside.', '<b>J / Left click</b>', 'Attack (3-hit combo)', '<b>Space</b>', 'Dodge roll (invulnerable)', '<b>K / L</b>', 'Arts in slot K / L', '<b>E / Enter</b>', 'Talk, give a held gift, interact, gather, fish', '<b>Q</b>', 'Use quick item', '<b>I</b>', 'Items. Use WASD to select and G to hold a gift.', '<b>Esc</b>', 'Close a window or put away a gift', '<b>Tab</b>', 'Menu', '<b>Click the quest, top left</b>', 'See every quest you have, and open the Journal', '<b>Scroll / 1–8</b>', 'Hold a gift from the hotbar. Select it again to put it away.', '<b>Shift + scroll</b>', 'Zoom camera'].map((x) => `<div>${x}</div>`).join('')));
  }
}

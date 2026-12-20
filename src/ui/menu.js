// Pause menu: Status, Rank, Skills, Calling (and its Arts), Items, Bonds, Quests, System.
import { G, Events } from '../core/state.js';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { ITEMS, worth } from '../data/items.js';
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
import { el, esc, iconImg, skillIcon, fmt, portraitURL, frameCanvas } from './dom.js';
import { syncSection } from './syncui.js';
import { offlineSection } from './offlineui.js';
import { Land } from '../systems/land.js';
import { Rank } from '../systems/rank.js';
import { Quests } from '../systems/quests.js';
import { rankPage } from './rankpage.js';

const TABS = ['Status', 'Rank', 'Skills', 'Calling', 'Items', 'Bonds', 'Quests', 'System'];
export const TAB = Object.fromEntries(TABS.map((t, k) => [t, k])); // by name, for whoever opens the menu at a tab

export class Menu {
  constructor(root) { this.root = root; this.openFlag = false; this.tab = 0; this.sel = null; this.artPick = null; }
  get open() { return this.openFlag; }
  show(tab = null) {
    if (tab !== null) this.tab = tab;
    this.openFlag = true; this.veil = el('div', 'veil'); this.wrap = el('div', 'menu');
    this.side = el('div', 'side frame nodia'); this.content = el('div', 'content frame nodia');
    this.wrap.append(this.side, this.content); this.root.append(this.veil, this.wrap);
    Audio.sfx('ui_ok'); this.render();
  }
  // The Calling tab, opened from your own hearth: there a choice already made can be changed.
  showCalling(atHearth = false) { this.atHearth = atHearth; this.artPick = null; this.show(TAB.Calling); }
  hide(silent = false) { if (!this.openFlag) return; this.openFlag = false; this.atHearth = false; this.veil.remove(); this.wrap.remove(); Input.clear(); if (!silent) Audio.sfx('ui_back'); }
  toggle(tab = null) { if (this.openFlag) this.hide(); else this.show(tab); }
  render() {
    this.side.innerHTML = `<div class="mt">MENU</div>`;
    TABS.forEach((t, k) => { const b = el('button', k === this.tab ? 'on' : '', t); b.addEventListener('click', () => { this.tab = k; this.sel = null; Audio.sfx('ui_move'); this.render(); }); this.side.appendChild(b); });
    if (G.touch) { const x = el('button', 'mclose', '✕ Close'); x.addEventListener('click', () => this.hide()); this.side.appendChild(x); } // no Tab or Esc on a phone
    else this.side.appendChild(el('div', 'hint', 'Tab / Esc to close<br>← → to switch tabs'));
    const y = this.content.scrollTop; this.content.innerHTML = '';
    this['tab' + TABS[this.tab]](this.content);
    this.content.scrollTop = y;
  }
  onKey(e) {
    if (!this.openFlag) return false;
    if (e.code === 'ArrowRight') { this.tab = (this.tab + 1) % TABS.length; this.sel = null; this.render(); Audio.sfx('ui_move'); return true; }
    if (e.code === 'ArrowLeft') { this.tab = (this.tab + TABS.length - 1) % TABS.length; this.sel = null; this.render(); Audio.sfx('ui_move'); return true; }
    return false;
  }

  tabRank(c) { c.appendChild(el('h3', '', 'Rank')); rankPage(c); }

  tabStatus(c) {
    const s = G.save, d = derived(), hp = hearthPower(), next = G.game.nextRank();
    const top = el('div', 'status-top');
    const spr = el('div', 'sprite-big'); spr.appendChild(frameCanvas(playerLook()));
    const info = el('div');
    info.innerHTML = `<h3 style="margin:0">${esc(s.name)}</h3><div class="t2" style="color:var(--ink-dim)">Awakened · Hearthmark bearer · ${esc(HOUSE_LEVELS[s.home.level].name)}</div>
      <div style="display:flex;gap:26px;align-items:center;margin-top:10px"><div class="rank-big" style="color:${RANK_COLORS[s.rank]}">${s.rank}</div>
      <div><div class="power"><small>HEARTH POWER</small>${fmt(hp)}</div>${next && Rank.registered() ? `<div style="font:600 13px var(--tech);color:var(--ink-dim);margin-top:4px">Petition for Rank ${next}: ${Rank.count(next).join(' of ')} proofs</div>` : ''}</div></div>`;
    top.append(spr, info); c.appendChild(top);
    const g = el('div', 'stat-grid');
    const rows = [['LEVEL', s.level], ['EXP', `${fmt(s.xp)}/${fmt(xpToNext(s.level))}`], ['HP', `${Math.ceil(s.hp)}/${d.maxHp}`], ['RP', `${Math.floor(s.rp)}/${d.maxRp}`],
      ['STR', d.str], ['VIT', d.vit], ['INT', d.int], ['AGI', d.agi], ['ATK', d.atk], ['MATK', d.matk], ['DEF', d.def], ['CRIT', Math.round(d.crit * 100) + '%'],
      ['SPEED', (d.speed / 4.4 * 100).toFixed(0) + '%'], ['BOND', '×' + d.bondMult.toFixed(2)], ['GOLD', fmt(s.gold)], ['DAY', `${s.time.day} · ${Time.season()}`]];
    for (const [k, v] of rows) g.appendChild(el('div', '', `<span>${k}</span>${v}`));
    c.appendChild(g);
    c.appendChild(el('div', 'section-t', `Equipment (${G.touch ? 'tap' : 'click'} to unequip)`));
    const eq = el('div', 'grid'); eq.style.gridTemplateColumns = 'repeat(3, minmax(0, 260px))';
    for (const slot of ['weapon', 'armor', 'accessory']) {
      const id = s.equip[slot];
      const r = el('div', 'row', `<div class="ic">${id ? iconImg(id) : ''}</div><div class="main"><div class="t2" style="text-transform:uppercase;letter-spacing:.15em;font-size:11px">${slot}</div><div class="t1">${id ? esc(ITEMS[id].name) : '—'}</div></div>`);
      r.style.cursor = id ? 'pointer' : ''; if (id) r.addEventListener('click', () => { Inv.unequip(slot); Audio.sfx(s.equip[slot] ? 'ui_error' : 'equip'); this.render(); });
      eq.appendChild(r);
    }
    c.appendChild(eq);
    c.appendChild(el('div', 'section-t', 'Traits'));
    const tw = el('div'); for (const t of s.traits) tw.appendChild(el('span', 'trait', `<b>${esc(TRAITS[t].name)}</b> — ${esc(TRAITS[t].desc)}`)); c.appendChild(tw);
  }

  tabSkills(c) {
    c.appendChild(el('h3', '', 'Skills'));
    c.appendChild(el('div', 'sub', 'Skills grow by doing. Every two levels also raise the matching attribute and your Hearth Power, and each skill has perks to earn.'));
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
    c.appendChild(el('div', 'sub', 'Kindle fills when you fight cleanly: blows landed without being hit, close dodges, finishers, foes falling. A hit you take costs a third of it.'));

    c.appendChild(el('div', 'section-t', 'Other Callings'));
    for (const [k, C] of Object.entries(CALLINGS)) {
      if (k === Callings.cur().id) continue;
      c.appendChild(el('div', 'row dimrow', `<div class="ic" style="font-size:16px;color:${C.color}">✦</div><div class="main"><div class="t1">${esc(C.name)} <span class="t2">${esc(C.title)}</span></div><div class="t2">${esc(C.locked || '')}</div></div>`));
    }
  }

  tabItems(c) {
    const s = G.save;
    c.appendChild(el('h3', '', `Items <span style="font:600 14px var(--tech);color:var(--ink-dim)">${s.inv.length}/${MAX_SLOTS}</span>`));
    if (s.aside?.length) c.appendChild(el('div', 'sub', esc(`Set aside until there is room: ${s.aside.map((q) => `${ITEMS[q.id].name}${q.n > 1 ? ' ×' + q.n : ''}`).join(', ')}`)));
    const cols = el('div', 'cols bag');
    const g = el('div', 'grid');
    for (let i = 0; i < Math.max(MAX_SLOTS, s.inv.length); i++) { // a key item may sit past the last slot (Inv.add)
      const st = s.inv[i];
      const d = el('div', 'slot' + (st ? '' : ' empty') + (st && this.sel === st.id ? ' sel' : ''), st ? `${iconImg(st.id, ITEMS[st.id].name)}<span class="n">${st.n}</span>${s.quick === st.id ? '<span class="q">Q</span>' : ''}` : '');
      if (st) { d.title = ITEMS[st.id].name; d.addEventListener('click', () => { this.sel = st.id; Audio.sfx('ui_move'); this.render(); }); }
      g.appendChild(d);
    }
    const det = el('div', 'detail');
    const id = this.sel && Inv.count(this.sel) ? this.sel : null;
    if (id) {
      const it = ITEMS[id];
      const stats = it.stats ? Object.entries(it.stats).map(([k, v]) => `${k.toUpperCase()} ${v > 0 ? '+' : ''}${v}`).join(' · ') : '';
      const use = it.use ? [it.use.hp && `HP +${it.use.hp}`, it.use.rp && `RP +${it.use.rp}`, it.use.buff && `buff ${it.use.buff.secs}s`].filter(Boolean).join(' · ') : '';
      det.innerHTML = `<div class="item-heading">${iconImg(id)}<div><div class="dn">${esc(it.name)}</div><div class="dt">${it.type} · ${worth(id) ? 'sells for ' + fmt(worth(id)) + 'g' : 'priceless'}</div></div></div><div class="dd">${esc(it.desc)}${stats || use ? `<br><span class="statl">${stats || use}</span>` : ''}</div>`;
      const acts = el('div', 'acts');
      const btn = (t, fn) => { const b = el('button', 'btn', t); b.addEventListener('click', () => { fn(); this.render(); }); acts.appendChild(b); };
      if (it.use) { btn('Use', () => { Audio.sfx(Inv.use(id) ? 'heal' : 'ui_error'); }); btn(s.quick === id ? 'Quick ✓' : 'Set Quick (Q)', () => { s.quick = id; Audio.sfx('ui_ok'); }); }
      if (['weapon', 'armor', 'accessory'].includes(it.type)) btn('Equip', () => { Inv.equip(id); Audio.sfx(s.equip[it.type] === id ? 'equip' : 'ui_error'); });
      det.appendChild(acts);
    } else det.innerHTML = '<div class="dd">Select an item to see details.</div>';
    const right = el('div'); right.appendChild(det);
    right.appendChild(el('div', 'section-t', 'Equipped'));
    for (const slot of ['weapon', 'armor', 'accessory']) { const e = s.equip[slot]; right.appendChild(el('div', 'row', `<div class="ic">${e ? iconImg(e) : ''}</div><div class="main"><div class="t2">${slot[0].toUpperCase() + slot.slice(1)}</div><div class="t1">${e ? esc(ITEMS[e].name) : '—'}</div></div>`)); }
    cols.append(g, right); c.appendChild(cols);
  }

  tabBonds(c) {
    c.appendChild(el('h3', '', 'Bonds'));
    c.appendChild(el('div', 'sub', 'Talk every day and give gifts. Each heart raises your Hearth Power; some hearts unlock stories.'));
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

  tabQuests(c) {
    const q = G.save.quests;
    c.appendChild(el('h3', '', 'Journal'));
    { const row = el('div'); row.style.marginBottom = '8px'; for (const [label, fn] of [['Today', 'today'], ['Calendar', 'calendar']]) { const b = el('button', 'btn ghost', label); b.style.marginRight = '8px'; b.addEventListener('click', () => { this.hide(true); setTimeout(() => G.ui.panels[fn](), 60); }); row.appendChild(b); } c.appendChild(row); } // what the morning holds, and the weeks ahead (systems/day.js)
    if (G.touch) { const b = el('button', 'btn ghost', "Bram's map"); b.style.marginBottom = '8px'; b.addEventListener('click', () => { this.hide(true); setTimeout(() => G.ui.landMap.open(), 60); }); c.appendChild(b); } // a phone has no M key
    const ids = Object.keys(q.active).sort((a, b) => (QUESTS[a].kind === 'main' ? 0 : 1) - (QUESTS[b].kind === 'main' ? 0 : 1));
    if (G.save.flags[STORY_RESTS.after]) { const d = el('div', 'sub', STORY_RESTS.journal); d.style.marginBottom = '8px'; c.appendChild(d); } // the last chapter built is told
    if (!ids.length) c.appendChild(el('div', 'sub', 'No active quests. Talk to the villagers.'));
    for (const id of ids) {
      const def = QUESTS[id], a = q.active[id];
      const objs = def.objectives.map((o, i) => def.seq && !a.done.slice(0, i).every(Boolean) ? '' : `<div class="obj ${a.done[i] ? 'done' : ''}" style="padding-left:15px;position:relative">${a.done[i] ? '◆' : '◇'} ${esc(o.text)}${o.count > 1 ? ` (${Math.min(a.prog[i], o.count)}/${o.count})` : ''}</div>`).join('');
      const turn = def.turnIn && a.done.every(Boolean) ? `<div class="statl" style="margin-top:4px">→ ${esc(Quests.reportNote(id) || `Report to ${NPCS[def.turnIn.npc].name}`)}</div>` : '';
      c.appendChild(el('div', 'qcard ' + def.kind, `<div class="kind">${def.kind === 'main' ? 'STORY' : def.kind === 'favour' ? 'FAVOUR' : 'REQUEST'}</div><div class="qn">${esc(def.title)}</div><div class="qd">${esc(typeof def.desc === 'function' ? def.desc(G.save) : def.desc)}</div>${objs}${turn}`));
    }
    const bounties = G.save.bounty.list.filter((b) => b.taken && !b.claimed);
    if (bounties.length) { c.appendChild(el('div', 'section-t', 'Accepted bounties')); for (const b of bounties) c.appendChild(el('div', 'row', `<div class="main"><div class="t1">${esc(b.text)}</div><div class="t2">${b.type === 'deliver' ? `${Math.min(Inv.count(b.target), b.count)}/${b.count}` : `${b.prog || 0}/${b.count}`} · ${b.gold}g</div></div>`)); }
    // What you have found out in the land (systems/land.js): names read aloud, and Hearth Fragments by seal.
    const roll = Land.hearthroll(), frags = Land.fragmentsBySeal();
    if (roll.length) { c.appendChild(el('div', 'section-t', 'Your Hearthroll')); for (const line of roll) c.appendChild(el('div', 'row', `<div class="main"><div class="t2">${esc(line)}</div></div>`)); }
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
    if (G.touch) c.appendChild(el('div', 'kbd', ['<b>Left thumb</b>', 'Move. Put it down anywhere on the left half; push further out to run', '<b>Sword button</b>', 'Attack (hold to keep the combo going)', '<b>The same button</b>', 'Talk, enter, gather, fish: it changes when you face something', '<b>Chevrons</b>', 'Dodge roll (invulnerable)', '<b>Art and item circles</b>', 'Your two Arts and your quick item', '<b>Name bubble</b>', 'Tap the bubble over a person or thing to use it, even mid-fight', '<b>Top left</b>', 'Tap your portrait for the menu, the quest for the Journal', '<b>Two fingers, right half</b>', 'Pinch to zoom the camera'].map((x) => `<div>${x}</div>`).join('')));
    else c.appendChild(el('div', 'kbd', ['<b>WASD / Arrows</b>', 'Move (Shift to sprint)', '<b>J / Left click</b>', 'Attack (3-hit combo)', '<b>Space</b>', 'Dodge roll (invulnerable)', '<b>K / L</b>', 'Arts in slot K / L', '<b>E / Enter</b>', 'Talk, interact, gather, fish', '<b>Q</b>', 'Use quick item', '<b>Tab / I</b>', 'Menu', '<b>Mouse wheel</b>', 'Zoom camera'].map((x) => `<div>${x}</div>`).join('')));
  }
}

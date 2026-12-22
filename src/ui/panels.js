// Modal panels: shops, crafting/cooking, homestead building, shipping, storage, bounties, item picker, Assay, fishing.
import { G, Events } from '../core/state.js';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { ITEMS, RECIPES, SHOPS, RARITY, RELICS, FINDS, rollFind, salvageYield, worth, shopPrice, shopPays } from '../data/items.js';
import { EQUIP_LABELS, isEquipment } from '../data/equipment.js';
import { NPCS } from '../data/npcs.js';
import { Inv, craft, craftable, MAX_SLOTS } from '../systems/inventory.js';
import { Base, HOUSE_LEVELS, FACILITIES } from '../systems/base.js';
import { STYLES, ownsStyle } from '../data/rooms.js';
import { Knight } from '../systems/knight.js';
import { Quests } from '../systems/quests.js';
import { hasPerk, hearthPower, hearthBreakdown, skillXP, skillXpToNext, derived, blessing, BLESSINGS, SKILLS, RANKS, RANK_COLORS } from '../systems/stats.js';
import { Rank } from '../systems/rank.js';
import { Story1 } from '../systems/story1.js';
import { Errands } from '../systems/errands.js';
import { CONTRACT_TEXT } from '../data/errands.js';
import { npcLocation } from '../systems/questguide.js';
import { Works } from '../systems/works.js';
import { WORKS, FUND, WORKS_RANK, WORKS_TEXT } from '../data/works.js';
import { Runs } from '../systems/runs.js';
import { Day } from '../systems/day.js';
import { Forge } from '../systems/forge.js';
import { WEAPON_STEPS, TOOL_STEPS, STILL_STEPS, REHEAT } from '../data/forge.js';
import { DAY_TEXT } from '../data/day.js';
import { GRADE_TEXT, GRADE_LINES } from '../data/runs.js';
import { rankPage } from './rankpage.js';
import { RANK_TEXT, BOARD_COLUMNS } from '../data/rank.js';
import { DAY_END, Time } from '../systems/time.js';
import { ENEMIES } from '../entities/enemy.js';
import { monsterSheet } from '../art/sprites.js';
import { Dice } from '../systems/tavern.js';
import { Gates } from '../systems/gates.js';
import { PETS } from '../entities/pet.js';
import { GATE_TIERS } from '../data/gates.js';
import { ROLL, RIVAL_RUNS, TEAM } from '../data/team.js';
import { chapter } from '../systems/facts.js';
import { Team } from '../systems/team.js';
import { el, esc, iconImg, skillIcon, fmt, portraitURL, gearChips, gearCompare, coin } from './dom.js';

const CHEST_SLOTS = 60;
const STUDY_SFX = {
  swordplay: 'weapon_honed_sword', arcana: 'art_ember_bolt', endurance: 'player_hurt', athletics: 'player_dodge',
  foraging: 'trade_pickup', fishing: 'trade_reel', gardening: 'trade_plant', cooking: 'trade_cook', crafting: 'trade_craft', charm: 'trade_charm',
};
const sellable = (s) => ITEMS[s.id].type !== 'key' && (ITEMS[s.id].price || 0) > 0 && !Forge.lastBlade(s.id); // not your only forged blade (systems/forge.js)

// ---------- How a row reads ----------
// Every row is read the same way, top to bottom: the name, then a line of facts as chips (what it does, what it
// costs, what you lack), then at most one dim line of flavour that can be skipped. Anything the player must know
// to choose goes in the chips; the flavour is cut short to one line (the whole of it shows on hover).
const fact = (html, cls = '') => `<span class="fact${cls ? ' ' + cls : ''}">${html}</span>`;
const facts = (...parts) => { const h = parts.filter(Boolean).join(''); return h ? `<div class="facts">${h}</div>` : ''; };
const flav = (text) => text ? `<div class="flav" title="${esc(text)}">${esc(text)}</div>` : '';
const pill = (text, cls = '') => `<span class="req${cls ? ' ' + cls : ''}">${text}</span>`;
const price = (g, short = false) => `<div class="price">${coin(g, short)}</div>`;
const tinted = (id) => { const r = RARITY[ITEMS[id]?.rarity]; return r ? ` style="--rc:${r.color}"` : ''; };
const useChips = (it) => !it.use ? '' : [it.use.hp && fact(`HP +${it.use.hp}`, 'good'), it.use.rp && fact(`RP +${it.use.rp}`, 'stat'),
  it.use.buff?.atk && fact(`ATK +${it.use.buff.atk}`, 'stat'), it.use.buff?.def && fact(`DEF +${it.use.buff.def}`, 'stat')].filter(Boolean).join('');
// What an item does, as chips: a meal or a draught by what it restores, gear by its slot, its stats and how it
// compares with what you wear.
function itemBonus(id) {
  const it = ITEMS[id];
  if (!isEquipment(it.type)) return useChips(it);
  return fact(esc(EQUIP_LABELS[it.type]), 'dim') + gearChips(id) + gearCompare(id);
}
// An item as the main part of a row: icon, name (and how many), facts, then `after` (a second line of chips, such
// as what it is made from), then flavour.
const itemMain = (id, { n = 0, extra = '', after = '', desc = true } = {}) => {
  const it = ITEMS[id], r = RARITY[it.rarity];
  return `<div class="ic"${tinted(id)}>${iconImg(id)}</div><div class="main"><div class="t1"${r ? ` style="color:${r.color}"` : ''}>${esc(it.name)}${n ? ` <span class="n">×${n}</span>` : ''}</div>${facts(itemBonus(id), extra)}${after}${desc ? flav(it.desc) : ''}</div>`;
};
const plain = (text) => esc(String(text).replace(/\.$/, '')); // a sentence made into a chip loses its full stop
// What something costs: its materials, then its gold if it has any.
const costChips = (cost, gold) => reqChips(cost) + (gold ? pill(coin(gold), G.save.gold >= gold ? 'ok' : 'no') : '');
const reqChips = (req) => Object.entries(req).map(([k, n]) => {
  const id = k.startsWith('#') ? Object.keys(ITEMS).find((i) => (ITEMS[i].tags || []).includes(k.slice(1))) : k;
  const have = Inv.count(k); const name = k.startsWith('#') ? `Any ${k.slice(1)}` : ITEMS[k].name;
  return `<span class="req ${have >= n ? 'ok' : 'no'}" title="${esc(name)}">${iconImg(id)}${have}/${n}</span>`;
}).join('');
// A key or a gesture and what it does, for the foot of a panel: "Shift-click: buy 5", or on a phone "Hold: buy 5".
const keyTip = (what, key = 'Shift-click', touch = 'Hold') => `<span class="tip"><kbd>${G.touch ? touch : key}</kbd>${esc(what)}</span>`;
const tip = (text) => text ? `<span class="tip">${text}</span>` : '';

// Who stands behind a panel: a townsperson by id (their painted face and name), { id, fallback } for one whose
// face and name show only once you have met them, or a plain { name } for someone with no face.
function keeper(who) {
  if (!who) return null;
  if (typeof who === 'string') who = { id: who, always: true };
  if (!who.id) return { name: who.name };
  const npc = NPCS[who.id]; if (!npc) return null;
  return who.always || G.save?.bonds?.[who.id]?.met ? { name: npc.name, src: portraitURL(who.id) } : { name: who.fallback || '' };
}

export class Panels {
  constructor(root) {
    this.root = root; this.cur = null; this.fishing = null;
    // Keys are routed by ui.js.
    window.addEventListener('mousedown', (e) => { if (this.fishing && e.button === 0 && !Input.fromTouch()) this.fishPress(); }); // a tap is handled in touch.js
  }
  get open() { return !!this.cur || !!this.fishing; }

  // A panel: its title, and under it either a plain line (`sub`) or a short line said by whoever keeps the place
  // (`who` and `say`; see keeper()). st.say() changes that line later, with a small start, as when the appraiser
  // gives her verdict.
  openPanel({ title, sub = '', who = null, say = '', cls = '', render, onClose, wide = false }) {
    this.close(true);
    const veil = el('div', 'veil'); const p = el('div', 'panel frame' + (cls ? ' ' + cls : ''));
    if (wide) p.style.width = 'min(1080px, 96vw)';
    const x = el('button', 'x', '✕'); x.setAttribute('aria-label', 'Close'); x.addEventListener('click', () => this.close());
    const face = keeper(who);
    const head = el('div', 'ph'), words = el('div', 'ph-t');
    if (face?.src) { head.classList.add('has-face'); head.appendChild(el('div', 'face', `<img class="pix" src="${face.src}" alt="${esc(face.name)}">`)); }
    const h = el('h2', '', esc(title)); const s = el('div', 'sub', sub);
    words.append(h, s); head.appendChild(words);
    const body = el('div', 'body'); const foot = el('div', 'foot');
    p.append(el('i', 'lamp'), el('i', 'orn'), x, head, body, foot); veil.addEventListener('mousedown', (e) => { if (e.target === veil) this.close(); });
    this.root.append(veil, p);
    const st = { p, veil, body, foot, sub: s, onClose, tab: 0, sel: null, refresh: () => { const y = body.scrollTop; body.innerHTML = ''; foot.innerHTML = ''; render(st); body.scrollTop = y; },
      say: (line, name = face?.name) => {
        const again = s.classList.contains('said'); s.className = 'sub said';
        s.innerHTML = `${name ? `<b>${esc(name)}</b>` : ''}<span>${esc(line)}</span>`;
        if (again) { s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }
      } };
    if (say) st.say(say);
    this.cur = st; st.refresh(); Audio.sfx('ui_ok');
    return st;
  }
  close(silent = false) {
    if (!this.cur) return; const c = this.cur; this.cur = null;
    c.veil.remove(); c.p.remove(); Input.clear(); if (!silent) Audio.sfx('ui_back');
    c.onClose?.();
  }
  goldFoot(st, left = '') { st.foot.innerHTML = `<span class="tips">${left}</span><span class="purse goldtxt">${fmt(G.save.gold)}</span>`; }
  empty(st, text) { st.body.appendChild(el('div', 'empty', esc(text))); }
  tabs(st, names) {
    const t = el('div', 'tabs'); names.forEach((n, k) => { const b = el('button', 'tab' + (st.tab === k ? ' on' : ''), n); b.addEventListener('click', () => { st.tab = k; Audio.sfx('ui_move'); st.refresh(); }); t.appendChild(b); });
    st.body.appendChild(t);
  }
  row(html, btn, onClick, disabled = false) {
    const r = el('div', 'row', html); if (!btn) return r;
    const b = el('button', 'btn', btn); b.disabled = disabled; r.appendChild(b);
    // A phone has no Shift key: holding the button down is the shift-click (buy 5, sell or ship the stack).
    let held = false, timer = 0; const off = () => clearTimeout(timer);
    b.addEventListener('pointerdown', () => { if (!G.touch) return; held = false; off(); timer = setTimeout(() => { if (!b.isConnected || b.disabled) return; held = true; onClick({ shiftKey: true }); }, 450); });
    b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
    b.addEventListener('click', (e) => { if (held) { held = false; return; } onClick(e); });
    return r;
  }

  // ---------- Shop ----------
  shop(id) {
    const shop = SHOPS[id], owner = NPCS[shop.owner] || shop.keeper, cut = (shop.discount || 1) * (hasPerk('well_known') ? 0.95 : 1); // Charm 6 (stats.js PERKS)
    const stock = typeof shop.stock === 'function' ? shop.stock(G.save.time.day, G.save) : shop.stock;
    const line = shop.keeper?.line || (id === 'forge' ? 'Steel for silver. Fair trade.' : id === 'apothecary' ? 'Careful with the green ones!' : 'Fresh stock, every morning!');
    this.openPanel({ title: shop.name, who: shop.owner || owner, say: line, render: (st) => {
      const work = { forge: 'Forge', apothecary: 'Still' }[id]; // what is made here with its owner (systems/forge.js)
      const tabs = [...(stock.length ? ['Buy', 'Sell'] : ['Sell']), ...(work ? [work] : [])]; // a dealer who only buys (Gaunt) has no Buy tab
      this.tabs(st, tabs);
      if (tabs[st.tab] === 'Forge') return this.forgeTab(st);
      if (tabs[st.tab] === 'Still') return this.stillTab(st);
      if (tabs[st.tab] === 'Buy') {
        for (const iid of stock) {
          const cost = shopPrice(iid, cut);
          st.body.appendChild(this.row(itemMain(iid) + price(cost, G.save.gold < cost), 'Buy', (e) => {
            const n = e.shiftKey ? 5 : 1; let bought = 0;
            for (let i = 0; i < n && G.save.gold >= cost; i++) { if (Inv.add(iid, 1) > 0) break; G.save.gold -= cost; bought++; }
            Audio.sfx(bought ? 'coin' : 'ui_error'); if (bought) Events.emit('stats'); st.refresh();
          }, G.save.gold < cost));
        }
        this.goldFoot(st, keyTip('buy 5'));
      } else {
        const mine = G.save.inv.filter((q) => sellable(q) && (!shop.buys || shop.buys(q.id))); // a dealer buys only what he deals in
        const list = mine.filter((q) => Rank.maySell(q.id)), barred = mine.length > list.length; // and nothing your rank is not licensed to sell
        if (!list.length) this.empty(st, shop.buys ? 'Nothing he wants.' : 'Nothing to sell.');
        for (const s of list) {
          const pays = shopPays(s.id, shop);
          st.body.appendChild(this.row(itemMain(s.id, { n: s.n }) + price(pays), 'Sell', (e) => {
            const n = e.shiftKey ? Inv.count(s.id) : 1; Inv.remove(s.id, n); G.save.gold += pays * n; Audio.sfx('coin'); Events.emit('gold', pays * n); shop.sold?.(G.save, s.id, n, pays * n); st.refresh();
          }));
        }
        this.goldFoot(st, tip(esc(shop.foot || 'Shops pay half. The Shipping Bin pays full.')) + keyTip('sell the stack') + (barred ? tip(`<span class="warn">${esc(RANK_TEXT.noSale)}</span>`) : ''));
      }
    } });
  }

  // ---------- The forge and the still (HOOK_PLAN.md §7.4; systems/forge.js) ----------
  // A step is a row: what it is, what it asks, and what you still lack. Making it closes the shop and is done
  // with its owner (the bellows, the drip).
  stepRow(st, { title, sub, chips = '', step, who, btn, go, done, item }) {
    const lacks = step ? Forge.lacks(step, who) : [], cost = step && !done ? costChips(step.req || {}, step.gold) : '';
    const lack = lacks.length ? `<div class="t2 warn">Still needed: ${esc(lacks.join(', '))}</div>` : '';
    const icon = item ? `<div class="ic">${iconImg(item)}</div>` : '';
    st.body.appendChild(this.row(`${icon}<div class="main"><div class="t1">${esc(title)} ${done ? pill('✓', 'ok') : ''}</div>${facts(chips, cost)}${lack}${sub ? `<div class="t2">${esc(sub)}</div>` : ''}</div>`, done || !step ? null : btn, () => { this.close(true); go(); }, lacks.length > 0));
  }
  forgeTab(st) {
    const k = Forge.step(), cur = WEAPON_STEPS[k], next = Forge.nextBlade(), heat = Forge.heat(cur.id);
    st.body.appendChild(el('div', 'section-t', 'Your blade'));
    this.stepRow(st, { item: cur.id, title: ITEMS[cur.id].name, chips: fact(`ATK ${ITEMS[cur.id].stats.atk}`, 'stat') + (heat ? fact(`+${heat} from its heat`, 'good') : '') + fact(`Step ${k + 1} of ${WEAPON_STEPS.length}`, 'dim'), done: true });
    if (Forge.step() >= 2 && heat < 2) st.body.appendChild(this.row(`<div class="main"><div class="t1">Reheat your blade</div>${facts(fact('Up to ATK +2', 'stat'), reqChips(REHEAT))}</div>`, 'Reheat', () => { this.close(true); Forge.reheat(); }, !Forge.canReheat()));
    if (next) this.stepRow(st, { item: next.id, title: `→ ${ITEMS[next.id].name}`, chips: next.req ? fact(`ATK ${ITEMS[next.id].stats.atk}`, 'stat') : '', sub: next.req ? next.from : next.how, step: next.req ? next : null, who: 'garrick', btn: 'Forge', go: () => Forge.forgeBlade() });
    else this.empty(st, 'Garrick has nothing better to make you. Yet.');
    st.body.appendChild(el('div', 'section-t', 'Tools'));
    for (const [kind, def] of Object.entries(TOOL_STEPS)) {
      const have = Forge.tool(kind), t = Forge.nextTool(kind);
      if (have) this.stepRow(st, { title: def.steps[have - 1].name, sub: def.steps[have - 1].what, done: true });
      if (t) this.stepRow(st, { title: `→ ${t.name}`, sub: t.what, step: t, who: 'garrick', btn: 'Make', go: () => Forge.makeTool(kind) });
    }
    this.goldFoot(st, tip('You work the bellows. Good timing adds ATK.'));
  }
  stillTab(st) {
    const n = Forge.still(), next = Forge.nextTonic();
    st.body.appendChild(el('div', 'section-t', 'What the still has taught you'));
    if (!n) this.empty(st, 'Nothing yet. Each run with Lio teaches a tonic. After that she sells it, and your Workbench can make it.');
    for (const t of STILL_STEPS.slice(0, n)) this.stepRow(st, { item: t.id, title: ITEMS[t.id].name, chips: useChips(ITEMS[t.id]), sub: ITEMS[t.id].desc, done: true });
    if (next) this.stepRow(st, { item: next.id, title: `→ ${ITEMS[next.id].name}`, chips: useChips(ITEMS[next.id]), sub: next.from, step: next, who: 'lio', btn: 'Make a run', go: () => Forge.brew() });
    this.goldFoot(st, tip('You watch the drip. Good timing fills more bottles.'));
  }

  // ---------- Crafting / Cooking ----------
  craft(kind, sub) { // `sub`: the line under the title, when the caller has something to say (the hearth describes its fire)
    const skill = kind === 'cook' ? 'cooking' : 'crafting';
    this.openPanel({ title: kind === 'cook' ? 'The Hearth' : 'Workbench', sub: sub || (kind === 'cook' ? 'Meals heal more as your Cooking skill grows.' : 'Forge gear and brew medicine from what you gather.'), render: (st) => {
      for (const r of RECIPES[kind]) {
        if (r.still && !Forge.knows(r.still)) continue; // a tonic not yet learned at Lio's still
        const it = ITEMS[r.out], ok = craftable(r);
        st.body.appendChild(this.row(itemMain(r.out, { after: facts('<span class="lbl">Needs</span>', reqChips(r.req)), desc: false }), kind === 'cook' ? 'Cook' : 'Make', () => {
          if (craft(r, skill)) { if (kind === 'cook') Events.emit('cook', { item: r.out }); Audio.sfx(kind === 'cook' ? 'trade_cook' : it.type === 'medicine' ? 'trade_brew' : 'trade_craft'); Events.emit('toast', { text: `${kind === 'cook' ? 'Cooked' : 'Crafted'}: ${it.name}`, kind: 'item' }); }
          st.refresh();
        }, !ok));
      }
      if (kind === 'craft' && G.save.home.level >= 1) { // room styles (data/rooms.js): made once, then chosen at the Home Board
        st.body.appendChild(el('div', 'section-t', 'For the house'));
        for (const [id, s] of Object.entries(STYLES)) {
          if (!s.cost) continue;
          const own = ownsStyle(G.save, id);
          st.body.appendChild(this.row(`<div class="main"><div class="t1">${esc(s.name)} ${own ? pill('✓ Made', 'ok') : ''}</div>${own ? '' : facts(costChips(s.cost, s.gold))}${flav(s.desc)}</div>`,
            own ? null : 'Make', () => { Base.makeStyle(id); st.refresh(); }, !Base.canAfford(s.cost, s.gold)));
        }
      }
      st.foot.innerHTML = `<span class="tips">${tip(`${kind === 'cook' ? 'Cooking' : 'Crafting'} <b>Lv ${G.save.skills[skill].lv}</b>`)}</span>${kind === 'craft' ? `<span class="purse goldtxt">${fmt(G.save.gold)}</span>` : ''}`;
    } });
  }

  // ---------- Home Board ----------
  build() {
    this.openPanel({ title: 'Home Board', sub: 'A stronger home makes a stronger Hearth.', render: (st) => {
      const h = G.save.home, cur = HOUSE_LEVELS[h.level], next = HOUSE_LEVELS[h.level + 1], roofWaits = Story1.roofWaits(); // Chapter 1: the roof goes up on its day, with the neighbours
      this.tabs(st, ['Homestead', 'Rooms']);
      if (st.tab === 1) return this.rooms(st);
      st.body.appendChild(el('div', 'section-t', 'House'));
      st.body.appendChild(el('div', 'row', `<div class="main"><div class="t1">${esc(cur.name)} ${pill('Your home', 'ok')}</div>${flav(cur.desc)}</div>`));
      if (next) st.body.appendChild(this.row(`<div class="main"><div class="t1">→ ${esc(next.name)}</div>${facts(costChips(next.cost, next.gold))}${roofWaits ? `<div class="t2 warn">${esc(roofWaits)}</div>` : ''}${flav(next.desc)}</div>`, 'Build', () => { if (Story1.roofIsScene()) { this.close(true); return Story1.raise(); } Base.upgradeHouse(); st.refresh(); }, !Base.canAfford(next.cost, next.gold) || !!roofWaits));
      st.body.appendChild(el('div', 'section-t', 'Facilities'));
      for (const [id, f] of Object.entries(FACILITIES)) {
        const built = h.built[id], locked = h.level < f.req;
        const r = this.row(`<div class="main"><div class="t1">${esc(f.name)} ${built ? pill('✓ Built', 'ok') : ''}</div>${built ? '' : facts(locked ? pill(`Needs the ${esc(HOUSE_LEVELS[f.req].name)}`, 'no') : costChips(f.cost, f.gold))}${flav(f.desc)}</div>`,
          built ? null : 'Build', () => { Base.build(id); st.refresh(); }, locked || !Base.canAfford(f.cost, f.gold));
        st.body.appendChild(r);
      }
      this.goldFoot(st, tip(`Garden beds <b>${Base.bedCount()}</b>`));
    } });
  }

  // The Rooms tab: the styles the rooms can be done in (data/rooms.js). You switch between the ones you own; the
  // others say what the Workbench wants for them.
  rooms(st) {
    const h = G.save.home, mended = h.level >= 1;
    st.body.appendChild(el('div', 'section-t', 'Room styles'));
    if (!mended) this.empty(st, 'Mend the house first.');
    for (const [id, s] of Object.entries(STYLES)) {
      const own = ownsStyle(G.save, id), on = mended && h.style === id;
      const note = on ? pill('✓ In use', 'ok') : own ? '' : pill('Not made', 'no');
      const how = own ? '' : facts(fact(h.built.workbench ? 'Make at the Workbench' : 'Needs a Workbench', h.built.workbench ? 'dim' : 'bad'), costChips(s.cost, s.gold));
      st.body.appendChild(this.row(`<div class="main"><div class="t1">${esc(s.name)} ${note}</div>${how}${flav(s.desc)}</div>`,
        mended && own && !on ? 'Use' : null, () => { Base.setStyle(id); st.refresh(); }));
    }
    this.goldFoot(st, tip('A style changes every room at once.'));
  }

  putStack(list, id, count) {
    // Removing an item can empty the clicked stack in place.
    const n = Inv.remove(id, count);
    if (!n) { Audio.sfx('ui_error'); return; }
    const stack = list.find((x) => x.id === id);
    if (stack) stack.n += n; else list.push({ id, n });
    Audio.sfx('pickup');
  }

  // The bag can accept just part of a stack, leaving the rest in storage.
  takeStack(list, stack) {
    const left = Inv.add(stack.id, stack.n, true);
    Audio.sfx(left < stack.n ? 'pickup' : 'ui_error');
    stack.n = left;
    if (!left) list.splice(list.indexOf(stack), 1);
  }

  // ---------- Shipping bin ----------
  ship() {
    this.openPanel({ title: 'Shipping Bin', sub: 'Sold overnight at full price. A shop pays half, now.', render: (st) => {
      const bin = G.save.home.shipping; const cols = el('div', 'cols');
      const left = el('div'), right = el('div');
      left.appendChild(el('div', 'section-t', 'Your bag'));
      const barred = G.save.inv.some((q) => sellable(q) && !Rank.maySell(q.id));
      for (const s of G.save.inv.filter((q) => sellable(q) && Rank.maySell(q.id))) left.appendChild(this.row(`<div class="ic"${tinted(s.id)}>${iconImg(s.id)}</div><div class="main"><div class="t1">${esc(ITEMS[s.id].name)} <span class="n">×${s.n}</span></div></div>${price(worth(s.id))}`, '→', (e) => {
        this.putStack(bin, s.id, e.shiftKey ? Inv.count(s.id) : 1); st.refresh();
      }));
      right.appendChild(el('div', 'section-t', 'In the bin'));
      let total = 0;
      for (const b of bin) { total += worth(b.id) * b.n; right.appendChild(this.row(`<div class="ic"${tinted(b.id)}>${iconImg(b.id)}</div><div class="main"><div class="t1">${esc(ITEMS[b.id].name)} <span class="n">×${b.n}</span></div></div>${price(worth(b.id) * b.n)}`, '←', () => { this.takeStack(bin, b); st.refresh(); })); }
      if (!bin.length) right.appendChild(el('div', 'empty', 'Empty. Ship something from your bag.'));
      cols.append(left, right); st.body.appendChild(cols);
      this.goldFoot(st, keyTip('ship the stack') + tip(`Tonight ${coin(total)}`) + (barred ? tip(`<span class="warn">${esc(RANK_TEXT.noSale)}</span>`) : ''));
    } });
  }

  // ---------- Storage chest ----------
  chest() {
    const grid = (list, onClick, cap) => {
      const g = el('div', 'grid');
      for (let i = 0; i < cap; i++) { const s = list[i]; const d = el('div', 'slot' + (s ? '' : ' empty'), s ? `${iconImg(s.id, ITEMS[s.id].name)}<span class="n">${s.n}</span>` : ''); if (s) { d.title = ITEMS[s.id].name; d.addEventListener('click', () => onClick(s)); } g.appendChild(d); }
      return g;
    };
    this.openPanel({ title: 'Storage Chest', sub: `${G.touch ? 'Tap' : 'Click'} a stack to move it.`, render: (st) => {
      const ch = G.save.home.chest; const cols = el('div', 'cols');
      const a = el('div'), b = el('div');
      a.appendChild(el('div', 'section-t', `Bag ${G.save.inv.length}/${MAX_SLOTS}`));
      a.appendChild(grid(G.save.inv, (s) => {
        if (ch.length >= CHEST_SLOTS && !ch.find((x) => x.id === s.id)) { Audio.sfx('ui_error'); return; }
        this.putStack(ch, s.id, s.n); st.refresh();
      }, Math.max(MAX_SLOTS, G.save.inv.length)));
      b.appendChild(el('div', 'section-t', `Chest ${ch.length}/${CHEST_SLOTS}`));
      b.appendChild(grid(ch, (s) => { this.takeStack(ch, s); st.refresh(); }, CHEST_SLOTS));
      cols.append(a, b); st.body.appendChild(cols);
    } });
  }

  // ---------- Bounty board ----------
  // One column for each rank that posts work (HOOK_PLAN.md §3.2). Yours and those below are open; the ones above
  // are posted where you can read what they pay, and one of them a week is open to anyone. Every notice is a
  // contract: whose it is and why, and what loses it (data/errands.js).
  bounty() {
    Quests.refreshBounties();
    const s = G.save, top = BOARD_COLUMNS.filter((r) => Rank.holds(r)).pop() || 'F';
    this.openPanel({ title: 'Bureau Bounty Board', sub: `Rank ${s.rank} can take ${top === 'F' ? 'the F column' : `columns F to ${top}`}. New notices every morning.`, render: (st) => {
      this.tabs(st, ['Contracts', WORKS_TEXT.tab]);
      if (st.tab === 1) return this.works(st);
      const cols = [...new Set(s.bounty.list.map((b) => b.rank || 'F'))].sort((a, b) => RANKS.indexOf(a) - RANKS.indexOf(b));
      for (const col of cols) {
        const mine = Rank.holds(col);
        st.body.appendChild(el('div', 'section-t', `<span class="rk" style="--rk:${RANK_COLORS[col]}">${col}</span> column${mine ? '' : ` · Rank ${col} and above`}`));
        for (const b of s.bounty.list.filter((x) => (x.rank || 'F') === col)) {
          const open = Quests.bountyOpen(b), { text, why, progress, ready, hint, terms, expired } = Errands.contract(b);
          let btn = null, dis = false, status = '';
          if (b.claimed) status = pill('✓ Cleared', 'ok');
          else if (expired) status = pill(esc(expired), 'no');
          else if (open) {
            if (!b.taken) btn = 'Accept';
            else if (!b.to) { btn = 'Claim'; dis = !b.done; }
            if (b.to || b.taken) status = pill(`${b.taken && !ready ? 'Accepted · ' : ''}${esc(progress)}`, ready ? 'ok' : '');
          }
          // The line to read: what it pays, then anything that can lose it. The reason is flavour, and goes once taken.
          const place = b.to && ready && hint ? npcLocation(b.to) : '';
          const directions = open && !b.done && hint ? `<div class="t2 go">${esc(hint)}${place ? ' ' + esc(place) : ''}</div>` : '';
          const pay = expired ? '' : fact(coin(b.gold), 'gold') + fact(`${b.xp} XP`) + fact('+2 Hearth Power');
          const rules = (b.open && !mine ? fact('Open to you this week · an upset', 'good') : '') + (terms ? fact(esc(terms), 'bad') : '') + (b.named ? fact('Named foe') : '');
          const icon = b.type === 'deliver' ? (b.target.startsWith('#') ? 'minnow' : b.target) : b.type === 'gate_clear' ? 'relic' : 'hound_fang';
          const r = this.row(`<div class="ic">${iconImg(icon)}</div><div class="main"><div class="t1">${esc(text)} ${status}</div>${facts(pay, rules)}${directions}${why && !b.taken ? flav(why) : ''}</div>`, btn, () => {
            if (!b.taken) { b.taken = true; Audio.sfx('ui_ok'); Errands.accepted(b); } else Quests.claimBounty(b);
            st.refresh();
          }, dis);
          if (!open) r.classList.add('dimrow');
          st.body.appendChild(r);
        }
      }
      this.goldFoot(st, tip(esc(CONTRACT_TEXT.board)));
    } });
  }

  // The board's second tab: town works, paid once, and the Hearth Fund, paid for ever (data/works.js).
  works(st) {
    const s = G.save, open = Works.open(), bill = (cost) => { const { gold = 0, ...mats } = cost; return costChips(mats, gold); };
    st.body.appendChild(el('div', open ? 'hint' : 'empty', esc(open ? WORKS_TEXT.sub : WORKS_TEXT.notYet(WORKS_RANK))));
    st.body.appendChild(el('div', 'section-t', WORKS_TEXT.worksHead));
    for (const [id, w] of Object.entries(WORKS)) {
      const done = Works.has(id);
      st.body.appendChild(this.row(`<div class="main"><div class="t1">${esc(w.name)} ${done ? pill(`✓ ${WORKS_TEXT.done}`, 'ok') : ''}</div>${facts(fact(`+${w.power} Hearth Power`, 'good'), done ? '' : bill(w.cost))}${flav(w.what)}</div>`, done ? null : 'Pay', () => { Works.pay(id); st.refresh(); }, !open || !Works.affords(w.cost)));
    }
    st.body.appendChild(el('div', 'section-t', WORKS_TEXT.fundHead));
    const gold = Works.fundCost(), paid = s.works?.fund || 0;
    st.body.appendChild(this.row(`<div class="main"><div class="t1">${esc(FUND.name)} ${paid ? pill(`Paid ${paid}×`) : ''}</div>${facts(fact(`+${FUND.power} Hearth Power each time`, 'good'), bill({ gold }))}${flav(FUND.what)}</div>`, 'Pay', () => { Works.fund(); st.refresh(); }, !open || s.gold < gold));
    this.goldFoot(st, tip('Each payment into the fund costs a little more.'));
  }

  // ---------- Today, and the calendar (HOOK_PLAN.md §7.2; systems/day.js) ----------
  // The card you wake to: a few lines, each with its label beside it, and a More button for the rest.
  today() {
    const s = G.save, wx = { sun: 'Clear skies', cloud: 'Overcast', rain: 'Rain' }[s.time.weather];
    const st = this.openPanel({ title: DAY_TEXT.title, sub: DAY_TEXT.sub(Time.weekday(), Time.season(), Time.dayOfSeason(), wx), render: (st) => {
      const card = Day.today(!!st.all);
      if (!card.lines.length) st.body.appendChild(el('div', 'sub', DAY_TEXT.nothing));
      card.lines.forEach((line, k) => st.body.appendChild(el('div', `today-line${line.key === 'story' ? ' lead' : ''}`, `<span class="tag">${card.lines[k - 1]?.key === line.key ? '' : esc(DAY_TEXT.tag[line.key])}</span><span class="txt">${esc(line.text)}</span>`)));
      const btns = el('span', 'today-btns');
      if (st.all || card.more) { const m = el('button', 'btn ghost', st.all ? DAY_TEXT.less : DAY_TEXT.more); m.addEventListener('click', () => { st.all = !st.all; Audio.sfx('ui_move'); st.refresh(); }); btns.appendChild(m); }
      const b = el('button', 'btn ghost', DAY_TEXT.calendar); b.addEventListener('click', () => { this.close(true); this.calendar(); }); btns.appendChild(b);
      st.foot.innerHTML = `<span>${G.touch ? 'Tap ✕ to begin the day.' : 'Esc to begin the day.'}</span>`; st.foot.appendChild(btns);
    } });
    st.p.classList.add('today');
  }
  calendar() {
    this.openPanel({ title: DAY_TEXT.calendar, sub: 'The next four weeks.', render: (st) => {
      for (const d of Day.calendar(28)) {
        if (!d.items.length && !d.today) continue;
        const items = d.items.map((e) => fact(esc(e.text), `${e.kind === 'story' ? 'gold' : e.kind === 'festival' ? 'good' : ''}${e.kind === 'festival' && !e.held ? ' off' : ''}`)).join('');
        st.body.appendChild(el('div', 'row day' + (d.today ? ' today' : ''), `<div class="main"><div class="t1">${esc(d.label)}${d.today ? ' ' + pill('Today', 'ok') : ''}</div>${facts(items) || '<div class="t2">Nothing dated.</div>'}</div>`));
      }
      const b = el('button', 'btn ghost', DAY_TEXT.title); b.addEventListener('click', () => { this.close(true); this.today(); });
      st.foot.innerHTML = `<span class="tips">${tip('From Pell\'s board by the fountain.')}</span>`; st.foot.appendChild(b);
    } });
  }

  // ---------- Generic item picker ----------
  pickItem(title, filter, cb, sub = 'Choose an item.') {
    let done = false; const fin = (id) => { if (done) return; done = true; cb(id); };
    this.openPanel({ title, sub, onClose: () => fin(null), render: (st) => {
      const list = G.save.inv.filter(filter);
      if (!list.length) { st.body.appendChild(el('div', 'sub', 'You have nothing suitable.')); return; }
      const g = el('div', 'grid');
      for (const s of list) {
        const d = el('div', 'slot', `${iconImg(s.id, ITEMS[s.id].name)}<span class="n">${s.n}</span>`); d.title = ITEMS[s.id].name;
        const info = `<span>${esc(ITEMS[s.id].name)}</span><span class="t2" style="font-family:var(--serif);font-weight:400">${esc(ITEMS[s.id].desc)}</span>`;
        const pick = () => { done = true; this.close(true); cb(s.id); };
        d.addEventListener('mouseenter', () => { if (!G.touch) st.foot.innerHTML = info; });
        d.addEventListener('click', () => {
          if (!G.touch || st.sel === s.id) return pick();
          // Nothing hovers on a phone: the first tap says what it is, the second (or the button) chooses it.
          st.sel = s.id; for (const c of g.children) c.classList.toggle('sel', c === d); Audio.sfx('ui_move');
          st.foot.innerHTML = info; const b = el('button', 'btn', 'Choose'); b.addEventListener('click', pick); st.foot.appendChild(b);
        });
        g.appendChild(d);
      }
      st.body.appendChild(g);
    } });
  }

  // ---------- Assay Crystal (rank) ----------
  // The registry counter shows your standing; the crystal in the Mana Testing Chamber (promote) also re-assesses you.
  assay({ promote = true } = {}) {
    if (!Quests.done('q_register')) { G.ui.dialogue.play([['narrator', 'The Bureau doors are shut. The assessor\'s desk is outside, at the top of the terrace stairs.']]); return; }
    this.openPanel({ title: promote ? 'Assay Crystal' : 'Registry Counter', sub: 'The same page is in Menu → Rank.', render: (st) => {
      const s = G.save, next = G.game.nextRank();
      rankPage(st.body);
      st.body.appendChild(el('div', 'section-t', 'Resonance breakdown'));
      const g = el('div', 'stat-grid'); g.style.gridTemplateColumns = 'repeat(3, 1fr)';
      for (const [k, v] of hearthBreakdown()) g.appendChild(el('div', '', `<span>${k}</span>${fmt(v)}`));
      st.body.appendChild(g);
      if (next === 'E') { st.foot.innerHTML = `<span class="tips">${tip(esc(Rank.complete('E') ? Quests.reportNote('q_rift') : 'Finish the Rank E checklist before your hearing with Mira.'))}</span>`; return; }
      if (!promote) { st.foot.innerHTML = `<span class="tips">${tip('Re-assessment: the crystal downstairs, in the Mana Testing Chamber.')}</span>`; return; }
      const ok = G.game.canRankUp();
      const b = el('button', 'btn', 'Place your hand on the crystal'); b.disabled = !ok;
      b.addEventListener('click', () => { this.close(true); G.game.rankUp(); G.ui.dialogue.play([['narrator', 'The crystal drinks in the light of your Mark... and blazes.'], ['system', `Re-assessment complete. RANK ${G.save.rank}.`]]); });
      const waits = G.game.rankWaits();
      const why = !s.flags.ch1_done ? 'Closed until you finish Chapter 1.' : waits ? (waits === 3 ? 'Suspended while the High Assessor\'s fault stands (Chapter 3, not written yet).' : `Not yet. It waits for Chapter ${waits}.`) : ok ? 'The crystal hums. It is ready.' : next ? `The petition for Rank ${next} is not complete.` : '';
      st.foot.innerHTML = `<span class="tips">${tip(`<span class="${ok ? 'ready' : ''}">${esc(why)}</span>`)}</span>`;
      st.foot.appendChild(b);
    } });
  }

  // ---------- Animal Shelter ----------
  // Adopt once, then choose freely which of your animals walks with you; the others stay at the shelter.
  shelter() {
    const FEE = 120;
    this.openPanel({ title: 'Animal Shelter', who: { id: 'goldie', fallback: 'The keeper' }, say: 'They all want a home. Most of them want yours.', render: (st) => {
      const pets = (G.save.pets ||= { owned: [], out: null });
      for (const [id, pet] of Object.entries(PETS)) {
        const mine = pets.owned.includes(id), out = pets.out === id;
        st.body.appendChild(this.row(`<div class="main"><div class="t1">${esc(pet.name)} ${out ? pill('With you', 'ok') : mine ? pill('Yours') : ''}</div>${flav(pet.desc)}</div>${mine ? '' : price(FEE, G.save.gold < FEE)}`, out ? 'Leave here' : mine ? 'Take along' : 'Adopt', () => {
          if (!mine) { G.save.gold -= FEE; pets.owned.push(id); Audio.sfx('quest'); Events.emit('stats'); Events.emit('toast', { text: `${pet.name} adopted`, kind: 'quest' }); Events.emit('adopt', { pet: id }); } else Audio.sfx('ui_ok');
          G.game.setPet(out ? null : id); st.refresh();
        }, !mine && G.save.gold < FEE));
      }
      this.goldFoot(st, tip('One animal walks with you at a time.'));
    } });
  }

  // ---------- Ancient Sanctuary ----------
  // One blessing a day, kept until you sleep; and once a day you may sit among the stones to recover your RP.
  sanctuary() {
    this.openPanel({ title: 'Ancient Sanctuary', sub: 'One blessing a day. It lasts until you sleep.', render: (st) => {
      const s = G.save, today = s.time.day, b = (s.blessing ||= {}), mine = blessing(), sat = b.sat === today;
      for (const [id, bl] of Object.entries(BLESSINGS)) {
        const held = mine === bl;
        st.body.appendChild(this.row(`<div class="main"><div class="t1">${esc(bl.name)} ${held ? pill('With you today', 'ok') : ''}</div>${facts(fact(plain(bl.desc), 'stat'))}</div>`, held ? 'Received' : 'Receive', () => {
          Object.assign(b, { id, day: today }); const d = derived(); s.hp = Math.min(s.hp, d.maxHp); s.rp = Math.min(s.rp, d.maxRp);
          Audio.sfx('heal'); Events.emit('stats'); Events.emit('toast', { text: `${bl.name} received`, kind: 'skill' }); st.refresh();
        }, !!mine));
      }
      st.body.appendChild(this.row(`<div class="main"><div class="t1">Sit among the stones ${sat ? pill('Done today') : ''}</div>${facts(fact('RP restored in full', 'stat'), fact('Takes 1 hour', 'dim'))}</div>`, 'Sit', () => {
        b.sat = today; s.time.min = Math.min(s.time.min + 60, DAY_END - 30); s.rp = derived().maxRp; Audio.sfx('heal'); Events.emit('stats'); st.refresh();
      }, sat));
      st.foot.innerHTML = `<span class="tips">${tip(mine ? `Today: <b>${esc(mine.name)}</b>` : 'No blessing yet today.')}</span>`;
    } });
  }

  // ---------- Arcane Library: study ----------
  // Once a day, two hours and a fee buy a block of experience in one skill. Both the fee and the gain grow with the skill.
  study() {
    this.openPanel({ title: 'Arcane Library', sub: 'Study one skill a day. It takes two hours.', render: (st) => {
      st.body.classList.add('study');
      const s = G.save, done = s.studied === s.time.day, late = s.time.min + 120 > DAY_END - 30;
      for (const [key, def] of Object.entries(SKILLS)) {
        const sk = s.skills[key], fee = 40 + sk.lv * 20, gain = 14 + sk.lv * 6;
        st.body.appendChild(this.row(`<div class="ic skill-tile">${skillIcon(key)}</div><div class="main"><div class="t1">${esc(def.name)} <span class="n">Lv ${sk.lv}</span></div>${facts(fact(`+${gain} XP`, 'good'), fact(`${sk.xp}/${skillXpToNext(sk.lv)} to Lv ${sk.lv + 1}`, 'dim'))}${flav(def.desc)}</div>${price(fee, s.gold < fee)}`, 'Study', () => {
          s.gold -= fee; s.studied = s.time.day; s.time.min += 120; skillXP(key, gain);
          Audio.sfx(STUDY_SFX[key] || 'ui_ok', { volume: 0.3 }); Events.emit('stats'); Events.emit('toast', { text: `Two hours on ${def.name}. +${gain} experience.`, kind: 'skill', skill: key }); st.refresh();
        }, done || late || s.gold < fee));
      }
      this.goldFoot(st, tip(done ? 'You have studied today. Come back tomorrow.' : late ? 'Too late in the day to start a book.' : 'One skill a day.'));
    } });
  }

  // ---------- Gate Board ----------
  // What the wardens know about each gate: who may enter, what is inside, what the chest holds, and where it stands today.
  gateBoard() {
    this.openPanel({ title: 'Gate Board', sub: 'Each gate can be cleared once a day.', render: (st) => {
      const rec = Gates.record();
      for (const [id, t] of Object.entries(GATE_TIERS)) {
        const state = Gates.state(id), best = Runs.best(id), n = rec.clears[id] || 0;
        const foes = Object.entries(Gates.foes(t)).map(([k, c]) => fact(`${c} ${esc(ENEMIES[k].name)}`)).join('');
        const chest = fact(coin(t.gold), 'gold') + Object.entries(t.loot).map(([k, c]) => `<span class="req" title="${esc(ITEMS[k].name)}">${iconImg(k)}×${c}</span>`).join('');
        const status = { open: pill('Open', 'ok'), closed: pill('Cleared today'), locked: pill(`Rank ${t.rank} and above`, 'no') }[state];
        st.body.appendChild(this.row(`<div class="ic rank-tile" style="--rk:${RANK_COLORS[t.rank]}">${t.rank}</div><div class="main"><div class="t1">${esc(t.name)} ${status}</div>
          ${facts(fact(`From Lv ${t.lvl}`, 'stat'), foes, fact(`Guardian: ${esc(ENEMIES[t.boss[0]].name)} Lv ${t.boss[1]}`, 'bad'))}
          ${facts(`<span class="lbl">Chest</span>`, chest, n ? fact(`Cleared ${n}×`, 'dim') : '', best ? `<span class="fact grade" title="${esc(`Sable: “${GRADE_LINES[best]}”`)}">${esc(GRADE_TEXT.best(best))}</span>` : '')}</div>`));
        if (state === 'locked') st.body.lastChild.classList.add('dimrow');
      }
      st.foot.innerHTML = `<span class="tips">${tip(`You are <b>Rank ${G.save.rank}</b>.`)}${tip('Fall inside and you wake in the Hospital.')}</span>`;
    } });
  }

  // ---------- The roll (WORLD_PLAN.md §7; step 4f) ----------
  // The stele in the plaza as a list: every registered Ascendant in town, by tier. Their letters never move; yours
  // does. Beside a companion, her Steadiness as embers, which only you can see.
  roll() {
    const s = G.save, ch = chapter(), TIERS = ['S', 'A', 'B', 'C', 'D', 'E', 'F'];
    const shown = (r) => !r.when || ((!r.when.flag || s.flags[r.when.flag]) && (!r.when.ch || ch >= r.when.ch) && (!r.when.met || s.bonds?.[r.when.met]?.met));
    const names = ROLL.filter(shown).map((r) => ({ ...r }));
    names.push({ id: '@you', name: s.name, rank: s.rank, kind: 'you' });
    names.sort((a, b) => TIERS.indexOf(a.rank) - TIERS.indexOf(b.rank) || (a.kind === 'you') - (b.kind === 'you')); // you at the foot of your tier: the newest name in it
    const next = RANKS[RANKS.indexOf(s.rank) + 1];
    const [place, of] = Rank.place(names), [got, need] = next ? Rank.count(next) : [0, 0];
    this.openPanel({ title: 'The Roll of Ascendants', sub: 'Every Ascendant registered in town, by rank.', render: (st) => {
      st.body.appendChild(el('div', 'statline', [
        `<span class="rk" style="--rk:${RANK_COLORS[s.rank]}">${s.rank}</span><span>You are <b>${place === of ? 'last' : `No. ${place}`}</b> of ${of} in this tier</span>`,
        `<span>Hearth Power <b>${fmt(hearthPower())}</b></span>`,
        need ? `<span>Petition for ${next}: <b>${got} of ${need}</b> proofs</span>` : '',
      ].filter(Boolean).join('')));
      for (const r of names) {
        const you = r.kind === 'you', team = TEAM[r.id] && Team.joined(r.id);
        const embers = team ? Team.embers(r.id) : 0;
        const state = team ? (Team.resting(r.id) ? 'resting' : Team.tired(r.id) ? 'tired' : '') : '';
        const marks = team ? `<span style="color:#ff9a3c;letter-spacing:2px" title="Steadiness">${'●'.repeat(embers)}<span style="opacity:.25">${'●'.repeat(5 - embers)}</span></span>${state ? ` <i>${state}</i>` : ''}` : '';
        const kind = you ? 'You' : team ? 'Fights beside you' : r.kind === 'visitor' ? 'Visiting' : RIVAL_RUNS[r.id] ? 'Runs the gates' : 'Ascendant';
        const row = this.row(`<div class="ic rank-tile" style="--rk:${RANK_COLORS[r.rank]}">${r.rank}</div><div class="main"><div class="t1">${esc(r.name)}</div><div class="t2">${kind}${marks ? ' · ' + marks : ''}</div></div>`);
        if (you) row.classList.add('you');
        st.body.appendChild(row);
      }
      // Some mornings a rival has been through a gate before breakfast (data/team.js RIVAL_RUNS).
      const day = s.time.day, early = Object.entries(RIVAL_RUNS).filter(([id], k) => ((day * 7 + k * 13) % 100) / 100 < RIVAL_RUNS[id]).map(([id]) => ROLL.find((r) => r.id === id)).filter((r) => r && shown(r));
      st.foot.innerHTML = `<span class="tips">${tip(early.length ? `This morning <b>${esc(early[0].name)}</b> cleared a gate before breakfast.` : 'Crystals do not move, the Bureau says. Yours did.')}</span>`;
    } });
  }

  // ---------- Three Embers (the tavern's dice table) ----------
  // Phases: pick a stake -> your three dice, click to keep, roll the rest once or stand -> the house rolls -> result.
  // Walking away mid-hand stands on the dice showing, so a stake is never simply lost.
  dice() {
    const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
    const die = (v, held, click) => {
      const b = el('span', '', Array.from({ length: 9 }, (_, i) => `<i style="width:9px;height:9px;border-radius:50%;background:${PIPS[v].includes(i) ? '#2a2420' : 'transparent'}"></i>`).join(''));
      b.style.cssText = `display:inline-grid;grid-template-columns:repeat(3,9px);grid-template-rows:repeat(3,9px);gap:3px;padding:8px;margin:4px 12px 4px 0;border-radius:7px;vertical-align:middle;background:${held ? '#f2d58a' : '#e8e4d8'};box-shadow:0 0 0 2px ${held ? '#d89a20' : '#55504a'};${click ? 'cursor:pointer' : ''}`;
      if (click) b.addEventListener('click', click); return b;
    };
    const line = (label, dice, mk) => { const r = el('div', 'row', `<div class="main" style="min-width:150px"><div class="t1">${label}</div><div class="t2">${Dice.triple(dice) ? 'Three of a kind' : `Total ${dice[0] + dice[1] + dice[2]}`}</div></div>`); const box = el('div', ''); dice.forEach((v, i) => box.appendChild(mk(v, i))); r.appendChild(box); return r; };
    const resolve = (st, away) => {
      if (st.settled) return; st.settled = true;
      st.theirs = Dice.house(); st.win = Dice.settle(st.stake, st.mine, st.theirs); st.phase = 'result'; Events.emit('stats'); Events.emit('dice', { won: st.win, stake: st.stake }); if (!away) Audio.sfx(st.win ? 'coin' : 'ui_error');
      if (away) Events.emit('toast', { text: st.win ? `Your dice stood. You won ${st.stake} gold.` : `Your dice stood. You lost ${st.stake} gold.`, kind: st.win ? 'item' : 'warn' });
    };
    const tumble = (st, done) => { // rattle the dice that are not being kept, then show what was really rolled
      let n = 0; st.busy = true; Audio.sfx('dice');
      const iv = setInterval(() => { st.shown = Dice.roll3(); if (++n >= 6) { clearInterval(iv); st.busy = false; st.shown = null; done?.(); } if (this.cur === st) st.refresh(); }, 70);
    };
    const st = this.openPanel({ title: 'Three Embers', who: { name: 'The dealer' }, say: 'Three dice. Keep what you like, and roll the rest once.',
      onClose: () => { if (st.phase === 'hold') resolve(st, true); },
      render: (st) => {
        const rec = Dice.record();
        st.body.appendChild(el('div', 'facts rules', fact('Highest total wins') + fact('Three of a kind beats any total', 'gold') + fact('Ties go to the house', 'bad')));
        if (!st.phase) {
          for (const stake of Dice.stakes) st.body.appendChild(this.row(`<div class="ic">${iconImg('gold')}</div><div class="main"><div class="t1">Stake ${fmt(stake)} gold</div>${facts(fact(`Win and get ${fmt(stake * 2)} back`, 'good'))}</div>`, 'Roll', () => {
            G.save.gold -= stake; Events.emit('stats'); Object.assign(st, { phase: 'hold', stake, mine: Dice.roll3(), hold: [false, false, false], rolled: false, settled: false, theirs: null });
            tumble(st); st.refresh();
          }, G.save.gold < stake));
          this.goldFoot(st, tip(rec.played ? `Won <b>${rec.won}</b> of ${rec.played} · ${rec.net >= 0 ? 'up' : 'down'} <b>${fmt(Math.abs(rec.net))}</b> gold here` : 'You have not played here before.'));
          return;
        }
        const showing = st.mine.map((v, i) => (st.busy && !st.hold[i] ? st.shown?.[i] ?? v : v));
        st.body.appendChild(line('Your dice', showing, (v, i) => die(v, st.hold[i], st.phase === 'hold' && !st.busy ? () => { st.hold[i] = !st.hold[i]; Audio.sfx('ui_move'); st.refresh(); } : null)));
        if (st.phase === 'hold') {
          st.body.appendChild(el('div', 'hint', st.busy ? 'The dice rattle across the felt…' : `${G.touch ? 'Tap' : 'Click'} a die to keep it. Then roll the rest, or stand.`));
          const again = el('button', 'btn', 'Roll the rest'), stand = el('button', 'btn', 'Stand');
          again.disabled = st.busy || st.hold.every(Boolean); stand.disabled = st.busy; stand.style.marginLeft = '10px';
          again.addEventListener('click', () => { st.mine = Dice.reroll(st.mine, st.hold); tumble(st, () => resolve(st)); st.refresh(); });
          stand.addEventListener('click', () => { resolve(st); st.refresh(); });
          st.foot.append(again, stand);
          return;
        }
        st.body.appendChild(line('The house', st.theirs, (v) => die(v, false, null)));
        const tie = !st.win && Dice.score(st.mine) === Dice.score(st.theirs);
        st.body.appendChild(el('div', `outcome ${st.win ? 'win' : 'lose'}`, st.win ? `You win <b>${coin(st.stake * 2)}</b>` : `${tie ? 'A tie goes to the house' : 'The house wins'} <b>−${fmt(st.stake)}</b>`));
        const b = el('button', 'btn', 'Another hand'); b.addEventListener('click', () => { st.phase = null; Audio.sfx('ui_move'); st.refresh(); }); st.foot.appendChild(b);
      } });
  }

  // ---------- Appraisal Office ----------
  // Relics are handed over one at a time. The find goes into the bag at once (so closing the panel loses nothing);
  // the appraiser just takes a moment before saying what it is. The find is shown as one card (what it is, what it
  // does against what you wear, what it is worth), and her verdict is what she says at the top of the panel.
  appraise(tab = 0) {
    const HELLO = 'Put it under the lamp. Let us see what you found.';
    const VERDICT = { common: 'Hm. No, I am sorry. It is worth a few coins.', uncommon: 'Honest work. Worth keeping, or worth selling.', rare: 'Oh. Oh, that is good. Keep it away from the yard hands.', legendary: 'Sit down a moment. Do you know what you have been carrying?' };
    const QUEST = 'That is not for selling. Somebody will want it back.'; // a story's find (systems/knight.js)
    const st = this.openPanel({ title: 'Appraisal Office', who: { id: 'linnet', fallback: 'The appraiser' }, say: HELLO, cls: 'appraisal', render: (st) => {
      this.tabs(st, ['Appraise', 'Ledger']);
      const log = (G.save.appraised ||= {});
      if (st.tab === 1) return this.ledger(st, log);
      const have = Object.keys(RELICS).filter((id) => Inv.count(id)), left = have.reduce((a, id) => a + Inv.count(id), 0);
      if (st.reveal) {
        const { id, from, done } = st.reveal, it = ITEMS[id], ra = RARITY[it.rarity];
        const card = el('div', `reveal ${done ? it.rarity : 'wait'}`);
        if (!done) { card.innerHTML = `<div class="gem">${iconImg(from)}</div><div class="hint">Under the lamp…</div>`; st.body.appendChild(card); return; }
        card.style.setProperty('--rc', ra.color);
        card.innerHTML = `<i class="rays"></i><div class="gem">${iconImg(id)}</div><div class="grade">${esc(ra.name)}</div><div class="name">${esc(it.name)}</div>${facts(itemBonus(id))}${it.quest ? '' : `<div class="worth">Worth ${coin(worth(id))}</div>`}${flav(it.desc)}`;
        st.body.appendChild(card);
        const b = el('button', 'btn', left ? 'Hand over another' : 'Done');
        b.addEventListener('click', () => { if (!left) return this.close(); st.reveal = null; st.say(HELLO); Audio.sfx('ui_move'); st.refresh(); });
        st.foot.innerHTML = `<span class="tips">${tip(left ? `<b>${left}</b> ${left === 1 ? 'relic' : 'relics'} left in your bag` : 'Nothing left to appraise.')}</span>`; st.foot.appendChild(b);
        return;
      }
      if (!have.length) this.empty(st, 'Nothing to appraise. Relics drop from creatures in the Whisperwood, the rift and the trial ring.');
      for (const id of have) {
        const it = ITEMS[id], fee = RELICS[id].fee, full = G.save.inv.length >= MAX_SLOTS && Inv.count(id) > 1;
        // The chances of each grade, as one bar in the colours of the grades (the figures on hover), and the one
        // figure worth reading: the chance of something good.
        const odds = Object.entries(RELICS[id].odds), chance = odds.map(([r, p]) => `${RARITY[r].name} ${p}%`).join(' · ');
        const good = (RELICS[id].odds.rare || 0) + (RELICS[id].odds.legendary || 0);
        const bar = `<span class="odds" title="${esc(chance)}">${odds.map(([r, p]) => `<i style="flex:${p};background:${RARITY[r].color}"></i>`).join('')}</span>`;
        st.body.appendChild(this.row(`<div class="ic">${iconImg(id)}</div><div class="main"><div class="t1">${esc(it.name)} <span class="n">×${Inv.count(id)}</span></div>${facts(bar, fact(`${good}% rare or better`, 'stat'))}${full ? '<div class="t2 warn">Your bag is full.</div>' : ''}</div>${price(fee, G.save.gold < fee)}`, 'Appraise', () => {
          const find = Knight.appraise(id) || rollFind(id); // Hollis's story may be waiting on this one (systems/knight.js)
          G.save.gold -= fee; Inv.remove(id, 1); Inv.give(find, 1, true); log[find] = (log[find] || 0) + 1; Events.emit('stats'); Audio.sfx('coin'); Events.emit('appraise', { item: find, rarity: ITEMS[find].rarity });
          st.reveal = { id: find, from: id, done: false }; st.refresh();
          setTimeout(() => {
            st.reveal.done = true; if (this.cur !== st) return;
            Audio.sfx(['rare', 'legendary'].includes(ITEMS[find].rarity) ? 'levelup' : 'pickup');
            st.say(ITEMS[find].quest ? QUEST : VERDICT[ITEMS[find].rarity]); st.refresh();
          }, 1500);
        }, G.save.gold < fee || full));
      }
      this.goldFoot(st, tip('The fee is the same, whatever it turns out to be.'));
    } });
    if (tab) { st.tab = tab; st.refresh(); }
  }
  // The ledger: every find there is, as tiles in the colour of its grade; the ones not found yet are blank. Point
  // at a tile (or tap it) to read it.
  ledger(st, log) {
    const found = FINDS.filter((id) => log[id]).length;
    st.body.appendChild(el('div', 'progress', `<span>Found <b>${found}</b> of ${FINDS.length}</span><div class="bar xp"><i style="transform:scaleX(${found / FINDS.length})"></i></div>`));
    const wrap = el('div', 'ledger-wrap'), g = el('div', 'grid ledger'), info = el('div', 'ledger-info');
    const show = (id) => {
      const it = ITEMS[id], n = log[id] || 0, ra = RARITY[it.rarity];
      info.style.setProperty('--rc', ra.color);
      info.innerHTML = n ? `<div class="grade">${esc(ra.name)}</div><div class="t1">${esc(it.name)} <span class="n">×${n}</span></div>${facts(itemBonus(id))}${flav(it.desc)}`
        : `<div class="grade">${esc(ra.name)}</div><div class="t1">? ? ?</div><div class="t2">Not found yet.</div>`;
    };
    for (const id of FINDS) {
      const n = log[id] || 0, d = el('div', 'slot' + (n ? '' : ' unk'), n ? `${iconImg(id, ITEMS[id].name)}<span class="n">${n}</span>` : '');
      d.style.setProperty('--rc', RARITY[ITEMS[id].rarity].color);
      d.addEventListener('mouseenter', () => { if (!G.touch) show(id); });
      d.addEventListener('click', () => { for (const c of g.children) c.classList.toggle('sel', c === d); show(id); Audio.sfx('ui_move'); });
      g.appendChild(d);
    }
    wrap.append(g, info); st.body.appendChild(wrap);
    show(FINDS.find((id) => log[id]) || FINDS[0]);
    this.goldFoot(st, tip(G.touch ? 'Tap a tile to read it.' : 'Point at a tile to read it.'));
  }

  // ---------- Salvage Yard ----------
  salvage() {
    const chips = (o) => Object.entries(o).map(([k, n]) => `<span class="req ok" title="${esc(ITEMS[k].name)}">${iconImg(k)}×${n}</span>`).join('');
    this.openPanel({ title: 'Salvage Yard', sub: 'Break gear down into materials.', render: (st) => {
      const list = G.save.inv.filter((q) => isEquipment(ITEMS[q.id].type) && ITEMS[q.id].price > 0 && !Forge.lastBlade(q.id));
      if (!list.length) this.empty(st, 'No gear in your bag to break down. What you wear is left alone.');
      for (const q of list) {
        const it = ITEMS[q.id], out = salvageYield(q.id);
        st.body.appendChild(this.row(itemMain(q.id, { n: q.n, after: facts('<span class="lbl">Gives</span>', chips(out)), desc: false }), 'Dismantle', () => {
          Inv.remove(q.id, 1); for (const [k, n] of Object.entries(out)) Inv.give(k, n, true);
          skillXP('crafting', 2); Audio.sfx('trade_salvage'); Events.emit('toast', { text: `${it.name} dismantled`, kind: 'item' }); st.refresh();
        }));
      }
      st.foot.innerHTML = `<span class="tips">${tip('<span class="warn">Cannot be undone.</span>')}${tip('Gear you wear is never listed.')}</span>`;
    } });
  }

  // ---------- Hall of Records (bestiary) ----------
  // What the Bureau knows about each creature, filled in by your own kills: the name at one, its measure at three,
  // what it carries at eight.
  bestiary() {
    const kills = G.save.kills || {}, kinds = Object.entries(ENEMIES).filter(([, c]) => !c.training), known = kinds.filter(([k]) => kills[k]).length;
    this.openPanel({ title: 'Hall of Records', sub: `The Bureau's bestiary. ${known} of ${kinds.length} creatures recorded.`, render: (st) => {
      for (const [k, c] of kinds) {
        const n = kills[k] || 0;
        const measured = n >= 3 || (c.boss && n > 0); // The Warden only falls once.
        const carries = !c.remnant && (n >= 8 || (c.boss && n > 0));
        const drops = carries ? [...new Set(c.drops.map(([id]) => id))] : [];
        let info;
        if (c.remnant) info = n ? `<div class="t2">Laid to rest.</div>${flav(c.remnant)}` : '<div class="t2">No record.</div>';
        else info = (measured ? facts(fact(`HP ${c.hp}`, 'good'), fact(`ATK ${c.atk}`, 'stat'), fact(`DEF ${c.def}`, 'stat')) : `<div class="t2">${n ? 'Slay 3 to take its measure.' : 'No record. Slay one to open its page.'}</div>`)
          + (carries ? facts('<span class="lbl">Carries</span>', drops.length ? drops.map((id) => `<span class="req" title="${esc(ITEMS[id].name)}">${iconImg(id)}${esc(ITEMS[id].name)}</span>`).join('') : fact('Nothing', 'dim')) : n >= 3 ? '<div class="t2">Slay 8 to learn what it carries.</div>' : '');
        const row = this.row(`<div class="main"><div class="t1">${n ? esc(c.name) : '? ? ?'}${n ? ` <span class="n">×${fmt(n)}</span>` : ''}</div>${info}</div>`);
        const icon = document.createElement('canvas'); icon.width = icon.height = 96; icon.className = 'beast';
        if (n) {
          const { canvas, frames } = monsterSheet(k), w = canvas.width / frames, h = canvas.height, scale = 96 / Math.max(w, h);
          icon.getContext('2d').drawImage(canvas, 0, 0, w, h, (96 - w * scale) / 2, (96 - h * scale) / 2, w * scale, h * scale);
        } else row.classList.add('dimrow');
        row.prepend(icon); st.body.appendChild(row);
      }
      st.foot.innerHTML = `<span class="tips">${tip('Records come from your own kills.')}</span>`;
    } });
  }

  // ---------- Fishing minigame ----------
  startFishing(difficulty, cb) {
    const wrap = el('div', 'fish frame'); this.root.appendChild(wrap);
    const need = difficulty > 1.3 ? 3 : 2;
    this.fishing = { wrap, cb, phase: 'wait', t: 0, waitT: 0.8 + Math.random() * 1.8, hits: 0, need, difficulty, pos: 0, dir: 1, zone: null };
    wrap.innerHTML = '<div class="ft">Waiting for a bite…</div><div class="pips">~ ~ ~</div>';
  }
  // The same bar without the wait, for work done to a count (the bellows at the forge): `rounds` marks, each hit
  // or missed; the callback gets how many were hit. Esc counts what is left as missed.
  startTiming({ title, hint, rounds = 3, difficulty = 1, sound = 'pickup' }, cb) {
    const wrap = el('div', 'fish frame'); this.root.appendChild(wrap);
    this.fishing = { wrap, cb: () => {}, done: cb, timing: true, sound, phase: 'reel', t: 0, hits: 0, miss: 0, need: rounds, difficulty, pos: 0, dir: 1, zone: null };
    this.newZone();
    wrap.innerHTML = `<div class="ft">${esc(title)} <span class="t2">(${G.touch ? 'tap' : 'E / Space'} ${esc(hint)})</span></div><div class="track"><div class="zone"></div><div class="mk"></div></div><div class="pips"></div>`;
  }
  timingEnd() { const f = this.fishing; if (!f) return; this.fishing = null; f.wrap.remove(); Input.clear(); f.done(f.hits); }
  fishPress() {
    const f = this.fishing; if (!f) return;
    if (f.timing) { // a mark hit or missed; the heat goes on to its count
      const hit = f.pos >= f.zone[0] && f.pos <= f.zone[0] + f.zone[1];
      if (hit) { f.hits++; Audio.sfx(f.sound); G.shake = 0.12; } else { f.miss++; Audio.sfx('ui_error'); }
      if (f.hits + f.miss >= f.need) return this.timingEnd();
      f.t = 0; this.newZone(); return;
    }
    if (f.phase === 'wait') { Audio.sfx('ui_error'); this.fishEnd(false); return; }
    if (f.phase !== 'reel') return;
    const inZone = f.pos >= f.zone[0] && f.pos <= f.zone[0] + f.zone[1];
    if (inZone) { f.hits++; if (f.hits >= f.need) return this.fishEnd(true); Audio.sfx('trade_reel'); this.newZone(); }
    else { Audio.sfx('ui_error'); this.fishEnd(false); }
  }
  newZone() { const f = this.fishing, w = Math.max(0.1, 0.26 / f.difficulty); f.zone = [0.05 + Math.random() * (0.9 - w), w]; }
  fishEnd(ok) {
    const f = this.fishing; if (!f) return; this.fishing = null; f.wrap.remove(); Input.clear(); f.cb(ok);
  }
  update(dt) {
    const f = this.fishing; if (!f) return;
    f.t += dt;
    if (f.phase === 'wait' && f.t > f.waitT) { f.phase = 'bite'; f.t = 0; f.wrap.innerHTML = '<div class="bang">!</div>'; Audio.sfx('trade_bite'); }
    else if (f.phase === 'bite' && f.t > 0.45) {
      f.phase = 'reel'; f.t = 0; this.newZone();
      f.wrap.innerHTML = `<div class="ft">Reel it in! <span class="t2">(${G.touch ? 'tap' : 'E / Space'} when the line is in the green)</span></div><div class="track"><div class="zone"></div><div class="mk"></div></div><div class="pips"></div>`;
    } else if (f.phase === 'reel') {
      f.pos += f.dir * dt * (0.75 + f.difficulty * 0.55); if (f.pos > 1) { f.pos = 1; f.dir = -1; } if (f.pos < 0) { f.pos = 0; f.dir = 1; }
      const z = f.wrap.querySelector('.zone'), m = f.wrap.querySelector('.mk');
      z.style.left = f.zone[0] * 100 + '%'; z.style.width = f.zone[1] * 100 + '%'; m.style.left = f.pos * 100 + '%';
      f.wrap.querySelector('.pips').textContent = f.timing ? '◆'.repeat(f.hits) + '✕'.repeat(f.miss) + '◇'.repeat(f.need - f.hits - f.miss) : '◆'.repeat(f.hits) + '◇'.repeat(f.need - f.hits);
      if (f.timing) { if (f.t > 6) { f.miss++; Audio.sfx('ui_error'); f.t = 0; if (f.hits + f.miss >= f.need) return this.timingEnd(); this.newZone(); } }
      else if (f.t > 7) { Audio.sfx('ui_error'); this.fishEnd(false); }
    }
  }

  onKey(e) {
    if (this.fishing) { if (['KeyE', 'Space', 'Enter', 'KeyJ'].includes(e.code)) this.fishPress(); else if (e.code === 'Escape') { if (this.fishing.timing) this.timingEnd(); else { Audio.sfx('ui_back'); this.fishEnd(false); } } return; }
    if (this.cur && (e.code === 'Escape' || e.code === 'Tab')) { e.preventDefault(); this.close(); }
  }
}

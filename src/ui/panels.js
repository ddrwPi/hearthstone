// Modal panels: shops, crafting/cooking, homestead building, shipping, storage, bounties, item picker, Assay, fishing.
import { G, Events } from '../core/state.js';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { ITEMS, RECIPES, SHOPS, RARITY, RELICS, FINDS, rollFind, salvageYield, worth, shopPrice, shopPays } from '../data/items.js';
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
import { el, esc, iconImg, skillIcon, fmt, portraitURL } from './dom.js';

const CHEST_SLOTS = 60;
const STUDY_SFX = {
  swordplay: 'weapon_honed_sword', arcana: 'art_ember_bolt', endurance: 'player_hurt', athletics: 'player_dodge',
  foraging: 'trade_pickup', fishing: 'trade_reel', gardening: 'trade_plant', cooking: 'trade_cook', crafting: 'trade_craft', charm: 'trade_charm',
};
const sellable = (s) => ITEMS[s.id].type !== 'key' && (ITEMS[s.id].price || 0) > 0 && !Forge.lastBlade(s.id); // not your only forged blade (systems/forge.js)
const statLine = (it) => it.stats ? Object.entries(it.stats).map(([k, v]) => `${k.toUpperCase()} ${v > 0 ? '+' : ''}${v}`).join('  ') + (it.speed ? `  SPD +${it.speed * 100}%` : '') + (it.bond ? `  BOND +${it.bond * 100}%` : '') : '';
const useLine = (it) => it.use ? [it.use.hp && `HP +${it.use.hp}`, it.use.rp && `RP +${it.use.rp}`, it.use.buff?.atk && `ATK +${it.use.buff.atk}`, it.use.buff?.def && `DEF +${it.use.buff.def}`].filter(Boolean).join('  ') : '';
// What something costs: its materials, then its gold if it has any.
const costChips = (cost, gold) => reqChips(cost) + (gold ? `<span class="req ${G.save.gold >= gold ? 'ok' : 'no'}">${fmt(gold)}g</span>` : '');
const reqChips = (req) => Object.entries(req).map(([k, n]) => {
  const id = k.startsWith('#') ? Object.keys(ITEMS).find((i) => (ITEMS[i].tags || []).includes(k.slice(1))) : k;
  const have = Inv.count(k); const name = k.startsWith('#') ? `Any ${k.slice(1)}` : ITEMS[k].name;
  return `<span class="req ${have >= n ? 'ok' : 'no'}" title="${esc(name)}">${iconImg(id)}${have}/${n}</span>`;
}).join('');

export class Panels {
  constructor(root) {
    this.root = root; this.cur = null; this.fishing = null;
    // Keys are routed by ui.js.
    window.addEventListener('mousedown', (e) => { if (this.fishing && e.button === 0 && !Input.fromTouch()) this.fishPress(); }); // a tap is handled in touch.js
  }
  get open() { return !!this.cur || !!this.fishing; }

  openPanel({ title, sub = '', render, onClose, wide = false }) {
    this.close(true);
    const veil = el('div', 'veil'); const p = el('div', 'panel frame');
    if (wide) p.style.width = 'min(1080px, 96vw)';
    const x = el('button', 'x', '✕'); x.addEventListener('click', () => this.close());
    const h = el('h2', '', esc(title)); const s = el('div', 'sub', sub);
    const body = el('div', 'body'); const foot = el('div', 'foot');
    p.append(x, h, s, body, foot); veil.addEventListener('mousedown', (e) => { if (e.target === veil) this.close(); });
    this.root.append(veil, p);
    const st = { p, veil, body, foot, sub: s, onClose, tab: 0, sel: null, refresh: () => { const y = body.scrollTop; body.innerHTML = ''; foot.innerHTML = ''; render(st); body.scrollTop = y; } };
    this.cur = st; st.refresh(); Audio.sfx('ui_ok');
    return st;
  }
  close(silent = false) {
    if (!this.cur) return; const c = this.cur; this.cur = null;
    c.veil.remove(); c.p.remove(); Input.clear(); if (!silent) Audio.sfx('ui_back');
    c.onClose?.();
  }
  goldFoot(st, left = '') { st.foot.innerHTML = `<span>${left}</span><span class="goldtxt">${fmt(G.save.gold)}</span>`; }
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
    const face = shop.owner ? `<img class="pix" src="${portraitURL(shop.owner)}" style="width:28px;height:28px;vertical-align:-8px;margin-right:6px">` : '';
    const line = shop.keeper?.line || (id === 'forge' ? 'Steel for silver. Fair trade.' : id === 'apothecary' ? 'Careful with the green ones!' : 'Fresh stock, every morning!');
    this.openPanel({ title: shop.name, sub: `${face}${esc(owner.name)}: “${line}”`, render: (st) => {
      const work = { forge: 'Forge', apothecary: 'Still' }[id]; // what is made here with its owner (systems/forge.js)
      const tabs = [...(stock.length ? ['Buy', 'Sell'] : ['Sell']), ...(work ? [work] : [])]; // a dealer who only buys (Gaunt) has no Buy tab
      this.tabs(st, tabs);
      if (tabs[st.tab] === 'Forge') return this.forgeTab(st);
      if (tabs[st.tab] === 'Still') return this.stillTab(st);
      if (tabs[st.tab] === 'Buy') {
        for (const iid of stock) {
          const it = ITEMS[iid], price = shopPrice(iid, cut);
          st.body.appendChild(this.row(`<div class="ic">${iconImg(iid)}</div><div class="main"><div class="t1">${esc(it.name)}</div><div class="t2">${esc(it.desc)} <span class="statl">${statLine(it) || useLine(it)}</span></div></div><div class="price">${fmt(price)}g</div>`, 'Buy', (e) => {
            const n = e.shiftKey ? 5 : 1; let bought = 0;
            for (let i = 0; i < n && G.save.gold >= price; i++) { if (Inv.add(iid, 1) > 0) break; G.save.gold -= price; bought++; }
            Audio.sfx(bought ? 'coin' : 'ui_error'); if (bought) Events.emit('stats'); st.refresh();
          }, G.save.gold < price));
        }
        this.goldFoot(st, G.touch ? 'Hold Buy to buy 5' : 'Shift-click to buy 5');
      } else {
        const mine = G.save.inv.filter((q) => sellable(q) && (!shop.buys || shop.buys(q.id))); // a dealer buys only what he deals in
        const list = mine.filter((q) => Rank.maySell(q.id)), barred = mine.length > list.length; // and nothing your rank is not licensed to sell
        if (!list.length) st.body.appendChild(el('div', 'sub', shop.buys ? 'Nothing he wants.' : 'Nothing to sell.'));
        for (const s of list) {
          const it = ITEMS[s.id], price = shopPays(s.id, shop);
          st.body.appendChild(this.row(`<div class="ic">${iconImg(s.id)}</div><div class="main"><div class="t1">${esc(it.name)} <span class="t2">×${s.n}</span></div><div class="t2">${esc(it.desc)}</div></div><div class="price">${fmt(price)}g</div>`, 'Sell', (e) => {
            const n = e.shiftKey ? Inv.count(s.id) : 1; Inv.remove(s.id, n); G.save.gold += price * n; Audio.sfx('coin'); Events.emit('gold', price * n); shop.sold?.(G.save, s.id, n, price * n); st.refresh();
          }));
        }
        this.goldFoot(st, (barred ? RANK_TEXT.noSale + ' ' : '') + (shop.foot || 'Shops pay half. Your Shipping Bin pays full price overnight. ') + (G.touch ? 'Hold Sell to sell the stack.' : 'Shift-click sells the stack.'));
      }
    } });
  }

  // ---------- The forge and the still (HOOK_PLAN.md §7.4; systems/forge.js) ----------
  // A step is a row: what it is, what it asks, and what you still lack. Making it closes the shop and is done
  // with its owner (the bellows, the drip).
  stepRow(st, { title, sub, step, who, btn, go, done, note, item }) {
    const lacks = step ? Forge.lacks(step, who) : [], chips = step ? `${reqChips(step.req || {})}${step.gold ? `<span class="req ${G.save.gold >= step.gold ? 'ok' : 'no'}">${fmt(step.gold)}g</span>` : ''}` : '';
    const lack = lacks.length ? `<div class="t2"><span class="req no">Still wanted: ${esc(lacks.join(', '))}</span></div>` : '';
    const icon = item ? `<div class="ic">${iconImg(item)}</div>` : '';
    st.body.appendChild(this.row(`${icon}<div class="main"><div class="t1">${esc(title)} ${done ? '<span class="req ok">✓</span>' : ''}</div><div class="t2">${esc(sub)}</div>${step && !done ? `<div class="t2" style="margin-top:4px">${chips}</div>${lack}` : ''}${note ? `<div class="t2">${esc(note)}</div>` : ''}</div>`, done || !step ? null : btn, () => { this.close(true); go(); }, lacks.length > 0));
  }
  forgeTab(st) {
    const k = Forge.step(), cur = WEAPON_STEPS[k], next = Forge.nextBlade(), heat = Forge.heat(cur.id);
    st.body.appendChild(el('div', 'section-t', 'Your blade'));
    this.stepRow(st, { item: cur.id, title: ITEMS[cur.id].name, sub: `ATK ${ITEMS[cur.id].stats.atk}${heat ? ` +${heat} from its heat` : ''}. Step ${k + 1} of ${WEAPON_STEPS.length}.`, done: true });
    if (Forge.step() >= 2 && heat < 2) st.body.appendChild(this.row(`<div class="main"><div class="t1">Put it through the fire again</div><div class="t2">A cleaner heat adds up to +2 ATK. ${reqChips(REHEAT)}</div></div>`, 'Reheat', () => { this.close(true); Forge.reheat(); }, !Forge.canReheat()));
    if (next) this.stepRow(st, { item: next.id, title: `→ ${ITEMS[next.id].name}`, sub: next.req ? `ATK ${ITEMS[next.id].stats.atk}. ${next.from}` : next.how, step: next.req ? next : null, who: 'garrick', btn: 'Forge', go: () => Forge.forgeBlade() });
    else st.body.appendChild(el('div', 'sub', 'Garrick has nothing better to make you. Yet.'));
    st.body.appendChild(el('div', 'section-t', 'Tools'));
    for (const [kind, def] of Object.entries(TOOL_STEPS)) {
      const have = Forge.tool(kind), t = Forge.nextTool(kind);
      if (have) this.stepRow(st, { title: def.steps[have - 1].name, sub: def.steps[have - 1].what, done: true });
      if (t) this.stepRow(st, { title: `→ ${t.name}`, sub: t.what, step: t, who: 'garrick', btn: 'Make', go: () => Forge.makeTool(kind) });
    }
    this.goldFoot(st, 'You work the bellows. A blade keeps the heat you gave it.');
  }
  stillTab(st) {
    const n = Forge.still(), next = Forge.nextTonic();
    st.body.appendChild(el('div', 'section-t', 'What the still has taught you'));
    if (!n) st.body.appendChild(el('div', 'sub', 'Nothing yet. A run made with Lio teaches a tonic: she stocks it after, and you can brew it at your own Workbench.'));
    for (const t of STILL_STEPS.slice(0, n)) this.stepRow(st, { item: t.id, title: ITEMS[t.id].name, sub: ITEMS[t.id].desc, done: true });
    if (next) this.stepRow(st, { item: next.id, title: `→ ${ITEMS[next.id].name}`, sub: `${ITEMS[next.id].desc} ${next.from}`, step: next, who: 'lio', btn: 'Make a run', go: () => Forge.brew() });
    this.goldFoot(st, 'You watch the drip. A clean run fills more bottles.');
  }

  // ---------- Crafting / Cooking ----------
  craft(kind, sub) { // `sub`: the line under the title, when the caller has something to say (the hearth describes its fire)
    const skill = kind === 'cook' ? 'cooking' : 'crafting';
    this.openPanel({ title: kind === 'cook' ? 'The Hearth' : 'Workbench', sub: sub || (kind === 'cook' ? 'Meals heal more as your Cooking skill grows.' : 'Forge gear and brew medicine from what you gather.'), render: (st) => {
      for (const r of RECIPES[kind]) {
        if (r.still && !Forge.knows(r.still)) continue; // a tonic not yet learned at Lio's still
        const it = ITEMS[r.out], ok = craftable(r);
        st.body.appendChild(this.row(`<div class="ic">${iconImg(r.out)}</div><div class="main"><div class="t1">${esc(it.name)} <span class="statl">${statLine(it) || useLine(it)}</span></div><div class="t2">${reqChips(r.req)}</div></div>`, kind === 'cook' ? 'Cook' : 'Make', () => {
          if (craft(r, skill)) { if (kind === 'cook') Events.emit('cook', { item: r.out }); Audio.sfx(kind === 'cook' ? 'trade_cook' : it.type === 'medicine' ? 'trade_brew' : 'trade_craft'); Events.emit('toast', { text: `${kind === 'cook' ? 'Cooked' : 'Crafted'}: ${it.name}`, kind: 'item' }); }
          st.refresh();
        }, !ok));
      }
      if (kind === 'craft' && G.save.home.level >= 1) { // room styles (data/rooms.js): made once, then chosen at the Home Board
        st.body.appendChild(el('div', 'section-t', 'For the house'));
        for (const [id, s] of Object.entries(STYLES)) {
          if (!s.cost) continue;
          const own = ownsStyle(G.save, id);
          st.body.appendChild(this.row(`<div class="main"><div class="t1">${esc(s.name)} ${own ? '<span class="req ok">✓ Made</span>' : ''}</div><div class="t2">${esc(s.desc)}</div>${own ? '' : `<div class="t2" style="margin-top:4px">${costChips(s.cost, s.gold)}</div>`}</div>`,
            own ? null : 'Make', () => { Base.makeStyle(id); st.refresh(); }, !Base.canAfford(s.cost, s.gold)));
        }
      }
      st.foot.innerHTML = `<span>${kind === 'cook' ? 'Cooking' : 'Crafting'} Lv ${G.save.skills[skill].lv}</span><span>${kind === 'craft' ? `<span class="goldtxt">${fmt(G.save.gold)}</span>` : ''}</span>`;
    } });
  }

  // ---------- Home Board ----------
  build() {
    this.openPanel({ title: 'Home Board', sub: 'Raise your homestead. A stronger home means a stronger Hearth.', render: (st) => {
      const h = G.save.home, cur = HOUSE_LEVELS[h.level], next = HOUSE_LEVELS[h.level + 1], roofWaits = Story1.roofWaits(); // Chapter 1: the roof goes up on its day, with the neighbours
      this.tabs(st, ['Homestead', 'Rooms']);
      if (st.tab === 1) return this.rooms(st);
      st.body.appendChild(el('div', 'section-t', 'House'));
      st.body.appendChild(el('div', 'row', `<div class="main"><div class="t1">${esc(cur.name)}</div><div class="t2">Current · ${esc(cur.desc)}</div></div>`));
      if (next) st.body.appendChild(this.row(`<div class="main"><div class="t1">→ ${esc(next.name)}</div><div class="t2">${esc(next.desc)}</div><div class="t2" style="margin-top:4px">${reqChips(next.cost)}${next.gold ? `<span class="req ${G.save.gold >= next.gold ? 'ok' : 'no'}">${fmt(next.gold)}g</span>` : ''}</div></div>`, 'Build', () => { if (Story1.roofIsScene()) { this.close(true); return Story1.raise(); } Base.upgradeHouse(); st.refresh(); }, !Base.canAfford(next.cost, next.gold) || !!roofWaits));
      if (roofWaits) st.body.appendChild(el('div', 'sub', esc(roofWaits)));
      st.body.appendChild(el('div', 'section-t', 'Facilities'));
      for (const [id, f] of Object.entries(FACILITIES)) {
        const built = h.built[id], locked = h.level < f.req;
        const r = this.row(`<div class="main"><div class="t1">${esc(f.name)} ${built ? '<span class="req ok">✓ Built</span>' : ''}</div><div class="t2">${esc(f.desc)}</div>${built ? '' : `<div class="t2" style="margin-top:4px">${locked ? `<span class="req no">Requires ${HOUSE_LEVELS[f.req].name}</span>` : reqChips(f.cost) + (f.gold ? `<span class="req ${G.save.gold >= f.gold ? 'ok' : 'no'}">${fmt(f.gold)}g</span>` : '')}</div>`}</div>`,
          built ? null : 'Build', () => { Base.build(id); st.refresh(); }, locked || !Base.canAfford(f.cost, f.gold));
        st.body.appendChild(r);
      }
      this.goldFoot(st, `Garden beds: ${Base.bedCount()}`);
    } });
  }

  // The Rooms tab: the styles the rooms can be done in (data/rooms.js). You switch between the ones you own; the
  // others say what the Workbench wants for them.
  rooms(st) {
    const h = G.save.home, mended = h.level >= 1;
    st.body.appendChild(el('div', 'section-t', 'Room styles'));
    if (!mended) st.body.appendChild(el('div', 'sub', 'Four broken walls take no style. Mend the house first.'));
    for (const [id, s] of Object.entries(STYLES)) {
      const own = ownsStyle(G.save, id), on = mended && h.style === id;
      const note = on ? '<span class="req ok">✓ In use</span>' : own ? '' : '<span class="req no">Not made</span>';
      const how = own ? '' : `<div class="t2" style="margin-top:4px">${h.built.workbench ? 'Workbench' : 'Needs a Workbench'} · ${costChips(s.cost, s.gold)}</div>`;
      st.body.appendChild(this.row(`<div class="main"><div class="t1">${esc(s.name)} ${note}</div><div class="t2">${esc(s.desc)}</div>${how}</div>`,
        mended && own && !on ? 'Use' : null, () => { Base.setStyle(id); st.refresh(); }));
    }
    this.goldFoot(st, 'A style does every room in the house: floor, walls, rug and hanging.');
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
    this.openPanel({ title: 'Shipping Bin', sub: 'Items left here are sold while you sleep, for what they are worth. A shop pays half, at once.', render: (st) => {
      const bin = G.save.home.shipping; const cols = el('div', 'cols');
      const left = el('div'), right = el('div');
      left.appendChild(el('div', 'section-t', G.touch ? 'Your bag (tap to ship 1 · hold: all)' : 'Your bag (click to ship 1 · shift: all)'));
      const barred = G.save.inv.some((q) => sellable(q) && !Rank.maySell(q.id));
      for (const s of G.save.inv.filter((q) => sellable(q) && Rank.maySell(q.id))) left.appendChild(this.row(`<div class="ic">${iconImg(s.id)}</div><div class="main"><div class="t1">${esc(ITEMS[s.id].name)} <span class="t2">×${s.n}</span></div></div><div class="price">${worth(s.id)}g</div>`, '→', (e) => {
        this.putStack(bin, s.id, e.shiftKey ? Inv.count(s.id) : 1); st.refresh();
      }));
      right.appendChild(el('div', 'section-t', `In the bin (${G.touch ? 'tap' : 'click'} to take back)`));
      let total = 0;
      for (const b of bin) { total += worth(b.id) * b.n; right.appendChild(this.row(`<div class="ic">${iconImg(b.id)}</div><div class="main"><div class="t1">${esc(ITEMS[b.id].name)} <span class="t2">×${b.n}</span></div></div><div class="price">${fmt(worth(b.id) * b.n)}g</div>`, '←', () => { this.takeStack(bin, b); st.refresh(); })); }
      cols.append(left, right); st.body.appendChild(cols);
      this.goldFoot(st, `${barred ? RANK_TEXT.noSale + ' ' : ''}Tonight's earnings: <span class="goldtxt">${fmt(total)}</span>`);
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
    this.openPanel({ title: 'Bureau Bounty Board', sub: `Contracts are posted by column. Rank ${s.rank} may take work from ${top === 'F' ? 'the F column' : `columns F to ${top}`}. New notices every morning. (Day ${s.time.day})`, render: (st) => {
      this.tabs(st, ['Contracts', WORKS_TEXT.tab]);
      if (st.tab === 1) return this.works(st);
      const cols = [...new Set(s.bounty.list.map((b) => b.rank || 'F'))].sort((a, b) => RANKS.indexOf(a) - RANKS.indexOf(b));
      for (const col of cols) {
        const mine = Rank.holds(col);
        st.body.appendChild(el('div', 'section-t', `<span style="color:${RANK_COLORS[col]}">${col} column</span>${mine ? '' : ` · Rank ${col} and above`}`));
        for (const b of s.bounty.list.filter((x) => (x.rank || 'F') === col)) {
          const open = Quests.bountyOpen(b), who = b.to ? Errands.names(b.to) : null;
          const have = b.type === 'deliver' ? (b.target.startsWith('#') ? s.inv.filter((q) => ITEMS[q.id]?.type === 'fish').reduce((n, q) => n + q.n, 0) : Inv.count(b.target)) : b.prog || 0;
          let btn = null, dis = false, status = '';
          if (!open) status = '';
          else if (b.failed) status = `<span class="req no">✕ Lost${b.failed === 'dry' ? ': a draught taken' : ': after dark'}</span>`;
          else if (b.claimed) status = '<span class="req ok">✓ Cleared</span>';
          else if (!b.taken && b.by && G.save.time.min / 60 >= b.by) status = `<span class="req no">${CONTRACT_TEXT.tooLate}</span>`; // a "before dark" notice after dark
          else if (!b.taken) btn = 'Accept';
          else if (b.to) status = `<span class="req ${have >= b.count ? 'ok' : 'no'}">${Math.min(have, b.count)}/${b.count} · take to ${esc(who)}</span>`;
          else { btn = 'Claim'; dis = !b.done; status = `<span class="req ${b.done ? 'ok' : 'no'}">${Math.min(have, b.count)}/${b.count}</span>`; }
          const terms = [b.open && !mine ? '<span class="req ok">Open to any rank this week</span>' : '', b.by ? `<span class="req">Before ${b.by > 12 ? b.by - 12 : b.by} PM</span>` : '', b.dry ? '<span class="req">No draughts</span>' : '', b.named ? '<span class="req">Named</span>' : ''].join('');
          const icon = b.type === 'deliver' ? (b.target.startsWith('#') ? 'minnow' : b.target) : b.type === 'gate_clear' ? 'relic' : 'hound_fang';
          const r = this.row(`<div class="ic">${iconImg(icon)}</div><div class="main"><div class="t1">${esc(b.text)} ${status}</div>${b.why ? `<div class="t2">${esc(b.why)}</div>` : ''}<div class="t2">${terms}Pays <span class="goldtxt">${b.gold}</span> · ${b.xp} XP · +2 Hearth Power${b.open && !mine ? ' · an upset' : ''}</div></div>`, btn, () => {
            if (!b.taken) { b.taken = true; Audio.sfx('ui_ok'); Errands.accepted(b); } else Quests.claimBounty(b);
            st.refresh();
          }, dis);
          if (!open) r.style.opacity = '0.45';
          st.body.appendChild(r);
        }
      }
      this.goldFoot(st, 'A contract counts only after you accept it, and only today. A finished hunt is paid in the morning if you forget to claim it. A delivery is paid by the person it is for.');
    } });
  }

  // The board's second tab: town works, paid once, and the Hearth Fund, paid for ever (data/works.js).
  works(st) {
    const s = G.save, open = Works.open(), bill = (cost) => { const { gold = 0, ...mats } = cost; return `${reqChips(mats)}<span class="req ${s.gold >= gold ? 'ok' : 'no'}">${fmt(gold)}g</span>`; };
    st.body.appendChild(el('div', 'sub', esc(open ? WORKS_TEXT.sub : WORKS_TEXT.notYet(WORKS_RANK))));
    st.body.appendChild(el('div', 'section-t', WORKS_TEXT.worksHead));
    for (const [id, w] of Object.entries(WORKS)) {
      const done = Works.has(id);
      st.body.appendChild(this.row(`<div class="main"><div class="t1">${esc(w.name)} ${done ? `<span class="req ok">✓ ${WORKS_TEXT.done}</span>` : ''}</div><div class="t2">${esc(w.what)} +${w.power} Hearth Power.</div>${done ? '' : `<div class="t2" style="margin-top:4px">${bill(w.cost)}</div>`}</div>`, done ? null : 'Pay', () => { Works.pay(id); st.refresh(); }, !open || !Works.affords(w.cost)));
    }
    st.body.appendChild(el('div', 'section-t', WORKS_TEXT.fundHead));
    const gold = Works.fundCost();
    st.body.appendChild(this.row(`<div class="main"><div class="t1">${esc(FUND.name)} <span class="t2">paid into ${s.works?.fund || 0} ${(s.works?.fund || 0) === 1 ? 'time' : 'times'}</span></div><div class="t2">${esc(FUND.what)} +${FUND.power} Hearth Power each time.</div><div class="t2" style="margin-top:4px">${bill({ gold })}</div></div>`, 'Pay', () => { Works.fund(); st.refresh(); }, !open || s.gold < gold));
    this.goldFoot(st, 'Each payment into the fund costs a little more than the last.');
  }

  // ---------- Today, and the calendar (HOOK_PLAN.md §7.2; systems/day.js) ----------
  // The card you wake to: what the morning holds, more than fits in a day.
  today() {
    const s = G.save, wx = { sun: 'Clear skies', cloud: 'Overcast', rain: 'Rain' }[s.time.weather];
    this.openPanel({ title: DAY_TEXT.title, sub: DAY_TEXT.sub(Time.weekday(), Time.season(), Time.dayOfSeason(), wx), render: (st) => {
      const card = Day.today();
      if (!card.length) st.body.appendChild(el('div', 'sub', DAY_TEXT.nothing));
      for (const sec of card) { st.body.appendChild(el('div', 'section-t', esc(sec.head))); for (const line of sec.lines) st.body.appendChild(el('div', 'row', `<div class="main"><div class="t1" style="font-size:15px">${esc(line)}</div></div>`)); }
      const b = el('button', 'btn ghost', DAY_TEXT.calendar); b.addEventListener('click', () => { this.close(true); this.calendar(); });
      st.foot.innerHTML = `<span>${G.touch ? 'Tap ✕ to begin the day.' : 'Esc to begin the day.'}</span>`; st.foot.appendChild(b);
    } });
  }
  calendar() {
    this.openPanel({ title: DAY_TEXT.calendar, sub: 'The next four weeks: festivals, birthdays of people you have met, the wagon, assay day, and what the story has promised.', render: (st) => {
      for (const d of Day.calendar(28)) {
        if (!d.items.length && !d.today) continue;
        const items = d.items.map((e) => `<span class="req ${e.kind === 'story' ? 'ok' : ''}" style="${e.kind === 'festival' && !e.held ? 'opacity:.55' : ''}">${esc(e.text)}</span>`).join('');
        st.body.appendChild(el('div', 'row', `<div class="main"><div class="t1" style="font-size:15px;${d.today ? 'color:#ffd27a' : ''}">${esc(d.label)}${d.today ? ' · today' : ''}</div><div class="t2">${items || 'Nothing dated.'}</div></div>`));
      }
      const b = el('button', 'btn ghost', DAY_TEXT.title); b.addEventListener('click', () => { this.close(true); this.today(); });
      st.foot.innerHTML = '<span>Pell keeps the board by the fountain. This is what is written on it.</span>'; st.foot.appendChild(b);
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
    this.openPanel({ title: promote ? 'Assay Crystal' : 'Registry Counter', sub: 'The Bureau ranks every Awakened by the letter the crystal gives. What you build is entered on a petition, proof by proof.', render: (st) => {
      const s = G.save, next = G.game.nextRank();
      rankPage(st.body);
      st.body.appendChild(el('div', 'section-t', 'Resonance breakdown'));
      const g = el('div', 'stat-grid'); g.style.gridTemplateColumns = 'repeat(3, 1fr)';
      for (const [k, v] of hearthBreakdown()) g.appendChild(el('div', '', `<span>${k}</span>${fmt(v)}`));
      st.body.appendChild(g);
      if (!promote) { st.foot.innerHTML = '<span>Re-assessment is taken at the crystal in the Mana Testing Chamber, down the stairs.</span>'; return; }
      const ok = G.game.canRankUp();
      const b = el('button', 'btn', 'Place your hand on the crystal'); b.disabled = !ok;
      b.addEventListener('click', () => { this.close(true); G.game.rankUp(); G.ui.dialogue.play([['narrator', 'The crystal drinks in the light of your Mark... and blazes.'], ['system', `Re-assessment complete. RANK ${G.save.rank}.`]]); });
      const waits = G.game.rankWaits();
      st.foot.innerHTML = `<span>${!s.flags.ch1_done ? 'Re-assessment is closed to unproven F-ranks. (Complete Chapter 1.)' : waits ? (waits === 3 ? 'Re-assessment is suspended while the High Assessor\'s fault stands against your record. (It lifts in Chapter 3, which is not written yet.)' : `The crystal will not read you higher yet. (Chapter ${waits}.)`) : ok ? 'The crystal hums. It is ready to read you again.' : next ? `The petition for Rank ${next} is not complete.` : ''}</span>`;
      st.foot.appendChild(b);
    } });
  }

  // ---------- Animal Shelter ----------
  // Adopt once, then choose freely which of your animals walks with you; the others stay at the shelter.
  shelter() {
    const FEE = 120;
    this.openPanel({ title: 'Animal Shelter', sub: 'The keeper: “They all want a home. Most of them want yours.”', render: (st) => {
      const pets = (G.save.pets ||= { owned: [], out: null });
      for (const [id, pet] of Object.entries(PETS)) {
        const mine = pets.owned.includes(id), out = pets.out === id;
        st.body.appendChild(this.row(`<div class="main"><div class="t1"${out ? ' style="color:#f0c860"' : ''}>${esc(pet.name)}${out ? ' (with you)' : mine ? ' (yours)' : ''}</div><div class="t2">${esc(pet.desc)}</div></div><div class="price">${mine ? '' : fmt(FEE) + 'g'}</div>`, out ? 'Leave here' : mine ? 'Take along' : 'Adopt', () => {
          if (!mine) { G.save.gold -= FEE; pets.owned.push(id); Audio.sfx('quest'); Events.emit('stats'); Events.emit('toast', { text: `${pet.name} adopted`, kind: 'quest' }); Events.emit('adopt', { pet: id }); } else Audio.sfx('ui_ok');
          G.game.setPet(out ? null : id); st.refresh();
        }, !mine && G.save.gold < FEE));
      }
      this.goldFoot(st, 'One animal walks with you at a time. They wait outside when you go indoors, except at home.');
    } });
  }

  // ---------- Ancient Sanctuary ----------
  // One blessing a day, kept until you sleep; and once a day you may sit among the stones to recover your RP.
  sanctuary() {
    this.openPanel({ title: 'Ancient Sanctuary', sub: 'The flame in the bowl does not flicker. One blessing a day; it stays with you until you sleep.', render: (st) => {
      const s = G.save, today = s.time.day, b = (s.blessing ||= {}), mine = blessing(), sat = b.sat === today;
      for (const [id, bl] of Object.entries(BLESSINGS)) {
        const held = mine === bl;
        st.body.appendChild(this.row(`<div class="main"><div class="t1"${held ? ' style="color:#f0c860"' : ''}>${esc(bl.name)}${held ? ' (with you today)' : ''}</div><div class="t2">${esc(bl.desc)}</div></div>`, held ? 'Received' : 'Receive', () => {
          Object.assign(b, { id, day: today }); const d = derived(); s.hp = Math.min(s.hp, d.maxHp); s.rp = Math.min(s.rp, d.maxRp);
          Audio.sfx('heal'); Events.emit('stats'); Events.emit('toast', { text: `${bl.name} received`, kind: 'skill' }); st.refresh();
        }, !!mine));
      }
      st.body.appendChild(this.row(`<div class="main"><div class="t1">Sit among the stones</div><div class="t2">${sat ? 'You have sat here already today.' : 'An hour passes. Your RP is restored in full.'}</div></div>`, 'Sit', () => {
        b.sat = today; s.time.min = Math.min(s.time.min + 60, DAY_END - 30); s.rp = derived().maxRp; Audio.sfx('heal'); Events.emit('stats'); st.refresh();
      }, sat));
      st.foot.innerHTML = `<span>${mine ? `Today: ${esc(mine.name)}. ${esc(mine.desc)}` : 'You carry no blessing today.'}</span>`;
    } });
  }

  // ---------- Arcane Library: study ----------
  // Once a day, two hours and a fee buy a block of experience in one skill. Both the fee and the gain grow with the skill.
  study() {
    this.openPanel({ title: 'Arcane Library', sub: 'The reading desk. Two hours with the right book, once a day.', render: (st) => {
      st.body.classList.add('study');
      const s = G.save, done = s.studied === s.time.day, late = s.time.min + 120 > DAY_END - 30;
      for (const [key, def] of Object.entries(SKILLS)) {
        const sk = s.skills[key], fee = 40 + sk.lv * 20, gain = 14 + sk.lv * 6;
        st.body.appendChild(this.row(`<div class="ic skill-tile">${skillIcon(key)}</div><div class="main"><div class="t1">${esc(def.name)} <span class="t2">Lv ${sk.lv} · ${sk.xp}/${skillXpToNext(sk.lv)}</span></div><div class="t2">${esc(def.desc)} Study gives ${gain} experience.</div></div><div class="price">${fmt(fee)}g</div>`, 'Study', () => {
          s.gold -= fee; s.studied = s.time.day; s.time.min += 120; skillXP(key, gain);
          Audio.sfx(STUDY_SFX[key] || 'ui_ok', { volume: 0.3 }); Events.emit('stats'); Events.emit('toast', { text: `Two hours on ${def.name}. +${gain} experience.`, kind: 'skill', skill: key }); st.refresh();
        }, done || late || s.gold < fee));
      }
      this.goldFoot(st, done ? 'You have studied today. The librarian will not have you wearing out the chairs.' : late ? 'Too late in the day to start a book.' : 'One skill a day.');
    } });
  }

  // ---------- Gate Board ----------
  // What the wardens know about each gate: who may enter, what is inside, what the chest holds, and where it stands today.
  gateBoard() {
    this.openPanel({ title: 'Gate Board', sub: 'Posted by the chamber wardens. One clearance a day for each gate.', render: (st) => {
      const rec = Gates.record();
      for (const [id, t] of Object.entries(GATE_TIERS)) {
        const state = Gates.state(id), foes = Object.entries(Gates.foes(t)).map(([k, n]) => `${n} ${ENEMIES[k].name}`).join(', ');
        const chest = [`${t.gold} gold`, ...Object.entries(t.loot).map(([k, n]) => `${n} ${ITEMS[k].name}`)].join(', ');
        const status = { open: 'Open', closed: 'Cleared today', locked: `Rank ${t.rank} and above` }[state];
        st.body.appendChild(this.row(`<div class="ic" style="font:700 20px/32px serif;text-align:center;color:${RANK_COLORS[t.rank]}">${t.rank}</div><div class="main"><div class="t1" style="color:${RANK_COLORS[t.rank]}">${esc(t.name)}</div><div class="t2">Sighted: ${esc(foes)}, from level ${t.lvl}. Guardian: ${esc(ENEMIES[t.boss[0]].name)}, level ${t.boss[1]}.</div><div class="t2">Chest: ${esc(chest)}.${rec.clears[id] ? ` Cleared ${rec.clears[id]} ${rec.clears[id] > 1 ? 'times' : 'time'}.` : ''}</div>${Runs.best(id) ? `<div class="t2">${GRADE_TEXT.best(Runs.best(id))}. In the margin, in Sable's hand: “${esc(GRADE_LINES[Runs.best(id)])}”</div>` : ''}</div><div class="price" style="color:${state === 'open' ? '#8ad08a' : '#9a9a9a'}">${status}</div>`));
      }
      st.foot.innerHTML = `<span>You are Rank ${G.save.rank}. Fall inside a gate and you wake in the Hospital.</span>`;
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
    this.openPanel({ title: 'The Roll of Ascendants', sub: `Seven tiers cut into the stone, F at the foot and S beneath the carved flame. Your name is in the ${s.rank} tier, ${place === of ? 'the last' : `number ${place}`} of ${of} cut here. Hearth Power ${hearthPower()}${need ? `; the petition for the ${next} tier stands at ${got} of ${need} proofs` : ''}.`, render: (st) => {
      for (const r of names) {
        const you = r.kind === 'you', team = TEAM[r.id] && Team.joined(r.id);
        const embers = team ? Team.embers(r.id) : 0;
        const state = team ? (Team.resting(r.id) ? 'resting' : Team.tired(r.id) ? 'tired' : '') : '';
        const marks = team ? `<span style="color:#ff9a3c;letter-spacing:2px" title="Steadiness">${'●'.repeat(embers)}<span style="opacity:.25">${'●'.repeat(5 - embers)}</span></span>${state ? ` <i>${state}</i>` : ''}` : '';
        const kind = you ? 'You' : team ? 'Fights beside you' : r.kind === 'visitor' ? 'Visiting' : RIVAL_RUNS[r.id] ? 'Runs the gates' : 'Ascendant';
        st.body.appendChild(this.row(`<div class="ic" style="font:700 20px/32px serif;text-align:center;color:${RANK_COLORS[r.rank]}">${r.rank}</div><div class="main"><div class="t1"${you ? ' style="color:#ffd27a"' : ''}>${esc(r.name)}</div><div class="t2">${kind}${marks ? ' · ' + marks : ''}</div></div>`));
      }
      // Some mornings a rival has been through a gate before breakfast (data/team.js RIVAL_RUNS).
      const day = s.time.day, early = Object.entries(RIVAL_RUNS).filter(([id], k) => ((day * 7 + k * 13) % 100) / 100 < RIVAL_RUNS[id]).map(([id]) => ROLL.find((r) => r.id === id)).filter((r) => r && shown(r));
      st.foot.innerHTML = `<span>${early.length ? `This morning ${esc(early[0].name)} cleared a gate before breakfast.` : 'Crystals do not move, the Bureau says. Yours did.'}</span>`;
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
    const st = this.openPanel({ title: 'Three Embers', sub: 'The dealer: “Three dice. Keep what you like and roll the rest once. High total takes it, three of a kind beats any total, and a tie is mine.”',
      onClose: () => { if (st.phase === 'hold') resolve(st, true); },
      render: (st) => {
        const rec = Dice.record();
        if (!st.phase) {
          for (const stake of Dice.stakes) st.body.appendChild(this.row(`<div class="ic">${iconImg('gold')}</div><div class="main"><div class="t1">Stake ${stake} gold</div><div class="t2">Win and it comes back doubled.</div></div>`, 'Roll', () => {
            G.save.gold -= stake; Events.emit('stats'); Object.assign(st, { phase: 'hold', stake, mine: Dice.roll3(), hold: [false, false, false], rolled: false, settled: false, theirs: null });
            tumble(st); st.refresh();
          }, G.save.gold < stake));
          this.goldFoot(st, rec.played ? `Hands played ${rec.played}, won ${rec.won}. ${rec.net >= 0 ? 'Up' : 'Down'} ${fmt(Math.abs(rec.net))} gold at this table.` : 'You have not played here before.');
          return;
        }
        const showing = st.mine.map((v, i) => (st.busy && !st.hold[i] ? st.shown?.[i] ?? v : v));
        st.body.appendChild(line('Your dice', showing, (v, i) => die(v, st.hold[i], st.phase === 'hold' && !st.busy ? () => { st.hold[i] = !st.hold[i]; Audio.sfx('ui_move'); st.refresh(); } : null)));
        if (st.phase === 'hold') {
          st.body.appendChild(el('div', 'sub', st.busy ? 'The dice rattle across the felt…' : `Stake ${st.stake} gold. ${G.touch ? 'Tap' : 'Click'} a die to keep it, then roll the rest, or stand on all three.`));
          const again = el('button', 'btn', 'Roll the rest'), stand = el('button', 'btn', 'Stand');
          again.disabled = st.busy || st.hold.every(Boolean); stand.disabled = st.busy; stand.style.marginLeft = '10px';
          again.addEventListener('click', () => { st.mine = Dice.reroll(st.mine, st.hold); tumble(st, () => resolve(st)); st.refresh(); });
          stand.addEventListener('click', () => { resolve(st); st.refresh(); });
          st.foot.append(again, stand);
          return;
        }
        st.body.appendChild(line('The house', st.theirs, (v) => die(v, false, null)));
        st.body.appendChild(el('div', 'sub', st.win ? `You take it. ${st.stake * 2} gold slides back across the felt.` : Dice.score(st.mine) === Dice.score(st.theirs) ? `A tie, and ties are the house's. ${st.stake} gold stays on the table.` : `The house takes it. ${st.stake} gold stays on the table.`));
        const b = el('button', 'btn', 'Another hand'); b.addEventListener('click', () => { st.phase = null; Audio.sfx('ui_move'); st.refresh(); }); st.foot.appendChild(b);
      } });
  }

  // ---------- Appraisal Office ----------
  // Relics are handed over one at a time. The find goes into the bag at once (so closing the panel loses nothing);
  // the appraiser just takes a moment before saying what it is. The ledger lists every find there is to make.
  appraise(tab = 0) {
    const VERDICT = { common: 'Hm. No. I am sorry. Somebody will give you a few coins for it.', uncommon: 'Now, this is honest work. Worth keeping, or worth selling.', rare: 'Oh. Oh, that is good. Do not let the yard hands near this.', legendary: 'Sit down a moment. No, I mean it. Do you know what you have been carrying about in your bag?' };
    const st = this.openPanel({ title: 'Appraisal Office', sub: 'The appraiser: “Put it under the lamp. Let us see what you have really found.”', render: (st) => {
      this.tabs(st, ['Appraise', 'Ledger']);
      const log = (G.save.appraised ||= {});
      if (st.tab === 1) {
        st.body.appendChild(el('div', 'sub', `${FINDS.filter((id) => log[id]).length} of ${FINDS.length} finds identified.`));
        for (const id of FINDS) {
          const it = ITEMS[id], n = log[id] || 0, ra = RARITY[it.rarity];
          st.body.appendChild(this.row(`<div class="ic">${n ? iconImg(id) : ''}</div><div class="main"><div class="t1" style="color:${ra.color}">${n ? esc(it.name) : '? ? ?'}</div><div class="t2">${ra.name}${n ? `. ${esc(it.desc)} <span class="statl">${statLine(it)}</span>` : ''}</div></div><div class="price">${n ? `×${n}` : ''}</div>`));
        }
        return;
      }
      if (st.reveal) {
        const { id, done } = st.reveal, it = ITEMS[id], ra = RARITY[it.rarity];
        if (!done) { st.body.appendChild(el('div', 'sub', 'The appraiser turns it under the lamp, breathes on it, and reaches for the loupe…')); return; }
        st.body.appendChild(this.row(`<div class="ic">${iconImg(id)}</div><div class="main"><div class="t2" style="color:${ra.color};letter-spacing:.12em">${ra.name.toUpperCase()}</div><div class="t1" style="color:${ra.color}">${esc(it.name)}</div><div class="t2">${esc(it.desc)} <span class="statl">${statLine(it)}</span></div></div><div class="price">${it.quest ? '' : `${fmt(Math.floor(it.price / 2))}g`}</div>`));
        st.body.appendChild(el('div', 'sub', it.quest ? '“That is not for selling. Whoever this belonged to, somebody will want it back.”' : `“${VERDICT[it.rarity]}”`)); // a story's find (systems/knight.js)
        const b = el('button', 'btn', 'Hand over another'); b.addEventListener('click', () => { st.reveal = null; Audio.sfx('ui_move'); st.refresh(); }); st.foot.appendChild(b);
        return;
      }
      const have = Object.keys(RELICS).filter((id) => Inv.count(id));
      if (!have.length) st.body.appendChild(el('div', 'sub', 'You have nothing that needs identifying. Relics turn up on the creatures of the Whisperwood and the rift, and in the trial ring.'));
      for (const id of have) {
        const it = ITEMS[id], fee = RELICS[id].fee, full = G.save.inv.length >= MAX_SLOTS && Inv.count(id) > 1;
        st.body.appendChild(this.row(`<div class="ic">${iconImg(id)}</div><div class="main"><div class="t1">${esc(it.name)} <span class="t2">×${Inv.count(id)}</span></div><div class="t2">${full ? 'Your bag is full.' : esc(it.desc)}</div></div><div class="price">${fmt(fee)}g</div>`, 'Appraise', () => {
          const find = Knight.appraise(id) || rollFind(id); // Hollis's story may be waiting on this one (systems/knight.js)
          G.save.gold -= fee; Inv.remove(id, 1); Inv.give(find, 1, true); log[find] = (log[find] || 0) + 1; Events.emit('stats'); Audio.sfx('coin'); Events.emit('appraise', { item: find, rarity: ITEMS[find].rarity });
          st.reveal = { id: find, done: false }; st.refresh();
          setTimeout(() => { st.reveal.done = true; if (this.cur !== st) return; Audio.sfx(['rare', 'legendary'].includes(ITEMS[find].rarity) ? 'levelup' : 'pickup'); st.refresh(); }, 1500);
        }, G.save.gold < fee || full));
      }
      this.goldFoot(st, 'The fee is the same whatever it turns out to be.');
    } });
    if (tab) { st.tab = tab; st.refresh(); }
  }

  // ---------- Salvage Yard ----------
  salvage() {
    const chips = (o) => Object.entries(o).map(([k, n]) => `<span class="req ok" title="${esc(ITEMS[k].name)}">${iconImg(k)}×${n}</span>`).join('');
    this.openPanel({ title: 'Salvage Yard', sub: 'Chalked on the bench: “If it was made, it comes apart. Keep what is worth keeping.”', render: (st) => {
      const list = G.save.inv.filter((q) => ['weapon', 'armor', 'accessory'].includes(ITEMS[q.id].type) && ITEMS[q.id].price > 0 && !Forge.lastBlade(q.id));
      if (!list.length) st.body.appendChild(el('div', 'sub', 'There is no equipment in your bag to dismantle. What you are wearing is left alone.'));
      for (const q of list) {
        const it = ITEMS[q.id], out = salvageYield(q.id);
        st.body.appendChild(this.row(`<div class="ic">${iconImg(q.id)}</div><div class="main"><div class="t1"${it.rarity ? ` style="color:${RARITY[it.rarity].color}"` : ''}>${esc(it.name)} <span class="t2">×${q.n}</span></div><div class="t2"><span class="statl">${statLine(it)}</span> gives ${chips(out)}</div></div>`, 'Dismantle', () => {
          Inv.remove(q.id, 1); for (const [k, n] of Object.entries(out)) Inv.give(k, n, true);
          skillXP('crafting', 2); Audio.sfx('trade_salvage'); Events.emit('toast', { text: `${it.name} dismantled`, kind: 'item' }); st.refresh();
        }));
      }
      st.foot.innerHTML = '<span>Dismantling cannot be undone. Only what is in your bag is listed, never what you have equipped.</span>';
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
        const facts = c.remnant ? (n ? `Laid to rest. ${c.remnant}` : 'No record. Something walks the old roads that was something once.') : measured ? `Base HP ${c.hp} · ATK ${c.atk} · DEF ${c.def}.` : n ? 'Slay three to take its measure.' : 'No record. Slay one to open its page.';
        const drops = c.remnant ? '' : n >= 8 || (c.boss && n > 0) ? ` Carries: ${[...new Set(c.drops.map(([id]) => ITEMS[id].name))].join(', ') || 'nothing'}.` : n >= 3 ? ' Slay eight to learn what it carries.' : '';
        const row = this.row(`<div class="main"><div class="t1">${n ? esc(c.name) : '? ? ?'}</div><div class="t2">${facts}${esc(drops)}</div></div><div class="price">${n ? `×${fmt(n)}` : ''}</div>`);
        const icon = document.createElement('canvas'); icon.width = icon.height = 96; icon.style.width = '48px';
        if (n) {
          const { canvas, frames } = monsterSheet(k), w = canvas.width / frames, h = canvas.height, scale = 96 / Math.max(w, h);
          icon.getContext('2d').drawImage(canvas, 0, 0, w, h, (96 - w * scale) / 2, (96 - h * scale) / 2, w * scale, h * scale);
        }
        row.prepend(icon); st.body.appendChild(row);
      }
      st.foot.innerHTML = '<span>Records are written from your own kills.</span>';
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

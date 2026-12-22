// Stack-based inventory + equipment + item use.
import { G, Events } from '../core/state.js';
import { ITEMS } from '../data/items.js';
import { isEquipment } from '../data/equipment.js';
import { derived, skillXP, hasPerk } from './stats.js';

export const MAX_SLOTS = 36, STACK = 99;

const matches = (id, key) => key.startsWith('#') ? (ITEMS[id]?.tags || []).includes(key.slice(1)) : id === key;
const fitsSlot = (id, slot) => typeof id === 'string' && ITEMS[id]?.type === slot;

// The wardrobe uses the same stacking rules on a trial bag before committing.
function addTo(inv, id, n) {
  let left = n;
  for (const s of inv) if (s.id === id && s.n < STACK) { const k = Math.min(left, STACK - s.n); s.n += k; left -= k; if (!left) break; }
  const room = ITEMS[id].type === 'key' ? Infinity : MAX_SLOTS; // a key item always finds room
  while (left > 0 && inv.length < room) { const k = Math.min(left, STACK); inv.push({ id, n: k }); left -= k; }
  return left;
}
function takeFrom(inv, key, n) {
  let left = n;
  for (let i = inv.length - 1; i >= 0 && left > 0; i--) if (matches(inv[i].id, key)) { const k = Math.min(left, inv[i].n); inv[i].n -= k; left -= k; if (!inv[i].n) inv.splice(i, 1); }
  return n - left;
}
function reclaimLater() {
  if (G.save.aside?.length && !Inv.wait) { Inv.wait = true; setTimeout(() => { Inv.wait = false; Inv.reclaim(); }, 0); }
}

function equipmentChanged(slots) {
  const s = G.save, d = derived();
  s.hp = Math.min(s.hp, d.maxHp);
  s.rp = Math.min(s.rp, d.maxRp);
  for (const slot of slots) Events.emit('equip', slot);
  Events.emit('stats');
  return true;
}

export const Inv = {
  list() { return G.save.inv; },
  count(key) { return G.save.inv.reduce((a, s) => a + (matches(s.id, key) ? s.n : 0), 0); },
  add(id, n = 1, silent = false, quiet = false) {
    if (!ITEMS[id]) { console.warn('unknown item', id); return n; }
    const left = addTo(G.save.inv, id, n);
    if (n - left > 0) Events.emit('item_gained', { id, n: n - left, silent });
    if (left > 0 && !quiet) Events.emit('toast', { text: 'Bag is full!', kind: 'warn' });
    Events.emit('inv'); return left;
  },
  // Is there room for n of this? (A key item always has room.)
  fits(id, n = 1) {
    if (!ITEMS[id]) return false; if (ITEMS[id].type === 'key') return true;
    const inv = G.save.inv; let room = (MAX_SLOTS - inv.length) * STACK;
    for (const s of inv) if (s.id === id) room += STACK - s.n;
    return room >= n;
  },
  // Something earned, given or made: what the bag cannot hold is set aside (save.aside) and comes back by itself
  // when there is room, so a reward is never lost. What you pick up or gather uses add(): that waits for room.
  give(id, n = 1, silent = false) {
    const left = this.add(id, n, silent, true); if (left <= 0) return 0;
    const a = (G.save.aside ||= []), e = a.find((q) => q.id === id); if (e) e.n += left; else a.push({ id, n: left });
    Events.emit('toast', { text: `Bag is full. ${ITEMS[id].name}${left > 1 ? ' ×' + left : ''} is set aside until there is room.`, kind: 'warn' });
    return 0;
  },
  reclaim() {
    const a = G.save?.aside; if (!a?.length) return;
    for (const e of [...a]) { const left = this.add(e.id, e.n, true, true); if (left < e.n) Events.emit('toast', { text: `Back in your bag: ${ITEMS[e.id].name}${e.n - left > 1 ? ' ×' + (e.n - left) : ''}`, kind: 'item' }); e.n = left; if (!left) a.splice(a.indexOf(e), 1); }
  },
  remove(key, n = 1) {
    const removed = takeFrom(G.save.inv, key, n);
    reclaimLater();
    Events.emit('inv'); return removed;
  },
  hasAll(req) { return Object.entries(req).every(([k, n]) => this.count(k) >= n); },
  removeAll(req) { for (const [k, n] of Object.entries(req)) this.remove(k, n); },
  equip(id) {
    const slot = typeof id === 'string' && ITEMS[id]?.type;
    if (!isEquipment(slot) || this.count(id) < 1) return false;
    const prev = G.save.equip[slot];
    if (prev != null && !fitsSlot(prev, slot)) return false;
    this.remove(id, 1);
    if (prev) this.give(prev, 1, true);
    G.save.equip[slot] = id;
    return equipmentChanged([slot]);
  },
  unequip(slot) {
    if (!isEquipment(slot)) return false;
    const id = G.save.equip[slot];
    if (!fitsSlot(id, slot) || this.add(id, 1, true)) return false;
    G.save.equip[slot] = null;
    return equipmentChanged([slot]);
  },
  equipSet(choices) {
    if (!choices || typeof choices !== 'object' || Array.isArray(choices)) return false;
    const { equip, inv } = G.save, bag = inv.map((stack) => ({ ...stack }));
    const changes = [], returns = [];
    for (const [slot, id] of Object.entries(choices)) {
      if (!isEquipment(slot) || (id !== null && !fitsSlot(id, slot))) return false;
      const prev = equip[slot] ?? null;
      if (prev === id) continue;
      if (prev && !fitsSlot(prev, slot)) return false;
      if (id && takeFrom(bag, id, 1) !== 1) return false;
      if (prev) returns.push(prev);
      changes.push([slot, id]);
    }
    if (!changes.length) return true;
    // All newly worn pieces have freed their space, regardless of selection order.
    for (const id of returns) if (addTo(bag, id, 1)) return false;
    inv.splice(0, inv.length, ...bag);
    for (const [slot, id] of changes) equip[slot] = id;
    reclaimLater();
    for (const id of returns) Events.emit('item_gained', { id, n: 1, silent: true });
    Events.emit('inv');
    return equipmentChanged(changes.map(([slot]) => slot));
  },
  use(id) {
    const it = ITEMS[id]; if (!it?.use || this.count(id) < 1) return false;
    const s = G.save, d = derived(), u = it.use;
    const cookBonus = it.type === 'food' ? 1 + (s.skills.cooking.lv - 1) * 0.03 : 1;
    if (u.hp) s.hp = Math.min(d.maxHp, s.hp + Math.round(u.hp * cookBonus));
    if (u.rp) s.rp = Math.min(d.maxRp, s.rp + Math.round(u.rp * cookBonus));
    if (u.buff) s.buff = { atk: u.buff.atk || 0, def: u.buff.def || 0, until: G.elapsed + u.buff.secs * (hasPerk('keeps_warm') ? 1.5 : 1) };
    this.remove(id, 1); Events.emit('used', { id }); // a contract taken dry is lost (systems/errands.js)
    Events.emit('item_used', id); Events.emit('stats');
    return true;
  },
};

export function craftable(recipe) { return Inv.hasAll(recipe.req); }
export function craft(recipe, skill) {
  if (!craftable(recipe)) return false;
  Inv.removeAll(recipe.req); Inv.give(recipe.out, 1); skillXP(skill, 4);
  if (skill === 'cooking' && hasPerk('second_helping') && Math.random() < 0.25) { Inv.give(recipe.out, 1); Events.emit('toast', { text: 'A second helping.', kind: 'item' }); } // perks: stats.js PERKS
  if (skill === 'crafting' && hasPerk('offcuts') && (recipe.req.iron_ore || 0) >= 2 && Math.random() < 0.25) { Inv.give('iron_ore', 1); Events.emit('toast', { text: 'Offcuts: 1 Iron Ore kept.', kind: 'item' }); }
  Events.emit('crafted', recipe.out); return true;
}

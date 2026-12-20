// Stack-based inventory + equipment + item use.
import { G, Events } from '../core/state.js';
import { ITEMS } from '../data/items.js';
import { derived, skillXP, hasPerk } from './stats.js';

export const MAX_SLOTS = 36, STACK = 99;

const matches = (id, key) => key.startsWith('#') ? (ITEMS[id]?.tags || []).includes(key.slice(1)) : id === key;

export const Inv = {
  list() { return G.save.inv; },
  count(key) { return G.save.inv.reduce((a, s) => a + (matches(s.id, key) ? s.n : 0), 0); },
  add(id, n = 1, silent = false, quiet = false) {
    if (!ITEMS[id]) { console.warn('unknown item', id); return n; }
    const inv = G.save.inv; let left = n;
    for (const s of inv) if (s.id === id && s.n < STACK) { const k = Math.min(left, STACK - s.n); s.n += k; left -= k; if (!left) break; }
    const room = ITEMS[id].type === 'key' ? Infinity : MAX_SLOTS; // a key item always finds room: the story cannot go on without it
    while (left > 0 && inv.length < room) { const k = Math.min(left, STACK); inv.push({ id, n: k }); left -= k; }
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
    const inv = G.save.inv; let left = n;
    for (let i = inv.length - 1; i >= 0 && left > 0; i--) if (matches(inv[i].id, key)) { const k = Math.min(left, inv[i].n); inv[i].n -= k; left -= k; if (!inv[i].n) inv.splice(i, 1); }
    if (G.save.aside?.length && !this.wait) { this.wait = true; setTimeout(() => { this.wait = false; this.reclaim(); }, 0); } // room may have been made: after whatever is under way
    Events.emit('inv'); return n - left;
  },
  hasAll(req) { return Object.entries(req).every(([k, n]) => this.count(k) >= n); },
  removeAll(req) { for (const [k, n] of Object.entries(req)) this.remove(k, n); },
  equip(id) {
    const it = ITEMS[id]; const slot = it.type; if (!['weapon', 'armor', 'accessory'].includes(slot)) return;
    const prev = G.save.equip[slot]; this.remove(id, 1); if (prev) this.give(prev, 1, true);
    G.save.equip[slot] = id; Events.emit('equip', slot); Events.emit('stats');
  },
  unequip(slot) { const id = G.save.equip[slot]; if (!id) return; if (this.add(id, 1, true) === 0) { G.save.equip[slot] = null; Events.emit('equip', slot); Events.emit('stats'); } },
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

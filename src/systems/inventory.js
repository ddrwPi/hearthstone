// Stack-based inventory + equipment + item use.
import { G, Events } from '../core/state.js';
import { ITEMS } from '../data/items.js';
import { derived, skillXP } from './stats.js';

export const MAX_SLOTS = 36, STACK = 99;

const matches = (id, key) => key.startsWith('#') ? (ITEMS[id]?.tags || []).includes(key.slice(1)) : id === key;

export const Inv = {
  list() { return G.save.inv; },
  count(key) { return G.save.inv.reduce((a, s) => a + (matches(s.id, key) ? s.n : 0), 0); },
  add(id, n = 1, silent = false) {
    if (!ITEMS[id]) { console.warn('unknown item', id); return n; }
    const inv = G.save.inv; let left = n;
    for (const s of inv) if (s.id === id && s.n < STACK) { const k = Math.min(left, STACK - s.n); s.n += k; left -= k; if (!left) break; }
    while (left > 0 && inv.length < MAX_SLOTS) { const k = Math.min(left, STACK); inv.push({ id, n: k }); left -= k; }
    if (n - left > 0) Events.emit('item_gained', { id, n: n - left, silent });
    if (left > 0) Events.emit('toast', { text: 'Bag is full!', kind: 'warn' });
    Events.emit('inv'); return left;
  },
  remove(key, n = 1) {
    const inv = G.save.inv; let left = n;
    for (let i = inv.length - 1; i >= 0 && left > 0; i--) if (matches(inv[i].id, key)) { const k = Math.min(left, inv[i].n); inv[i].n -= k; left -= k; if (!inv[i].n) inv.splice(i, 1); }
    Events.emit('inv'); return n - left;
  },
  hasAll(req) { return Object.entries(req).every(([k, n]) => this.count(k) >= n); },
  removeAll(req) { for (const [k, n] of Object.entries(req)) this.remove(k, n); },
  equip(id) {
    const it = ITEMS[id]; const slot = it.type; if (!['weapon', 'armor', 'accessory'].includes(slot)) return;
    const prev = G.save.equip[slot]; this.remove(id, 1); if (prev) this.add(prev, 1, true);
    G.save.equip[slot] = id; Events.emit('equip', slot); Events.emit('stats');
  },
  unequip(slot) { const id = G.save.equip[slot]; if (!id) return; if (this.add(id, 1, true) === 0) { G.save.equip[slot] = null; Events.emit('equip', slot); Events.emit('stats'); } },
  use(id) {
    const it = ITEMS[id]; if (!it?.use || this.count(id) < 1) return false;
    const s = G.save, d = derived(), u = it.use;
    const cookBonus = it.type === 'food' ? 1 + (s.skills.cooking.lv - 1) * 0.03 : 1;
    if (u.hp) s.hp = Math.min(d.maxHp, s.hp + Math.round(u.hp * cookBonus));
    if (u.rp) s.rp = Math.min(d.maxRp, s.rp + Math.round(u.rp * cookBonus));
    if (u.buff) s.buff = { atk: u.buff.atk || 0, def: u.buff.def || 0, until: G.elapsed + u.buff.secs };
    this.remove(id, 1);
    Events.emit('item_used', id); Events.emit('stats');
    return true;
  },
};

export function craftable(recipe) { return Inv.hasAll(recipe.req); }
export function craft(recipe, skill) {
  if (!craftable(recipe)) return false;
  Inv.removeAll(recipe.req); Inv.add(recipe.out, 1); skillXP(skill, 4);
  Events.emit('crafted', recipe.out); return true;
}

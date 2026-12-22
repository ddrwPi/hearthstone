// Save model + localStorage persistence.
import { G } from '../core/state.js';
import { SKILLS } from './stats.js';
import { NPCS } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { EQUIP_SLOTS, STARTER_ARMOR, STARTER_WEAPON } from '../data/equipment.js';

const KEY = 'hearthmark.save.v1';
const PREV = 'hearthmark.save.prev'; // the save that was here before the cloud's save replaced it
let locked = false; // set once the stored save has been swapped under a running game; see replace()

// Enough of a look at a save from outside (the sync server) to know it is one of ours.
export const validSave = (s) => !!s && s.version === 1 && typeof s.name === 'string' && !!s.time && typeof s.time.day === 'number' && Array.isArray(s.inv) && !!s.bonds && !!s.quests;

// Version 1 saves originally had only weapon, armor and accessory. A saved
// outfit is cosmetic, so only actual equipment carries over into these slots.
function equipmentSlots(worn) {
  return Object.fromEntries(EQUIP_SLOTS.map((slot) => {
    const id = worn?.[slot];
    return [slot, typeof id === 'string' && ITEMS[id]?.type === slot ? id : null];
  }));
}

export function normalizeEquipment(s) {
  s.equip = equipmentSlots(s.equip);
  return s;
}

export function newSave({ name, look, trait }) {
  return {
    version: 1, name: name || 'Ash', look, traits: [trait],
    level: 1, xp: 0, gold: 250, rank: 'F', powerBonus: 0,
    hp: 9999, rp: 9999,
    base: { str: 5, vit: 5, int: 5, agi: 5 },
    skills: Object.fromEntries(Object.keys(SKILLS).map((k) => [k, { lv: 1, xp: 0 }])),
    arts: ['rift_slash', null], unlockedArts: ['rift_slash'],
    inv: [{ id: 'potion', n: 3 }, { id: 'berry', n: 4 }, { id: 'turnip_seed', n: 3 }],
    equip: equipmentSlots({ weapon: STARTER_WEAPON, armor: STARTER_ARMOR }),
    quick: 'potion',
    time: { day: 1, min: 8 * 60, weather: 'sun' },
    map: 'town', entry: 'start',
    bonds: Object.fromEntries(Object.keys(NPCS).map((k) => [k, { pts: 0, talked: 0, gifted: 0, met: false, eventDone: false, events: {} }])),
    quests: { active: {}, completed: [] },
    flags: {}, resources: {}, clearedBrush: {},
    home: { level: 0, built: {}, beds: [], chest: [], shipping: [], style: 'bram', styles: ['bram'], keeps: [], hosted: {}, core: null, supper: null, day: {} },
    bounty: { day: 0, list: [] },
    kills: {}, intro: false,
  };
}

export const SaveSys = {
  exists() { try { return !!localStorage.getItem(KEY); } catch { return false; } },
  save() {
    if (!G.save || locked) return false;
    const p = G.player; if (p && G.world) { G.save.map = G.world.id; G.save.pos = [p.pos.x, p.pos.z]; }
    try { localStorage.setItem(KEY, JSON.stringify(G.save)); } catch { return false; }
    this.onSave?.(); // cloud sync listens here (systems/sync.js)
    return true;
  },
  load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.version === 1) return normalizeEquipment(s); } catch { /* ignore */ }
    return null;
  },
  wipe() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } },
  // Swap the stored save for another one (from the cloud, or the spare). The save it replaces is kept as a spare.
  // With a game running, pass lock: saving stops until the page reloads, so that game (and its save-on-close)
  // cannot write the old one back over it. On the title screen nothing is running and no lock is needed.
  replace(s, lock = true) {
    try {
      const old = localStorage.getItem(KEY);
      if (old) localStorage.setItem(PREV, old); // spare first: if this fails, nothing has been replaced
      localStorage.setItem(KEY, JSON.stringify(s)); if (lock) locked = true; return true;
    } catch { return false; }
  },
  spare() { try { const s = JSON.parse(localStorage.getItem(PREV)); if (validSave(s)) return normalizeEquipment(s); } catch { /* ignore */ } return null; },
  // Put the spare back; the save it replaces becomes the spare.
  swapSpare() { const s = this.spare(); return !!s && this.replace(s); },
};

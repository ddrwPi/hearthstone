// Character progression: level/XP, RF-style use-based skills, traits, arts, derived stats, Hearth Power and rank.
import { G, Events } from '../core/state.js';
import { ITEMS } from '../data/items.js';
import { EQUIP_SLOTS, isEquipment } from '../data/equipment.js';
import { NPCS } from '../data/npcs.js';
import { Land } from './land.js';

export const SKILLS = {
  swordplay: { name: 'Swordplay', desc: 'Landing weapon strikes. +STR', stat: 'str' },
  arcana: { name: 'Arcana', desc: 'Using Arts. +INT', stat: 'int' },
  endurance: { name: 'Endurance', desc: 'Taking hits and surviving. +VIT', stat: 'vit' },
  athletics: { name: 'Athletics', desc: 'Running and dodging. +AGI', stat: 'agi' },
  foraging: { name: 'Foraging', desc: 'Chopping, mining, picking. +VIT', stat: 'vit' },
  fishing: { name: 'Fishing', desc: 'Landing fish. Better catches.', stat: 'agi' },
  gardening: { name: 'Gardening', desc: 'Planting, watering, harvesting.', stat: 'vit' },
  cooking: { name: 'Cooking', desc: 'Cooking meals. Food heals more.', stat: 'int' },
  crafting: { name: 'Crafting', desc: 'Forging and alchemy.', stat: 'str' },
  charm: { name: 'Charm', desc: 'Talking and giving gifts. Bonds grow faster.', stat: 'int' },
};

// Perks (HOOK_PLAN.md §7.1): a skill gives something you can feel at levels three and six, on top of its attribute.
// [level, id, name, what it does]. `hasPerk(id)` is asked wherever the perk acts.
export const PERKS = {
  swordplay: [[3, 'follow_through', 'Follow-through', 'Finishing blows hit 15% harder.'], [6, 'keen_eye', 'Keen eye', 'Critical chance +4%.']],
  arcana: [[3, 'thrift', 'Thrift', 'Arts cost 15% less RP.'], [6, 'quick_study', 'Quick study', 'Arts are ready 15% sooner.']],
  endurance: [[3, 'thick_skin', 'Thick skin', 'DEF +2.'], [6, 'deep_breath', 'Deep breath', 'Maximum HP +6%.']],
  athletics: [[3, 'light_feet', 'Light feet', 'Move 4% faster.'], [6, 'long_stride', 'Long stride', 'Move another 4% faster.']],
  foraging: [[3, 'clean_strike', 'Clean strike', 'One time in three, a stump, rock or plant gives one more.'], [6, 'light_load', 'Light load', 'Gathering costs 1 less RP.']],
  fishing: [[3, 'steady_hand', 'Steady hand', 'The mark on the line is easier to hit.']],
  gardening: [[3, 'seed_saver', 'Seed-saver', 'One harvest in three gives a seed back.'], [6, 'full_beds', 'Full beds', 'Every harvest gives one more.']],
  cooking: [[3, 'second_helping', 'Second helping', 'One time in four, a dish makes two portions.'], [6, 'keeps_warm', 'Keeps warm', 'What a meal does for you lasts half as long again.']],
  crafting: [[3, 'offcuts', 'Offcuts', 'One time in four, a forging gives one Iron Ore back.']],
  charm: [[3, 'good_listener', 'Good listener', 'Bonds grow 6% faster.'], [6, 'well_known', 'Well known', 'Shops charge you 5% less.']],
};
const PERK_AT = Object.fromEntries(Object.entries(PERKS).flatMap(([skill, list]) => list.map(([lv, id]) => [id, [skill, lv]])));
export const hasPerk = (id) => { const at = PERK_AT[id], sk = at && G.save?.skills?.[at[0]]; return !!sk && sk.lv >= at[1]; };

export const TRAITS = {
  iron_will: { name: 'Iron Will', desc: '+15% max HP.', start: true },
  silver_tongue: { name: 'Silver Tongue', desc: '+25% friendship from talks and gifts.', start: true },
  green_thumb: { name: 'Green Thumb', desc: 'Crops yield +1. Double Gardening XP.', start: true },
  night_owl: { name: 'Night Owl', desc: '+15% damage from 18:00 to 06:00.', start: true },
  swift: { name: 'Swift', desc: '+10% move speed. Faster dodge recovery.', start: true },
  scholar: { name: 'Scholar', desc: '+20% XP from all sources.', start: true },
  rift_touched: { name: 'Rift-Touched', desc: '+10% damage. Earned by sealing a rift.' },
  beloved: { name: 'Beloved', desc: '+30% RP regeneration. Earned at 5 hearts with anyone.' },
  homemaker: { name: 'Homemaker', desc: '+10% max HP and RP. Earned by raising your home to a Timber House.' },
  angler: { name: 'Angler', desc: 'Rare fish bite more often. Earned at Fishing Lv 5.' },
};

// An Art with `calling` belongs to that Calling and comes with its rank (data/callings.js); one with `unlock`
// belongs to no Calling and comes with your level.
export const ARTS = {
  rift_slash: { name: 'Rift Slash', desc: 'Dash forward, cutting through everything in your path.', rp: 10, cd: 1.2, calling: 'ember' },
  ember_bolt: { name: 'Ember Bolt', desc: 'Hurl a bolt of hearthfire. Scales with MATK.', rp: 8, cd: 0.6, calling: 'ember' },
  watch_fire: { name: 'Watch-fire', desc: 'Spin to draw a ring of fire. Foes inside burn, and you take a quarter less harm while inside.', rp: 18, cd: 8, calling: 'ember' },
  ember_riposte: { name: 'Ember Riposte', desc: 'Raise your guard. A blow that lands in the next moment is turned aside and answered with a burning cut.', rp: 14, cd: 4, calling: 'ember' },
  hearth_ward: { name: 'Hearth Ward', desc: 'Heal 30% HP and halve damage taken for 4s.', rp: 22, cd: 10, hearth: true }, // given by your own hearth the day its first fire is lit (systems/story1.js)
  cyclone: { name: 'Cyclone', desc: 'Spin, striking all enemies around you.', rp: 16, cd: 3, unlock: 7 },
};

// Hearth Ward grows with the house: 30 / 35 / 40 / 45% healed and 4 / 4.5 / 5 / 5.5 s warded, by house level.
export function wardPower() { const lv = G.save?.home?.level || 0, land = Land.ward(G.save), two = G.save?.romance?.partner && G.save.romance.movedIn != null ? 1 : 0; return { heal: (30 + 5 * lv + 5 * two + land.heal) / 100, secs: 4 + 0.5 * lv + 0.5 * two + land.secs }; } // the house's seal, the land you hold, and two living at the hearth (step 4g)
// An Art's description with its current numbers.
export function artDesc(id) {
  if (id !== 'hearth_ward') return ARTS[id].desc;
  const w = wardPower(); return `Heal ${Math.round(w.heal * 100)}% HP and halve damage taken for ${w.secs}s. Grows with your house, the land you hold, and who lives with you.${G.save?.flags?.ward_wide ? ' Covers a companion fighting beside you.' : ''}`;
}

// Blessings of the Ancient Sanctuary: one a day, lasting until you sleep.
export const BLESSINGS = {
  ember: { name: 'Blessing of Embers', desc: 'ATK +4 and MATK +4.', stats: { atk: 4, matk: 4 } },
  stone: { name: 'Blessing of Stone', desc: 'DEF +5.', stats: { def: 5 } },
  spring: { name: 'Blessing of the Spring', desc: 'Maximum HP and RP +10%.', pool: 0.1 },
  lantern: { name: 'Blessing of the Lantern', desc: 'XP from every source +15%.', xp: 0.15 },
};
export function blessing() { const b = G.save?.blessing; return b && b.id && b.day === G.save.time.day ? BLESSINGS[b.id] : null; }

export const RANKS = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
// The Hearth Power once asked for each rank. No longer a gate: a rank is earned by its petition (systems/rank.js).
export const RANK_POWER = { F: 0, E: 150, D: 320, C: 560, B: 900, A: 1400, S: 2200 };
export const RANK_COLORS = { F: '#8a8a8a', E: '#6ab0e0', D: '#6ad08a', C: '#e0c050', B: '#e08a40', A: '#d050e0', S: '#ff4a6a' };

export const xpToNext = (lv) => Math.floor(30 * Math.pow(lv, 1.55));
export const skillXpToNext = (lv) => Math.floor(12 * Math.pow(lv, 1.35));
export const S = () => G.save;
export const hasTrait = (t) => G.save.traits.includes(t);

export function homeBonus() {
  const lv = G.save.home.level;
  return { hp: [0, 10, 25, 45][lv] || 0, rp: [0, 5, 12, 25][lv] || 0 };
}

const emptyGearStats = () => ({ atk: 0, matk: 0, def: 0, str: 0, vit: 0, int: 0, agi: 0, speed: 0, bond: 0 });
function wornIn(slot) {
  const id = G.save.equip?.[slot];
  return typeof id === 'string' && ITEMS[id]?.type === slot ? id : null;
}
function addGear(out, id, sign = 1) {
  if (!id) return;
  const it = ITEMS[id];
  for (const [k, v] of Object.entries(it.stats || {})) out[k] += sign * v;
  if (it.speed) out.speed += sign * it.speed;
  if (it.bond) out.bond += sign * it.bond;
  if (it.type === 'weapon') out.atk += sign * (G.save.forge?.heat?.[id] || 0);
}

export function equipStats() {
  const out = emptyGearStats();
  for (const slot of EQUIP_SLOTS) addGear(out, wornIn(slot));
  return out;
}

export function itemStats(id) {
  if (typeof id !== 'string' || !isEquipment(ITEMS[id]?.type)) return [];
  const out = emptyGearStats();
  addGear(out, id);
  return Object.entries(out).filter(([, v]) => v);
}

// What wearing `id` in place of what is in its slot now would change, stat by stat, forge heat included.
// { worn: item id or null, diff: [[stat, change], ...] } with unchanged stats left out; null if `id` is not gear.
export function gearDelta(id) {
  const slot = typeof id === 'string' && ITEMS[id]?.type;
  if (!isEquipment(slot)) return null;
  const worn = wornIn(slot), delta = emptyGearStats();
  addGear(delta, id);
  addGear(delta, worn, -1);
  return { worn, diff: Object.entries(delta).filter(([, v]) => Math.abs(v) > 1e-9) };
}

export function derived() {
  const s = G.save, lv = s.level, sk = s.skills, eq = equipStats(), hb = homeBonus();
  const sb = { str: 0, vit: 0, int: 0, agi: 0 };
  for (const [k, def] of Object.entries(SKILLS)) sb[def.stat] += Math.floor((sk[k].lv - 1) / 2);
  const str = s.base.str + (lv - 1) * 2 + sb.str + eq.str;
  const vit = s.base.vit + (lv - 1) * 2 + sb.vit + eq.vit;
  const int = s.base.int + (lv - 1) * 2 + sb.int + eq.int;
  const agi = s.base.agi + (lv - 1) + sb.agi + eq.agi;
  const buff = s.buff && s.buff.until > G.elapsed ? s.buff : { atk: 0, def: 0 };
  let maxHp = Math.round(60 + lv * 10 + vit * 4 + hb.hp);
  let maxRp = Math.round(40 + lv * 3 + int * 2 + hb.rp);
  if (hasTrait('iron_will')) maxHp = Math.round(maxHp * 1.15);
  if (hasPerk('deep_breath')) maxHp = Math.round(maxHp * 1.06);
  if (hasTrait('homemaker')) { maxHp = Math.round(maxHp * 1.1); maxRp = Math.round(maxRp * 1.1); }
  const bl = blessing(), bs = bl?.stats || {}, rested = s.rested === s.time.day; // a night at the Inn, or in your own mended house: +10% max HP and a quicker step for the day
  if (rested) maxHp = Math.round(maxHp * 1.1);
  if (s.restedRp === s.time.day) maxRp = Math.round(maxRp * 1.1); // a night at home with the Warden's Core in the fire
  const fed = s.fed?.day === s.time.day ? s.fed : { atk: 0, def: 0 }; // last night's supper: the dish's effect all day, and max RP +10% if you had company
  if (fed.rp) maxRp = Math.round(maxRp * 1.1);
  if (bl?.pool) { maxHp = Math.round(maxHp * (1 + bl.pool)); maxRp = Math.round(maxRp * (1 + bl.pool)); }
  return {
    str, vit, int, agi, maxHp, maxRp,
    atk: Math.round(str * 1.2 + eq.atk + (buff.atk || 0) + fed.atk + (bs.atk || 0)), matk: Math.round(int * 1.4 + eq.matk + (bs.matk || 0)), def: Math.round(vit * 0.8 + eq.def + (buff.def || 0) + fed.def + (bs.def || 0)) + (hasPerk('thick_skin') ? 2 : 0),
    speed: 4.4 * (1 + agi * 0.004 + eq.speed + (hasTrait('swift') ? 0.1 : 0) + (rested ? 0.05 : 0) + (hasPerk('light_feet') ? 0.04 : 0) + (hasPerk('long_stride') ? 0.04 : 0)), crit: Math.min(0.4, 0.05 + agi * 0.003 + (hasPerk('keen_eye') ? 0.04 : 0)), bondMult: 1 + eq.bond + (hasTrait('silver_tongue') ? 0.25 : 0) + (sk.charm.lv - 1) * 0.02 + (hasPerk('good_listener') ? 0.06 : 0),
  };
}

export function totalHearts() { return Object.values(G.save.bonds).reduce((a, b) => a + Math.floor(b.pts / 100), 0); }

export function hearthPower() {
  const s = G.save, d = derived();
  const skillSum = Object.values(s.skills).reduce((a, b) => a + b.lv, 0);
  const facilities = Object.values(s.home.built).filter(Boolean).length;
  return Math.round(s.level * 8 + (d.str + d.vit + d.int + d.agi) * 1.5 + totalHearts() * 6 + s.home.level * 20 + facilities * 5 + skillSum + (s.powerBonus || 0) + Land.power(s));
}

export function gainXP(n) {
  const s = G.save; if (hasTrait('scholar')) n = Math.round(n * 1.2);
  const bl = blessing(); if (bl?.xp) n = Math.round(n * (1 + bl.xp));
  s.xp += n;
  while (s.xp >= xpToNext(s.level)) {
    s.xp -= xpToNext(s.level); s.level++;
    const d = derived(); s.hp = d.maxHp; s.rp = d.maxRp;
    Events.emit('levelup', s.level);
    for (const [id, a] of Object.entries(ARTS)) if (a.unlock && a.unlock === s.level && !s.unlockedArts.includes(id)) { s.unlockedArts.push(id); Events.emit('art_unlocked', id); if (!s.arts[1]) s.arts[1] = id; }
  }
  Events.emit('stats');
}

export function skillXP(key, n = 1) {
  const s = G.save, sk = s.skills[key]; if (!sk) return;
  if (key === 'gardening' && hasTrait('green_thumb')) n *= 2;
  sk.xp += n;
  while (sk.xp >= skillXpToNext(sk.lv)) {
    sk.xp -= skillXpToNext(sk.lv); sk.lv++;
    Events.emit('skillup', { key, lv: sk.lv });
    for (const [lv, , name, desc] of PERKS[key] || []) if (lv === sk.lv) Events.emit('system', `${SKILLS[key].name} ${lv}. Perk learned: ${name}. ${desc}`);
    if (key === 'fishing' && sk.lv >= 5) grantTrait('angler');
  }
}

export function grantTrait(id) {
  if (G.save.traits.includes(id)) return; G.save.traits.push(id); Events.emit('trait', id);
}

export function addPower(n) { G.save.powerBonus = (G.save.powerBonus || 0) + n; Events.emit('stats'); }

export function heartsOf(id) { return Math.floor((G.save.bonds[id]?.pts || 0) / 100); }
export function npcName(id) { return NPCS[id]?.name || id; }

export function hearthBreakdown() {
  const s = G.save, d = derived();
  const skillSum = Object.values(s.skills).reduce((a, b) => a + b.lv, 0);
  const facilities = Object.values(s.home.built).filter(Boolean).length;
  return [
    ['Level', s.level * 8], ['Attributes', Math.round((d.str + d.vit + d.int + d.agi) * 1.5)], ['Bonds', totalHearts() * 6],
    ['Home', s.home.level * 20 + facilities * 5], ['Skills', skillSum], ['Deeds', s.powerBonus || 0], ['Held land', Land.power(s)],
  ];
}

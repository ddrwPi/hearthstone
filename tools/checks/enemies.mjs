// Run with node tools/checks/enemies.mjs [--quiet]. Compare direct sword combos at the midpoint
// of the damage roll. Leave crits, burn, Arts, allies, pack roles and temporary shields out.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { G } from '../../src/core/state.js';
import { ENEMIES, WILD_GUARDIANS, enemyStats } from '../../src/data/enemies.js';
import { MONSTER_SHEETS } from '../../src/art/sprites.js';
import { RIFT_ISLANDS } from '../../src/data/runs.js';
import { getMap } from '../../src/world/maps.js';
import { GATE_TIERS } from '../../src/data/gates.js';
import { ITEMS } from '../../src/data/items.js';
import { CONTRACTS } from '../../src/data/errands.js';
import { TRIALS } from '../../src/systems/trials.js';
import { newSave } from '../../src/systems/save.js';
import { derived, hasPerk, hasTrait } from '../../src/systems/stats.js';
import { damageToPlayer } from '../../src/systems/combat.js';

const quiet = process.argv.includes('--quiet');
const positive = (n) => Number.isInteger(n) && n > 0;
function foe(kind, lvl, profile) {
  assert(ENEMIES[kind] && !ENEMIES[kind].training && positive(lvl), `Invalid foe: ${kind} L${lvl}`);
  const f = enemyStats(kind, lvl, profile);
  assert(positive(f.hp) && f.atk > 0 && Number.isFinite(f.atk) && Number.isFinite(f.def) && f.def >= 0, `Invalid stats: ${kind} L${lvl}`);
  return f;
}
for (const [kind, cfg] of Object.entries(ENEMIES)) {
  if (!cfg.training) { foe(kind, 1); assert(MONSTER_SHEETS[kind], `Missing sheet: ${kind}`); }
  for (const [id, chance] of cfg.drops) assert(ITEMS[id] && chance > 0 && chance <= 1, `${kind}: invalid drop ${id} at ${chance}`);
}
for (const [kind, [frames, width, height]] of Object.entries(MONSTER_SHEETS)) {
  const png = readFileSync(new URL(`../../public/sprites/enemies/${kind}.png`, import.meta.url));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [width * frames, height], `${kind}: wrong strip dimensions`);
}
for (const [id, profile] of Object.entries(WILD_GUARDIANS)) {
  const { kind, lvl } = getMap(id).wildRift;
  assert(foe(kind, lvl, profile).hp > foe(kind, lvl).hp, `${id}: wild guardian too weak`);
  if (profile.sprite) assert(MONSTER_SHEETS[profile.sprite], `Missing sheet: ${profile.sprite}`);
}
for (const t of TRIALS) for (const [kind, lvl] of t.waves.flat()) foe(kind, lvl);
for (const c of CONTRACTS) if (c.named) foe(c.named.kind, c.named.lvl);

// Include the random spawn radius. All possible placements should stay on
// their own island and out of attack range when a player enters a dungeon.
for (const id of ['rift', ...Object.keys(GATE_TIERS)]) {
  const m = getMap(id), [x, z] = Object.values(m.entries)[0];
  const counts = RIFT_ISLANDS.map(() => 0);
  for (const sp of m.spawns) {
    foe(sp.kind, sp.lvl);
    assert(Math.hypot(x - sp.x, z - sp.z) - sp.r > ENEMIES[sp.kind].aggro, `${id}: unsafe arrival near ${sp.kind}`);
    if (id !== 'rift') continue;
    const k = RIFT_ISLANDS.findIndex((is) => sp.z - sp.r > is.from && sp.z + sp.r <= is.to);
    assert(k >= 0, `A ${sp.kind} can spawn across a veil`);
    counts[k] += sp.n;
  }
  if (id === 'rift') assert.deepEqual(counts, [3, 3, 3]);
}

function hero(level, weapon, armor, home, swordplay) {
  const s = newSave({ trait: 'silver_tongue' });
  G.save = s;
  s.level = level; s.home.level = home;
  Object.assign(s.equip, { weapon, armor });
  s.skills.swordplay.lv = swordplay;
  s.skills.endurance.lv = Math.ceil(swordplay * 0.6);
  s.skills.foraging.lv = Math.ceil(swordplay * 0.9);
  if (home >= 2) s.traits.push('homemaker');
  return s;
}
function cuts(f) {
  const { atk } = derived(), finisher = hasPerk('follow_through') ? 1.72 : 1.5;
  const hit = (mult) => Math.round(Math.max(1, atk * mult - f.def * 0.6) * (hasTrait('rift_touched') ? 1.1 : 1));
  const combo = [hit(1), hit(1), hit(finisher)];
  let hp = f.hp, n = 0;
  while (hp > 0) hp -= combo[n++ % 3];
  return n;
}
function incoming(f, mult = 1) {
  const random = Math.random;
  try { Math.random = () => 0.5; return damageToPlayer(f.atk, mult); }
  finally { Math.random = random; }
}

G.save = newSave({ trait: 'silver_tongue' });
const mote = foe('mote', 1);
assert.equal(cuts(mote), 3, 'The first mote should fall to one full combo');
assert(incoming(mote) >= 3 && incoming(mote) <= 6, 'Check the first mote against starting armor');

const warden = foe('warden', 1);
hero(5, 'honed_sword', 'traveler_garb', 1, 3);
const light = cuts(warden);
const prepared = hero(5, 'iron_sword', 'leather_vest', 1, 3);
prepared.fed = { day: prepared.time.day, atk: ITEMS.hearth_pie.use.buff.atk, def: 0 };
prepared.rested = prepared.time.day;
const ready = cuts(warden), slam = incoming(warden, 1.5);
assert(ready >= 20 && ready <= 35 && light > ready, `Warden: ${light} light vs ${ready} prepared cuts`);
assert(slam >= derived().maxHp * 0.1 && slam <= derived().maxHp * 0.25, `Warden slam deals ${slam} to a prepared hero`);
if (!quiet) console.log(`First mote: 3 cuts. Warden: ${light} cuts with the honed sword, ${ready} prepared, ${slam} damage per slam.`);

// Sample the equipment available at each gate. Rank follows the story, so these levels are examples.
const builds = {
  gate_e: [7, 'iron_sword', 'leather_vest', 1, 3],
  gate_d: [9, 'fang_sword', 'iron_mail', 2, 5],
  gate_c: [12, 'chaos_blade', 'iron_mail', 3, 7],
  gate_b: [15, 'chaos_blade', 'iron_mail', 3, 9],
};
let lastCuts = 0, lastHp = 0;
for (const [id, build] of Object.entries(builds)) {
  const gate = GATE_TIERS[id];
  assert(gate.rooms.every((room) => room.reduce((sum, [, n]) => sum + n, 0) <= 4), `${id}: crowded room`);
  hero(...build).traits.push('rift_touched');
  let count = 1, weakest = Infinity;
  for (const [group, lvl] of [[gate.rooms.flat(), gate.lvl], [gate.adds, gate.lvl + 1]]) for (const [kind, n] of group) {
    assert(positive(n), `${id}: invalid count for ${kind}`);
    count += n;
    const damage = incoming(foe(kind, lvl));
    assert(damage > 1, `${id}: ${kind} deals only ${damage} damage against ${build[2]}`);
    weakest = Math.min(weakest, damage);
  }
  for (const [item, n] of Object.entries(gate.loot)) assert(ITEMS[item] && positive(n), `${id}: invalid loot ${item} x${n}`);
  const boss = foe(...gate.boss, gate.guardian), n = cuts(boss), damage = incoming(boss);
  assert(boss.hp > lastHp && n > lastCuts && n >= 7 && n <= 22, `${id}: guardian has ${boss.hp} HP and takes ${n} cuts, previous gate took ${lastCuts}`);
  assert(damage >= derived().maxHp * 0.06 && damage <= derived().maxHp * 0.2, `${id}: guardian deals ${damage} vs ${derived().maxHp} HP`);
  if (!quiet) console.log(`${gate.rank} gate: ${count} foes, weakest hit ${weakest}. Guardian: ${boss.hp} HP, ${n} cuts, ${damage} damage vs L${build[0]}.`);
  lastCuts = n; lastHp = boss.hp;
}

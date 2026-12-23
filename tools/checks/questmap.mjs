// Run with node tools/checks/questmap.mjs. Use the real maps and quest steps without a renderer.
import assert from 'node:assert/strict';
import { G } from '../../src/core/state.js';
import { QUESTS } from '../../src/data/story.js';
import { CONTRACTS } from '../../src/data/errands.js';
import { NPCS } from '../../src/data/npcs.js';
import { newSave } from '../../src/systems/save.js';
import { Quests } from '../../src/systems/quests.js';

globalThis.window = { addEventListener() {} };
await import('../../src/systems/game.js');
const { getMap } = await import('../../src/world/maps.js');
const { questMap, route, region } = await import('../../src/systems/questmap.js');
const { resourceMarkers } = await import('../../src/systems/errandmarkers.js');
const { tracked, track, contractKey } = await import('../../src/systems/tracking.js');
const { Story2 } = await import('../../src/systems/story2.js');
const { Errands } = await import('../../src/systems/errands.js');
const { Rank } = await import('../../src/systems/rank.js');
G.story = Story2;
G.errands = Errands;
Rank.init();

function enter(id) {
  G.world = { id, def: getMap(id), districtOpen: () => true, interactables: [] };
  G.save.map = id;
  G.entities = [];
  G.player = { pos: { x: 20, z: 20 } };
}
function reset() {
  const s = G.save = newSave({ name: 'Ash', look: { sheet: 'hero' }, trait: 'iron_will' });
  s.time.min = 600;
  enter('town');
  return s;
}
function activate(id, n = 0) {
  const os = QUESTS[id].objectives;
  G.save.quests.active[id] = { done: os.map((_, i) => i < n), prog: os.map((o, i) => i < n ? o.count || 1 : 0) };
}
const coords = (p) => [p.x, p.z];
function validate({ pins, note, stops }) {
  assert(note);
  for (const p of [...pins, ...stops]) {
    const map = getMap(p.map);
    assert(p.label && p.x >= 0 && p.x <= map.w && p.z >= 0 && p.z <= map.d, JSON.stringify(p));
  }
}

reset();
assert.equal(questMap(), null);
activate('q_register');
activate('sq_ore');
assert.equal(tracked().key, 'q_register');
assert.deepEqual(coords(questMap().pins[0]), getMap('town').waypoints.bureau_desk);
G.entities.push({ kind: 'npc', id: 'mira', def: NPCS.mira, visibleNow: true, pos: { x: 30, z: 31 } });
assert.deepEqual(coords(questMap().pins[0]), [30, 31]);
G.entities[0].pos.x++;
assert.deepEqual(coords(questMap().pins[0]), [31, 31]);

track('sq_ore');
G.save = JSON.parse(JSON.stringify(G.save));
assert.equal(tracked().key, 'sq_ore');
const ore = questMap(), west = getMap('town').exits.find((e) => e.to === 'forest');
assert.deepEqual(ore.maps, ['forest']);
assert.deepEqual(coords(ore.stops[0]), [(west.x0 + west.x1) / 2, (west.z0 + west.z1) / 2]);
enter('forest');
const deposit = getMap('forest').resources.find((r) => r.x === ore.pins[0].x && r.z === ore.pins[0].z);
G.save.resources[deposit.id] = G.save.time.day;
assert(!questMap().pins.some((p) => p.x === deposit.x && p.z === deposit.z));
activate('sq_ore', 1);
assert.match(questMap().pins[0].label, /Garrick/);
assert.equal(questMap().stops[0].to, 'town');
delete G.save.quests.active.sq_ore;
assert.equal(tracked().key, 'q_register');

// Keep travel directions tied to the actual map transitions, including all four house tiers.
let s = reset();
const yard = getMap('homestead'), lane = getMap('town').exits.find((e) => e.to === yard.id);
const center = (e) => [(e.x0 + e.x1) / 2, (e.z0 + e.z1) / 2];
const house = yard.slots.house;
assert.equal(getMap('town').slots.house, undefined);
assert.deepEqual(coords(route('town', 'homestead')[0]), center(lane));
assert.deepEqual(coords(route('homestead', 'town')[0]), center(yard.exits.find((e) => e.to === 'town')));
for (let level = 0; level <= 3; level++) {
  s.home.level = level;
  const room = 'home_' + level;
  assert.equal(region(room), 'homestead');
  const steps = route('town', room);
  assert.deepEqual(steps.map((p) => p.to), ['homestead', room]);
  assert.deepEqual(coords(steps[1]), [house.x + house.w / 2, house.z + house.d + .5]);
  assert.deepEqual(route(room, 'town').map((p) => p.to), ['homestead', 'town']);
}
assert.equal(region('homestead'), 'homestead');
assert.equal(region('cellar'), 'homestead');
assert.equal(region('home_2_up'), 'homestead');
s.home.level = 2;
s.quests.completed.push('q2_word');
activate('q2_kept', 2);
assert.deepEqual(questMap().stops.map((p) => p.to), ['homestead', 'home_2', 'cellar']);
assert.deepEqual(route('cellar', 'forest').map((p) => p.to), ['home_2', 'homestead', 'town', 'forest']);
assert.deepEqual(route('town', 'home_2_up').map((p) => p.to), ['homestead', 'home_2', 'home_2_up']);
enter('gate_e');
const portal = getMap('gate_e').props.find((p) => p.kind === 'portal' && p.hidden);
const exit = { kind: 'portal', x: portal.x, z: portal.z + 1.2 };
G.player.pos = exit;
assert.notDeepEqual(coords(route('gate_e', 'town')[0]), coords(exit));
G.world.interactables.push(exit);
assert.deepEqual(coords(route('gate_e', 'town')[0]), coords(exit));

s = reset();
activate('q_home', 1);
assert.deepEqual(questMap().maps, ['homestead']);
assert.deepEqual(coords(questMap().stops[0]), center(lane));
assert(questMap().pins.every((p) => yard.resources.some((r) => r.kind === 'stump' && r.x === p.x && r.z === p.z)));
activate('q_home', 2);
assert.deepEqual(questMap().maps, ['homestead']);
assert(questMap().pins.every((p) => yard.resources.some((r) => r.kind === 'rock' && r.x === p.x && r.z === p.z)));
assert.deepEqual(coords(resourceMarkers('minnow')[0]), getMap('town').waypoints.fishing_dock);
enter('homestead');
assert.deepEqual(coords(resourceMarkers('minnow')[0]), yard.waypoints.fishing_dock);
assert.equal(questMap().stops.length, 0);
s.home.built.bin = true;
s.home.shipping = [{ id: 'wood', n: 1 }];
assert.deepEqual(resourceMarkers('wood')[0], { map: 'homestead', x: yard.slots.bin[0], z: yard.slots.bin[1] + .8, label: 'Take back from the Shipping Bin' });

s = reset();
activate('sq_turnip');
assert.deepEqual(questMap().maps, ['homestead']);
assert.deepEqual(coords(questMap().pins[0]), yard.waypoints.home_board);
s.home.built.garden = true;
s.home.beds = [{ crop: 'turnip', days: 1, watered: false }];
assert.deepEqual(questMap().maps, ['homestead']);
assert.deepEqual(coords(questMap().pins[0]), [yard.slots.beds[0][0] + .5, yard.slots.beds[0][1] + 1.1]);

s = reset();
activate('q_home', 3);
assert.deepEqual(questMap().maps, ['home_0']);
assert.deepEqual(questMap().stops.map((p) => p.to), ['homestead', 'home_0']);
activate('q_tremor', 1);
assert.equal(tracked().key, 'q_tremor');
assert.match(questMap().pins[0].label, /White cloth/);
track('q_home');
assert.equal(questMap().pins.length, 0);
assert.match(questMap().note, /Wren/);
track(null);
assert.equal(tracked().key, 'q_tremor');

// The hearing marker follows the missing proof, the overnight wait and then Mira.
s = reset();
activate('q_rift', 2);
s.home.level = 1;
s.ch1 = { riftDay: s.time.day };
s.flags.warden_defeated = true;
s.rankbook = { filed: { 'E.mark': 1, 'E.roof': 1, 'E.steel': 1, 'E.table': 1, 'E.deed': 1 }, tally: {} };
assert.match(questMap().pins[0].label, /Build Garden Beds/);
s.rankbook.filed['E.field'] = 1;
assert.deepEqual(questMap().maps, ['home_1']);
s.time.day++;
assert.match(questMap().pins[0].label, /Mira/);
s.time.min = 23 * 60;
assert.equal(questMap().pins.length, 0);
assert.match(questMap().note, /Usually out/);
// A visiting player cannot hold the Bureau hearing in Mira's house.
enter('visit_mira');
assert.equal(questMap().pins.length, 0);
assert.equal(Quests.pendingTalk('mira'), null);
enter('town');
assert.equal(Quests.pendingTalk('mira').id, 'q_rift');

s = reset();
const delivery = { ...CONTRACTS.find((b) => b.target === 'iron_ore'), taken: true };
s.bounty.list = [delivery];
assert.match(questMap().pins[0].label, /Mine Iron Ore/);
s.inv.push({ id: delivery.target, n: delivery.count });
assert.match(questMap().pins[0].label, /Garrick/);
s.time.min = 23 * 60;
assert.match(questMap().pins[0].label, /Visit Garrick/);
enter('visit_garrick');
assert.deepEqual(questMap().maps, ['visit_garrick']);
assert.deepEqual(coords(questMap().pins[0]), getMap('visit_garrick').waypoints.garrick);
s.time.min = 10 * 60;
const hunt = { ...CONTRACTS.find((b) => b.target === 'greyback'), taken: true };
s.bounty.list = [hunt];
enter(hunt.named.map);
G.entities = [
  { kind: 'enemy', tag: hunt.target, pos: { x: 10, z: 12 }, dead: true },
  { kind: 'enemy', tag: hunt.target, pos: { x: 18, z: 15 } },
];
assert.deepEqual(questMap().pins.map(coords), [[18, 15]]);

for (const [id, def] of Object.entries(QUESTS)) {
  for (let i = 0; i < def.objectives.length + (def.turnIn ? 1 : 0); i++) {
    reset();
    activate(id, i);
    validate(questMap());
  }
}
for (const def of CONTRACTS) {
  s = reset();
  activate('q_register');
  s.rank = def.rank;
  const b = { ...def, taken: true };
  s.bounty.list = [b];
  track(contractKey(b));
  assert.equal(tracked().contract, b);
  validate(questMap());
  if (!b.to) {
    b.done = true;
    assert.equal(questMap().pins[0].label, 'Bounty Board');
  }
  b.claimed = true;
  assert.equal(tracked().key, 'q_register');
}
console.log('Quest map checks passed for', Object.keys(QUESTS).length, 'quests and', CONTRACTS.length, 'contracts.');

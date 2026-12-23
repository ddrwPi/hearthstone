// A week of ordinary routines, without the special gatherings that override them.
import assert from 'node:assert/strict';
import { Group, Vector2, Vector3 } from 'three';
import { PixelBuffer } from '../../src/art/pixel.js';
import { G } from '../../src/core/state.js';
import { NPCS, VILLAGERS, villagerId, npcShortName } from '../../src/data/npcs.js';
import { HOUSEHOLDS, RESIDENCES } from '../../src/data/residences.js';
import { household, visitMap } from '../../src/data/households.js';
import { HOME_DETAILS } from '../../src/data/homeDetails.js';
import { TOWNSFOLK } from '../../src/data/townsfolk.js';
import { newSave } from '../../src/systems/save.js';
import { tileRoute } from '../../src/world/routes.js';

globalThis.window = { addEventListener() {} };
const { Game } = await import('../../src/systems/game.js');
const { NPC } = await import('../../src/entities/npc.js');
const { World } = await import('../../src/world/world.js');
const { getMap } = await import('../../src/world/maps.js');
const { Life } = await import('../../src/systems/life.js');
const { Where, PRIVATE } = await import('../../src/systems/whereabouts.js');
const { npcLocation } = await import('../../src/systems/questguide.js');
const { npcMarker } = await import('../../src/systems/markerpoints.js');
const { doorstep, GREETING } = await import('../../src/systems/doorsteps.js');
const def = getMap('town');
const town = G.world = Object.assign(Object.create(World.prototype), {
  id: 'town', def, extraBlocks: new Set(), posts: new Map(), group: new Group(), doors: new Set(), interactables: [],
});
PixelBuffer.prototype.toCanvas = function () { return { width: this.w, height: this.h }; };
town.prepStairs(); town.buildBuildings();
const fountain = def.props.find((p) => p.kind === 'fountain');
const cast = [...Object.entries(NPCS), ...VILLAGERS.map((v) => ['v_' + villagerId(v), v, true]),
  ...TOWNSFOLK.map((t) => [t.id, t, true])];
const homes = def.buildings.filter((b) => b.owner);
const step = (b) => town.interactables.find((it) => it.id === b.id);
assert.equal(homes.length, HOUSEHOLDS.length);
assert.equal(RESIDENCES.length, 18);
assert.deepEqual(homes.flatMap((b) => household(b.owner)).sort(), [...Object.keys(NPCS), 'v_marten', 'tf_oldman', 'tf_oldwoman'].sort());
assert(!['forge', 'store', 'apoth', 'tavern', 'inn', 'academy'].some((id) => PRIVATE.has(id)));
const actor = (id) => Object.assign(Object.create(NPC.prototype), {
  kind: 'npc', id, def: cast.find(([key]) => key === id)[1], group: new Group(), pos: new Vector3(), villager: !NPCS[id], unnamed: id.startsWith('tf_'),
});

for (const state of ['early', 'rank E', 'open']) {
  const s = G.save = newSave({ name: 'Ash', look: { sheet: 'hero' }, trait: 'iron_will' });
  s.time.weather = 'sun';
  if (state !== 'early') { s.rank = 'E'; s.flags.ch1_done = true; }
  if (state === 'open') {
    s.town = { market: true, residential: true, leisure: true, gardens: true, artisan: true, combat: true };
    Object.assign(s.flags, { ch2_started: true, coach_arrived: true, gaunt_arrived: true, rhea_rift: true, ward_broken: true });
  }
  Life.dropCache();
  town.extraBlocks.clear();
  for (const gate of def.props.filter((p) => p.doorway && p.district && !town.districtOpen(p.district))) {
    for (const tile of gate.doorway) town.block(...tile);
  }
  for (const b of homes) {
    const door = step(b), closed = b.district && !town.districtOpen(b.district);
    assert(door?.kind === 'residence' && !door.enter && PRIVATE.has(b.id), b.id);
    assert(town.fitsAt(door.x, door.z, 0.3), 'Blocked step at ' + b.id);
    assert.equal(!!tileRoute(town, ...def.waypoints.plaza_n, door.x, door.z), !closed, state + ' access to ' + b.id);
    for (const member of household(b.owner)) {
      const n = actor(member);
      assert.equal(Where.home(member).b, b.id);
      const at = n.doorAt(b.id);
      assert(tileRoute(town, ...def.waypoints.plaza_n, ...at), state + ' walk home for ' + member);
      if (closed) {
        const gate = def.props.find((p) => p.kind === 'gate' && p.district === b.district);
        assert.deepEqual(at, [gate.x, gate.z + 1.4 * (gate.side || 1)]);
      } else assert.deepEqual(at, [b.door, b.z + b.d + 0.7]);
      if (n.def.hideUntilFlag && !s.flags[n.def.hideUntilFlag]) {
        assert(Where.now(n).away);
        assert(![door.name, ...doorstep(b.owner).lines].join(' ').includes(npcShortName(member)));
        assert.equal(door.label, 'Look');
      }
    }
  }
  // The alternative meeting places must work before the player pays for any districts.
  for (const wp of ['west_garden', 'east_garden', 'terrace_bench', 'pond_walk', 'knight_circle', 'east_road', 'fountain_east', 'tf_bench_e']) {
    const at = def.waypoints[wp];
    assert(town.fitsAt(...at, 0.3) && tileRoute(town, ...def.waypoints.plaza_n, ...at), state + ': ' + wp);
  }
  for (let day = 8; day <= 14; day++) for (let hour = 6; hour < 22; hour++) {
    s.time.day = day; s.time.min = hour * 60 + 40; s.scenes = { day, today: [] };
    G.entities = [];
    const near = [], groups = new Map();
    for (const [id, d, villager] of cast) {
      const npc = Object.assign(Object.create(NPC.prototype), { kind: 'npc', id, def: d, villager });
      const plan = Where.now(npc);
      if (plan.map !== 'town') continue;
      const [x, z] = npc.spotPos(plan.wp);
      npc.wp = plan.wp; G.entities.push(npc);
      if (Math.hypot(x - fountain.x, z - fountain.z) <= 5.5) near.push(id);
      if (!groups.has(plan.wp)) groups.set(plan.wp, []);
      groups.get(plan.wp).push(id);
      if (!id.startsWith('tf_')) assert(npcLocation(id.replace(/^v_/, '')), 'Missing directions for ' + id);
    }
    const when = state + ', day ' + day + ', hour ' + hour;
    assert(near.length <= 8, when + ' around fountain: ' + near);
    for (const [wp, ids] of groups) {
      if (wp.startsWith('plaza_') || wp === 'fountain_side') assert(ids.length <= 5, when + ' at ' + wp + ': ' + ids);
    }
    if (day === 12) { // Gale: keep lunch, the after-work conversation and Tobin's evening visit.
      const group = groups.get('fountain_side') || [];
      if (hour === 12) assert(group.includes('mira') && group.includes('pell'));
      if (hour === 19) assert(near.length <= 4 && group.includes('garrick') && group.includes('pell'), when);
      if (hour === 20) assert(['garrick', 'pell', 'tobin'].every((id) => group.includes(id)));
    }
  }
}
// Use the live prompt and real arrival code. A walker on the road cannot answer a knock or light a lamp.
const s = G.save, smoke = new Map();
town.puff = (hs, dt, on) => smoke.set(hs.b.id, on);
G.player = { pos: new Vector3(), face: new Vector2(0, -1), state: 'move' };
let spoken;
G.ui = { dialogue: { play(lines) { spoken = lines.map(([, text]) => text).join(' '); } } };
const details = new Set(), objects = new Set(), trips = [];
Game.transition = async (...args) => trips.push(args);
for (const b of homes) {
  const door = step(b), house = town.houses.find((hs) => hs.b.id === b.id);
  const id = visitMap(b.owner);
  const room = Object.assign(Object.create(World.prototype), {
    id, def: getMap(id), group: new Group(), interactables: [], extraBlocks: new Set(), posts: new Map(),
  });
  room.buildProps();
  assert.equal(room.def.resident, b.owner);
  assert.equal(room.def.name, door.name);
  const [x, z] = room.def.entries.door, [exit] = room.def.exits;
  assert.equal(exit.to, 'town');
  assert(room.fitsAt(x, z, 0.28) && room.fitsAt(x, exit.z0, 0.28));
  const [tx, tz] = town.def.entries[exit.entry];
  assert.equal(tx, door.x, 'Off-centre front door at ' + b.id);
  assert(town.fitsAt(tx, tz, 0.28) && Math.hypot(door.x - tx, door.z - tz) < 1, b.id + ' wrong doorstep');
  const detail = room.interactables.find((p) => p.kind === 'read');
  assert.equal(detail.name, HOME_DETAILS[b.owner].name);
  assert(room.fitsAt(detail.x, detail.z, 0.28) && tileRoute(room, x, z, detail.x, detail.z), 'Unreachable object in ' + id);
  objects.add(detail.name);
  assert(house.home && house.mat, b.id);
  G.player.pos.set(door.x, 0, door.z + 0.25);
  G.entities = [];
  Game.focus = Game.findFocus();
  assert.equal(Game.focus, door);
  Game.interact();
  assert.match(spoken, /No one answers/);
  details.add(doorstep(b.owner).lines[0]);
  for (const member of household(b.owner)) {
    const n = actor(member), end = (n.def.hours || Where.hours(member))[1];
    s.time.min = end * 60 + 5;
    G.entities = [n];
    n.plan = Where.now(n);
    assert.equal(n.plan.inside, b.id, member);
    assert(n.plan.awake, member + ' should get some time awake at home');
    n.leaving = n.doorOf(n.plan);
    town.updateHouses(1, 1);
    assert.equal(house.mat.emissiveIntensity, 0);
    assert.match(doorstep(b.owner).lines.at(-1), /No one answers/);
    n.arriveDoor();
    town.updateHouses(1, 1);
    assert(house.mat.emissiveIntensity > 0);
    assert.equal(door.label, 'Visit');
    assert.equal(doorstep(b.owner).host, member);
    assert(GREETING[member]);
    const marker = npcMarker(member.replace(/^v_/, ''));
    assert.equal(marker.map, 'town');
    assert.deepEqual([marker.x, marker.z], [door.x, door.z]);
    await Game.interact();
    assert.deepEqual(trips.pop(), [id, 'door']);
    G.world = room;
    n.sync = () => {};
    n.placeAtSchedule(true);
    assert(n.visibleNow && n.plan.map === id && n.wp === member, 'Missing host ' + member);
    assert(room.fitsAt(n.pos.x, n.pos.z, 0.3) && tileRoute(room, x, z, n.pos.x, n.pos.z), 'Unreachable host ' + member);
    G.player.pos.set(detail.x, 0, detail.z);
    Game.focus = Game.findFocus();
    assert.equal(Game.focus, detail);
    Game.interact();
    assert.equal(spoken, HOME_DETAILS[b.owner].lines.join(' '));
    G.world = town;
    Game.focus = door;
    G.player.pos.set(door.x, 0, door.z + 0.25);
    const bed = Where.home(member).bed;
    if (bed >= 26) continue; // Calder stays up past the end of the game day.
    s.time.min = bed * 60;
    n.placeAtSchedule(true);
    town.updateHouses(1, 1);
    assert.equal(house.mat.emissiveIntensity, 0);
    assert.equal(door.label, 'Look');
    assert.match(doorstep(b.owner).lines.at(-1), /asleep/);
  }
}
assert.equal(details.size, homes.length);
assert.equal(objects.size, homes.length);
assert.equal(trips.length, 0);
// Visits can begin before a late shift, and both families have time together.
for (const key of ['linnet', 'calder', 'sable', 'goldie', 'odessa', 'v_marten', 'tf_oldman', 'tf_oldwoman']) {
  const n = actor(key), [start] = n.def.hours || Where.hours(key);
  s.time.min = (start - 0.5) * 60;
  G.entities = [n]; n.placeAtSchedule(true);
  assert.equal(doorstep(Where.home(key).owner).host, key);
  s.time.min = start * 60;
  assert(!doorstep(Where.home(key).owner).host); // the old prompt cannot admit you once the shift starts
}
// Both residents of the original cottage keep their own hours and ambient speech.
G.entities = household('elders').map(actor);
for (const n of G.entities) n.sync = () => {};
for (const [hour, expected] of [[7, 'Visit'], [8, 'Knock'], [18, 'Visit'], [21, 'Look']]) {
  s.time.min = hour * 60;
  for (const n of G.entities) {
    n.placeAtSchedule(true);
    assert(n.unnamed && n.villager && n.def.lines.length);
    assert.equal(Where.home(n.id).bed, 21);
  }
  assert.equal(doorstep('elders').label, expected);
}
for (const owner of ['maddy', 'pell']) {
  s.time.min = 22.5 * 60;
  const id = visitMap(owner);
  G.world = Object.assign(Object.create(World.prototype), { id, def: getMap(id), extraBlocks: new Set(), posts: new Map() });
  G.entities = household(owner).map(actor);
  for (const n of G.entities) {
    n.sync = () => {};
    n.placeAtSchedule(true);
    assert.equal(n.plan.map, id);
  }
  s.time.min = 23.75 * 60;
  for (const n of G.entities) n.followPlan(1);
  const first = G.entities.find((n) => !n.plan.awake);
  assert.equal(first.leaving, '@bed');
  assert.deepEqual(first.route.at(-1), G.world.def.bedsides[first.id]);
  assert.equal(doorstep(owner).host, G.entities.find((n) => n.plan.awake).id);
}
G.world = town;
// When the clock rolls past midnight, the bard must come out of the tavern before his house lights.
const bard = actor('calder');
G.entities = [bard];
s.time.min = 24 * 60;
bard.sync = () => {};
bard.hide('tavern');
bard.plan = { map: 'tavern', wp: 'corner' };
bard.followPlan(1);
assert(bard.visibleNow && bard.route?.length && bard.leaving === Where.home('calder').b);
assert.deepEqual([bard.pos.x, bard.pos.z], bard.doorPos('tavern'));
for (const id of ['sable', 'jessamy']) {
  const n = actor(id);
  s.time.min = 24 * 60 + 15;
  n.placeAtSchedule(true);
  assert(n.plan.awake && n.in === Where.home(id).b, id + ' must have time to walk home from the gate');
}
const hunter = actor('rhea'), lodging = step(homes.find((b) => b.owner === hunter.id));
G.entities = [hunter];
s.time.min = 11 * 60;
s.team = { rhea: { fell: s.time.day } };
hunter.placeAtSchedule(true);
assert.equal(lodging.label, 'Look');
assert.match(doorstep(lodging.owner).lines.at(-1), /recovering/);
delete s.team.rhea;
s.time.min = 22 * 60 + 15;
for (const partner of ['mira', 'maddy']) {
  const door = step(homes.find((b) => b.owner === partner));
  s.romance = { partner, movedIn: s.time.day };
  G.entities = household(partner).map(actor);
  for (const n of G.entities) n.placeAtSchedule(true);
  assert.equal(G.entities[0].in, '@home');
  if (partner === 'maddy') {
    assert.equal(Where.home('wren').b, door.id);
    assert(!door.name.includes('Maddy'));
    assert.equal(doorstep(partner).host, 'wren');
  } else assert.match(doorstep(partner).lines.at(-1), /Homestead/);
}
s.time.min = 12 * 60;
const smith = actor('garrick');
G.entities = [smith]; smith.visibleNow = true; smith.wp = 'forge_front';
smith.route = [def.waypoints.forge_front];
town.updateHouses(1, 0);
assert.equal(smoke.get('forge'), false);
smith.route = null;
town.updateHouses(1, 0);
assert.equal(smoke.get('forge'), true);
smith.wp = 'plaza_w'; town.updateHouses(1, 0);
assert.equal(smoke.get('forge'), false);
console.log('Households, district routes, home visits, personal objects, bedtime lights and forge smoke passed.');
console.log('Town routines, directions and fountain gatherings passed for all seven weekdays in three stages of town access.');

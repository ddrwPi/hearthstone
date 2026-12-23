// Run with npm run check:doors. Exercise the town's real steps, collision and access rules without WebGL.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DefaultLoadingManager, Group, Raycaster, Vector2, Vector3 } from 'three';
import { G } from '../../src/core/state.js';
import { HOUSEHOLDS, RESIDENCES } from '../../src/data/residences.js';
import { visitMap } from '../../src/data/households.js';
import { PixelBuffer } from '../../src/art/pixel.js';
import { newSave } from '../../src/systems/save.js';
import { migrateTown } from '../../src/systems/townMove.js';
import { tileRoute } from '../../src/world/routes.js';

globalThis.window = { addEventListener() {} };
const { Game } = await import('../../src/systems/game.js');
const { Base } = await import('../../src/systems/base.js');
const { Player } = await import('../../src/entities/player.js');
const { Input } = await import('../../src/core/input.js');
const { World } = await import('../../src/world/world.js');
const { buildProp } = await import('../../src/world/props.js');
const { getMap } = await import('../../src/world/maps.js');
const { preloadHouse, preloadResidences } = await import('../../src/world/house.js');
const { preloadHomeInteriors } = await import('../../src/world/homeInterior.js');
const { HOME_MAPS } = await import('../../src/world/interiors.js');
PixelBuffer.prototype.toCanvas = function () { return { width: this.w, height: this.h }; };

const s = G.save = newSave({ name: 'Ash', look: { sheet: 'hero' }, trait: 'iron_will' });
const town = G.world = Object.assign(Object.create(World.prototype), {
  id: 'town', def: getMap('town'), group: new Group(), anims: [], groundCover: [],
  doors: new Set(), interactables: [], extraBlocks: new Set(), posts: new Map(),
});
town.prepStairs(); town.buildBuildings();
const p = G.player = Object.assign(Object.create(Player.prototype), {
  pos: new Vector3(), face: new Vector2(0, -1), radius: 0.28, state: 'move',
});
const trips = [], messages = [];
Game.transition = (...args) => trips.push(args);
G.ui = { dialogue: { play: (lines) => messages.push(lines[0][1]) }, panels: {}, menu: {} };
const npc = (x, z) => ({ kind: 'npc', visibleNow: true, pos: { x, z }, def: { name: 'Walker' } });
const steer = (x, z) => Object.assign(Input.stick, { x, z, active: !!(x || z) });
const doors = [...town.doors].filter((d) => d.type === 'building');
assert.equal(doors.length, town.def.buildings.filter((b) => b.enter).length);
assert(!town.interactables.some((it) => it.enter));

function checkExit(door, outside = town) {
  const room = getMap(door.enter.map);
  const [x, z] = room.entries.door;
  G.world = Object.assign(Object.create(World.prototype), { def: room, extraBlocks: new Set(), posts: new Map() });
  G.entities = [npc(x, z + 0.8)];
  p.pos.set(x, 0, z);
  for (let i = 0; i < 12; i++) p.moveBy(0, 0.1);
  const exit = room.exits.find((e) => e.to === outside.id);
  assert(p.pos.x >= exit.x0 && p.pos.x <= exit.x1 && p.pos.z >= exit.z0 && p.pos.z <= exit.z1, door.name + ' exit blocked');
  G.world = outside;
  G.entities = [];
  const [tx, tz] = outside.def.entries[exit.entry];
  p.pos.set(tx, 0, tz);
  steer(0, 1);
  assert(!Game.checkDoor(), door.name + ' sent the player straight back in');
}

for (const door of doors) {
  const { x, z, interact } = door;
  p.pos.set(x, 0, z);
  for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [0.98, -0.2]]) {
    steer(dx, dz);
    assert(!Game.checkDoor(), door.name + ' should require inward movement');
  }
  steer(0, -1);
  p.pos.x = x + 1;
  assert(!Game.checkDoor(), door.name + ' should not open at the wall');
  p.pos.x = x;
  G.ui.dialogue.active = true;
  assert(!Game.checkDoor(), 'a conversation started this frame');
  G.ui.dialogue.active = false;
  if (['bureau', 'academy', 'auction', 'tower'].includes(interact)) {
    assert(Game.checkDoor());
    assert.equal(door.label, 'Closed');
    assert(!Game.checkDoor(), 'holding forward at a locked door repeated the message');
    assert.equal(messages.length, 1);
    assert(messages.pop());
    assert.equal(trips.length, 0);
    if (interact === 'bureau') s.quests.completed.push('q_register');
    else s.flags[{ academy: 'academy_open', auction: 'gaunt_arrived', tower: 'ch2_done' }[interact]] = true;
  }
  // A person on the approach and two sheltering under the awning.
  G.entities = [npc(x, z + 1.2), npc(x - 0.45, z + 0.15), npc(x + 0.45, z + 0.15)];
  p.pos.z = z + 2;
  assert.equal(Game.findFocus().label, 'Talk');
  assert(!Game.checkDoor(), 'too far from the step');
  for (let i = 0; i < 40; i++) {
    p.moveBy(0, -0.1);
    if (Game.checkDoor()) break;
  }
  assert.deepEqual(trips.pop(), [door.enter.map, 'door'], door.name);
  assert.equal(door.label, 'Walk in');
  checkExit(door);
}

const yard = G.world = Object.assign(Object.create(World.prototype), {
  id: 'homestead', def: getMap('homestead'), group: new Group(), anims: [], groundCover: [],
  doors: new Set(), interactables: [], extraBlocks: new Set(), posts: new Map(), lamps: [], lightCount: 0,
});
yard.prepStairs();

// A reachable exit can still fire in midstream. Walk beside both rails and down the centre
// and check the player's whole footprint is on dry ground before the fade.
for (const [world, destination, start, dir] of [[town, yard, 'home', 1], [yard, town, 'from_town', -1]]) {
  const [startX, mid] = world.def.entries[start];
  const exit = world.def.exits.find(e => e.to === destination.id);
  const [arrivalX, arrivalZ] = destination.def.entries[exit.entry];
  assert.equal(destination.tile(arrivalX, arrivalZ).t, dir > 0 ? 'path' : 'cobble');
  for (const z of [mid - 1.65, mid, mid + 1.65]) {
    let x = startX;
    const surfaces = [];
    while (x < exit.x0 || x > exit.x1 || z < exit.z0 || z > exit.z1) {
      const surface = world.tile(x, z).t;
      if (surfaces.at(-1) !== surface) surfaces.push(surface);
      const [next] = world.move(x, z, dir * .1, 0, p.radius);
      assert(next !== x && Math.abs(next - startX) < 16, world.id + ' bridge lane blocked at ' + [x, z]);
      x = next;
    }
    const crossing = ['cobble', 'wood', 'path'];
    if (dir < 0) crossing.reverse();
    assert.deepEqual(surfaces, crossing);
    for (const dx of [-p.radius, p.radius]) assert.equal(world.tile(x + dx, z).t, crossing.at(-1));
  }
}

// Exercise the shipped Blender exports through the game's loaders, without a web server.
globalThis.ProgressEvent ??= class extends Event {};
const models = new Map();
for (const file of ['homestead.glb', 'homestead-interiors.glb', 'emberhollow-houses.glb', 'emberhollow-interiors.glb', 'grand-tavern-interior.glb']) {
  const data = await readFile(new URL('../../public/models/' + file, import.meta.url));
  models.set('./models/' + file, URL.createObjectURL(new Blob([data])));
}
DefaultLoadingManager.setURLModifier(path => models.get(path) ?? path);
try {
  await Promise.all([preloadHouse(), preloadHomeInteriors(), preloadResidences()]);
} finally {
  DefaultLoadingManager.setURLModifier();
  for (const url of models.values()) URL.revokeObjectURL(url);
}

// Check the actual exported roofs and dormers in addition to the map builder's roof envelopes.
// Look from the front steps towards the southern camera, including a low angle on the approach.
const streets = Object.assign(Object.create(World.prototype), {
  id: 'town', def: town.def, group: new Group(), doors: new Set(), interactables: [],
});
streets.buildBuildings();
streets.group.updateMatrixWorld();
const cottages = [];
for (const { b, mat, chimney } of streets.houses.filter((h) => RESIDENCES.some(r => r.id === h.b.id))) {
  const house = streets.group.getObjectByName('Residence_' + b.owner);
  assert(house, 'Missing Blender residence for ' + b.owner);
  assert.equal(house.getObjectByName(b.owner + '_Glass').material, mat);
  assert.equal(house.position.x, b.door);
  assert(Math.abs(chimney[0] - b.door) < b.w / 2 && chimney[2] > b.z && chimney[2] < b.z + b.d, b.id);
  cottages.push(house);
}
assert.equal(cottages.length, RESIDENCES.length);
for (const b of town.def.buildings) {
  const y = streets.heightAt(b.x + 0.5, b.z + 0.5);
  for (const slope of [1.1, 1.6]) {
    const direction = new Vector3(0, 1, slope).normalize();
    for (let x = b.x; x <= b.x + b.w; x += 0.5) {
      const point = new Vector3(x, y + 0.15, b.z + b.d + 1.5);
      const hit = new Raycaster(point, direction, 0, 16).intersectObjects(cottages)[0];
      assert(!hit, hit?.object.name + ' covers ' + b.id + ' from the street');
    }
  }
}

// No model should change the walkable heights. Sample each entry and every
// stair tread, including the negative heights of the return stairs.
const visits = HOUSEHOLDS.map(b => visitMap(b.owner));
for (const id of [...HOME_MAPS, 'past_cottage', 'cellar', 'tavern', ...visits]) {
  const def = getMap(id);
  const room = Object.assign(Object.create(World.prototype), { id, def, group: new Group() });
  room.prepStairs();
  room.buildTerrain();
  const model = room.group.getObjectByName('Interior_' + id);
  assert(model, 'Missing Blender interior for ' + id);
  model.updateMatrixWorld();
  function checkFloor(x, z) {
    const y = room.heightAt(x, z);
    const ray = new Raycaster(new Vector3(x, y + 0.1, z), new Vector3(0, -1, 0), 0, 0.2);
    assert(ray.intersectObject(model).length, id + ' missing floor at ' + [x, z, y]);
  }
  for (const [x, z] of Object.values(def.entries)) checkFloor(x, z);
  if (id === 'tavern') {
    Object.assign(room, { extraBlocks: new Set(), posts: new Map() });
    assert(model.getObjectByName('tavern_Flame'), 'The hearth must go out independently during the cold');
    const [doorX, doorZ] = def.entries.door;
    const reachable = (x, z) => {
      checkFloor(x, z);
      assert(room.fitsAt(x, z, p.radius) && tileRoute(room, x, z, doorX, doorZ), 'Unreachable tavern spot ' + [x, z]);
    };
    for (const [x, z] of Object.values(def.waypoints)) reachable(x, z);
    for (const { x, z, use, read } of def.props) {
      const action = use || read;
      if (action) reachable(x + (action.dx ?? 0), z + (action.dz ?? 0.9));
    }
    const tables = def.props.filter(prop => prop.art === 'table');
    assert.deepEqual(tables.map(t => t.pair).sort(), [0, 1, 2]);
    for (const { x, z, seat } of tables) {
      assert(room.blocked(x, z));
      for (const sx of [x - seat, x + seat]) {
        // The same seats must line up in the exported model and the collision map.
        const ray = new Raycaster(new Vector3(sx, 0.45, z), new Vector3(0, -1, 0), 0, 0.2);
        assert(room.blocked(sx, z) && ray.intersectObject(model).length, 'Missing tavern seat ' + [sx, z]);
        reachable(...room.restorePosition([sx, z], p.radius));
      }
    }
  }
  if (def.resident) {
    for (const [x, z] of Object.values(def.waypoints)) checkFloor(x, z);
    const detail = def.props.find(p => p.read);
    checkFloor(detail.x, detail.z);
    assert(model.getObjectByName(id + '_Carving') && model.getObjectByName(id + '_Pane'));
    // A clear floor tile can still be hidden behind a tall piece of furniture.
    const stations = { ...def.waypoints, entry: def.entries.door, detail: [detail.x, detail.z] };
    for (const [station, [x, z]] of Object.entries(stations)) {
      for (const zoom of [0.65, 0.82, 1, 1.35]) {
        const camera = new Vector3(def.bounds.minX, 17 * zoom, def.bounds.maxZ + 20 * zoom);
        for (const height of [0.58, 1.05, 1.36]) for (const side of [-0.19, 0, 0.19]) {
          const from = new Vector3(x + side, height, z - height * 0.203);
          const ray = new Raycaster(from, camera.clone().sub(from).normalize(), 0, 10);
          const hit = ray.intersectObject(model).find(h => h.object.name);
          assert(!hit, `${id}: ${hit?.object.name} obscures ${station} at zoom ${zoom}`);
        }
      }
    }
  }
  def.tiles.forEach((t, i) => {
    if (!t.ramp) return;
    for (let j = 0; j < t.ramp.n; j++) checkFloor(i % def.w + 0.5, Math.floor(i / def.w) + (j + 0.5) / t.ramp.n);
  });
}
for (let level = 0; level <= 3; level++) {
  s.home.level = level; Base.refresh();
  const model = yard.group.getObjectByName('Homestead' + level);
  assert(model, 'Missing Blender exterior for house level ' + level);
  const view = buildProp(town.def.props.find(p => p.kind === 'homesteadView'), 0, town.ctx());
  assert(view.getObjectByName(model.name), 'The house across the brook must match the current upgrade');
  if (level) {
    assert.deepEqual(yard.homeHearth.chimney, model.userData.chimney);
    const [x, y, z] = model.userData.dormerRidge;
    model.updateMatrixWorld();
    const ray = new Raycaster(new Vector3(x, y + 1, z), new Vector3(0, -1, 0));
    const roof = ray.intersectObject(model)[0];
    assert(roof && Math.abs(roof.point.y - y) < 0.04, 'Soot must sit on the roof');
  } else {
    assert(!yard.homeHearth, 'The ruined hearth should be cold');
  }
  Base.refresh();
  assert.equal(yard.group.getObjectByName(model.name), model, 'Garden actions should keep the house');
  assert.equal(yard.doors.size, 1);
  const home = [...yard.doors].find((d) => d.kind === 'house');
  p.pos.set(home.x, 0, home.z);
  assert(!Game.findFocus());
  steer(0, -1);
  assert(Game.checkDoor());
  assert.deepEqual(trips.pop(), ['home_' + level, 'door']);
  checkExit(home, yard);
}
assert.equal(yard.lamps.length, 2);
Base.unmount();
G.world = town;
assert.equal(town.doors.size, doors.length);
const forge = town.interactables.find((it) => it.id === 'forge');
p.pos.set(forge.x, 0, forge.z);
steer(0, -1);
assert(!Game.checkDoor());
assert.equal(Game.findFocus().label, 'Shop');
G.entities = [npc(forge.x, forge.z)];
p.pos.z += 0.65;
p.moveBy(0, -0.1);
assert(Math.abs(p.pos.z - forge.z - 0.6) < 1e-6, 'NPC collision away from walk-in doors');
assert.equal(trips.length + messages.length, 0);

// The side stairs must reach both terrace homes without giving anyone a way round a closed gate.
const { entries, waypoints, buildings, props, origin: [ox, oz] } = town.def;
const fromPlaza = (x, z) => tileRoute(town, ...waypoints.plaza_n, x, z);
for (const gate of props.filter((p) => p.district && p.doorway)) {
  for (const tile of gate.doorway) town.block(...tile);
}
for (const gate of props.filter(p => p.district && p.doorway)) {
  const entry = town.def.districts[gate.district].entry;
  assert(!fromPlaza(...entries[entry].slice(0, 2)), entry);
}
for (const entry of ['home', 'from_forest', 'bureau_door']) assert(fromPlaza(...entries[entry].slice(0, 2)), entry);
assert(fromPlaza(...waypoints.homestead_gate));
assert(fromPlaza(...waypoints.fishing_dock));
for (const [start, z, dir] of [[4.5, -1.5, 1], [45.5, -1.5, -1]]) {
  let x = ox + start;
  for (let i = 0; i < 20; i++) [x] = town.move(x, oz + z, dir * 0.1, 0, p.radius);
  assert(Math.abs(x - (ox + start + dir * 2)) < 1e-6, 'blocked terrace stairs at ' + [start, z]);
}
for (const id of ['mira_house', 'house_nw']) {
  const b = buildings.find((b) => b.id === id);
  assert(fromPlaza(b.door, b.z + b.d + 0.7), id);
}
assert(fromPlaza(...waypoints.mira_home));

// Staff at their usual posts should leave the front step and its action clear.
for (const [id, post, label] of [['shelter', 'shelter_front', 'Visit'], ['bathhouse', 'bath_front', 'Bathe']]) {
  const door = town.interactables.find((it) => it.id === id);
  G.entities = [npc(...waypoints[post])];
  p.pos.set(door.x, 0, door.z + 0.6);
  assert.equal(Game.findFocus()?.label, label);
}

// Old terrace saves: next to the locked districts, inside the new walls, and just grazing a wall.
for (const [x, z] of [[12.5, -9.5], [38.5, -9.5], [39.5, -3.5], [39.5, -1.9]]) {
  const at = town.restorePosition([ox + x, oz + z], p.radius);
  assert(town.fitsAt(...at, p.radius) && fromPlaza(...at), 'stranded town save at ' + [x, z]);
}
assert.deepEqual(town.restorePosition(waypoints.mira_home, p.radius), waypoints.mira_home);
// A local save from the old farm and another from before maps stored their origins.
const oldFarm = {
  map: 'town', origins: { town: [20, 18] }, pos: [62.5, 50.2],
  home: { level: 3, beds: [{ crop: 'turnip', days: 2, watered: true }], chest: [{ id: 'wood', n: 22 }] },
  clearedBrush: { town: { '43,35': 1 } },
  resources: { 'town:stump:46,39': 12, 'town:moonpetal:-11,57': 12, 'town:berry:30,30': 12, 'forest:herb:11,3': 11 },
};
const oldHome = structuredClone(oldFarm.home);
migrateTown(oldFarm, town.def, yard.def);
assert.equal(oldFarm.map, 'homestead');
assert(oldFarm.pos.every((v, i) => Math.abs(v - yard.def.entries.home[i]) < 1e-6));
assert.deepEqual(oldFarm.home, oldHome);
assert.deepEqual(oldFarm.clearedBrush, { homestead: { '21,21': 1 } });
assert.deepEqual(oldFarm.resources, { 'homestead:stump:26,35': 12, 'town:moonpetal:-20,67': 12, 'town:berry:35,34': 12, 'forest:herb:11,3': 11 });
for (const key of Object.keys(oldFarm.resources)) {
  const target = { town, homestead: yard }[key.split(':')[0]];
  if (target) assert(target.def.resources.some(q => q.id === key), key);
}
const moved = structuredClone(oldFarm);
migrateTown(oldFarm, town.def, yard.def);
assert.deepEqual(oldFarm, moved);
const oldPlaza = { map: 'town', pos: [24.5, 22.9] };
migrateTown(oldPlaza, town.def, yard.def);
assert.deepEqual(oldPlaza.pos, [ox + 24.5, oz + 22.9]);
const interior = { map: 'home_1', pos: [4, 5] };
migrateTown(interior, town.def, yard.def);
assert.deepEqual(interior.pos, [4, 5]);
console.log(`Door checks passed for ${doors.length} public buildings, ${visits.length} residences and all four home levels.`);

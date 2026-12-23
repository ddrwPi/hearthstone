// Run npm run check:wilderness after re-exporting the Blender scene.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Raycaster, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { getMap } from '../../src/world/maps.js';
import { setCavePassage } from '../../src/world/millCaveMap.js';
import { tileRoute } from '../../src/world/routes.js';
import { LEVEL } from '../../src/world/geo.js';
import { flights } from '../../src/world/steps.js';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
async function model(file) {
  const bytes = await readFile(new URL('../../public/models/' + file, import.meta.url));
  return (await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '')).scene;
}
const scene = await model('wilderness.glb'), caveArt = await model('millwater-cave.glb');
function part(name, source = scene) {
  const obj = source.getObjectByName(name);
  assert(obj?.isMesh, 'Missing mesh ' + name);
  const a = obj.geometry.attributes;
  for (const key of ['color', 'uv', 'normal']) assert.equal(a[key]?.count, a.position.count, name + ' ' + key);
  return obj;
}

// Trace the profile of the wood itself. A line painted on a flat post cannot pass.
const post = part('MerrowPost');
const ray = new Raycaster(new Vector3(.14, 0, .5), new Vector3(0, 0, -1));
let cuts = 0, inside = false;
for (let i = 400; i < 1460; i += 4) {
  ray.ray.origin.y = i / 1000;
  const hit = ray.intersectObject(post)[0];
  assert(hit, 'Hole in the post at ' + i);
  const recessed = hit.point.z < .201;
  if (recessed && !inside) cuts++;
  inside = recessed;
}
assert.equal(cuts, 6, "Pip's six summers");
for (const name of ['NameMoss', 'MerrowStone', 'Cascade']) part(name);

function top(mesh, x, z) {
  ray.set(new Vector3(x, 6, z), new Vector3(0, -1, 0));
  return ray.intersectObject(mesh)[0]?.point.y;
}
for (const [id, landmark] of [['forest', 'MerrowHouse'], ['millwater', 'ValeMill'], ['deepwood', 'ElswythStand']]) {
  const map = getMap(id);
  const tile = (x, z) => x >= 0 && z >= 0 && x < map.w && z < map.d ? map.tiles[z * map.w + x] : null;
  const ruin = map.props.find(p => p.kind === 'ruin');
  assert.equal(ruin.wildModel, landmark);
  for (const p of map.props) if (p.wildModel) part(p.wildModel);
  if (id === 'millwater') {
    // The landing passes over submerged rocks and under the cave arch.
    const falls = map.props.find(p => p.kind === 'waterfall');
    for (const name of [falls.wildModel, 'Cascade']) {
      const pos = part(name).geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const t = tile(Math.floor(falls.x + pos.getX(i)), Math.floor(falls.z + pos.getZ(i)));
        const y = pos.getY(i) - .2; // the cliff is rooted at water level
        assert(t?.t === 'water' || (t?.landing && (y < 0 || y > 1.65)), name + ' obstructs the bank');
      }
    }
    const landing = part('Landing', caveArt);
    assert.equal(map.tiles.filter(t => t.landing).length, 13);
    map.tiles.forEach((t, i) => {
      if (!t.landing) return;
      const x = i % map.w + .5, z = Math.floor(i / map.w) + .5;
      assert(!t.block && t.t === 'cobble' && t.h === 0, 'Blocked fallback path at ' + [x, z]);
      assert(Math.abs(top(landing, x - 33, z - 12)) <= .025, 'Missing landing stone at ' + [x, z]);
    });
  }
  // Check both feet on each door tile, clear of the seam between floorboards.
  for (const x of ruin.door) for (const offset of [-.1, .1]) {
    const y = top(part(landmark), x + .5 + offset - ruin.x, 1.57);
    assert(y < .15, landmark + ' threshold at ' + (x + .5 + offset));
  }
  for (const { model, x0, x1, z0, z1 } of map.decks) {
    const mesh = part(model);
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      assert.equal(tile(x, z).t, 'wood', model + ' fallback deck');
      const y = top(mesh, x - (x0 + x1) / 2, z - (z0 + z1) / 2);
      assert(Math.abs(y - tile(x, z).h * LEVEL) < .04, model + ' deck at ' + [x, z]);
    }
  }
  for (const { tiles, ramp } of flights(tile, map.w, map.d)) {
    const rise = ramp.hi - ramp.lo, width = tiles.length;
    const mesh = part('Stair' + width + 'W' + rise + 'H');
    const count = Math.max(2, Math.round(rise * LEVEL / .25));
    for (let i = 0; i < count; i++) for (let j = 0; j < width; j++) {
      const y = top(mesh, j + .5 - width / 2, .5 - (i + .5) / count);
      assert(Math.abs(y - rise * LEVEL * (i + 1) / (count + 1)) < .01, mesh.name + ' tread ' + i);
    }
  }
}

// Exercise real collision and route queries without creating a renderer.
globalThis.window = { addEventListener() {} };
await import('../../src/systems/game.js'); // Initialise the shared systems in the game's import order.
const { World } = await import('../../src/world/world.js');
function walkMap(id) {
  const world = Object.assign(Object.create(World.prototype), { id, def: getMap(id), extraBlocks: new Set(), posts: new Map() });
  world.prepStairs();
  return world;
}
const mill = walkMap('millwater'), cave = walkMap('mill_cave');
const insideExit = (e, x, z) => x >= e.x0 && x <= e.x1 && z >= e.z0 && z <= e.z1;
function crossing(from, to, start) {
  const exit = from.def.exits.find(e => e.to === to.id);
  const [x, z] = to.def.entries[exit.entry];
  assert(to.fitsAt(x, z, .28) && !to.def.exits.some(e => insideExit(e, x, z)), 'Unsafe arrival in ' + to.id);
  for (let u = Math.floor(exit.x0) + .5; u <= exit.x1; u++) for (let v = Math.floor(exit.z0) + .5; v <= exit.z1; v++) {
    if (insideExit(exit, u, v) && from.fitsAt(u, v, .28) && tileRoute(from, start[0], start[1], u, v)) return [x, z];
  }
  assert.fail('No walkable exit to ' + to.id);
}
const door = crossing(mill, cave, mill.def.entries.from_wood_west);
for (const name of ['Camp', 'Scales', 'Cloth', 'Penny', 'Stone', 'Cover', 'Shelf', 'Recess', 'Stream', 'Lode', 'Glow']) part(name, caveArt);
// Cast from head height so the overhead timbers can span the walk.
const rock = part('Rock', caveArt), recess = part('Recess', caveArt);
cave.def.tiles.forEach((tile, i) => {
  if (tile.block || !['cobble', 'wood'].includes(tile.t)) return;
  const x = i % cave.def.w + .5, z = Math.floor(i / cave.def.w) + .5;
  ray.set(new Vector3(x, 1.65, z), new Vector3(0, -1, 0));
  const floor = ray.intersectObject(tile.concealed && z < 5 ? recess : rock)[0]?.point.y;
  assert(Math.abs(floor) < .18, 'Cave floor or obstruction at ' + [x, z]);
});
for (const open of [false, true]) {
  setCavePassage(cave, open);
  for (const x of [18, 19]) assert.equal(cave.blocked(x, 5), !open, 'Millstone passage at ' + x);
  const back = crossing(cave, mill, door);
  assert(tileRoute(mill, ...back, ...mill.def.entries.mill.slice(0, 2)), 'Return to the mill');
  for (const kind of ['land_cloth', 'land_millstone', 'land_shelf', 'read']) {
    const p = cave.def.props.find(p => kind === 'read' ? p.read : p.use?.kind === kind);
    assert(p, 'Missing cave interaction ' + kind);
    const use = p.use || p.read;
    const x = p.x + (use.dx || 0), z = p.z + (use.dz ?? (p.use ? .9 : .8));
    assert(cave.fitsAt(x, z, .28), 'Blocked interaction at ' + use.name);
    const reachable = open || kind !== 'land_shelf';
    assert.equal(!!tileRoute(cave, ...door, x, z), reachable, use.name + ' access, open=' + open);
    const restored = cave.restorePosition([x, z], .28);
    assert.equal(restored[0] === x && restored[1] === z, reachable, use.name + ' save position, open=' + open);
  }
}

// Begin with a working mill and an ordinary coin. Only the penny folded in
// the cloth fits the millstone. Leave and reload at each step of the puzzle.
const { G, Events } = await import('../../src/core/state.js');
const { newSave } = await import('../../src/systems/save.js');
const { Land, landDefaults } = await import('../../src/systems/land.js');
const { Inv } = await import('../../src/systems/inventory.js');
G.world = cave;
G.save = newSave({ look: { sheet: 'hero' }, trait: 'iron_will' });
G.save.map = cave.id;
landDefaults(G.save);
const area = () => Land.area('millwater');
Object.assign(area(), { hearth: 2, rift: 1, wheel: true, flourDay: 1 });
const initial = { ...area() };
Inv.give('old_coin');
const secrets = [];
const stop = Events.on('secret', e => secrets.push(e.id));
G.ui = { dialogue: { play: lines => lines.at(-1)?.choice } };
const ask = kind => Land.use({ kind });
assert.equal(ask('land_millstone'), undefined, 'An ordinary coin must not fit');
assert.deepEqual(area(), initial);
for (const [kind, stage] of [['land_cloth', 'penny'], ['land_millstone', 'open'], ['land_shelf', 'open']]) {
  const before = { ...area() };
  if (before.cave !== 'open') assert.equal(ask('land_shelf'), undefined, 'No reward through the rock');
  const [, leave] = ask(kind);
  leave.fx?.();
  assert.deepEqual(area(), before, 'Leaving ' + kind);
  assert.equal(Inv.count('old_coin'), 1);
  assert.deepEqual(secrets, []);
  const [take] = ask(kind);
  take.fx();
  const claimed = kind === 'land_shelf';
  if (claimed) take.fx(); // replaying the callback must not double the reward
  G.save = JSON.parse(JSON.stringify(G.save));
  landDefaults(G.save);
  assert.equal(ask(kind), undefined, 'Repeat offer after loading ' + kind);
  assert.deepEqual(area(), { ...initial, cave: stage, secret: claimed });
  assert.equal(Inv.count('old_coin'), claimed ? 2 : 1);
  assert.deepEqual(secrets, claimed ? ['millwater'] : []);
}
stop();
console.log('Wilderness models, notches, thresholds, decks, treads, cave routes and puzzle passed.');

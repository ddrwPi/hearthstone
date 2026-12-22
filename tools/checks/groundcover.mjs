// Run with node tools/checks/groundcover.mjs. Exercise the real instanced meshes without a WebGL renderer.
import assert from 'node:assert/strict';
import { Group, Matrix4 } from 'three';
import { G } from '../../src/core/state.js';
import { PixelBuffer } from '../../src/art/pixel.js';
import { newSave } from '../../src/systems/save.js';

globalThis.window = { addEventListener() {} };
await import('../../src/systems/game.js');
const { World } = await import('../../src/world/world.js');
const { getMap } = await import('../../src/world/maps.js');
const { Base } = await import('../../src/systems/base.js');
PixelBuffer.prototype.toCanvas = function () { return { width: this.w, height: this.h }; };

const homestead = getMap('homestead'), { beds } = homestead.slots;
assert(homestead.decor.some((p) => p.scattered && p.kind === 'grass'));
const letterbox = homestead.props.find((p) => p.kind === 'letterbox');
const stump = homestead.resources.find((r) => r.kind === 'stump');
const [x, z] = beds[0];
const plant = (kind, x, z) => ({ kind, x, z, variant: 0, scattered: true });
// Include an overhanging bush rooted in the next tile, and a solid hedge sharing the bush batch.
const bush = plant('bush', x + 0.5, z + 1.6);
const decor = [...homestead.decor, ...beds.map(([x, z]) => plant('grass', x + 0.5, z + 0.5)),
  plant('flower', letterbox.x, letterbox.z), plant('grass', stump.x, stump.z), bush, { ...bush, scattered: false, big: true }];
const makeWorld = () => {
  const w = G.world = Object.assign(Object.create(World.prototype), {
    id: 'homestead', def: { ...homestead, decor, props: [letterbox], resources: [stump] },
    group: new Group(), reeds: [], resources: [], lamps: [], lightCount: 0,
    interactables: [], doors: new Set(), anims: [], extraBlocks: new Set(), posts: new Map(),
  });
  w.heal(); w.buildDecor(); w.buildProps(); w.buildResources();
};
const plants = () => G.world.groundCover.flatMap((b) => b.list);
const count = (x, z) => plants().filter((p) => p.scattered && p.x === x && p.z === z).length;
function checkBeds(n) {
  assert.equal(G.world.interactables.filter((i) => i.kind === 'bed').length, n);
  for (const [i, [x, z]] of beds.entries()) {
    assert.equal(count(x + 0.5, z + 0.5), i < n ? 0 : 1);
    if (i < n) assert(!plants().some((p) => p.scattered && p.x >= x && p.x < x + 1 && p.z >= z && p.z < z + 1));
  }
  // Removing a sprite must leave the next sprite's transform intact for later upgrades.
  for (const { list, mesh } of G.world.groundCover) {
    assert.equal(mesh.count, list.length);
    const m = new Matrix4();
    list.forEach((p, i) => {
      mesh.getMatrixAt(i, m);
      assert.equal(m.elements[12], Math.fround(p.x));
      assert.equal(m.elements[14], Math.fround(p.z));
    });
  }
}

const save = G.save = newSave({ name: 'Ash', look: { sheet: 'hero' }, trait: 'iron_will' });
save.home.level = 1;
save.inv.push({ id: 'wood', n: 5 }, { id: 'stone', n: 3 });
makeWorld();
assert.equal(count(letterbox.x, letterbox.z), 0);
assert.equal(count(stump.x, stump.z), 0);
assert(G.world.resources[0].mesh.visible && G.world.blocked(stump.x, stump.z));
Base.mount();
checkBeds(0);
assert.equal(count(bush.x, bush.z), 1);
assert(Base.build('garden'));
checkBeds(3);
assert.equal(count(bush.x, bush.z), 0);
assert(plants().some((p) => !p.scattered && p.x === bush.x && p.z === bush.z));
for (const level of [2, 3]) { save.home.level = level; Base.refresh(); checkBeds(level * 3); }
const cleared = plants().length;
Base.refresh();
assert.equal(plants().length, cleared);
Base.unmount();
makeWorld();
assert.equal(count(x + 0.5, z + 0.5), 1); // no edits to the shared map between visits
Base.mount();
checkBeds(9);
assert.equal(plants().length, cleared);
assert.deepEqual(save.clearedBrush, {}, 'building never marks brush as cut');

// Check work per swing without relying on wall-clock timings. Fill every tile and count
// index reads for the same swing on two maps, one with 64 times as many plants.
function denseYard(side) {
  const tiles = Array(side ** 2).fill({ t: 'grass', h: 0, clearable: true });
  const decor = tiles.map((_, i) => plant('grass', i % side + 0.5, Math.floor(i / side) + 0.5));
  const w = Object.assign(Object.create(World.prototype), {
    id: 'yard', def: { w: side, d: side, tiles, decor }, group: new Group(), reeds: [],
  });
  w.heal(); w.buildDecor();
  const { cells } = w.cover, get = cells.get.bind(cells);
  let reads = 0;
  cells.get = (k) => { reads++; return get(k); };
  const target = w.cover.target({ x: 6.5, z: 7.5 }, { x: 0, y: -1 });
  assert.equal(target.clearKey, '6,6');
  w.cover.preview(target);
  const cut = w.cover.clearPatch(target);
  assert.equal(cut.length, 5);
  const { mesh, list } = w.groundCover[0];
  assert.equal(mesh.count, side ** 2 - cut.length);
  assert.equal(mesh.instanceMatrix.updateRanges.length, cut.length);
  for (const p of list) assert.equal(list[p.slot], p);
  return reads;
}
const reads = denseYard(16);
assert(reads > 0 && reads < 50);
assert.equal(denseYard(128), reads);
console.log('Ground cover passes for the letterbox, stump, garden construction, upgrades and reload.');

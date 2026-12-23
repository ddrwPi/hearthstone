// Exercise the shipped Blender assets with the same loaders and animation callbacks as a live visit.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DefaultLoadingManager, Matrix4, Vector3 } from 'three';
import { G } from '../../src/core/state.js';
import { PixelBuffer } from '../../src/art/pixel.js';
import { preloadMill } from '../../src/world/mill.js';
import { preloadWilderness } from '../../src/world/wilderness.js';
import { preloadEmberKnight } from '../../src/world/emberKnight.js';
import { preloadFountain } from '../../src/world/fountain.js';
import { preloadRiftGate } from '../../src/world/riftGate.js';
import { getMap } from '../../src/world/maps.js';

globalThis.window = { addEventListener() {} };
const { buildProp } = await import('../../src/world/props.js');
const { Story2 } = await import('../../src/systems/story2.js');
globalThis.ProgressEvent ??= class extends Event {};
PixelBuffer.prototype.toCanvas = function () { return { width: this.w, height: this.h }; };
const gradient = () => ({ addColorStop() {} });
globalThis.document = { createElement() {
  const ctx = {
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(4 * w * h) }), putImageData() {},
    createLinearGradient: gradient, createRadialGradient: gradient, fillRect() {}, strokeRect() {},
    beginPath() {}, ellipse() {}, stroke() {}, fillText(s) { this.lines.push(s); }, lines: [],
  };
  return { getContext: () => ctx };
} };

const urls = new Map();
for (const name of ['wilderness', 'mill', 'ember-knight', 'grand-plaza-fountain', 'rift-gate']) {
  const bytes = await readFile(new URL('../../public/models/' + name + '.glb', import.meta.url));
  urls.set('./models/' + name + '.glb', URL.createObjectURL(new Blob([bytes])));
}
DefaultLoadingManager.setURLModifier(path => urls.get(path) ?? path);
try {
  await Promise.all([preloadMill(), preloadWilderness(), preloadEmberKnight(), preloadFountain(), preloadRiftGate()]);
} finally {
  DefaultLoadingManager.setURLModifier();
  for (const url of urls.values()) URL.revokeObjectURL(url);
}

const mill = { rift: 0, wheel: false };
const s = G.save = { flags: {}, time: { day: 8, weather: 'sun' }, ch2: {}, quests: { active: {} },
  land: { areas: { millwater: mill, forest: {}, deepwood: {} } } };
G.player = { pos: new Vector3() };
G.story = Story2;

function visit(map, kind, hidden = false) {
  const prop = getMap(map).props.find(p => p.kind === kind && !!p.hidden === hidden);
  const anims = [], emitters = [], lights = [];
  const obj = buildProp(prop, 0, {
    anim: fn => anims.push(fn), emitter: e => { emitters.push(e); return e; }, water() {},
    lamp: l => lights.push(l), light: l => lights.push(l),
  });
  const part = name => {
    const child = obj.getObjectByName(name);
    assert(child, map + ' missing ' + name);
    return child;
  };
  function tick(frames = 1) {
    for (let i = 0; i < frames; i++) {
      G.elapsed += 1 / 60;
      for (const step of anims) step(G.elapsed);
    }
  }
  return { obj, part, tick, lights, emitters };
}

// The river resumes before the mill. Only freeing the logs starts the drive.
const house = visit('millwater', 'ruin'), drive = visit('millwater', 'waterwheel');
const wheel = drive.part('MillWheel'), idler = drive.part('MillIdler'), pinion = drive.part('MillPinion');
const close = (a, b) => assert(Math.abs(a - b) < 1e-5, a + ' should equal ' + b);
close(wheel.position.distanceTo(idler.position), .095 * (18 + 20) / 2);
close(idler.position.distanceTo(pinion.position), .095 * (20 + 16) / 2);
mill.rift = s.time.day;
drive.tick(75);
assert(drive.part('MillLogs').visible && !house.part('MillHouse').visible);
close(wheel.rotation.z, 0);
mill.wheel = true;
mill.flourDay = s.time.day;
house.tick();
drive.tick(55);
assert(!drive.part('MillLogs').visible && house.part('MillHouse').visible && !house.part('ValeMill').parent.visible);
close(wheel.rotation.z, -Math.PI / 2);
assert(!house.part('MillFlour').visible);
s.time.day++;
house.tick();
assert(house.part('MillFlour').visible);
const angles = [wheel, idler, pinion].map(m => m.rotation.z);
drive.tick(80);
const [w, i, p] = [wheel, idler, pinion].map((m, j) => m.rotation.z - angles[j]);
assert(w < 0 && i > 0 && p < 0);
close(w * 18, -i * 20);
close(i * 20, -p * 16);
const reloaded = visit('millwater', 'waterwheel');
reloaded.tick(60);
close(reloaded.part('MillWheel').rotation.z, -.52);
s.time.weather = 'rain';
reloaded.tick(60);
close(reloaded.part('MillWheel').rotation.z, -.52 - .64);

const knight = visit('town', 'statue');
const inscription = () => knight.part('Inscription').material.map.image.getContext('2d').lines;
assert.deepEqual(inscription(), []);
s.flags.plaque_restored = true;
knight.tick();
assert.deepEqual(inscription(), ['DAME ELSWYTH HOLLIS', 'WHO KEPT THE FIRE']);
assert(knight.part('EmberKnight').castShadow);

const fountain = visit('town', 'fountain');
assert.equal(fountain.emitters.filter(e => e.kind === 'drip').length, 11);
const rings = fountain.obj.children.find(o => o.isInstancedMesh);
s.ch2.cold = s.time.day - 1;
fountain.tick();
const wetCount = rings.count, fall = fountain.part('Cascades').material.map.offset.y;
assert.equal(fountain.part('Ember').material.emissiveIntensity, 0);
assert(!fountain.lights[0].userData.on());
fountain.tick();
assert(fountain.part('Cascades').material.map.offset.y > fall, 'Cold water should still flow');
s.time.day++;
s.time.weather = 'sun';
fountain.tick();
assert(fountain.lights[0].userData.on() && fountain.part('Ember').material.emissiveIntensity > 0);
assert(rings.count === 22 && wetCount > rings.count);

const gate = visit('forest', 'rift_gate');
G.player.pos.copy(gate.obj.position);
gate.tick(90);
const leaf = gate.part('Leaf'), pin = new Vector3(1.864, 0, 0), matrix = new Matrix4();
leaf.getMatrixAt(0, matrix);
const shut = matrix.clone();
s.quests.active.q_rift = { done: [true, false] };
gate.tick(90);
leaf.getMatrixAt(0, matrix);
assert(!matrix.equals(shut), 'The gate should open after meeting Sable');
close(pin.clone().applyMatrix4(matrix).distanceTo(pin), 0);
s.flags.warden_defeated = true;
const returning = visit('forest', 'rift_gate');
assert(!returning.part('Crown').visible && !returning.part('Passage').visible, 'No replay on reload');
returning.obj.userData.fracture(G.elapsed + .55);
returning.tick(30);
assert(returning.part('Passage').visible);
const arch = returning.part('Crown');
arch.getMatrixAt(0, matrix);
returning.tick(57);
assert(!matrix.equals(new Matrix4().fromArray(arch.instanceMatrix.array)), 'Stones must separate');
returning.tick(70);
assert(returning.part('Scar').visible && !arch.visible && !returning.lights[0].intensity && !returning.emitters[0].rate);
returning.tick(60);
assert(!returning.part('Scar').visible, 'Only the scar over the cairn remains');

for (const map of ['forest', 'millwater', 'deepwood']) {
  s.land.areas[map].rift = 0;
  const rift = visit(map, 'wildrift');
  assert(rift.part('Passage').visible);
  s.land.areas[map].rift = s.time.day;
  rift.tick(75);
  assert(rift.part('Scar').visible && !rift.part('Passage').visible && !rift.lights[0].userData.on());
}
const exit = visit('rift', 'portal');
exit.tick(90);
assert(exit.part('Passage').visible && !exit.part('Scar').visible, 'The way back must stay open');
const rewardExit = visit('gate_e', 'portal', true);
rewardExit.obj.visible = false;
rewardExit.tick();
assert(!rewardExit.emitters[0].rate && !rewardExit.lights[0].intensity);
rewardExit.obj.visible = true;
rewardExit.tick(90);
assert(rewardExit.part('Passage').visible && rewardExit.emitters[0].rate && rewardExit.lights[0].intensity);
console.log('Mill drive and repair, inscription, spouts, weather and rift transitions passed.');

// Run with node tools/checks/work.mjs. Exercise the player, tools and interaction callbacks without WebGL.
import assert from 'node:assert/strict';
import { Group, Matrix4, Vector3 } from 'three';
import { readFileSync } from 'node:fs';
import { HEROES } from '../../src/data/heroes.js';
import { WORK_W, WORK_H, WORK_COLS, WORK_ROWS, workSheet, workRow, preloadWorkSheets } from '../../src/art/workSheets.js';
import { G, Events } from '../../src/core/state.js';
import { Audio } from '../../src/core/audio.js';
import { DEFAULT_LOOK, FRAME_W, FRAME_H, WALK8, preloadSheets } from '../../src/art/characters.js';
import { idleFrame, preloadHeroIdle } from '../../src/art/heroIdle.js';
import { dodgeSheet } from '../../src/art/heroDodge.js';
import { dressSheet, dressedLook } from '../../src/art/wardrobe.js';
import { PixelBuffer } from '../../src/art/pixel.js';
import { newSave } from '../../src/systems/save.js';
import { Inv } from '../../src/systems/inventory.js';

globalThis.window = { addEventListener() {} };
const { Game } = await import('../../src/systems/game.js');
const { Base } = await import('../../src/systems/base.js');
const { Player } = await import('../../src/entities/player.js');
const { Input } = await import('../../src/core/input.js');
const { RESOURCE_DEFS } = await import('../../src/world/world.js');

// Use the real PNG headers to exercise startup and UVs without a browser.
globalThis.Image = class {
  addEventListener() {}
  set src(url) {
    if (url.endsWith('.webp')) { this.onload(); return; } // Held item icon.
    const bytes = readFileSync(new URL('../../public/' + url, import.meta.url));
    assert.equal(bytes.toString('ascii', 1, 4), 'PNG');
    this.width = bytes.readUInt32BE(16); this.height = bytes.readUInt32BE(20);
    this.onload();
  }
};
await preloadWorkSheets(HEROES);
for (const { id } of HEROES) assert(workSheet(id), id + ' has no valid action sheet');
assert.equal(workSheet('unknown'), null);
assert.equal(workRow('pickup', 0), -1);
const ctx = { drawImage() {}, getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {}, fillRect() {}, createRadialGradient: () => ({ addColorStop() {} }) };
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
PixelBuffer.prototype.toCanvas = function () { return { width: this.w, height: this.h }; };

const sounds = [], bursts = [], gathers = [];
Audio.sfx = (id) => sounds.push(id);
Events.on('gather', ({ id }) => gathers.push(id));
const s = G.save = newSave({ name: 'Ash', look: { ...DEFAULT_LOOK, sheet: 'hero' }, trait: 'iron_will' });
s.home.level = 1; s.home.built.garden = true; Base.syncBeds();
const [bed, rainy] = s.home.beds;
let choose, refreshes = 0;
Base.refresh = () => refreshes++;
G.game = Game;
G.engine = { scene: new Group(), camera: { position: new Vector3(3.5, 17, 24.5) } };
G.ui = { panels: { pickItem(title, filter, cb) { choose = cb; } }, damage() {} };
G.world = {
  id: 'town', def: { slots: { beds: [[3, 3], [4, 3]] } },
  heightAt: () => 0, coldAt: () => true, // no passive RP recovery during cost checks
  move: (x, z) => [x, z], particles: { burst: (...args) => bursts.push(args) },
  setHarvested(it, on) { it.harvested = on; },
};
const p = G.player = new Player();
p.pos.set(3.5, 0, 4.5);
const press = () => { Input.press('interact'); p.update(0); Input.endFrame(); };
function checkSheet(tex, scale = tex === p.tex ? [1, 1, 1] : [WORK_W / FRAME_W, WORK_H / FRAME_H, 1]) {
  assert.equal(p.mat.map, tex);
  assert.equal(p.mat.emissiveMap, tex);
  assert.equal(p.mesh.customDepthMaterial.map, tex);
  assert.deepEqual(p.mesh.scale.toArray(), scale);
}
function checkFrame(w) {
  const tex = p.workTex;
  checkSheet(tex);
  assert.equal(tex.image, dressSheet(workSheet(s.look.sheet), dressedLook(s.look, s.equip), true));
  const dir = p.dirRow(), flip = w.flip;
  if (dir >= 2) assert.equal(flip, dir === 3 ? -1 : 1);
  if (w.stream && Math.abs(p.face.x) > 0.1) assert.equal(Math.sign(w.origin.x), Math.sign(p.face.x));
  const row = ['plant', 'water', 'chop', 'mine'].indexOf(w.kind) * 3 + Math.min(dir, 2);
  assert.equal(w.row, row);
  assert(w.frame >= 0 && w.frame < WORK_COLS);
  assert.deepEqual(tex.repeat.toArray(), [flip / WORK_COLS, 1 / WORK_ROWS]);
  assert.deepEqual(tex.offset.toArray(), [(w.frame + (flip < 0 ? 1 : 0)) / WORK_COLS, 1 - (row + 1) / WORK_ROWS]);
}
function at(t) {
  const dt = t - p.stateT;
  assert(dt >= 0);
  for (let left = dt; left > 0; left -= 0.05) {
    p.update(Math.min(left, 0.05));
    if (p.work?.sheet) checkFrame(p.work);
  }
}
function finish() {
  const { duration, stream } = p.work;
  at(duration - 0.001);
  assert.equal(p.state, 'busy');
  assert(!stream?.count);
  p.update(0.002);
  assert.equal(p.state, 'move');
  assert(!p.work && !stream?.parent);
  checkSheet(p.tex);
}

function firstDrop(stream) {
  assert(stream.count > 0);
  const matrix = new Matrix4();
  stream.getMatrixAt(0, matrix);
  return new Vector3().setFromMatrixPosition(matrix);
}
function scatter() {
  const { stream, release, contact, target } = p.work;
  at(release - 0.001);
  assert.equal(stream.count, 0);
  at(release + 0.001);
  assert.equal(p.work.frame, 2);
  assert(firstDrop(stream).distanceTo(p.work.origin) < 0.03);
  press();
  const uv = p.workTex.offset.clone(), pausedAt = p.stateT, version = p.workTex.version, drops = stream.instanceMatrix.array.slice();
  G.paused = true; p.update(0.5); G.paused = false;
  assert.equal(p.stateT, pausedAt);
  assert.equal(p.workTex.version, version);
  assert(p.workTex.offset.equals(uv));
  assert.deepEqual(stream.instanceMatrix.array, drops);
  checkSheet(p.workTex);
  at(contact - 0.001);
  assert(firstDrop(stream).distanceTo(target) < 0.2);
}

Game.focus = { type: 'base', kind: 'bed', bed: 0 };
press(); choose(null);
assert.equal(p.state, 'move');
press(); choose('turnip_seed');
assert.equal(p.work.kind, 'plant');
assert.equal(p.facing, 'up');
const seeds = p.work.stream;
at(p.work.contact - 0.02);
assert(seeds.count > 0);
p.cancelWork();
checkSheet(p.tex);
assert.equal(Inv.count('turnip_seed'), 3);
assert(!bed.crop && !p.work && !seeds.parent && !refreshes);

sounds.length = 0;
press(); choose('turnip_seed'); scatter();
assert.equal(Inv.count('turnip_seed'), 3);
assert(!bed.crop);
p.update(0.02);
assert.equal(bed.crop, 'turnip');
assert(!bed.watered);
finish();
assert.equal(Inv.count('turnip_seed'), 2);
assert.equal(s.skills.gardening.xp, 2);

press();
assert.equal(p.work.kind, 'water');
scatter();
assert(!bed.watered);
const landing = p.work.target.clone().add(p.pos);
assert(Math.abs(landing.x - 3.5) < 0.4 && Math.abs(landing.z - 3.5) < 0.4);
p.update(0.02);
assert(bed.watered);
assert.deepEqual(bursts[0].slice(0, 4), ['splash', landing.x, 0.16, landing.z]);
press(); finish(); press(); // check the watered crop
assert.equal(p.state, 'move');
assert.equal(s.skills.gardening.xp, 3);
assert.equal(refreshes, 2);
assert.deepEqual(sounds, ['trade_plant', 'trade_water']);
Game.focus.bed = 1; s.time.weather = 'rain';
press(); choose('turnip_seed'); finish();
assert(rainy.watered && rainy.crop === 'turnip');
assert.equal(Inv.count('turnip_seed'), 1);
assert.equal(s.skills.gardening.xp, 5);

const resource = (kind) => ({ type: 'resource', res: { kind, id: 'test:' + kind, x: 4.5, z: 4.5 } });
Game.focus = resource('stump');
s.rp = 0; press();
assert.equal(p.state, 'move');
s.rp = 30; press(); at(p.work.contact - 0.01); p.takeHit(1);
assert.equal(p.state, 'hurt');
assert(!p.work && !p.mesh.children.length);
checkSheet(p.tex);
p.update(0.26);
assert(!Game.focus.harvested && !Inv.count('wood') && !gathers.length);
assert.equal(s.rp, 30);

for (const [kind, action, item] of [['stump', 'chop', 'wood'], ['rock', 'mine', 'stone'], ['ore', 'mine', 'iron_ore'], ['crystalnode', 'mine', 'chaos_shard'], ['herb', 'pickup', 'herb']]) {
  const it = Game.focus = resource(kind), rp = s.rp, count = Inv.count(item), n = gathers.length;
  sounds.length = 0;
  press();
  const w = p.work;
  assert.equal(w.kind, action);
  assert.equal(p.facing, 'right');
  assert.equal(!!w.sheet, action !== 'pickup');
  at(w.contact / 2); press();
  if (w.sheet) assert.equal(w.frame, 1);
  at(w.contact - 0.001);
  assert(!it.harvested && !s.resources[it.res.id]);
  assert.equal(s.rp, rp);
  if (w.sheet) {
    assert.equal(sounds.length, 0);
    p.update(0.02);
    checkFrame(w);
    assert(it.harvested);
    assert.equal(w.frame, 3);
    assert.deepEqual(bursts.at(-1).slice(1, 4), w.hit.toArray());
  } else checkSheet(p.tex);
  finish();
  assert.deepEqual(sounds, ['trade_' + action]);
  assert.equal(s.resources[it.res.id], s.time.day);
  assert.equal(s.rp, rp - RESOURCE_DEFS[kind].rp);
  assert(Inv.count(item) > count);
  assert.deepEqual(gathers.slice(n), [kind]);
  assert.equal(s.skills.foraging.xp, 2 * (n + 1));
}

// Reuse the same texture across facings. Interrupting the recovery must not repeat the impact.
for (const kind of ['plant', 'water', 'chop', 'mine']) {
  for (const [dx, dz] of [[-1, 0], [1, 0], [0, 1], [0, -1], [0.5, -0.8], [-0.5, 0.8]]) {
    let impacts = 0;
    p.busy(kind, { x: p.pos.x + dx, z: p.pos.z + dz }, () => impacts++);
    const w = p.work;
    assert(w.contact > 0 && w.contact < w.duration);
    const texture = p.workTex;
    const seen = new Set([w.frame]);
    for (let i = 1; i <= 10; i++) {
      at((w.contact - 0.01) * i / 10);
      seen.add(w.frame);
    }
    assert.equal(p.workTex, texture);
    assert.equal(impacts, 0);
    p.update(0.04);
    assert.equal(impacts, 1);
    checkFrame(w);
    // Water continues pouring after the soil gets wet, before the deepest tilt.
    while (p.stateT + 0.04 < w.duration) {
      p.update(0.04);
      checkFrame(w);
      seen.add(w.frame);
    }
    assert.deepEqual([...seen], [0, 1, 2, 3]);
    p.cancelWork();
    assert(!p.work && !w.stream?.parent);
    checkSheet(p.tex);
    p.update(0.05);
    assert.equal(impacts, 1);
  }
}
// A held gift follows the normal stride, yields to work poses, then returns.
Inv.add('berry');
assert(Game.bonds.hold('berry'));
p.turnT = 0;
const walkScale = () => [1 / Math.sqrt(p.squash), p.squash, 1];
for (const [x, z] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
  p.faceToward(x, z);
  const steps = new Set();
  for (const phase of [-1, 0, 1, 2, 3]) {
    p.animT = phase;
    p.animate(0.02, phase >= 0);
    p.sync(0);
    checkSheet(p.carryTex, walkScale());
    assert(p.carryTex.offset.equals(p.tex.offset));
    assert(p.gift.visible && p.gift.position.y > 1.5);
    assert(p.carryTex.image.grips[p.frameRow][p.frameCol]);
    steps.add(p.frameCol);
  }
  assert.equal(steps.size, 4);
}
p.invuln = 0.08;
p.update(0.01);
assert(!p.mesh.visible && !p.gift.visible);
p.update(0.08);
assert(p.mesh.visible && p.gift.visible);
p.busy('chop', { x: 4.5, z: 4.5 }, () => {});
p.sync(0);
checkSheet(p.workTex);
assert(!p.gift.visible);
p.cancelWork();
p.update(0.01);
checkSheet(p.carryTex, walkScale());
assert(p.gift.visible);
Game.bonds.putAway();
p.update(0.01);
assert(!p.gift.visible);
checkSheet(p.tex, walkScale());

// On legacy looks, do not change the player into a different hero.
s.look.sheet = 'missing';
let fallback = 0;
p.busy('chop', { x: 4.5, z: 4.5 }, () => fallback++);
assert(!p.work.sheet);
checkSheet(p.tex);
finish();
assert.equal(fallback, 1);

// Load the illustrated Wanderer, including the additional walking rows.
// Opaque sample pixels mark all eight strides as present for the loader.
ctx.clearRect = () => {};
ctx.getImageData = (x, y, width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4).fill(255) });
ctx.createImageData = (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) });
await Promise.all([preloadSheets([{ sheet: 'hero' }]), preloadHeroIdle()]);
s.look.sheet = 'hero'; p.refreshLook();
assert(Game.bonds.hold('berry'));
p.turnT = p.settleT = 0;
const carryPose = (row, col) => {
  p.sync(0);
  checkSheet(p.carryTex, [1, 1, 1]);
  assert.equal(p.carryTex.image.width, 22 * FRAME_W);
  assert.equal(p.carryTex.image.height, 8 * FRAME_H);
  assert.equal(Math.round(p.carryTex.offset.x * 22), col);
  assert.equal(p.carryTex.offset.y, 1 - (row + 1) / 8);
  const grip = p.carryTex.image.grips[row][col];
  assert(grip && Number.isFinite(grip.x) && grip.y > 95 && grip.y < FRAME_H);
  assert(p.gift.visible && p.gift.position.y > 1.5);
};
const directions = [[0, 1], [0, -1], [-1, 0], [1, 0], [-1, 1], [-1, -1], [1, 1], [1, -1]];
for (const [row, [x, z]] of directions.entries()) {
  p.faceToward(x, z);
  assert.equal(p.walkRow(), row); // Resolve the facing without playing a reversal.
  for (const time of [0, .6, 1.1, 1.7, 1.9, 1.99, 2.05, 2.6, 3.1, 4]) {
    p.idleT = time; p.animate(0, false); carryPose(row, idleFrame(time));
  }
  for (let i = 0; i < 8; i++) {
    p.animT = i / 2;
    p.animate(.016, true); carryPose(row, 10 + Math.floor(i / 2));
    assert.equal(p.frameCol, WALK8 + 2 * Math.floor(i / 2));
    p.animate(.016, true, true); carryPose(row, 14 + i);
    assert.equal(p.lift, 0);
  }
}
// A roll returns to the movement state on the last landing frame.
p.showMotion(dodgeSheet, 7, 0); p.sync(0);
assert(!p.gift.visible && p.mat.map !== p.carryTex);
p.animate(.016, false); p.sync(0);
assert(p.gift.visible && p.mat.map === p.carryTex);
Game.bonds.putAway(); p.animate(.016, false); p.sync(0);
assert(!p.gift.visible && p.mat.map !== p.carryTex);
console.log('Carrying, planting, watering, chopping, mining, pickup and interruption checks passed.');

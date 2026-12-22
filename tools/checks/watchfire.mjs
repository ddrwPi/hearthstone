// Run with node tools/checks/watchfire.mjs. Exercise the actual player, field and VFX clock without a renderer.
import assert from 'node:assert/strict';
import { Group, PerspectiveCamera } from 'three';
import { G } from '../../src/core/state.js';
import { DEFAULT_LOOK } from '../../src/art/characters.js';
import { PixelBuffer } from '../../src/art/pixel.js';
import { WATCH_FIRE, watchTurn } from '../../src/art/weaponMotion.js';
import { Vfx } from '../../src/world/vfx.js';
import { newSave } from '../../src/systems/save.js';
import { callingDefaults } from '../../src/systems/callings.js';
import { firesAt } from '../../src/entities/fire.js';

globalThis.window = { addEventListener() {} };
const { Player } = await import('../../src/entities/player.js');
const { Input } = await import('../../src/core/input.js');
const gradient = () => ({ addColorStop() {} });
const ctx = {
  drawImage() {}, putImageData() {}, getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  beginPath() {}, lineTo() {}, moveTo() {}, arc() {}, closePath() {}, stroke() {}, fill() {}, fillRect() {},
  save() {}, restore() {}, translate() {}, rotate() {}, createRadialGradient: gradient, createLinearGradient: gradient,
};
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
PixelBuffer.prototype.toCanvas = function () { return { width: this.w, height: this.h }; };

const group = new Group();
G.engine = { scene: new Group(), camera: new PerspectiveCamera() };
G.world = { group, def: {}, heightAt: () => 0, coldAt: () => true, vfx: new Vfx(group), particles: { burst() {}, spawn() {} } };
const s = G.save = newSave({ look: DEFAULT_LOOK, trait: 'iron_will' });
s.level = 5; callingDefaults(s); s.arts[0] = 'watch_fire';
const p = G.player = new Player();
p.update(0);
const baseline = group.children.length;
function step(dt) {
  p.update(dt);
  for (let i = G.entities.length - 1; i >= 0; i--) {
    const e = G.entities[i];
    if (e.kind === 'fx' && !e.update(dt)) { e.remove(); G.entities.splice(i, 1); }
  }
  G.world.vfx.update(dt);
  Input.endFrame();
}

const frameRates = [20, 30, 60, 90, 144];
for (const [i, fps] of frameRates.entries()) for (const long of [false, true]) {
  const dur = long ? 8 : 5, r = long ? 1.7 : 2.38, dt = 1 / fps;
  const ticks = [], hits = [];
  G.entities = [{
    kind: 'enemy', targetable: true, cfg: {}, radius: 0.25, pos: { x: 1, y: 0, z: 0 }, h: 1, height: 1, def: 0,
    hurt(dmg, dx, dz, knock, opts) {
      if (opts?.flinch === false) ticks.push(firesAt(0, 0)[0].t);
      else hits.push(p.strikeKey);
      return dmg;
    },
  }];
  s.calling.of.ember.forks.watch_fire = long ? ['long_watch', 'warm_hearth'] : ['wide_fire', 'flare'];
  const start = ['down', 'right', 'up', 'left'][i % 4];
  p.facing = start;
  s.equip.weapon = long ? 'oak_staff' : i % 2 ? null : 'iron_sword';
  p.refreshLook();
  p.artCd[0] = 0; s.rp = 60; s.hp = 1;
  Input.press('skill1'); step(dt);
  assert.equal(p.strikeKey, 'coil');
  const ring = group.children.find(m => m.geometry?.type === 'CircleGeometry');
  const wall = group.children.find(m => m.geometry?.type === 'CylinderGeometry');
  assert.equal(ring.geometry.drawRange.count, 0);
  const trail = group.children.find(m => m.geometry?.parameters?.widthSegments === 32);
  const rows = [p.strikeRow];
  assert.equal(firesAt(r - 0.001, 0)[0].guard, true);
  assert.equal(firesAt(r + 0.001, 0).length, 0);
  assert.deepEqual(ticks, []);
  step(0);
  assert.equal(firesAt(0, 0)[0].t, dt, 'hit-stop holds the field');
  for (let i = 1; i < fps * dur; i++) {
    step(dt);
    if (i * dt > WATCH_FIRE.duration + dt) continue;
    if (p.state === 'watch_fire' && p.strikeRow !== rows.at(-1)) rows.push(p.strikeRow);
    assert.equal(p.facing, start, 'spinning never redirects movement or a dodge');
    assert.ok(trail.geometry.attributes.position.array.every(Number.isFinite), 'valid weapon trail');
    for (const { geometry } of [ring, wall]) {
      const fraction = geometry.drawRange.count / geometry.index.count;
      assert.ok(Math.abs(fraction - watchTurn(i * dt)) < 0.01, 'fire follows the turn at ' + fps + ' Hz');
    }
  }
  const order = [0, 3, 1, 2], first = order.indexOf(p.dirRow());
  assert.deepEqual(rows, order.concat(order).slice(first, first + 5), 'one complete turn');
  assert.equal(ring.geometry.drawRange.count, ring.geometry.index.count, 'no gap in the finished ring');
  assert.equal(p.state, 'move'); assert.equal(p.combo, 0);
  assert.deepEqual(hits, long ? [] : [p.dirRow() < 2 ? 'turn' : 'sweep']);
  assert.equal(s.hp > 1, long);
  assert.equal(ticks.length, dur * 2);
  ticks.forEach((t, i) => assert.ok(Math.abs(t - WATCH_FIRE.contact - 0.5 * i) <= dt + 1e-8, fps + ' Hz'));
  assert.equal(firesAt(0, 0).length, 0);
  assert.equal(group.children.length, baseline);
}
// Interrupted casts keep the original location and continue to close the circle.
G.entities = [];
G.world.move = (x, z, dx, dz) => [x + dx, z + dz];
p.artCd[0] = p.dodgeCd = 0; p.faceToward(0, 1);
Input.press('skill1'); step(1 / 60);
for (let i = 0; i < 16; i++) step(1 / 60);
const ring = group.children.find(m => m.geometry?.type === 'CircleGeometry');
const half = ring.geometry.drawRange.count;
assert.ok(half > 0 && half < ring.geometry.index.count);
step(0);
assert.equal(ring.geometry.drawRange.count, half);
Input.press('dodge'); step(1 / 60);
assert.equal(p.state, 'dodge');
assert.deepEqual(p.dodgeDir.toArray(), [0, 1]);
for (let i = 0; i < 20; i++) step(1 / 60);
assert.equal(ring.geometry.drawRange.count, ring.geometry.index.count);
assert.equal(firesAt(0, 0).length, 1);
assert.equal(firesAt(p.pos.x, p.pos.z).length, 0);
console.log('Watch-fire OK. Checked spin, ring formation, dodge, Flare, guard radius, healing, burn timing and cleanup.');

// Run with node tools/checks/moon.mjs. Exercise both beds on the real Whisperwood terrain.
import assert from 'node:assert/strict';
import { Group, Mesh, Vector2, Vector3 } from 'three';
import { G } from '../../src/core/state.js';
import { Audio } from '../../src/core/audio.js';
import { PixelBuffer } from '../../src/art/pixel.js';
import { NPCS } from '../../src/data/npcs.js';
import { newSave } from '../../src/systems/save.js';

globalThis.window = { addEventListener() {} };
const { Game } = await import('../../src/systems/game.js');
const { NPC } = await import('../../src/entities/npc.js');
const { World } = await import('../../src/world/world.js');
const { getMap } = await import('../../src/world/maps.js');
const { Errands } = await import('../../src/systems/errands.js');
const { Quests } = await import('../../src/systems/quests.js');
const { Voices } = await import('../../src/systems/voices.js');

const ctx = { fillRect() {}, createRadialGradient: () => ({ addColorStop() {} }) };
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
PixelBuffer.prototype.toCanvas = function () { return { width: this.w, height: this.h }; };
Voices.sayText = () => {};
const sounds = [];
Audio.sfx = (id) => sounds.push(id);
G.errands = Errands;
G.game = { spawnEnemy(kind, x, z) { const foe = { kind, pos: new Vector3(x, 0, z) }; G.entities.push(foe); return foe; } };
const s = G.save = newSave({ name: 'Ash', look: { sheet: 'hero' }, trait: 'iron_will' });
s.map = 'forest'; s.time.min = 18 * 60;
s.quests.active.sq_moon = { prog: [1, 0, 0], done: [true, false, false] };
s.company = { id: 'lio', story: true, day: s.time.day };
const def = getMap('forest');
const w = G.world = Object.assign(Object.create(World.prototype), {
  id: 'forest', def, group: new Group(), extraBlocks: new Set(), posts: new Map(), lampSpots: [], particles: { burst() {} },
  resources: def.resources.map((res) => ({ res, x: res.x, z: res.z, mesh: new Mesh(), r: 1.45 })),
});
w.interactables = w.resources; w.prepStairs();
G.player = { pos: new Vector3(19, 0, 40.5), face: new Vector2(-1, 0) };
const lio = new NPC('lio', NPCS.lio);
lio.pos.set(22.25, 0, 38.75); // the foot of the east stairs
G.entities = [lio];
const tick = () => { lio.update(0.05); Errands.moon(); };
function approach(key) {
  Errands.moon();
  const pick = Errands.moonPick;
  assert.equal(pick.key, key);
  assert.equal(pick.elapsed, 0);
  assert(!Errands.moonFoes);
  for (let i = 0; i < 100 && pick.path.length; i++) tick();
  assert(Math.hypot(lio.pos.x - pick.flower.x, lio.pos.z - pick.flower.z) < 1);
  assert.equal(pick.foes.length, 3);
  assert.equal(w.lampSpots.length, 1);
  return pick;
}
function finish(pick) {
  const ticksLeft = Math.round((5 - pick.elapsed) / 0.05);
  for (let i = 1; i < ticksLeft; i++) tick();
  assert(pick.elapsed < pick.duration);
  tick();
  assert.equal(pick.elapsed, 5);
  assert.equal(pick.ground, 0);
  assert(!pick.flower.mesh.visible);
}

Errands.moon();
assert(!Errands.moonPick);
s.time.min = 19 * 60;
const interrupted = approach('moon_b');
for (let i = 0; i < 20; i++) tick();
assert(interrupted.flower.mesh.rotation.z);
s.company = null; Errands.moon();
assert(!Errands.moonPick && !Quests.objectiveDone('sq_moon', 0));
assert.equal(interrupted.flower.mesh.rotation.z, 0);
assert(interrupted.flower.mesh.visible && !s.resources[interrupted.flower.res.id]);
assert(!Quests.progress('sq_moon', 1));

// Resume the escort after leaving the bed partway through.
G.entities = [lio];
s.company = { id: 'lio', story: true, day: s.time.day };
s.quests.active.sq_moon = { prog: [1, 0, 0], done: [true, false, false] };
const first = approach('moon_b');
for (let i = 0; i < 20; i++) tick();
assert.equal(first.ground, 1);
assert(first.flower.mesh.rotation.z);
G.player.pos.copy(lio.pos);
assert.equal(Game.findFocus(), null); // no Talk or Pick covering her meter
const t = first.elapsed;
G.paused = true; tick(); G.paused = false;
assert.equal(first.elapsed, t);
finish(first);
assert(!Quests.progress('sq_moon', 1));
first.foes.forEach((f) => { f.dead = true; }); tick();
assert.equal(Quests.progress('sq_moon', 1), 1);
assert(first.flower.harvested);
assert.equal(s.resources[first.flower.res.id], s.time.day);
Errands.moon(); assert(!Errands.moonPick);

G.player.pos.set(11, 0, 44);
lio.pos.set(10, 0, 43);
const [x, z] = def.waypoints.moon_a;
const bed = w.resources.find((r) => r.x === x && r.z === z);
s.resources[bed.res.id] = s.time.day;
w.setHarvested(bed, true);
const second = approach('moon_a');
assert(bed.mesh.visible); // the player's earlier harvest cannot block the quest
second.foes.forEach((f) => { f.dead = true; }); tick();
assert.equal(Quests.progress('sq_moon', 1), 1);
finish(second);
assert.deepEqual(s.errands.moonDone, ['moon_b', 'moon_a']);
assert(Quests.objectiveDone('sq_moon', 1));
assert.equal(sounds.filter((id) => id === 'trade_pickup').length, 2);
assert(!G.lantern && lio.lantern);
s.company = null; lio.update(0.05);
assert(!lio.lantern && !w.lampSpots.length);
console.log('Moonlight Remedy checks passed.');

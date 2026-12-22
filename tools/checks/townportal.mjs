// Run with node tools/checks/townportal.mjs. Summon, enter, visit an inn, then walk back through.
import assert from 'node:assert/strict';
import { Group, PerspectiveCamera, Texture, TextureLoader, Vector4 } from 'three';
import { Events, G } from '../../src/core/state.js';
import { DEFAULT_LOOK } from '../../src/art/characters.js';
import { PixelBuffer } from '../../src/art/pixel.js';
import { Vfx } from '../../src/world/vfx.js';
import { newSave } from '../../src/systems/save.js';
import { callingDefaults } from '../../src/systems/callings.js';
import { Trials } from '../../src/systems/trials.js';

globalThis.window = { addEventListener() {} };
TextureLoader.prototype.load = () => new Texture();
const { Game } = await import('../../src/systems/game.js');
const { Player } = await import('../../src/entities/player.js');
const { Input } = await import('../../src/core/input.js');
const { World } = await import('../../src/world/world.js');
const { getMap } = await import('../../src/world/maps.js');
const { castTownPortal } = await import('../../src/systems/townPortal.js');
const gradient = () => ({ addColorStop() {} });
const ctx = {
  drawImage() {}, putImageData() {}, getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  beginPath() {}, lineTo() {}, moveTo() {}, arc() {}, bezierCurveTo() {}, closePath() {}, stroke() {}, fill() {}, fillRect() {},
  save() {}, restore() {}, translate() {}, rotate() {}, createRadialGradient: gradient, createLinearGradient: gradient,
};
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
PixelBuffer.prototype.toCanvas = function () { return { width: this.w, height: this.h }; };
const writes = [];
globalThis.localStorage = { setItem(key, value) { writes.push(JSON.parse(value)); } };

// Keep real map coordinates, collision queries and VFX. Skip scenery and NPC construction.
function world(id) {
  const group = new Group();
  return Object.assign(Object.create(World.prototype), {
    id, def: getMap(id), group, interactables: [], extraBlocks: new Set(), posts: new Map(), coldSpots: [], steppingStones: [],
    vfx: new Vfx(group), particles: { burst() {}, spawn() {} },
  });
}
G.started = true; G.cutscene = false;
G.ui = { dialogue: { active: false }, panels: { open: false, close() { this.open = false; } }, menu: { open: false } };
G.engine = {
  scene: new Group(), camera: new PerspectiveCamera(), push() {}, setTarget() {},
  gradePass: { material: { uniforms: { flash: { value: new Vector4(0, 0, 0, 0) } } } },
};
const s = G.save = newSave({ look: DEFAULT_LOOK, trait: 'iron_will' });
callingDefaults(s);
const progression = () => [s.arts, s.unlockedArts, s.calling, s.skills];
const original = structuredClone(progression());
G.world = world('forest'); s.map = 'forest';
const p = G.player = new Player();
p.pos.set(54, 0, 24.4); p.update(0);
const baseline = G.world.group.children.length;
G.game = Object.create(Game);
G.game.loadMap = function (id, entry, { pos } = {}) {
  for (const e of G.entities) e.remove?.();
  G.entities = []; this.focus = null;
  G.world = world(id); s.map = id;
  const [x, z] = G.world.restorePosition(pos || G.world.def.entries[entry], p.radius);
  p.pos.set(x, 0, z); p.sync(0, true);
  Events.emit('reach', { id: 'map:' + id });
};

const position = () => [p.pos.x, p.pos.z];
const portals = () => G.world.interactables.filter(it => it.type === 'townPortal');
const steer = (x, z) => Object.assign(Input.stick, { x, z, active: !!(x || z) });
let fps = 20;
async function step() {
  const dt = 1 / fps;
  G.elapsed += dt;
  p.update(dt);
  for (let i = G.entities.length - 1; i >= 0; i--) {
    const e = G.entities[i];
    if (e.update(dt) === false) {
      e.remove?.();
      const k = G.entities.indexOf(e);
      if (k >= 0) G.entities.splice(k, 1);
    }
  }
  G.world.vfx.update(dt);
  G.game.focus = G.cutscene ? null : G.game.findFocus();
  Input.endFrame();
  await Promise.resolve(); // allow a trip to resume between frames
}
async function waitFor(test, reason, seconds = 4) {
  for (let i = 0; i < fps * seconds && !test(); i++) await step();
  assert(test(), reason);
}
function checkControl() {
  assert(!G.cutscene && !G.game.busyFlow && !G.game.transitioning && !G.paused);
  assert(p.group.visible && p.mesh.visible && p.blob.visible);
  assert.deepEqual(p.group.scale.toArray(), [1, 1, 1]);
  assert(p.group.position.equals(p.pos));
  assert.equal(G.engine.gradePass.material.uniforms.flash.value.w, 0);
  assert.equal(p.state, 'move');
  assert(G.world.fitsAt(p.pos.x, p.pos.z, p.radius));
  assert.deepEqual(progression(), original);
}

async function summon(fromMap = false) {
  const start = G.world, at = position(), saved = writes.length;
  G.paused = G.ui.panels.open = fromMap;
  let done = false;
  castTownPortal({ fromMap }).then(() => { done = true; });
  assert(!G.ui.panels.open);
  G.paused = false; // normal UI refresh after the map closes
  await step();
  const door = start.group.getObjectByName('Town portal');
  assert(door && G.cutscene, 'the opening gesture locks input');
  const width = door.scale.x, count = G.entities.length;
  await castTownPortal();
  assert.equal(G.entities.length, count, 'a second press cannot stack portals');
  await waitFor(() => done, 'the casting gesture never ended');
  for (let i = 0; i < 5 * fps; i++) await step();
  assert(door.parent && door.visible && door.scale.x > width + 1, 'the door opens and waits');
  assert.equal(G.world, start);
  assert.deepEqual(position(), at);
  assert.equal(writes.length, saved, 'summoning alone does not save or travel');
  assert.equal(portals().length, 1);
  checkControl();
  return door;
}

const [x, z] = getMap('town').waypoints.plaza_s;
const plaza = [x, z + 2];
for (fps of [20, 60]) {
  writes.length = 0;
  const first = await summon();
  const origin = fps === 20 ? [33.8, 28] : [52.45, 24.3];
  p.pos.set(origin[0], 0, origin[1]); p.sync(0, true);
  const second = await summon(true);
  assert(!first.parent && first !== second, 'recasting replaces the earlier doorway');
  const [outbound] = portals();
  assert(G.game.focus === outbound, 'the nearby doorway can be used with normal interaction');
  G.game.bossActive = true;
  await outbound.use();
  assert(!G.cutscene && !writes.length, 'travel rechecks encounter locks');
  G.game.bossActive = false;
  Input.press('interact');
  await step();
  assert(G.cutscene && G.world.id === 'forest', 'entering starts before the map changes');
  await waitFor(() => !p.group.visible, 'the hero never stepped into the portal');
  if (fps === 20) steer(1, -.45);
  await waitFor(() => !G.cutscene, 'the trip to town never ended');
  checkControl();
  assert.equal(G.world.id, 'town');
  assert.deepEqual(position(), plaza);
  assert.deepEqual(writes.map(v => [v.map, v.pos]), [['town', plaza]]);
  if (fps === 20) {
    for (let i = 0; i < fps * .6; i++) await step();
    steer(0, 0);
    assert(!G.cutscene && position()[0] > plaza[0] + 1.5, 'a held stick cannot bounce straight back');
  }
  for (let i = 0; i < 5 * fps; i++) await step();
  assert.equal(G.world.id, 'town', 'arriving does not send the player back');
  assert.equal(portals().length, 1);
  const [back] = portals();
  assert(G.world.group.getObjectByName('Town portal')?.visible);
  G.game.loadMap('tavern', 'door');
  assert.equal(portals().length, 0);
  G.game.loadMap('town', null, { pos: plaza });
  await step();
  assert.equal(portals().length, 1);
  const [reopened] = portals();
  assert.deepEqual([reopened.x, reopened.z], [back.x, back.z], 'same doorway after visiting the inn');
  const dx = reopened.x - p.pos.x, dz = reopened.z - p.pos.z, dist = Math.hypot(dx, dz);
  steer(dx / dist, dz / dist);
  await waitFor(() => G.cutscene, 'walking into the town doorway did not start the return');
  steer(0, 0);
  await waitFor(() => !G.cutscene, 'the return never ended');
  for (let i = 0; i < fps; i++) await step();
  checkControl();
  assert.equal(G.world.id, 'forest');
  assert.deepEqual(position(), origin, 'return to the latest cast spot, not the doorway or map entry');
  assert.deepEqual(writes.map(v => [v.map, v.pos]), [['town', plaza], ['forest', origin]]);
  assert.equal(portals().length, 0);
  assert.equal(G.entities.length, 0);
  assert.equal(G.world.group.children.length, baseline, 'the spent portal leaves no meshes');
  G.game.loadMap('town', null, { pos: plaza });
  assert.equal(portals().length, 0, 'a spent return cannot reappear later');
  G.game.loadMap('forest', null, { pos: origin });
}

// The plaza and cast site can share one town. Recalling the return door moves
// it to the player without moving the destination or rebuilding the town.
writes.length = 0;
const street = [x - 4, z + 2.3];
G.game.loadMap('town', null, { pos: street });
const town = G.world;
await summon();
Input.press('interact');
await step();
await waitFor(() => !G.cutscene, 'the in-town trip never ended');
assert(G.world === town);
assert.deepEqual(position(), plaza);
const [oldDoor] = portals();
const passerby = { kind: 'npc', visibleNow: true, villager: true, pos: p.pos.clone(), def: { name: 'Passerby' } };
G.entities.push(passerby);
assert.equal(G.game.findFocus(), oldDoor, 'a passerby cannot steal the return prompt on arrival');
p.pos.x += .5;
assert.equal(G.game.findFocus().npc, passerby, 'normal talk prompts resume when the player moves');
G.entities.pop();
p.pos.set(x + 4, 0, z + 2); p.sync(0, true);
await summon();
const [recalled] = portals();
assert(recalled !== oldDoor && G.game.focus === recalled, 'a new return door is within reach');
assert(Math.hypot(recalled.x - oldDoor.x, recalled.z - oldDoor.z) > 2);
Input.press('interact');
await step();
await waitFor(() => !G.cutscene, 'the in-town return never ended');
assert(G.world === town, 'neither trip reloads the town');
checkControl();
assert.deepEqual(position(), street);
assert.deepEqual(writes.map(v => [v.map, v.pos]), [['town', plaza], ['town', street]]);
assert.equal(portals().length, 0);
assert.equal(G.world.group.children.length, baseline);
G.game.loadMap('forest', null, { pos: [54, 24.4] });

writes.length = 0;
for (const [target, key, value = true] of [[G.game, 'busyFlow'], [G.game, 'transitioning'], [G.game, 'bossActive'],
  [G.game, 'opening'], [Trials, 'active'], [G, 'paused'], [G.ui.dialogue, 'active'], [G.ui.menu, 'open'],
  [G.ui.panels, 'open'], [p, 'state', 'attack'], [s, 'company', { story: true }], [s, 'ch1', { arrive: 'fight' }],
  [G, 'runs', { run: {} }]]) {
  const before = target[key]; target[key] = value;
  await castTownPortal();
  assert.equal(target[key], value, key);
  assert(!G.cutscene && !G.entities.length, key);
  target[key] = before;
}
assert.equal(writes.length, 0, 'blocked casts do not save');
let warning;
G.ui.panels.cur = { say(text) { warning = text; } };
G.paused = G.ui.panels.open = true;
p.state = 'hurt';
await castTownPortal({ fromMap: true });
assert(warning && G.ui.panels.open && !G.cutscene, 'a blocked cast explains why on the open map');
G.ui.panels.cur = null;
G.paused = G.ui.panels.open = false;
p.state = 'move';

// Replacing the map during emergence must not let the interrupted trip save over it.
await summon();
Input.press('interact');
await waitFor(() => G.world.id === 'town' && G.cutscene, 'expected an in-progress arrival');
G.game.loadMap('tavern', 'door');
await waitFor(() => !G.cutscene, 'the interrupted trip kept the controls locked');
assert.equal(G.world.id, 'tavern');
checkControl();
assert.equal(writes.length, 0, 'an interrupted trip does not save the wrong map');
console.log('Town portal passed for summoning, interaction, walking back, map changes, input locks, progression and cleanup.');

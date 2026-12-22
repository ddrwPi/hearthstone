// Exercise the same interact action used by the keyboard and the touch prompt, without WebGL.
import assert from 'node:assert/strict';
import { Group, Vector3 } from 'three';
import { G, Events } from '../../src/core/state.js';
import { Audio } from '../../src/core/audio.js';
import { DEFAULT_LOOK } from '../../src/art/characters.js';
import { PixelBuffer } from '../../src/art/pixel.js';
import { newSave } from '../../src/systems/save.js';

globalThis.window = { addEventListener() {} };
const { Game } = await import('../../src/systems/game.js');
const { Input } = await import('../../src/core/input.js');
const { Player } = await import('../../src/entities/player.js');
const { World } = await import('../../src/world/world.js');
const { getMap } = await import('../../src/world/maps.js');
const ctx = { fillRect() {}, createRadialGradient: () => ({ addColorStop() {} }) };
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
PixelBuffer.prototype.toCanvas = function () { return { width: this.w, height: this.h }; };

const homestead = getMap('homestead'), [ox, oz] = homestead.origin;
const x = ox + 43.5, z = oz + 35.5, outside = ox + 8.5;
const plant = (kind, x) => ({ kind, x, z, scattered: true, variant: 0 });
const decor = [plant('grass', x), plant('flower', x + 0.2), plant('bush', x - 0.2), plant('grass', x + 1),
  plant('grass', outside), plant('grass', x + 2)];
const sounds = [], bursts = [], gathers = [];
Audio.sfx = (id) => sounds.push(id);
Events.on('gather', (event) => gathers.push(event));
G.game = Game;
G.engine = { scene: new Group(), camera: { position: new Vector3(x, 17, z + 20) } };
const s = G.save = newSave({ name: 'Ash', look: { ...DEFAULT_LOOK, sheet: 'hero' }, trait: 'iron_will' });
delete s.clearedBrush; // Existing version 1 save.
const w = G.world = Object.assign(Object.create(World.prototype), {
  id: 'homestead', def: { ...homestead, decor }, group: new Group(), reeds: [], doors: new Set(), interactables: [],
  extraBlocks: new Set(), posts: new Map(), particles: { burst: (id) => bursts.push(id) },
  coldAt: () => true, // Disable passive RP recovery.
});
w.heal(); w.buildDecor();
const plants = () => w.groundCover.flatMap((b) => b.list);
const p = G.player = new Player();
p.faceToward(0, -1);
p.pos.set(outside, 0, z + 1);
assert.equal(Game.findFocus(), null, 'grass beyond the homestead plot');
p.pos.x = x;
assert.equal(Game.findFocus()?.type, 'debris');
p.faceToward(0, 1);
assert.equal(Game.findFocus(), null, 'no chopping behind the player');
p.faceToward(0, -1);
Game.doorHint = { label: 'Walk in' };
assert.equal(Game.findFocus(), null);
Game.doorHint = null;

// A nearby bed or person still gets the interact button.
const bed = { type: 'base', kind: 'bed', bed: 0, x: x + 0.6, z: p.pos.z, r: 0.75 };
w.interactables.push(bed);
assert.equal(Game.findFocus(), bed);
w.interactables.pop();
G.entities.push({ kind: 'npc', visibleNow: true, pos: new Vector3(x, 0, z + 2.4), def: { name: 'Walker' } });
assert.equal(Game.findFocus()?.label, 'Talk');
G.entities.pop();

// Preview exactly the affected plants, without uploading their tint every frame.
const aim = Game.findFocus().root;
const tint = (p) => w.groundCover[p.batch].mesh.instanceColor.getX(p.slot);
w.cover.preview(aim);
assert.deepEqual(plants().filter((p) => tint(p) > 1).map((p) => p.x).sort(), [x, x + 0.2, x - 0.2, x + 1].sort());
const versions = () => w.groundCover.map(({ mesh }) => mesh.instanceColor.version);
const marked = versions();
w.cover.preview(aim);
assert.deepEqual(versions(), marked);
w.cover.preview();
assert(plants().every((p) => tint(p) === 1));

function start() {
  Game.focus = Game.findFocus();
  assert.equal(Game.focus?.label, 'Clear');
  assert.equal(w.tile(Game.focus.x, Game.focus.z), w.tile(x, z));
  Input.press('interact'); p.update(0); Input.endFrame();
  assert.equal(p.work?.kind, 'chop');
  p.update(p.work.contact - 0.01);
  assert.equal(plants().length, decor.length);
  assert.equal(s.clearedBrush, undefined);
  assert.deepEqual(bursts, []);
}

s.rp = 10;
const economy = () => [s.rp, s.xp, s.skills, s.inv, s.resources];
const before = structuredClone(economy());
start(); p.cancelWork();
assert.equal(p.state, 'move');
const survivors = () => plants().map(({ x, z, s, flip }) => [x, z, s, flip]).sort(([a], [b]) => a - b);
const expected = survivors().filter(([px]) => px === outside || px === x + 2);
start(); w.cover.preview(aim); p.update(0.02);
assert.deepEqual(survivors(), expected);
assert(plants().every((p) => tint(p) === 1));
assert.deepEqual(w.cover.clearPatch(aim), [], 'a stale action cannot clear another patch');
assert.deepEqual(s.clearedBrush, { homestead: { '43,35': 1, '44,35': 1 } });
assert(bursts.includes('leaf'));
const hits = bursts.length;
p.update(p.work.duration - p.stateT + 0.01);
assert.equal(p.state, 'move');
assert.equal(Game.findFocus(), null);
assert.equal(bursts.length, hits);
assert.deepEqual(sounds, ['trade_chop']);
assert.deepEqual(gathers, []);
assert.deepEqual(economy(), before);

// The next day, a different map, and a fresh save all use the same cached map data.
G.save = JSON.parse(JSON.stringify(s));
G.save.time.day++;
w.buildDecor();
assert.deepEqual(survivors(), expected);
w.id = 'other'; w.buildDecor();
assert.equal(plants().length, decor.length);
w.id = 'homestead';
const original = w.def;
w.def = { ...original, origin: [ox + 1, oz], decor: decor.map((root) => ({ ...root, x: root.x + 1 })) };
w.buildDecor();
assert.deepEqual(survivors().map(([px]) => px), [outside + 1, x + 3]);
w.def = original;
G.save = newSave({ name: 'Ash' }); w.buildDecor();
assert.equal(plants().length, decor.length);
console.log('Yard clearing passes for priority, interruption, axe contact, rewards and save isolation.');

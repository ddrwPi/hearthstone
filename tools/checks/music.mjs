// Run with node tools/checks/music.mjs. Use real map definitions and story keys.
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { G } from '../../src/core/state.js';
import { CH1 } from '../../src/data/ch1.js';
import { EVENTS } from '../../src/data/talk/_events.js';
import { newSave } from '../../src/systems/save.js';
import { heartScene, sceneOf, scoreFor } from '../../src/systems/score.js';
import { getMap, MAP_IDS } from '../../src/world/maps.js';

const s = G.save = newSave({});
G.game = { inTrig: new Set() };
G.player = { state: 'move', pos: { x: 0, z: 0 } };
G.ui = { dialogue: {} };
G.stage = { flags: {} };
const enter = (id) => { G.world = { id, def: getMap(id) }; G.entities = []; };
const cue = (expected, options = {}) => assert.equal(scoreFor(options), expected, G.world.id);
const markers = (lines) => lines.filter((l) => String(l.fx).startsWith('music:')).map((l) => l.fx.slice(6));
const files = new Set();
for (const id of MAP_IDS) {
  enter(id);
  files.add(scoreFor({}));
}
for (const events of Object.values(EVENTS)) {
  for (const ev of events) if (ev.lines) files.add(markers(heartScene(ev))[0]);
}
for (const [key, expected] of Object.entries({
  ch1_assay: ['bureau', 'home'], ch1_tremor: ['search'], ch1_hearing: ['bureau', 'title'],
  warden_defeated: ['memory'], ch2_tell: ['memory'], ch2_audit: ['bureau'],
  ch2_offer: ['bureau'], ch2_grate: ['memory', 'frost'],
})) {
  assert.deepEqual(markers(sceneOf(key)), expected, key);
  expected.forEach((name) => files.add(name));
}
for (const name of ['battle', 'boss', ...files]) {
  assert(statSync(new URL(`../../public/music/${name}.mp3`, import.meta.url)).size > 0, name);
}

enter('town');
cue('hearth');
s.time.min = 20 * 60;
cue('home');
s.ch1 = { arrive: 'fight' };
cue('battle');
s.ch1.arrive = 'done';
s.quests.active.q_tremor = { done: [true, false, false, false] };
cue('search');
enter('forest');
cue('search');
s.ch1.wren = 'seen';
const [x, z] = G.world.def.waypoints.wren_log;
G.player.pos = { x, z };
cue('battle');
G.player.pos.x += 12;
cue('search'); // returning after a retreat
assert.deepEqual(markers(CH1.wrenFound), ['home']);
s.flags.wren_found = true;
cue('home');
s.flags.wren_home = true;
cue('forest');

const foe = { kind: 'enemy', targetable: true, cfg: {}, state: 'chase' };
G.entities.push(foe);
cue('forest');
foe.state = 'windup';
cue('battle');
foe.targetable = false;
G.elapsed += 1;
cue('battle');
G.elapsed += 3;
cue('forest');
enter('gate_e');
cue('rift');
G.entities.push({ ...foe, guardian: true, targetable: true });
cue('boss');
cue('title', { cleared: true });
enter('rift');
G.game.bossActive = true;
cue('boss');
G.game.bossActive = false;
s.flags.warden_defeated = true;
cue(null);
G.ui.dialogue.music = 'memory';
cue('memory');
G.ui.dialogue.music = null;
cue(null);

enter('cellar');
s.flags.lantern_lifted = true;
cue('frost');
enter('past_cottage');
cue('home');
G.stage.flags.violet = true;
cue('rift');
G.stage.flags.fireDown = true;
cue(null);
enter('cellar');
cue('memory');
G.stage.flags = {};
s.flags.bram_known = true;
cue('memory');
enter('town');
s.ch2 = { cold: 1 };
cue('frost');
cue('battle', { trial: true });
G.stage.flags.music = 'bureau';
cue('bureau');
console.log(`Music checks passed for ${MAP_IDS.length} maps, story beats, encounters and rests.`);

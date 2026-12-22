// Run with node tools/checks/sfx.mjs. Check the shipped banks against playable actions.
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { createEffects } from '../../src/core/effects.js';
import { SFX_BANKS } from '../../src/data/sfx_index.js';
import { ENEMIES } from '../../src/data/enemies.js';
import { CONTRACTS } from '../../src/data/errands.js';
import { GATE_TIERS } from '../../src/data/gates.js';
import { ITEMS } from '../../src/data/items.js';
import { EMBER_KINDS } from '../../src/data/runs.js';
import { TEAM } from '../../src/data/team.js';
import { ARTS } from '../../src/systems/stats.js';

const sources = JSON.parse(readFileSync(new URL('../sfx_takes.json', import.meta.url), 'utf8'));
const clips = new Map(), used = new Set();
assert.deepEqual(Object.keys(sources), Object.keys(SFX_BANKS));
let count = 0;
for (const [bank, index] of Object.entries(SFX_BANKS)) {
  assert(statSync(new URL(`../../public/sfx/${bank}.mp3`, import.meta.url)).size > 0, bank);
  assert.deepEqual(Object.keys(sources[bank]), Object.keys(index), bank);
  const ranges = [];
  for (const [id, takes] of Object.entries(index)) {
    assert(!clips.has(id), `Duplicate cue ${id}`);
    assert(Array.isArray(takes) && takes.length && takes.length % 2 === 0 && takes.every(Number.isFinite), id);
    assert.equal(takes.length, sources[bank][id].length * 2, id);
    for (const take of sources[bank][id]) {
      assert(take && !used.has(take), `Missing or repeated recording for ${id}`);
      used.add(take);
    }
    clips.set(id, takes);
    for (let i = 0; i < takes.length; i += 2) {
      const start = takes[i], duration = takes[i + 1];
      assert(start >= 0 && duration > 0, id);
      ranges.push({ id, start, end: start + duration });
    }
  }
  ranges.sort((a, b) => a.start - b.start);
  for (let i = 1; i < ranges.length; i++) {
    const a = ranges[i - 1], b = ranges[i];
    assert(a.end <= b.start, `${bank}: ${a.id} overlaps ${b.id}`);
  }
  count += ranges.length;
}

// The spin has its own stereo bank. Keep the old ignition out of the playable Arts list.
assert.deepEqual(sources['watch-fire'], { art_watch_fire: ['mix:watch-fire'] });
assert.deepEqual(SFX_BANKS['watch-fire'], { art_watch_fire: [0, 1080] });
assert(!SFX_BANKS.arts.art_watch_fire);

const need = (id) => assert(clips.has(id), `Missing sound ${id}`);
for (const [id, item] of Object.entries(ITEMS)) if (item.type === 'weapon') need('weapon_' + id);
for (const id of ['unarmed', 'halberd', 'lance']) need('weapon_' + id);
for (const id of [...Object.keys(ARTS), 'rift_cut', 'answer', 'beacon', 'beacon_mastered']) need('art_' + id);
for (const ally of Object.values(TEAM)) for (const move of ally.moves) need('ally_' + move.id);
for (const id of Object.keys(EMBER_KINDS)) need('ember_' + id);
for (const id of ['dodge', 'close', 'flourish', 'snare', 'hurt', 'kindle', 'down']) need('player_' + id);
need('impact_crit');
for (const [id, foe] of Object.entries(ENEMIES)) {
  need(`foe_${id}_hurt`);
  if (!foe.training) need(`foe_${id}_death`);
  if (!foe.training && !foe.boss) need(`foe_${id}_attack`);
}
for (const move of ['awaken', 'enrage', 'sweep', 'slam', 'charge', 'summon']) need('foe_warden_' + move);
for (const job of CONTRACTS) if (job.named) need(`foe_${job.target}_attack`);
for (const id of [...Object.keys(GATE_TIERS), 'ashjaw', 'greymaw', 'shield', 'flank', 'root']) need(`foe_${id}_attack`);
for (const id of ['chop', 'mine', 'pickup', 'plant', 'water', 'harvest', 'cast', 'bite', 'reel', 'catch', 'bellows', 'forge',
  'drip', 'brew', 'cook', 'craft', 'salvage', 'charm']) need('trade_' + id);
for (const id of ['ui_move', 'ui_ok', 'ui_back', 'ui_error', 'equip', 'save', 'skillup', 'blip', 'pickup', 'coin', 'dice',
  'quest', 'levelup', 'system', 'bond', 'step', 'step_wood', 'step_dirt', 'step_grass', 'skid', 'build', 'mine', 'heal',
  'kindle', 'beacon', 'rift', 'magic', 'slam', 'rumble', 'bell', 'clang', 'horn', 'clink', 'flutter', 'chirp', 'pigeon',
  'cluck', 'rooster', 'chick', 'quack', 'crow', 'pond']) need(id);
const ambience = ['town_day', 'town_night', 'town_rain', 'fountain', 'tavern'];
for (const id of ambience) assert(statSync(new URL(`../../public/ambience/${id}.mp3`, import.meta.url)).size > 0, id);

// A cold bank stays silent, even after decoding. Only a new action can play it.
const starts = [], fades = [], stops = [], fetch = globalThis.fetch;
const ctx = {
  currentTime: 0, decodeAudioData: async (buffer) => buffer,
  createOscillator: () => assert.fail('Unexpected synthesized sound'),
  createGain: () => ({ gain: { setTargetAtTime: (...args) => fades.push(args) }, connect() {} }),
  createBufferSource: () => ({ playbackRate: {}, connect() {}, start: (...args) => starts.push(args), stop: t => stops.push(t) }),
};
const id = 'weapon_unarmed', takes = clips.get(id);
let play;
try {
  globalThis.fetch = async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) });
  play = createEffects(ctx, {});
  play(id);
  assert.deepEqual(starts, []);
  await new Promise(setImmediate);
} finally { globalThis.fetch = fetch; }
assert.deepEqual(starts, []);
ctx.currentTime = 1;
play(id);
play(id); // Same frame, same cue.
ctx.currentTime = 2;
play(id);
assert(takes.length >= 4, 'Missing alternate unarmed strike');
assert.deepEqual(starts, [[1, takes[0] / 1000, takes[1] / 1000], [2, takes[2] / 1000, takes[3] / 1000]]);
// A dash stopped by a wall must release its charge without cutting off the sword.
ctx.currentTime = 3;
const release = play('art_rift_slash', { releasable: true });
ctx.currentTime += 0.05;
release();
play('art_rift_cut');
assert.deepEqual(fades, [[0, ctx.currentTime, 0.005]]);
assert.deepEqual(stops, [ctx.currentTime + 0.03]);
assert.equal(starts.at(-1)[1], clips.get('art_rift_cut')[0] / 1000);
ctx.currentTime = 4;
play('art_watch_fire');
assert.deepEqual(starts.at(-1), [4, 0, 1.08]);
console.log(`Sound checks passed for ${clips.size} cues and ${count} takes in ${Object.keys(SFX_BANKS).length} banks, plus ${ambience.length} ambience loops.`);

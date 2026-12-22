// Run with node tools/checks/quests.mjs. Exercise the same quest steps shown in the HUD, Journal and Today.
import assert from 'node:assert/strict';
import { G } from '../../src/core/state.js';
import { QUESTS } from '../../src/data/story.js';
import { CONTRACTS } from '../../src/data/errands.js';
import { newSave } from '../../src/systems/save.js';
import { Quests } from '../../src/systems/quests.js';

// Load in the game's order. Input registers window listeners at import time.
globalThis.window = { addEventListener() {} };
await import('../../src/systems/game.js');
const { npcLocation } = await import('../../src/systems/questguide.js');
const { Story2 } = await import('../../src/systems/story2.js');
const { Errands } = await import('../../src/systems/errands.js');
const { Chapters } = await import('../../src/systems/chapters.js');
const { Rank } = await import('../../src/systems/rank.js');
G.story = Story2;
G.world = { id: 'town', def: { id: 'town' }, districtOpen: () => true };
G.game = { bonds: { addPts() {} } };
G.ui = { dialogue: { play() {} } };
Rank.init();
Errands.init();

function activate(id, finished = 0) {
  const s = G.save = newSave({ name: 'Ash', look: { sheet: 'hero' }, trait: 'iron_will' });
  s.time.min = 10 * 60;
  const objs = QUESTS[id].objectives;
  s.quests.active[id] = { done: objs.map((o, i) => i < finished), prog: objs.map((o, i) => i < finished ? o.count || 1 : 0) };
  return s;
}
const next = (id) => Quests.steps(id)[0];
for (const [id, def] of Object.entries(QUESTS)) {
  for (let i = 0; i < def.objectives.length; i++) {
    activate(id, i);
    const rows = Quests.steps(id);
    assert(rows.length, id + ' has no next step');
    if (def.seq) assert.equal(rows.length, 1, id + ' reveals a later step');
    for (const row of rows) {
      assert(row.text && !row.done, id);
      if (row.waiting) assert(!row.npc, id + ' points to a blocked interaction');
      if (row.npc) assert(npcLocation(row.npc), id + ' lacks directions for ' + row.npc);
    }
  }
  if (def.kind === 'favour') {
    activate(id, def.objectives.length);
    const step = next(id);
    assert.equal(step.npc, def.giver);
    assert(step.text.includes(def.giver[0].toUpperCase() + def.giver.slice(1)), step.text);
    assert(npcLocation(step.npc), step.npc);
    assert.equal(Quests.steps(id, true).filter((row) => row.done).length, def.objectives.length);
  }
}

let s = activate('q_home', 3);
s.ch1 = { stacked: 1 };
assert.match(next('q_home').text, /Sleep.*bedroll/);
s.time.day++;
s.inv.push({ id: 'stone', n: 5 }, { id: 'wood', n: 9 });
assert.match(next('q_home').text, /1 more Timber/);
s.inv.at(-1).n++;
assert.match(next('q_home').text, /Build.*Home Board/);
s = activate('q_faces');
assert.deepEqual(Quests.steps('q_faces').map((row) => row.npc), ['garrick', 'lio']);
s.flags.garrick_met = true;
s.quests.active.q_faces.done[0] = true;
s.ch1 = { blows: 2 };
assert.match(next('q_faces').text, /third hit.*2\/3/);
for (const [id, i, item, person] of [['q2_kept', 3, 'bram_lantern', 'tobin'], ['sq_knight', 4, 'old_guard_sabre', 'garrick']]) {
  s = activate(id, i);
  s.home.chest.push({ id: item, n: 1 });
  assert.match(next(id).text, /Storage Chest/);
  assert(!next(id).npc);
  assert(!Quests.live(id, i));
  s.inv.push(s.home.chest.pop());
  assert.equal(next(id).npc, person);
  assert(Quests.live(id, i));
}
s = activate('q2_kept');
s.quests.active.q2_coach = { done: [false, false], prog: [0, 0] };
assert.equal(Quests.storyOrder()[0], 'q2_coach');
s = activate('q2_kept', 4);
s.ch2 = { porch: s.time.day };
assert.match(next('q2_kept').text, /Sleep/);
s.time.day++;
assert.equal(next('q2_kept').npc, 'tobin');
s = activate('q2_price');
s.flags.gaunt_arrived = true;
assert.match(npcLocation('gaunt'), /Auction House/);
s.time.min = 12 * 60;
assert.match(npcLocation('gaunt'), /plaza/);
s.time.min = 22 * 60;
assert.match(npcLocation('abe'), /8 AM.*5 PM.*Root-day/);

s = activate('sq_moon');
assert.match(next('sq_moon').text, /west gate.*6 PM/);
assert(!next('sq_moon').npc);
s.time.min = 22 * 60;
assert.match(next('sq_moon').text, /tomorrow/);
assert(!Quests.live('sq_moon', 0));
s.time.min = 18 * 60;
assert.match(npcLocation(next('sq_moon').npc), /West gate/);
Quests.talkHook('lio').onDone();
s.errands = { moonDone: ['moon_a'] };
Quests.mark('sq_moon', 1);
assert.match(next('sq_moon').text, /east.*1\/2/);
Quests.mark('sq_moon', 1);
assert.match(next('sq_moon').text, /Walk Lio/);
s.time.day++;
s.company = null;
Errands.moon();
assert.match(next('sq_moon').text, /Both flowers/);
assert(Quests.objectiveDone('sq_moon', 1));
const meet = Quests.talkHook('lio');
assert(!JSON.stringify(meet.scene).includes('flower beds'));
meet.onDone();
assert(Quests.done('sq_moon'));

s.flags.ch1_done = true;
s.ch1 = {};
assert.match(Chapters.upcoming().text, /Bounty Board.*Gate Chamber/);
s.gates = { clears: { gate_e: 1 } };
assert.match(Chapters.nextNote(Chapters.upcoming()), /Sleep.*Chapter 2/);
for (const notice of CONTRACTS) {
  const b = { ...notice, taken: true };
  delete b.where; // a contract stored before the guidance was added
  assert(Errands.contract(b).hint, notice.target);
  if (!b.to) assert.match(Errands.contract({ ...b, done: true }).hint, /Bounty Board/);
}
s.inv = [{ id: 'minnow', n: 1 }, { id: 'trout', n: 1 }];
assert.match(Errands.contract(CONTRACTS.find((b) => b.target === '#fish')).progress, /2\/2/);
console.log(`Guidance checks passed for ${Object.keys(QUESTS).length} quests and ${CONTRACTS.length} contracts.`);

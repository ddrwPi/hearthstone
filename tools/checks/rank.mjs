// Run with node tools/checks/rank.mjs. The rift is closed, but the Rank E hearing may still be out of reach.
import assert from 'node:assert/strict';
import { Events, G } from '../../src/core/state.js';
import { VOUCH } from '../../src/data/rank.js';
import { Quests } from '../../src/systems/quests.js';
import { Rank } from '../../src/systems/rank.js';
import { newSave } from '../../src/systems/save.js';

Rank.init();
for (const event of ['harvest', 'cook']) {
  const s = G.save = newSave({ name: 'Ash', look: { sheet: 'hero' }, trait: 'iron_will' });
  s.ch1 = { riftDay: 5 };
  s.time.day = event === 'cook' ? 5 : 6;
  s.quests.completed = ['q_register', 'q_home', 'q_faces', 'q_tremor'];
  s.quests.active.q_rift = { prog: [1, 1], done: [true, true] };
  s.flags.warden_defeated = true;
  s.home.level = 1;
  s.bonds.tobin.pts = s.bonds.lio.pts = VOUCH;
  Rank.check();

  const step = () => Quests.reportStep('q_rift');
  const missing = Rank.proofs('E').filter((p) => !p.met);
  assert.deepEqual(missing.map((p) => p.id), ['table', 'field']);
  assert.equal(step().text, missing[0].text);
  assert.match(step().checklist, /Rank E.*4\/6/);
  const visit = Quests.talkHook('mira');
  for (const p of missing) assert(visit.scene.some(([, text]) => text === p.text));
  visit.onDone();
  assert.equal(s.rank, 'F');

  s.bonds.garrick.pts = VOUCH;
  Rank.check();
  s.bonds.garrick.pts = 0; // A proof already filed stays filed.
  assert.equal(step().text, missing[1].text);
  assert.match(Quests.reportNote('q_rift'), /Menu → Rank.*5\/6/);
  assert.equal(Quests.canReport('q_rift'), false);
  Events.emit(event, { item: event === 'cook' ? 'berry_jam' : 'turnip' });
  Rank.check();
  assert.equal(step().checklist, undefined);
  if (s.time.day === s.ch1.riftDay) {
    assert.match(step().text, /tomorrow/i);
    assert.equal(Quests.canReport('q_rift'), false);
    s.time.day++;
  }
  assert.match(step().text, /Mira at the Bureau/);
  assert.equal(Quests.canReport('q_rift'), true);
  Quests.talkHook('mira').onDone();
  assert.equal(s.rank, 'E');
}
console.log('Rank E checklist and hearing checks passed.');

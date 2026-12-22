// Exercise the same talk selector and menu actions as the dialogue box, using throwaway saves.
import assert from 'node:assert/strict';
import { G } from '../../src/core/state.js';
import { newSave } from '../../src/systems/save.js';
import { INTRO, SCENES } from '../../src/data/story.js';
import { VO_INDEX } from '../../src/data/vo_index.js';
import { GIFT_REPLIES, NPCS } from '../../src/data/npcs.js';
import { EVENTS } from '../../src/data/talk/_events.js';
import { TALK } from '../../src/data/talk/index.js';
import { passes } from '../../src/systems/talk_schema.js';

globalThis.window = { addEventListener() {} };
await import('../../src/systems/game.js');
const { Bonds } = await import('../../src/systems/bonds.js');
const { Talk } = await import('../../src/systems/talk.js');
const { Romance } = await import('../../src/systems/romance.js');
const { Memory, talkSave } = await import('../../src/systems/memory.js');
G.entities = [];
G.world = { id: 'town', def: {}, districtOpen: () => true };
const dialogue = { lines: [], i: 0 };
G.ui = { dialogue };
function start() {
  return G.save = newSave({ name: 'Ash', look: { sheet: 'hero' }, trait: 'iron_will' });
}
function choose(option) {
  dialogue.lines = [];
  option.fx();
  return dialogue.lines;
}

// No topic may lose the menu label or the answer when it's looked up by a saved line ID.
let pairs = 0;
for (const [id, file] of Object.entries(TALK)) {
  for (const l of [file.beats, file.greet, file.react, file.situational, file.smalltalk, file.barks, ...Object.values(file.about || {})].flat()) {
    for (const [i, [player, reply]] of (l?.more || []).entries()) {
      assert.deepEqual(Talk.lookup(id, l.id).more[i], [player, reply]);
      assert(player.trim() && reply.trim() && player !== reply, l.id);
      pairs++;
    }
  }
}

let s = start();
// The dialogue meter starts at zero, before any courtship choice. Only a vow makes kinship final.
assert(Romance.loveInterest('mira'));
assert(!Romance.loveInterest('garrick'));
assert(!Romance.loveInterest('wren'));
assert(!Romance.loveInterest('narrator'));
s.bonds.mira.turn = 'kin';
assert(Romance.loveInterest('mira'));
s.bonds.mira.vow = 'kin';
assert(!Romance.loveInterest('mira'));
s.flags.nell_spoken = true;
assert(!Romance.loveInterest('nell'));
s.flags.fork_nell = true;
assert(Romance.loveInterest('nell'));
Romance.state().partner = 'lio';
assert(Romance.loveInterest('lio'));
assert(!Romance.loveInterest('sable'));

s = start();
s.flags.ch1_done = true;
s.rank = 'E';
const scene = Talk.render(Talk.pick('sable', 'main'), 'sable');
const answers = scene.find((l) => l.choice).choice;
assert.equal(answers.length, 2);
assert.notEqual(answers[0].then[0][1], answers[1].then[0][1]);
const [first, second] = Talk.lookup('sable', 'sable_how').more;
const menu = (id) => Bonds.menu({ id }).choice;
assert.equal(menu('sable')[0].label, first[0]);
assert.equal(talkSave().more.sable.i, 0);
const [response, next] = choose(menu('sable')[0]);
assert.deepEqual(response, ['sable', first[1]]);
assert.equal(next.choice[0].label, second[0]);
// This is also the format saved before player lines were added.
s.talk = JSON.parse(JSON.stringify(s.talk));
s.time.day++;
assert.equal(menu('sable')[0].label, second[0]);
assert.deepEqual(choose(menu('sable')[0])[0], ['sable', second[1]]);
assert.equal(Talk.followUp('sable'), null);
assert.equal(Talk.more('sable'), null);

// Don't keep suggesting repairs after the player has fixed the roof.
s = start();
s.bonds.tobin.met = true;
assert.equal(Talk.pick('tobin', 'main').line.id, 'tobin_roof');
assert(Talk.followUp('tobin'));
s.home.level = 1;
assert.equal(Talk.followUp('tobin'), null);
assert.equal(Talk.facts('tobin')['npc.beat'], null);

// Missed birthday news should never offer today's celebration or the original follow-ups.
s = start();
s.time.day = 3;
const missed = Talk.pick('nell', 'main');
assert.equal(missed.line.id, 'nell_birthday');
assert(missed.missed);
assert.deepEqual(Talk.render(missed, 'nell'), [['nell', missed.beat.missed]]);
assert.equal(Talk.followUp('nell'), null);

// Wren may remember the courtship after it's ended. She shouldn't speak as if it's ongoing.
s = start();
s.flags.maddy_courted = true;
Object.assign(s.bonds.maddy, { turn: 'more', pts: 700 });
const wren = Talk.lookup('wren', 'wren_maddy_courting');
assert(passes(wren.when, Talk.facts('wren')));
Romance.setTurn('maddy', 'kin');
assert(!passes(wren.when, Talk.facts('wren')));

// A guest may be distant when the meal ends. A housemate may be nearby without having joined.
const supper = { id: 'm1', day: s.time.day, size: 2, type: 'supper', data: { guests: ['calder'] }, seenBy: ['mira'] };
talkSave().log.push(supper);
assert.equal(Memory.knows('calder', supper), 'saw');
assert.equal(Memory.knows('mira', supper), null);
assert.equal(Talk.pick('calder', 'main').line.id, 'calder_react_supper_came');
s.time.day += 3;
assert.equal(Memory.knows('mira', supper), 'heard');

for (const [id, def] of Object.entries(NPCS)) {
  for (const taste of ['love', 'like', 'neutral', 'dislike']) {
    const replies = GIFT_REPLIES[id]?.[taste];
    assert(replies?.length && replies.every((line) => typeof line === 'string' && line.trim()), id + ' ' + taste);
  }
  for (const item of def.dislikes) assert.equal(Bonds.pref(id, item), 'dislike', id + ' ' + item);
}

// Returning to a postponed vow with another partner should offer kinship only, once.
s = start();
Object.assign(s.bonds.mira, { pts: 1000, turn: 'more', vowLater: 'love', events: { 10: 1 } });
Romance.state().partner = 'lio';
const vow = (options) => options.find((o) => o.label === 'About the vow…');
const question = choose(vow(menu('mira'))).at(-1);
assert.match(question.choice[0].label, /family/);
const after = choose(question.choice[0]).at(-1);
assert.equal(s.bonds.mira.vow, 'kin');
assert.equal(Romance.partner(), 'lio');
assert(!vow(after.choice));

// The runtime resolves recordings by exact speaker and text, including nested choices.
const spoken = new Set(INTRO.map((line) => 'narrator:' + line));
function collect(scene) {
  for (const line of scene) {
    if (Array.isArray(line)) spoken.add(line[0] + ':' + line[1]);
    else for (const option of line.choice || []) collect(option.then || []);
  }
}
for (const scene of Object.values(SCENES)) if (Array.isArray(scene)) collect(scene);
for (const event of Object.values(EVENTS).flat()) if (event.lines) collect(event.lines);
for (const key of Object.keys(VO_INDEX)) assert(spoken.has(key), 'Recording lost its line: ' + key);
console.log(`Dialogue checks passed for ${pairs} follow-ups and ${Object.keys(VO_INDEX).length} voice lines.`);

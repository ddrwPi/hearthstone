// Run with node tools/checks/gifts.mjs. Use the same focus and interact paths as the player.
import assert from 'node:assert/strict';
import { G, Events } from '../../src/core/state.js';
import { CONTRACTS } from '../../src/data/errands.js';
import { NPCS, VILLAGERS, villagerId } from '../../src/data/npcs.js';
import { newSave } from '../../src/systems/save.js';

globalThis.window = { addEventListener() {} };
const { Game } = await import('../../src/systems/game.js');
const { Bonds } = await import('../../src/systems/bonds.js');
const { Inv } = await import('../../src/systems/inventory.js');
const { Quests } = await import('../../src/systems/quests.js');
const { Story2 } = await import('../../src/systems/story2.js');

const s = G.save = newSave({ name: 'Ash', look: { sheet: 'hero' }, trait: 'iron_will' });
G.game = Game;
G.story = Story2;
G.world = { id: 'town', def: { id: 'town' }, interactables: [], districtOpen: () => true, particles: { burst() {} } };
G.player = { pos: { x: 0, y: 0, z: 0 }, face: { x: 0, y: -1 }, faceToward() {} };
const dialogue = { play(lines, done) { this.lines = lines; this.done = done; } };
G.ui = { dialogue };
const gifts = [];
Events.on('gift', (event) => gifts.push(event));

const npc = (id, props) => ({
  kind: 'npc', id, def: NPCS[id], visibleNow: true, pos: { x: 0, y: 0, z: -1 }, faceToward() {}, ...props,
});
function focus(person, item = null) {
  G.entities = [person];
  Game.focus = Game.findFocus();
  assert.equal(Game.focus.npc, person);
  assert.equal(Game.focus.label, item ? 'Give' : 'Talk', person.id);
  assert.equal(Game.focus.gift ?? null, item, person.id);
}

const lio = npc('lio'), mira = npc('mira');
const quick = s.quick, berries = Inv.count('berry'), potions = Inv.count('potion');
focus(lio);
assert(!Bonds.menu(lio).choice.some((c) => c.label === 'Give a gift'));
Inv.add('bram_lantern');
const blade = s.equip.weapon;
assert(Inv.unequip('weapon'));
for (const id of ['bram_lantern', blade, 'honey_cake']) {
  assert.equal(Bonds.hold(id), false, id);
  assert.equal(Bonds.held, null);
}
assert(Bonds.hold('potion'));
assert(Bonds.hold('berry'));
assert.equal(Bonds.held, 'berry');
assert.equal(s.quick, quick);
Bonds.putAway();
assert.equal(Bonds.held, null);
focus(lio);
assert.equal(Inv.count('berry'), berries);

// An item used up or swapped after the prompt appeared cannot be given.
Inv.add('bread');
assert(Bonds.hold('bread'));
focus(lio, 'bread');
assert(Inv.use('bread'));
assert.equal(Bonds.held, null);
Game.interact();
assert(Bonds.hold('potion'));
focus(lio, 'potion');
assert(Bonds.hold('berry'));
Game.interact();
assert.equal(Inv.count('potion'), potions);
assert.equal(gifts.length, 0);
assert(!s.bonds.lio.gifted);

const villager = VILLAGERS[0];
focus(npc('v_' + villagerId(villager), { def: villager, villager: true }));
focus(npc('sable', { villager: true, forestSable: true }));
focus(npc('wren', { lost: true }));
focus(npc('rhea', { rheaRift: true }));
focus(npc('mira', { staged: true }));

// Give one berry on first meeting. The reply should already show the new bond.
const bond = s.bonds.lio;
assert(!bond.met);
focus(lio, 'berry');
assert(!Game.focus.taste);
Game.interact();
assert.equal(dialogue.lines[0][0], lio.id);
assert(bond.met && bond.pts > 0);
assert.equal(bond.gifted, s.time.day);
assert.notEqual(bond.talked, s.time.day);
assert.equal(bond.known.berry, Bonds.pref('lio', 'berry'));
assert.deepEqual(gifts, [{ npc: 'lio', item: 'berry', pref: bond.known.berry }]);
assert.equal(Inv.count('berry'), berries - 1);
assert.equal(Bonds.held, null);
assert.equal(s.quick, quick);
dialogue.done();
assert(!lio.talking);

// Lio can still talk today, and another person can still receive a gift.
assert(Bonds.hold('berry'));
focus(mira, 'berry');
focus(lio);
Bonds.give(lio, 'berry');
assert.equal(Inv.count('berry'), berries - 1);
assert.equal(gifts.length, 1);
Game.interact();
dialogue.done();
assert.equal(bond.talked, s.time.day);
assert.equal(Bonds.held, 'berry');
s.time.day++;
focus(lio, 'berry');
assert.equal(Game.focus.taste, bond.known.berry);

// A delivery that becomes ready after the prompt appears takes priority.
const delivery = CONTRACTS.find((c) => c.to === 'lio' && c.target === 'herb');
s.bounty.list.push({ ...delivery, taken: true });
Inv.add(delivery.target, delivery.count);
Game.interact();
assert.equal(gifts.length, 1);
assert.equal(Bonds.held, 'berry');
focus(lio);

// Nell's favour takes five berries. Handing them in must not spend her daily gift.
const count = Quests.def('fv_nell_berries').objectives[0].count;
Inv.add('berry', count - Inv.count('berry'));
Quests.start('fv_nell_berries');
focus(npc('nell'));
Game.interact();
dialogue.done();
assert(Quests.done('fv_nell_berries'));
assert.equal(Inv.count('berry'), 0);
assert.equal(Bonds.held, null);
assert(!s.bonds.nell.gifted);
assert.equal(gifts.length, 1);

// A guest at supper and a story introduction both keep their Talk action.
assert(Bonds.hold('potion'));
s.time.min = 18 * 60;
s.home.supper = { day: s.time.day, guests: ['mira'], served: false };
focus(mira);
s.home.supper.served = true;
focus(mira, 'potion');
Quests.start('q_register');
focus(mira);
assert.equal(Bonds.held, 'potion');
assert.equal(Inv.count('potion'), potions);
console.log('Held gifts, daily limits and quest hand-ins passed.');

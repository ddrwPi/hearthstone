// Run with node tools/checks/hotbar.mjs.
import assert from 'node:assert/strict';
import { G } from '../../src/core/state.js';
import { newSave } from '../../src/systems/save.js';
import { Inv, STACK } from '../../src/systems/inventory.js';

globalThis.window = { addEventListener() {} };
await import('../../src/systems/game.js');
const { giftStacks, hotbarStart, nextGift } = await import('../../src/systems/hotbar.js');

const s = G.save = newSave({ name: 'Ash', look: { sheet: 'hero' }, trait: 'iron_will' });
s.inv.length = 0;
Inv.add('bram_lantern');
assert(Inv.unequip('weapon'));
assert.deepEqual(giftStacks(), []); // Key item and the only forged blade.
assert.equal(nextGift([], null, 1), null);

// A second stack later in the bag updates the first slot's count without moving it.
Inv.add('berry', STACK);
Inv.add('bread');
Inv.add('berry', 2);
Inv.add('potion');
const bag = structuredClone(s.inv), stacks = giftStacks();
assert.deepEqual(stacks, [{ id: 'berry', n: STACK + 2 }, { id: 'bread', n: 1 }, { id: 'potion', n: 1 }]);
assert.equal(nextGift(stacks, null, 1), 'berry');
assert.equal(nextGift(stacks, null, -1), 'potion');
assert.equal(nextGift(stacks, 'berry', -1), 'potion');
assert.equal(nextGift(stacks, 'potion', 1), 'berry');
assert.equal(nextGift(stacks, 'berry', 1), 'bread');
assert.deepEqual(s.inv, bag);
Inv.remove('bread');
Inv.remove('berry', STACK + 2);
assert.deepEqual(giftStacks(), [{ id: 'potion', n: 1 }]);
assert.equal(nextGift(giftStacks(), 'potion', -1), 'potion');

// Keep the visible slots steady until the selection crosses an edge or the bag shrinks.
assert.equal(hotbarStart(3, 10, 5, 3), 3);
assert.equal(hotbarStart(3, 10, 6, 3), 4);
assert.equal(hotbarStart(3, 10, 2, 3), 2);
assert.equal(hotbarStart(0, 10, 9, 3), 7);
assert.equal(hotbarStart(7, 10, -1, 3), 7);
assert.equal(hotbarStart(7, 5, -1, 3), 2);
assert.equal(hotbarStart(2, 3, 1, 6), 0);
assert.equal(hotbarStart(2, 0, -1, 3), 0);
console.log('Hotbar checks passed for bag order, gift eligibility, cycling and visible slots.');

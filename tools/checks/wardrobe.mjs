// Check the art maps against the actual sprite dimensions, without WebGL.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { G } from '../../src/core/state.js';
import { HEROES } from '../../src/data/heroes.js';
import { ITEMS } from '../../src/data/items.js';
import { newSave, SaveSys } from '../../src/systems/save.js';
import { derived, equipStats, itemStats, gearDelta } from '../../src/systems/stats.js';
import { COLS, POSED_COLS, FRAME_W, FRAME_H } from '../../src/art/characters.js';
import { WORK_COLS, WORK_ROWS } from '../../src/art/workSheets.js';
import { dressSheet, dressedLook } from '../../src/art/wardrobe.js';
import { SLOTS, equipmentSlot, wardrobeDyes, saveDyes, pieceName } from '../../src/art/wardrobePieces.js';
import { DYES, fabricMap } from '../../src/art/wardrobeColors.js';
import { basePose } from '../../src/art/wardrobeBase.js';
import { workPoses } from '../../src/art/wardrobeWork.js';

import { EQUIP_SLOTS, STARTER_ARMOR, CLOTHING_SLOTS } from '../../src/data/equipment.js';
import { Inv, MAX_SLOTS } from '../../src/systems/inventory.js';

const original = { sheet: 'hero' };
assert.equal(dressSheet(original, dressedLook(original, { armor: STARTER_ARMOR })), original);
assert.equal(dressSheet(original, { sheet: 'mira', garb: 'iron_mail' }), original);
const legacy = dressedLook({ hair: 'long', outfit: '#123456' }, { armor: 'leather_vest' });
assert.equal(legacy.cut, 'vest');
assert.equal(legacy.hair, 'long');
assert.equal(legacy.outfit, ITEMS.leather_vest.look);
assert.deepEqual(wardrobeDyes({ cloth: 'constructor', trim: 'toString' }), wardrobeDyes());
assert.equal(wardrobeDyes({ garb: 'riding_cloak', trim: 'Honey' }).cape.trim, 'Honey');

const styles = Object.entries(SLOTS).flatMap(([slot, { styles }]) => {
  for (const [key, style] of Object.entries(styles)) {
    assert.equal(ITEMS[key].type, equipmentSlot(slot));
    assert.equal(pieceName(slot, key), ITEMS[key].name);
    if (style.cloth) assert.ok(DYES[style.cloth]);
    if (style.trim) assert.ok(DYES[style.trim]);
    const icon = readFileSync(new URL('../../public/sprites/items/' + key + '.webp', import.meta.url));
    assert.equal(icon.toString('ascii', 8, 12), 'WEBP');
  }
  return Object.keys(styles);
});
assert.deepEqual(styles.sort(), Object.keys(ITEMS).filter((id) => CLOTHING_SLOTS.includes(ITEMS[id].type)).sort());

let stored;
globalThis.localStorage = { setItem: (_, value) => { stored = value; }, getItem: () => stored };
const save = G.save = newSave({ name: 'Lyra', look: { ...original }, trait: 'iron_will' });
assert.deepEqual(Object.keys(save.equip), EQUIP_SLOTS);
const starting = structuredClone(save.equip);
const oldLook = { sheet: 'hero', pieces: { chest: { style: 'scale_coat', trim: 'Tide' }, helmet: { style: 'hood' } } };
stored = JSON.stringify({ ...save, equip: { armor: STARTER_ARMOR, weapon: 'rusty_sword', accessory: null }, look: oldLook });
const migrated = SaveSys.load();
assert.deepEqual(migrated.equip, starting);
const outfit = dressedLook(migrated.look, migrated.equip);
assert.equal(outfit.pieces.chest.style, STARTER_ARMOR);
assert.equal(outfit.pieces.chest.trim, 'Tide');
assert.equal(outfit.pieces.helmet.style, null);
assert.equal(Inv.equip('guard_helm'), false);
assert.equal(Inv.equip('potion'), false);

const kit = { helmet: 'guard_helm', armor: 'iron_mail', gloves: 'gauntlets', boots: 'riding_boots', cape: 'royal_cape' };
for (const id of Object.values(kit)) Inv.add(id);
const before = JSON.stringify(save);
assert.equal(Inv.equipSet({ ...kit, cape: 'silk_cape' }), false);
assert.equal(Inv.equipSet({ boots: 'guard_helm' }), false);
assert.equal(JSON.stringify(save), before);
const base = derived();
assert.ok(Inv.equipSet(kit));
for (const [slot, id] of Object.entries(kit)) {
  assert.equal(Inv.count(id), 0);
  assert.equal(save.equip[slot], id);
  assert.deepEqual(gearDelta(id), { worn: id, diff: [] });
}
assert.equal(Inv.count(STARTER_ARMOR), 1);
assert.ok(derived().def > base.def && derived().speed > base.speed && derived().atk > base.atk);
const totals = equipStats();
for (const [stat, total] of Object.entries(totals)) {
  const expected = Object.values(save.equip).reduce((n, id) => n + (ITEMS[id]?.stats?.[stat] || ITEMS[id]?.[stat] || 0), 0);
  assert.equal(total, expected, stat);
}
assert.deepEqual(gearDelta('fur_boots'), { worn: 'riding_boots', diff: [['def', 1], ['vit', 1], ['agi', -2], ['speed', -0.02]] });
assert.ok(itemStats('riding_boots').some(([stat]) => stat === 'speed'));
const dyes = wardrobeDyes(oldLook);
dyes.cape.cloth = 'Lapis';
saveDyes(save.look, dyes);
assert.deepEqual(equipStats(), totals);
assert.ok(SaveSys.save());
assert.deepEqual(SaveSys.load().equip, save.equip);
assert.deepEqual(SaveSys.load().look.pieces, dyes);
assert.ok(Inv.unequip('cape'));
assert.equal(dressedLook(save.look, save.equip).pieces.cape.style, null);
assert.ok(Inv.equip('royal_cape'));
assert.equal(dressedLook(save.look, save.equip).pieces.cape.cloth, 'Lapis');

// Full bags must never eat items or allow a partial outfit change.
Inv.add('ranger_hood');
while (save.inv.length < MAX_SLOTS) save.inv.push({ id: 'wood', n: 99 });
const full = JSON.stringify(save);
assert.equal(Inv.equipSet({ helmet: 'ranger_hood', gloves: null }), false);
assert.equal(Inv.unequip('boots'), false);
assert.equal(JSON.stringify(save), full);
assert.ok(Inv.equipSet({ helmet: 'ranger_hood' }));
assert.equal(Inv.count('guard_helm'), 1);
assert.equal(Inv.count('ranger_hood'), 0);

// Exercise the actual compositor with a single opaque test cell. Each individual
// selection and dye must invalidate the cached sheet without modifying its source.
globalThis.document = { createElement() {
  return { getContext() { return {
    drawImage() {},
    getImageData() { return { data: new Uint8ClampedArray(FRAME_W * FRAME_H * 4).fill(255) }; },
    putImageData: (img) => { this.pixels = img.data; },
  }; } };
} };
const source = { width: FRAME_W, height: FRAME_H };
for (const slot of Object.keys(SLOTS)) {
  const type = equipmentSlot(slot);
  const look = dressedLook(original, { armor: STARTER_ARMOR, [type]: kit[type] });
  const sheet = dressSheet(source, look);
  assert.ok(sheet.pixels.some((v) => v !== 255), slot);
  assert.equal(sheet, dressSheet(source, look));
  look.pieces[slot].cloth = 'Iris';
  const recolored = dressSheet(source, look);
  assert.notDeepEqual(sheet.pixels, recolored.pixels, slot);
}
assert.equal(source.pixels, undefined);
delete globalThis.document;

let frames = 0;
function checkPose(pose, id) {
  assert.ok(pose && [4, 6, 8].includes(pose.length), id);
  assert.ok(pose.every((n, i) => Number.isInteger(n) && n >= 0 && n < (i % 2 ? FRAME_H : FRAME_W)), id);
  frames++;
}
for (const { id } of HEROES) {
  const png = readFileSync(new URL('../../public/sprites/' + id + '.png', import.meta.url));
  const rows = png.readUInt32BE(20) / FRAME_H;
  const cols = POSED_COLS + (png.readUInt32BE(16) / FRAME_W === COLS + 8 ? 8 : 0);
  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < rows; row++) checkPose(basePose(id, col, row), id);
    const mirrored = basePose(id, col, 2).map((n, i) => i % 2 ? n : FRAME_W - 1 - n);
    assert.deepEqual(basePose(id, col, 3), mirrored);
  }
  assert.equal(workPoses[id].length, WORK_ROWS * WORK_COLS);
  for (const pose of workPoses[id]) checkPose(pose, id);
  for (const work of [false, true]) {
    const shades = Array.from(fabricMap(id, work, DYES.Pearl, DYES.Lapis).values());
    for (const part of [0, 1]) assert.ok(shades.some((s) => s.part === part), id);
  }
}
console.log('Wardrobe OK. Checked equipment, saves, dyes and ' + frames + ' frames across ' + HEROES.length + ' heroes.');

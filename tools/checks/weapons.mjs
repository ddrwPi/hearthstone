// Check the gameplay and Wardrobe attack data without a browser or WebGL.
import assert from 'node:assert/strict';
import { HEROES } from '../../src/data/heroes.js';
import { ITEMS } from '../../src/data/items.js';
import { FRAME_W, FRAME_H, ROWS } from '../../src/art/characters.js';
import { paintWeapon, weaponSize } from '../../src/art/weaponArt.js';
import { attackGrip } from '../../src/art/weaponPoses.js';
import { poseCombat } from '../../src/art/heroCombat.js';
import { attackClip, attackPose, swingPose, previewStrike, HIT_LENGTHS, STRIKES, WEAPON_COMBOS } from '../../src/art/weaponMotion.js';
import { strikeColumn, STRIKE_COLS, strikePlacement, STRIKE_W, STRIKE_H } from '../../src/art/weaponSheet.js';

const ids = Object.keys(ITEMS).filter((id) => ITEMS[id].type === 'weapon');
assert.deepEqual(Object.keys(WEAPON_COMBOS).sort(), ids.sort());
assert.ok(STRIKE_W * STRIKE_COLS <= 4096, 'strike texture must fit a 4096px device');

// Each independently posed wrist has to meet the weapon and its projected
// tip, even on the mirrored row. Mark the source hand and the planted boots.
function checkStance(key, row, col) {
  const grip = attackGrip('hero', row, col);
  const origin = (STRIKE_H - FRAME_H) * STRIKE_W + (STRIKE_W - FRAME_W) / 2;
  const at = (x, y) => origin + y * STRIKE_W + x;
  const pixels = new Uint32Array(STRIKE_W * STRIKE_H);
  pixels[at(grip.x, grip.y)] = 1;
  pixels[at(20, 118)] = 2;
  pixels[at(59, 117)] = 3;
  poseCombat(pixels, STRIKE_W, origin, new Uint32Array(FRAME_W * FRAME_H), row, key, col, grip);
  const { x, y } = strikePlacement('hero', 'iron_sword', row, key);
  assert.equal(pixels[at(x, y)], 1, `${key} row ${row} lost the grip`);
  assert.equal(pixels[at(20, 118)], 2);
  assert.equal(pixels[at(59, 117)], 3);
}

for (const [key, { col, angles, depth }] of Object.entries(STRIKES)) {
  for (let row = 0; row < ROWS; row++) checkStance(key, row, col);
  assert.ok(strikeColumn(key) >= 0 && strikeColumn(key) < STRIKE_COLS, key);
  if (angles) assert.ok(angles.length === 3 && angles.every(Number.isFinite), key);
  if (depth != null) assert.ok(depth > 0 && depth <= 1, key);
  for (const { id } of HEROES) {
    const grips = Array.from({ length: ROWS }, (_, row) => attackGrip(id, row, col));
    for (const [row, hand] of grips.entries()) {
      const label = `${id} ${key} facing ${row}`;
      assert.ok(hand && Number.isInteger(hand.x) && hand.x >= 0 && hand.x < FRAME_W, label);
      assert.ok(Number.isInteger(hand.y) && hand.y >= 0 && hand.y < FRAME_H, label);
      assert.ok(Math.abs(Math.hypot(hand.dx, hand.dy) - 1) < 1e-9, label);
    }
    for (const weapon of ids) for (let row = 0; row < ROWS; row++) {
      const { x, y, dx, dy, scale } = strikePlacement(id, weapon, row, key);
      const { reach, butt } = weaponSize(weapon);
      for (const end of [reach, -butt]) {
        assert.ok(Math.abs(x - FRAME_W / 2 + dx * end * scale) < STRIKE_W / 2, weapon + ' width');
        const h = FRAME_H - y - dy * end * scale;
        assert.ok(h > 0 && h < STRIKE_H, weapon + ' height');
      }
    }
    const left = grips[2];
    assert.deepEqual(grips[3], { ...left, x: FRAME_W - 1 - left.x, dx: -left.dx }, id + ' ' + key);
  }
}

// Compare the rendered pixels to one another, without pinning the art to snapshots.
function drawing(id, stowed) {
  const pixels = [];
  paintWeapon((x, y, color) => {
    assert.ok([x, y, color].every(Number.isInteger) && color >= 0 && color <= 0xffffff, id);
    pixels.push([x, y, color]);
  }, id, { x: 0, y: 0, dx: 0, dy: -1 }, { stowed });
  if (!id) {
    assert.equal(pixels.length, 0);
    assert.deepEqual(weaponSize(id), { reach: 0, butt: 0 });
    return;
  }
  const { reach, butt } = weaponSize(id), heights = pixels.map(([, y]) => y);
  assert.ok(reach > 0 && butt > 0 && pixels.some(([x, y]) => !x && !y), id);
  assert.deepEqual([-Math.min(...heights), Math.max(...heights)], [reach, butt], id);
  return JSON.stringify(pixels);
}
const drawn = new Set(), stowed = new Set();
for (const id of [...ids, null]) {
  const held = drawing(id, false), carried = drawing(id, true);
  if (id) {
    assert.equal(held === carried, ITEMS[id].icon === 'staff', id);
    drawn.add(held); stowed.add(carried);
    assert.equal(WEAPON_COMBOS[id].length, HIT_LENGTHS.length, id);
  }
  let start = 0;
  for (const [hit, length] of HIT_LENGTHS.entries()) {
    const clip = attackClip(id, hit), label = `${id || 'unarmed'} hit ${hit + 1}`;
    assert.equal(clip.motion === 'punch', !id, label);
    assert.equal(clip.frames[0][0], 0, label);
    assert.ok(clip.contact > 0 && clip.contact < length, label);
    const before = attackPose(clip, clip.contact - 1e-6), contact = attackPose(clip, clip.contact);
    assert.notEqual(before, contact, label);
    for (const other of [...ids, null]) {
      const at = attackClip(other, hit).contact;
      assert.equal(swingPose(clip, at - 1e-6, at, length), before, 'swap before ' + label);
      assert.equal(swingPose(clip, at, at, length), contact, 'swap at ' + label);
      assert.equal(swingPose(clip, length, at, length), clip.frames.at(-1)[1], 'swap after ' + label);
    }
    assert.equal(previewStrike(id, start + clip.contact - 1e-6), before, label);
    assert.equal(previewStrike(id, start + clip.contact + 1e-6), contact, label);
    for (const [i, [at, key]] of clip.frames.entries()) {
      const end = clip.frames[i + 1]?.[0] ?? length;
      assert.ok(at < end && Object.hasOwn(STRIKES, key), label);
      // Sample inside the frame to avoid rounding when subtracting earlier hits.
      assert.equal(previewStrike(id, start + (at + end) / 2), key, label);
    }
    start += length;
  }
  assert.equal(previewStrike(id, start + 1e-6), null, 'rest after ' + id);
}
assert.equal(drawn.size, ids.length);
assert.equal(stowed.size, ids.length);
console.log(`Weapons OK. Checked ${ids.length} weapons and unarmed combos across ${HEROES.length} heroes and ${ROWS} facings.`);

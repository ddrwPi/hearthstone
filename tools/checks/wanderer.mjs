// Run with node tools/checks/wanderer.mjs. As in pack_work.mjs, ImageMagick 7
// handles PNG input. The motion builders below are the ones used by Player.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FRAME_W as W, FRAME_H as H, DIAG_ROWS, COLS } from '../../src/art/characters.js';
import { idleFrame } from '../../src/art/heroIdle.js';
import { sprintSheet, SPRINT_COLS } from '../../src/art/heroSprint.js';
import { dodgeSheet, dodgeFrame, DODGE_COLS, DODGE_DURATION } from '../../src/art/heroDodge.js';

function read(name, cols) {
  const file = fileURLToPath(new URL('../../public/sprites/' + name + '.png', import.meta.url));
  const data = execFileSync('magick', [file, '-depth', '8', 'rgba:-'], { maxBuffer: 8 << 20 });
  assert.equal(data.length, cols * W * DIAG_ROWS * H * 4, name);
  return { data, width: cols * W, height: DIAG_ROWS * H };
}

function cell(atlas, row, col) {
  const pixels = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) {
    const i = ((row * H + y) * atlas.width + col * W) * 4;
    pixels.set(atlas.data.subarray(i, i + W * 4), y * W * 4);
  }
  return pixels;
}

// Only raw pixel reads and writes are needed for the unarmed starter outfit.
const base = read('hero', COLS + 8), idle = read('hero_idle', 10);
base.getContext = () => ({
  getImageData: (x, y) => ({ data: cell(base, y / H, x / W) }),
});
globalThis.document = {
  createElement() {
    const canvas = {};
    canvas.getContext = () => ({
      createImageData: (width, height) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) }),
      putImageData: image => { canvas.data = image.data; },
    });
    return canvas;
  },
};

const look = { sheet: 'hero' };
const sprint = sprintSheet(base, look), dodge = dodgeSheet(base, look);
assert.equal(sprint, sprintSheet(base, look));
assert.equal(dodge, dodgeSheet(base, look));
assert.equal(DODGE_DURATION, .3);
assert.equal(idleFrame(6), idleFrame(0));
assert.deepEqual([1.99, 2, 2.089, 2.09].map(idleFrame), [5, 6, 6, 5]);
assert.equal(new Set(Array.from({ length: 300 }, (_, ms) => dodgeFrame(ms / 1000))).size, DODGE_COLS);

function bounds(pixels) {
  let top = H, bottom = -1;
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) {
    const y = Math.floor(i / (W * 4));
    top = Math.min(top, y); bottom = y;
  }
  return [top, bottom];
}

for (let row = 0; row < DIAG_ROWS; row++) {
  const stand = cell(base, row, 0), [crown, sole] = bounds(stand);
  assert.ok(sole >= 117 && sole < H);
  assert.deepEqual(stand, cell(idle, row, 0));
  for (let k = 0; k < 10; k++) {
    assert.deepEqual(cell(idle, row, k).subarray(W * 96 * 4), stand.subarray(W * 96 * 4), 'idle boots');
  }
  for (let k = 0; k < 4; k++) {
    assert.deepEqual(bounds(cell(base, row, COLS + 2 * k)), [crown - k % 2, sole], 'walk row ' + row);
  }
  for (const [clip, count] of [[sprint, SPRINT_COLS], [dodge, DODGE_COLS]]) {
    assert.deepEqual([clip.width, clip.height], [W * count, H * DIAG_ROWS]);
    const poses = new Set();
    for (let k = 0; k < count; k++) {
      const pixels = cell(clip, row, k), [top, bottom] = bounds(pixels);
      assert.ok(top > 0 && bottom - top > 40, 'visible action frame');
      if (clip === dodge) assert.equal(bottom, k === 1 ? 116 : 118);
      else if (k % 4 < 2) assert.equal(bottom, 118, 'planted stride');
      else if (k % 4 === 3) assert.ok(bottom < 118, 'flight');
      poses.add(pixels.toString('base64'));
    }
    assert.equal(poses.size, count);
  }
}
console.log('Wanderer OK. All eight facings passed idle, walk, sprint and dodge checks.');

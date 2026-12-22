// The Wanderer's run. Two planted strides, with the toes leaving the ground
// on 3 and 7. The player's distance clock drives the frames and footfalls.
import { buildCharacterSheet, hasSheet, FRAME_W as W, FRAME_H as H, DIAG_ROWS } from './characters.js';
import { outfitSample } from './wardrobe.js';
import { basePose } from './wardrobeBase.js';
import { pieceColors } from './wardrobePieces.js';
import { DYES } from './wardrobeColors.js';
import { paintCape } from './wardrobeCape.js';
import { carryWeapon } from './weaponCarry.js';

export const SPRINT_COLS = 8;
const cache = new WeakMap();
const indigo = [0x1b1025, 0x211634, 0x27203e, 0x3c4069, 0x4c5276, 0x626a91, 0x8791b2];
const scarf = [0x300e24, 0x64172c, 0x821b31, 0xa51e36, 0xd8313d, 0xef4541, 0xff6949];
const leather = [0x281128, 0x441928, 0x632434, 0x873c43, 0xb65f53, 0xe18567, 0xf8c79e];
const cuff = [0x34142b, 0x753442, 0xa35f58, 0xd8876b, 0xeeb69f, 0xf8c79e, 0xfbdcb9];
const pants = [0x1c1022, 0x2a142a, 0x381931, 0x4c2a49, 0x583e61, 0x765b78];

// One leg, half a cycle out of phase with its partner. Knee, ankle and
// toe in the sagittal plane. Distances are forward from the hips, y from
// the top of the cell. The last column is the depth of the toe in front view.
const stride = [
  [15, 94, 17, 112, 26, 114, 114], // heel strike
  [10, 99,  1, 112, 10, 114, 114], // weight
  [-5, 98,-18, 106,-10, 114, 111], // push
  [-12,91,-26,  93,-24, 104,  99], // flight
  [-8, 93,-25,  88,-26,  99,  96], // heel tucked back
  [ 2, 98,-13,  91,-18, 100,  98],
  [15, 91,  5, 103, 12, 107, 107],
  [19, 84, 16, 101, 25, 104, 106],
];
// Elbow and fist relative to the shoulder. The arm opposite the leading
// knee drives up under the chin, then opens as it sweeps past the hip.
const pump = [
  [-14, 8, -9, 21], [-7, 13, 5, 20], [ 3, 13, 17, 10], [12, 9, 22, -2],
  [ 13, 8, 22, -3], [ 6, 13,18,  8], [-5, 14,  7, 19], [-13,10, -7, 22],
];
// The standing toes point outwards. In a sprint they point straight
// down the path, showing the toe cap on approach and the heel going away.
const toeCap = [
  '..233333332..', '..234443321..', '.03455544320.', '.04565554430.',
  '0344555443320', '0334444433220', '0233333333210', '0122222222110',
  '0011111111100', '.00000000000.',
];
const heel = [
  '..233443332..', '..233333322..', '..133332221..', '.02344333210.',
  '.02443332210.', '.02333332210.', '.01222222110.', '.01111111110.',
  '.01110001110.', '..000000000..',
];

// The arm and boot paintings come from the equipped atlas. Sample in the
// local coordinate frame of a joint to keep the edge solid at every angle.
function patch(frame, row, x, y, cx, cy, angle, radius, mask, far, flip = 1) {
  const sin = Math.sin(angle), cos = Math.cos(angle), src = frame.stands[row];
  for (let j = -radius; j <= radius; j++) for (let i = -radius; i <= radius; i++) {
    const u = Math.round((i * cos + j * sin) * flip), v = Math.round(j * cos - i * sin);
    if (!mask(u, v)) continue;
    const a = ((cy + v) * W + cx + u) * 4;
    if (!src[a + 3]) continue;
    const rgb = src[a] << 16 | src[a + 1] << 8 | src[a + 2];
    frame.put(x + i, y + j, far ? rgb - ((rgb >>> 2) & 0x3f3f3f) : rgb);
  }
}

// Paint a tapered part around its axis. Cuffs, seams and folds are placed
// along that axis so they turn with the limb through the crossing poses.
function part(put, [ax, ay], [bx, by], radius, end, palette, shadow, detail) {
  const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy || 1;
  const pad = Math.ceil(Math.max(radius, end) + 1);
  for (let y = Math.min(ay, by) - pad; y <= Math.max(ay, by) + pad; y++) {
    for (let x = Math.min(ax, bx) - pad; x <= Math.max(ax, bx) + pad; x++) {
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2));
      const u = x - ax - dx * t, v = y - ay - dy * t;
      const r = radius + (end - radius) * t, d = u * u + v * v;
      if (d > r * r) continue;
      const light = (-u * .7 - v) / r;
      const shade = d > (r - 1.15) ** 2 ? 0 : light > .82 ? 5 : light > .38 ? 4 : light > -.16 ? 3 : light > -.6 ? 2 : 1;
      const tone = Math.max(0, shade - shadow);
      put(x, y, shade && detail ? detail(t, tone, u, v) ?? palette[tone] : palette[tone]);
    }
  }
}

function leg(frame, k, sign, far, colors) {
  const { put, bx, by, forward, depth, side, back } = frame;
  const [kf, ky, af, ay, tf, ty, frontY] = stride[k];
  const lateral = sign * (side ? 1 : depth === 1 ? 7 : 5);
  const x = f => Math.round(bx + lateral - f * forward);
  const hip = [bx + lateral, by + 5];
  const knee = [x(kf), ky];
  const footY = forward ? ay : [111,111,109,99,96,98,101,104][k];
  const ankle = [x(af), footY];
  const toe = [x(tf), back ? ty : Math.round(ty + (frontY - ty) * depth)];
  const { boots, bootTrim, bootKind } = colors;
  const shadow = far ? 1 : 0;
  part(put, hip, knee, 10, 7.5, pants, shadow, (t, tone, u) => {
    if (t > .71 && t < .79 || Math.abs(t - .55 + u * .023) < .055) return pants[Math.max(1, tone - 2)];
  });
  part(put, knee, ankle, 6.6, 5, boots, shadow, (t, tone, u) => {
    if (t > .22 && t < .3 || t > .71 && t < .8) return boots[1];
    if (t < .08 && bootKind === 'fur') return bootTrim[3 + (tone >> 1)];
    if (t < .2 && (bootKind || tone > 2)) return boots[Math.min(5, tone + 1)];
    if (bootKind && Math.abs(t - .39) < .06) return bootTrim[tone];
    if (bootKind === 'plate' && Math.abs(u + 1) < 1.2) return boots[5];
  });
  if (!forward && !(back && k >= 3 && k <= 5)) {
    const art = back ? heel : toeCap;
    for (let y = 0; y < art.length; y++) for (let u = 0; u < art[y].length; u++) {
      const digit = art[y][u];
      if (digit !== '.') put(ankle[0] + u - 6, footY + y - 2, boots[Math.max(0, Number(digit) - shadow)]);
    }
    return;
  }
  // When running away the sole faces the camera as the heel kicks up.
  const sole = back && k >= 3 && k <= 5 || !back && !side && k === 7;
  part(put, ankle, toe, side ? 5.5 : 6.6, 4.8, boots, shadow, (t, tone, u, v) => {
    if (sole) return boots[1 + (Math.abs(u) > 3 || t > .7 ? 1 : 0)];
    if (t > .25 && t < .42 && tone >= 3) return boots[3];
    if (v > 2) return boots[1];
    if (t > .55 && t < .8 && tone >= 3) return boots[Math.min(5, tone + 1)];
  });
  if (side) {
    const tilt = [0, 0, -.49, -1.06, -1.34, -1.58, -.12, .12][k];
    patch(frame, 2, ankle[0], ankle[1] - 1, 45, 111, tilt, 15,
      (u, v) => u < 7 && u >= (v < -1 ? -6 : -13) && v >= -5 && v <= 7, far);
  }
}

function arm(frame, k, sign, far, colors) {
  const { put, nx, ny, side, back, forward, depth } = frame;
  const [ef, ey, hf, hy] = pump[k];
  const { coat, glove, wrist, gloveKind } = colors;
  const sx = nx + sign * (side ? 4 : depth === 1 ? 13 : 11);
  const sy = ny + 9;
  const ex = Math.max(8, Math.round(sx - ef * forward + sign * 6 * depth));
  const hx = Math.max(9, Math.round(sx - hf * forward + sign * (hf > 10 ? -4 : 8) * depth));
  const elbow = [ex, sy + ey], hand = [hx, sy + hy + Math.round(hf * depth * (back ? -.12 : .14))];
  const shadow = far ? 1 : 0;
  part(put, [sx, sy], elbow, 7.6, 5.8, coat, shadow, (t, tone) => {
    if (t > .51 && t < .9) return cuff[Math.min(6, tone + 1)];
    if (t > .42 && t < .51) return coat[1];
  });
  part(put, elbow, hand, 5.7, 4.5, glove, shadow, (t, tone) => {
    if (t < .16) return cuff[Math.min(6, tone + 1)];
    if (t > .21 && t < .31 || t > .57 && t < .67) return glove[1];
    if (t > .35 && t < .5 && gloveKind) return wrist[tone];
    if (gloveKind === 'wraps' && t > .68 && t < .76) return glove[1];
  });
  // The shoulder cap stays sewn above the sleeve as the forearm swings.
  patch(frame, 0, sx, sy, 26, 59, 0, 8, (u, v) => u*u + v*v < 40 && v > -4, far, -sign);
  const angle = Math.atan2(elbow[0] - hx, hand[1] - elbow[1]);
  patch(frame, 0, hx, hand[1], 21, 83, angle, 11,
    (u, v) => v >= -9 && v <= 5 && Math.abs(u) <= (v > 3 ? 9 - v : 5), far, -sign);
}

function stream(frame, k, trim) {
  const { nx, ny, forward, put } = frame;
  const length = forward ? 75 - nx : 33;
  const drift = [-1, 1, 3, 2, 0, -2, -3, -2][k];
  for (let i = 0; i <= length; i++) {
    const t = i / length, x = nx + i;
    const wave = Math.sin(t * 6 - k * Math.PI / 4);
    const mid = ny + 4 + Math.round((forward ? 8 : 17) * t + 2 * wave + drift * t);
    const half = 5 + Math.round(1.5 * Math.sin(t * Math.PI));
    for (let j = -half; j <= half; j++) {
      const edge = length - i - Math.round((half - Math.abs(j)) * .9) - (j > 0 ? 2 : 0);
      if (edge < 0) continue;
      const tone = !edge || Math.abs(j) === half ? 0 : j === -half + 1 ? 5 : j > half - 3 ? 2 : j > wave * 2 ? 3 : 4;
      put(x, mid + j, trim[tone]);
    }
  }
}

function drawCell(pixels, width, stands, row, k, colors, firstColumn, carry) {
  const standing = stands[row];
  const side = row === 2, back = row === 1 || row === 5;
  const forward = side ? 1 : row >= 4 ? .76 : 0, depth = side ? 0 : row >= 4 ? .67 : 1;
  const [neck, top, belt, waist] = basePose('hero', 0, row);
  const bx = (side ? 42 : 40) + (side ? 0 : [0,-1,-1,0,0,1,1,0][k]);
  const by = waist + [2, 5, 2, -2][k % 4];
  // A runner balancing a load keeps the shoulders closer to the hips.
  const nx = bx + neck - belt - Math.round((carry ? 4 : 9) * forward);
  const ny = top + by - waist + (back ? 0 : 2);
  const at = (x, y) => ((row * H + y) * width + (firstColumn + k) * W + x) * 4;
  const inside = (x, y) => x >= 0 && x < W && y >= 0 && y < H;
  const get = (x, y) => inside(x, y) && pixels[at(x, y) + 3] ? true : null;
  const put = (x, y, rgb) => {
    if (!inside(x, y)) return;
    const i = at(x, y);
    pixels[i] = rgb >> 16; pixels[i + 1] = rgb >> 8 & 255; pixels[i + 2] = rgb & 255; pixels[i + 3] = 255;
  };
  const frame = { stands, id: 'hero', row, col: 13 + k, dir: row, flip: 1, back, side, forward, depth,
    nx, ny, bx, by, pose: [nx, ny, bx, by], get, put, occupied: get, protectedAt: () => false };
  const other = (k + 4) % 8;
  const near = row === 5 ? -1 : 1;
  if (!back) stream(frame, k, colors.trim);
  const nearArm = !!forward || (k >= 2 && k <= 5) !== back;
  if (!carry) arm(frame, nearArm ? other : k, nearArm ? -near : near, true, colors);
  const nearLeg = !!forward || (k < 2 || k >= 6) !== back;
  if (nearLeg) leg(frame, other, -near, true, colors);
  leg(frame, k, near, !nearLeg, colors);
  if (!nearLeg) leg(frame, other, -near, false, colors);

  // Keep the painted face, helmet, insignia, diagonal belt and split hem.
  // Cut away the resting arms and append the new sleeves below the shoulders.
  for (let y = 0; y <= waist + 19; y++) {
    const t = Math.min(1, Math.max(0, (y - top) / (waist - top)));
    const dx = Math.round((nx - neck) * (1 - t) + (bx - belt) * t);
    const dy = Math.round((ny - top) * (1 - t) + (by - waist) * t);
    const edge = y < top + 1 ? 40 : y < top + 6 ? 20 : 12 + Math.max(0, Math.floor((y - waist + 2) / 3));
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (!standing[i + 3] || Math.abs(x - belt) > edge) continue;
      // In profile the resting hand obscures the belt and most of the
      // jacket seam. Reconstruct the side panel beneath that hand.
      if (side && y > top + 6 && y < waist + 11 && x > belt) {
        const d = x - belt, h = y - waist;
        if (d > 11) continue;
        const beltBand = h >= -3 && h <= 3;
        const shade = d === 11 ? 0 : h === -3 || h === 3 ? 1 : d < 4 ? 3 : d < 9 ? 2 : 1;
        put(x + dx, y + dy, (beltBand ? leather : colors.coat)[shade]);
        continue;
      }
      put(x + dx, y + dy, standing[i] << 16 | standing[i + 1] << 8 | standing[i + 2]);
    }
  }
  if (back && forward && !colors.cape) stream(frame, k, colors.trim);
  if (colors.cape) paintCape(frame, colors.cape.kind, colors.cape.main, colors.cape.edge);
  if (colors.weapon) carryWeapon(frame, colors.weapon);
  if (carry) carry(frame, k, ny - top);
  else arm(frame, nearArm ? k : other, nearArm ? near : -near, false, colors);
}

// Sprint and dodge articulate the painted limbs independently of the
// backpack layers. Only read back the five unique standing cells once.
const standCache = new WeakMap();
export function motionStands(sheet, look = {}) {
  if (standCache.has(sheet)) return standCache.get(sheet);
  const pieces = look.pieces;
  const separate = pieces?.chest && hasSheet(look.sheet) &&
    (pieces.cape?.style || look.weapon || sheet.combat?.weapon);
  const source = separate && buildCharacterSheet({ sheet: look.sheet });
  const bareBack = { ...look, pieces: { ...pieces, cape: { style: null } } };
  const stands = [];
  for (const row of [0, 1, 2, 4, 5]) {
    const atlas = source ? outfitSample(source, bareBack, row) : sheet;
    stands[row] = atlas.getContext('2d').getImageData(0, source ? 0 : row * H, W, H).data;
  }
  standCache.set(sheet, stands);
  return stands;
}

export function sprintSheet(sheet, look = {}) {
  if ((look.sheet ?? sheet.combat?.id) !== 'hero' || sheet.height !== DIAG_ROWS * H) return null;
  if (cache.has(sheet)) return cache.get(sheet);
  const canvas = document.createElement('canvas');
  canvas.width = W * SPRINT_COLS; canvas.height = DIAG_ROWS * H;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(canvas.width, canvas.height);
  paintSprints(sheet, look, image);
  ctx.putImageData(image, 0, 0);
  cache.set(sheet, canvas);
  return canvas;
}

// Both gaits use the same footfall clock, boot positions and trailing layers.
export function paintSprints(sheet, look, image, firstColumn = 0, carry = null) {
  const pieces = look.pieces || {};
  const piece = slot => pieces[slot] && pieceColors(slot, pieces[slot]);
  const coat = piece('chest'), gloves = piece('gloves'), boots = piece('boots');
  const colors = {
    coat: coat?.main || indigo, trim: coat?.edge || scarf,
    glove: gloves?.main || leather, wrist: gloves?.edge || DYES.Honey, gloveKind: gloves?.kind,
    boots: boots?.main || leather, bootTrim: boots?.edge || DYES.Honey, bootKind: boots?.kind,
    cape: piece('cape'), weapon: look.weapon ?? sheet.combat?.weapon,
  };
  const stands = motionStands(sheet, look);
  for (const row of [0, 1, 2, 4, 5]) {
    for (let k = 0; k < SPRINT_COLS; k++) drawCell(image.data, image.width, stands, row, k, colors, firstColumn, carry);
  }
  // Mirror one cell at a time without reversing the temporal order.
  const words = new Uint32Array(image.data.buffer);
  for (const [from, to] of [[2, 3], [4, 6], [5, 7]]) {
    for (let y = 0; y < H; y++) for (let col = 0; col < SPRINT_COLS; col++) {
      const i = (from * H + y) * image.width + (firstColumn + col) * W;
      const j = (to * H + y) * image.width + (firstColumn + col) * W;
      for (let x = 0; x < W; x++) words[j + W - 1 - x] = words[i + x];
    }
  }
}

// The Wanderer has ten timed idle drawings, four walk beats and eight run
// beats under the raised arms. Other heroes retain their base atlas layout.
import { buildCharacterSheet, hasSheet, FRAME_W as W, FRAME_H as H, WALK8 } from './characters.js';
import { idleFrame, idleSheet, IDLE_COLS } from './heroIdle.js';
import { paintSprints, SPRINT_COLS } from './heroSprint.js';
import { dressSheet } from './wardrobe.js';
import { basePose } from './wardrobeBase.js';
import { DYES } from './wardrobeColors.js';
import { pieceColors } from './wardrobePieces.js';
import { paintCape } from './wardrobeCape.js';
import { carryWeapon } from './weaponCarry.js';
import { frames, keys, swatches, tiles } from './carryFrames.js';

const cache = new WeakMap();
const RUN = IDLE_COLS + 4;
const facings = [0, 1, 2, 2, 3, 4, 3, 4];
const olive = [0x24162a, 0x39262a, 0x483b31, 0x63513e, 0x856849, 0xb88c60, 0xf4d583];
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));

// Aseprite ramps in order: coat, rolled sleeve, glove, skin, piping and scarf.
// Keep the original Wanderer swatches in the absence of wardrobe dyes.
function armPalette(id, coat, gloves) {
  const fabric = { hero_frost: DYES.Ash, hero_ember: DYES.Crimson, hero_ranger: olive, hero_rose: DYES.Pearl, hero_duelist: DYES.Crimson };
  const trim = { hero_frost: 'Pearl', hero_ranger: 'Chestnut', hero_duelist: 'Honey' };
  const overrides = [
    coat?.main || fabric[id],
    coat?.edge || DYES[trim[id]],
    gloves?.main || (id === 'hero_rose' ? DYES.Pearl : null),
    gloves?.main || (id === 'hero_ember' ? DYES.Chestnut : null),
    gloves?.edge || coat?.edge,
    coat?.edge,
  ];
  return Object.fromEntries(swatches.map((rgb, i) => [keys[i], overrides[Math.floor(i / 7)]?.[i % 7] ?? rgb]));
}

function paintCel(frame, stamp, nx, dy, palette, behind = false) {
  if (!stamp) return;
  const [left, top, tile] = stamp;
  const rows = tiles[tile];
  for (let j = 0; j < rows.length; j++) {
    const line = rows[j], y = dy + top + j;
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '.') continue;
      const x = nx + (left + i) * frame.flip;
      if (!behind || !frame.occupied(x, y)) frame.put(x, y, palette[line[i]]);
    }
  }
}

function raisedArms(frame, pose, nx, dy, colors) {
  const [gx, gy, rear, front, , , support] = pose;
  const y = dy - colors.lift;
  paintCel(frame, rear, nx, y, colors.arms, true);
  paintCel(frame, support, nx, y, colors.arms);
  paintCel(frame, front, nx, y, colors.arms);
  return { x: nx + gx * frame.flip + .5 - W / 2, y: H - gy - y };
}

function poseCell(pixels, width, row, cell, col, id, colors, stand, timedIdle) {
  const ox = cell * W, oy = row * H;
  const dir = row, flip = row === 3 || row >= 6 ? -1 : 1;
  const back = row === 1 || row === 5 || row === 7, side = row === 2 || row === 3;
  const [neck, top, belt, waist] = basePose(id, 0, row) || [40, 49, 40, 74];
  const step = basePose(id, col, row);
  const dx = step ? clamp(step[2] - belt, -2, 2) : 0;
  const dy = step ? step[1] - top : col === 5 ? 1 : 0;
  const nx = neck + dx, ny = top + dy, bx = belt + dx, by = waist + dy;
  const at = (x, y) => ((oy + y) * width + ox + x) * 4;
  const get = (x, y) => {
    if (x < 0 || x >= W || y < 0 || y >= H) return null;
    const i = at(x, y);
    return pixels[i + 3] ? pixels[i] << 16 | pixels[i + 1] << 8 | pixels[i + 2] : null;
  };
  const put = (x, y, rgb) => {
    if (x < 0 || x >= W || y < 0 || y >= H) return;
    const i = at(x, y);
    pixels[i] = rgb >> 16; pixels[i + 1] = rgb >> 8 & 255; pixels[i + 2] = rgb & 255; pixels[i + 3] = 255;
  };
  const frame = { id, row, dir, col, side, back, flip, pose: [nx, ny, bx, by], put, get,
    occupied: (x, y) => get(x, y) !== null, protectedAt: () => false };

  // The resting shoulders track the belt, so walking never swings an extra
  // arm through the torso. Read the unaltered standing frame in column zero.
  const cut = by + (side ? 14 : 16);
  for (let y = 0; y < cut; y++) {
    const start = at(0, y);
    pixels.fill(0, start, start + W * 4);
    // Idle cels already contain the breath, blink and moving scarf.
    const sourceY = timedIdle ? y : y - dy;
    if (sourceY < 0) continue;
    const edge = 12 + Math.max(0, Math.floor((y - by + 2) / 3));
    // The Ranger's poncho flares past both wrists, down to the original hem.
    if (id === 'hero_ranger' && !side && y >= ny + 9) {
      const width = 16 + Math.floor((y - ny - 9) / 3);
      for (let d = edge; d <= width; d++) for (const sign of [-1, 1]) {
        const shade = d === width ? 0 : d < edge + 3 ? 1 : d === width - 2 ? 4 : 2;
        put(bx + sign * d, y, olive[shade]);
      }
    }
    for (let x = Math.max(dx, 0); x < W + Math.min(dx, 0); x++) {
      const i = (sourceY * W + x - dx) * 4;
      if (!stand[i + 3]) continue;
      const offset = (x - bx) * flip;
      if (!side && y > ny + 2 && Math.abs(offset) >= edge) {
        if (Math.abs(offset) === edge && stand[i - Math.sign(x - bx) * 4 + 3]) put(x, y, colors.arms[0]);
        continue;
      }
      if (side && y > ny + 10 && offset > 12 && offset < (id === 'hero_ember' ? 32 : 18)) continue;
      const j = at(x, y);
      pixels[j] = stand[i]; pixels[j + 1] = stand[i + 1]; pixels[j + 2] = stand[i + 2]; pixels[j + 3] = 255;
    }
  }
  // Each direction has one idle and four steps. The opposite side uses the
  // same cel mirrored about the neck, including the item's contact point.
  const facing = facings[row];
  const phase = col >= WALK8 ? 1 + Math.floor((col - WALK8) / 2) : col <= 3 ? col : 0;
  const pose = frames[facing * 5 + phase];
  const [, , , , coat, scarf] = pose;
  // The profile cel fills in the belt normally covered by the lowered arm.
  paintCel(frame, coat, bx, by - 74, colors.arms);
  if (id === 'hero' && !colors.cape) paintCel(frame, scarf, nx, dy + (timedIdle ? colors.wave[cell] : 0), colors.arms, true);
  if (colors.cape) paintCape(frame, colors.cape.kind, colors.cape.main, colors.cape.edge);
  if (colors.weapon) carryWeapon(frame, colors.weapon);
  return raisedArms(frame, pose, nx, dy, colors);
}

// Pack only the walk beats the player actually uses. The wardrobe needs
// their original pose indices to locate the helmet, shoulder and boot anchors.
function carrySource(base, look) {
  const original = buildCharacterSheet({ sheet: look.sheet });
  const idle = idleSheet(base, { sheet: look.sheet });
  const canvas = document.createElement('canvas');
  canvas.width = RUN * W; canvas.height = base.height;
  const ctx = canvas.getContext('2d');
  const walk = [WALK8, WALK8 + 2, WALK8 + 4, WALK8 + 6];
  const poses = idle?.poseColumns || Array(IDLE_COLS).fill(0);
  canvas.poseColumns = [...poses, ...walk];
  if (idle) ctx.drawImage(idle, 0, 0);
  for (let col = idle ? IDLE_COLS : 0; col < RUN; col++) {
    ctx.drawImage(original, canvas.poseColumns[col] * W, 0, W, base.height, col * W, 0, W, base.height);
  }
  const sheet = dressSheet(canvas, look);
  sheet.poseColumns = canvas.poseColumns;
  return sheet;
}

export function carrySheet(base, look) {
  if (cache.has(base)) return cache.get(base);
  const pieces = look.pieces;
  // Fit the raised gloves here. The back layers go on after clearing the old sleeves.
  const clean = {
    ...look, weapon: undefined, pieces: pieces && { ...pieces, gloves: { style: null }, cape: { style: null } },
  };
  const full = look.sheet === 'hero' && base.walk8?.every(Boolean) && hasSheet('hero');
  const source = full ? carrySource(base, clean) : hasSheet(look.sheet) ? buildCharacterSheet(clean) : base;
  const canvas = document.createElement('canvas');
  const width = canvas.width = full ? (RUN + SPRINT_COLS) * W : source.width, height = canvas.height = source.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(source, 0, 0);
  const image = ctx.getImageData(0, 0, width, height);
  const id = look.sheet;
  const coat = pieces?.chest && pieceColors('chest', pieces.chest);
  const gloves = pieces?.gloves && pieceColors('gloves', pieces.gloves);
  const colors = {
    arms: armPalette(id, coat, gloves),
    cape: pieces?.cape && pieceColors('cape', pieces.cape),
    lift: pieces?.helmet?.style ? 3 : 0, weapon: look.weapon,
    wave: [0, -1, -2, -1, 0, 0, 0, 1, 1, -1],
  };
  canvas.carryMotion = full;
  canvas.grips = [];
  canvas.walk8 = base.walk8;
  const stand = new Uint8ClampedArray(W * H * 4), idle = new Uint8ClampedArray(W * H * 4);
  for (let row = 0; row < height / H; row++) {
    const grips = canvas.grips[row] = [];
    for (let cell = 0; cell < source.width / W; cell++) {
      const col = source.poseColumns?.[cell] ?? cell;
      if (col === 4 || col > 7 && col < WALK8) continue;
      const timedIdle = full && cell < IDLE_COLS;
      const body = timedIdle && cell ? idle : stand;
      if (!cell || timedIdle) for (let y = 0; y < H; y++) {
        const i = ((row * H + y) * width + cell * W) * 4;
        body.set(image.data.subarray(i, i + W * 4), y * W * 4);
      }
      grips[cell] = poseCell(image.data, width, row, cell, col, id, colors, body, timedIdle);
    }
  }
  if (full) paintSprints(base, look, image, RUN, (frame, k, dy) => {
    const row = frame.row, pose = frames[25 + facings[row] * SPRINT_COLS + k];
    const grip = raisedArms(frame, pose, frame.nx, dy, colors);
    canvas.grips[row][RUN + k] = grip;
    if (row >= 2) canvas.grips[row === 2 ? 3 : row + 2][RUN + k] = { x: -grip.x, y: grip.y };
  });
  ctx.putImageData(image, 0, 0);
  cache.set(base, canvas);
  return canvas;
}

export function carryColumn(canvas, col, idleT, animT, sprint) {
  if (!canvas.carryMotion) return col;
  if (col < WALK8) return idleFrame(idleT);
  if (sprint) return RUN + Math.floor(animT * SPRINT_COLS / 4) % SPRINT_COLS;
  return IDLE_COLS + Math.floor((col - WALK8) / 2);
}

export function carryGrip(canvas, col, row) { return canvas.grips[row][col] || canvas.grips[row][0]; }

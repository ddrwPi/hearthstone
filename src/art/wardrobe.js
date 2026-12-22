// Compose once per change, in the same pixel grid as the source art. All positions
// use an 80 × 120 cell measured from the sole line, including the wider work poses.
import { basePose } from './wardrobeBase.js';
import { protectedPixel } from './wardrobeMask.js';
import { workPoses } from './wardrobeWork.js';
import { GARBS, DYES, fabricMap } from './wardrobeColors.js';
import { pieceColors } from './wardrobePieces.js';
import { paintCape } from './wardrobeCape.js';
import { paintBoots } from './wardrobeBoots.js';
import { paintGloves } from './wardrobeGloves.js';
import { cleanAttack } from './weaponPoses.js';
import { carryWeapon } from './weaponCarry.js';
import { paintHelmet } from './wardrobeHelmets.js';

export { dressedLook } from './wardrobePieces.js';

// Hand-pixeled shoulder pieces, facing out to the right. Digits shade the body,
// letters shade the trim, and + marks a brass stud.
const shoulders = {
  plate: [
    '....000000.....',
    '..0056655400...',
    '.054455544430..',
    '.0443555443320.',
    '043334443332120',
    '03+223332211+10',
    '022111111122110',
    '015455554443320',
    '.0233444333210.',
    '.011222222110..',
    '..0454444320...',
    '...00000000....',
  ],
  scale: [
    '....000000.....',
    '..00eedddc00...',
    '.0efeeeddccb0..',
    '.0ccbccccbba0..',
    '0decaedcadcca0.',
    '0cca0cba0cba00.',
    '.0adca0deca0dd0',
    '.0cca00cca0cca0',
    '..00dda00dda00.',
    '...0ca0bcba0...',
    '....0000000....',
  ],
  leather: [
    '...000000....',
    '..054444300..',
    '.043+3332320.',
    '043223322+20.',
    '032222221210.',
    '024444332110.',
    '012222222100.',
    '.03+2221+10..',
    '..01111100...',
    '...00000.....',
  ],
  cape: [
    '....00000......',
    '..004443300....',
    '.04433322320...',
    '.033222321320..',
    '03322122221220.',
    '022112211221220',
    '0edddbccb111110',
    '0bcceeedddcccb0',
    '.0000aabbcccba0',
    '.....000000000.',
  ],
  silk: [
    '...000000......',
    '..054444300....',
    '.04433543320...',
    '.0333+3323320..',
    '0432+f+3221320.',
    '0323+e+3221120.',
    '02222+221221120',
    '0dc211111122110',
    '.0edcbbcb1111c0',
    '..0000ccdeeec0.',
    '......0000000..',
  ],
  fur: [
    '....0.000......',
    '..00fcfed000...',
    '.0dfefeefde0...',
    '0efeefdeefdd00.',
    '.0fdefedfededc0',
    '0dfededdceddcc0',
    '0ecedcdedcedcb0',
    '.0dcbbcbbdcbca0',
    '0cbab0bcabb0b0.',
    '.00.0.00a00.0..',
    '........0......',
  ],
};

function palette(id, pieces, work, weapon) {
  const { main, edge: accent } = pieceColors('chest', pieces.chest);
  const pad = GARBS[pieces.chest.style]?.pad;
  const layers = [];
  // On a rear stride a raised boot disappears under the hem.
  for (const [slot, draw] of [['boots', paintBoots], ['cape', paintCape], ['gloves', paintGloves], ['helmet', paintHelmet]]) {
    const colors = pieceColors(slot, pieces[slot]);
    if (colors) layers.push({ draw, ...colors });
  }
  if (!main && !accent && !layers.length && weapon === undefined) return null;
  const map = fabricMap(id, work, main, accent);
  if (!map) return null;
  const edge = accent || DYES.Honey;
  const colors = { ...main, '+': 0xf3c272 };
  edge.forEach((rgb, i) => { colors['abcdefg'[i]] = rgb; });
  return { map, main, edge, colors, pad, layers, weapon };
}

// A garment's edge may share colors with skin or a tool. Limit those swatches
// to that garment's cut. In particular the Sentinel's hair is the scarf white.
function onFabric(id, part, x, neck, belt, back, side) {
  if (id === 'hero' && part) return belt < 25;
  if (neck < -3 || belt > 26) return false;
  if (id === 'hero') return x < 26;
  if (neck < 1 && x < 11) return false;
  if (id === 'hero_frost') {
    if (!part) return x < 24;
    return neck >= 1 && (neck < 11 && x < 16 || belt < 18 && x >= (back ? 4 : 12) && x < 34);
  }
  if (id === 'hero_ranger') return !part || (neck > 4 && belt < 4 && x < (side ? 9 : 12));
  if (id === 'hero_ember') return part ? belt >= -3 && belt < 23 && x < 17 : belt < 22 && x < 24;
  if (id === 'hero_duelist') return !part || (neck >= 3 && x < 21 && (belt > 3 || x < 8 || x > 13));
  return !part || (belt > 4 && belt <= 23 && x < 20);
}

function paint(data, original, width, ox, oy, id, row, col, work, palette) {
  const pose = work ? workPoses[id]?.[row * 4 + col] : basePose(id, col, row);
  if (!pose) return;
  const [nx, ny, bx, by] = pose;
  let dir = work ? row % 3 : row;
  if (dir >= 4 && (col === 4 || col >= 8 && col <= 10)) dir = dir < 6 ? 2 : 3;
  const back = dir === 1 || dir === 5 || dir === 7, side = dir === 2 || dir === 3;
  const flip = dir === 3 || dir >= 6 ? -1 : 1;
  const { map, main, edge, colors, pad } = palette;
  const at = (x, y) => ((oy + y) * width + ox + x) * 4;
  function put(i, rgb) {
    data[i] = rgb >> 16; data[i + 1] = rgb >> 8 & 255; data[i + 2] = rgb & 255; data[i + 3] = 255;
  }
  // Each layer reads the untouched sprite. A red sleeve can't fool the glove
  // mask and an extended cape can't turn into part of a boot.
  const inside = (x, y) => work ? x >= -60 && x < 140 && y >= -48 && y < 120 : x >= 0 && x < 80 && y >= 0 && y < 120;
  const frame = {
    id, row, col, work, pose, dir, flip, back, side,
    get(x, y) {
      if (!inside(x, y)) return null;
      const i = at(x, y);
      return original[i + 3] ? original[i] << 16 | original[i + 1] << 8 | original[i + 2] : null;
    },
    put(x, y, color) { if (inside(x, y)) put(at(x, y), color); },
    clear(x, y) { if (inside(x, y)) { const i = at(x, y); data.fill(0, i, i + 4); } },
    protectedAt: (x, y) => protectedPixel(id, row, col, x, y, work),
  };
  const attack = !work && (col === 4 || col >= 8 && col <= 10);
  if (attack && palette.weapon !== undefined) cleanAttack(frame);
  if (map.size) paintChest();
  for (const { draw, kind, main, edge } of palette.layers) draw(frame, kind, main, edge);

  if (!attack && palette.weapon) {
    // Stowed weapons sit behind the finished helmet, cape and tool layers.
    carryWeapon({ ...frame, occupied: (x, y) => inside(x, y) && data[at(x, y) + 3] }, palette.weapon);
  }

  function paintChest() {
    for (let y = Math.max(0, ny - 9); y < Math.min(120, by + 27); y++) {
      const cx = Math.round(nx + (bx - nx) * Math.min(1, Math.max(0, (y - ny) / Math.max(1, by - ny))));
      for (let x = 0, i = at(0, y); x < 80; x++, i += 4) {
        if (!data[i + 3]) continue;
        const shade = map.get(data[i] << 16 | data[i + 1] << 8 | data[i + 2]);
        const dx = (x - cx) * flip, d = Math.abs(dx);
        if (!shade || !onFabric(id, shade.part, d, y - ny, y - by, back, side) ||
          protectedPixel(id, row, col, x, y, work)) continue;
        let color = shade.color;
        // Let the drawn seams, gloves and belt break up the rows of scales.
        if (!shade.part && pad === 'scale' && d <= 18) {
          const u = (dx + 60 + (Math.floor((y - by) / 4) & 1) * 3) % 6;
          const v = (y - by + 40) % 4;
          if (v === (u === 0 ? 2 : 3)) color = main[1];
          else if (v === 2 && (u === 2 || u === 3)) color = edge[4];
        } else if (!shade.part && pad === 'plate' && d < 12 && y < by - 2) {
          // Overlapping breastplate lames curve around the ribs.
          const seam = (by - y - Math.floor(d / 3)) % 6;
          if (!seam) color = main[1];
          if (seam === 5) color = main[dx < 4 ? 5 : 3];
        } else if (!shade.part && pad === 'leather' && d < 15 && Math.abs(y - by + 10 - dx * 0.65) < 2) {
          color = main[Math.abs(y - by + 10 - dx * 0.65) < 1 ? 4 : 1];
        }
        put(i, color);
      }
    }
    if (!pad) return;
    // Fur wraps the neckline. The brass clasp and stone sit just below the
    // scarf, foreshortened at the shoulder on a side view.
    if (pad === 'fur' || pad === 'cape' || pad === 'silk') {
      const center = nx - flip * (side ? 5 : dir >= 4 ? 3 : 0);
      const reach = side ? 7 : 12;
      for (let k = -reach; k <= reach; k++) {
        const x = center + flip * k, a = Math.abs(k);
        if (x < 0 || x >= 80) continue;
        const yoke = ny + (side ? 6 : 9) - Math.floor(a / 2);
        for (let l = pad === 'fur' ? -3 : -1; l <= 2; l++) {
          const y = yoke + l, i = at(x, y);
          if (y <= ny || !data[i + 3] || protectedPixel(id, row, col, x, y, work)) continue;
          if (back && (id === 'hero_ranger' || id === 'hero_rose' || id === 'hero_duelist')) continue;
          if (pad === 'fur') {
            const tuft = (k + 12) % 4;
            put(i, edge[Math.min(6, 4 - l - (tuft === 1 ? 1 : 0) - (k > 5 ? 1 : 0))]);
          } else if (l <= 0) put(i, edge[l < 0 ? 4 : 2]);
          if (!back && !side && a + Math.abs(l) <= 2) put(i, a + Math.abs(l) === 2 ? 0xeab765 : edge[l < 0 ? 6 : 3]);
        }
      }
    }
    const shape = shoulders[pad];
    for (let n = 4; n < pose.length; n += 2) {
      const sx = pose[n], sy = pose[n + 1];
      const sign = side ? flip : sx < nx ? -1 : 1;
      for (const [r, line] of shape.entries()) {
        for (let c = 0; c < line.length; c++) {
          if (line[c] === '.') continue;
          const x = sx + sign * (c - (line.length >> 1)), y = sy + r - 5;
          if (x < 0 || x >= 80 || y < 0 || y >= 120) continue;
          if (y < ny && Math.abs(x - nx) < 12) continue;
          put(at(x, y), colors[line[c]]);
        }
      }
    }
  }
}

// A few recently used canvases are enough for the player, Status, and the last
// preview. Never write to the shared hero sheets used by the creator and NPCs.
const cache = [];
export function dressSheet(source, look, work = false) {
  if (!source || !look?.sheet || !workPoses[look.sheet]) return source;
  const pieces = look.pieces;
  if (!pieces?.chest || !('style' in pieces.chest)) return source;
  const key = JSON.stringify([look.sheet, work, pieces, { weapon: look.weapon }]);
  const hit = cache.find((e) => e.source === source && e.key === key);
  if (hit) return hit.sheet;
  const colors = palette(look.sheet, pieces, work, look.weapon);
  if (!colors) return source;
  const canvas = document.createElement('canvas');
  const w = canvas.width = source.width, h = canvas.height = source.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(source, 0, 0);
  const pixels = ctx.getImageData(0, 0, w, h);
  const original = colors.layers.length || !work && look.weapon !== undefined ? pixels.data.slice() : pixels.data;
  const fw = work ? 200 : 80, fh = work ? 168 : 120;
  for (let row = 0; row < h / fh; row++) for (let col = 0; col < w / fw; col++) {
    paint(pixels.data, original, w, col * fw + (fw - 80) / 2, row * fh + fh - 120, look.sheet, row, source.poseColumns?.[col] ?? col, work, colors);
  }
  ctx.putImageData(pixels, 0, 0);
  canvas.walk8 = source.walk8; canvas.posed = source.posed;
  if (!work && look.weapon !== undefined) canvas.combat = { id: look.sheet, weapon: look.weapon };
  cache.unshift({ source, key, sheet: canvas });
  if (cache.length > 3) cache.pop();
  return canvas;
}

// Only the chosen facing of the standing pose is needed for a thumbnail.
export function outfitSample(source, look, row = 0) {
  const c = document.createElement('canvas'); c.width = 80; c.height = 120; c.className = 'pix';
  const g = c.getContext('2d');
  g.drawImage(source, 0, row * 120, 80, 120, 0, 0, 80, 120);
  const colors = palette(look.sheet, look.pieces, false);
  if (colors) {
    const pixels = g.getImageData(0, 0, 80, 120);
    paint(pixels.data, pixels.data.slice(), 80, 0, 0, look.sheet, row, 0, false, colors);
    g.putImageData(pixels, 0, 0);
  }
  return c;
}

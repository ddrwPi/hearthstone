// One somersault, with the leading hand planted before the boots leave the
// ground. The pairs of drawings give the silhouette in profile and head-on.
// Each has head, neck, pelvis, then the near and far knee, ankle, elbow and fist.
// Positions are in the same 80 x 120 cells as the dressed Wanderer.
import { pieceColors } from './wardrobePieces.js';
import { DYES } from './wardrobeColors.js';
import { FRAME_W as W, FRAME_H as H, DIAG_ROWS } from './characters.js';
import { motionStands } from './heroSprint.js';
import { paintWeapon, weaponSize } from './weaponArt.js';

const profile = [
  [[31,47],[36,62],[47,84], [28,91],[33,111],[50,80],[43,91], [48,93],[61,111],[23,76],[14,87]], // load
  [[25,63],[32,72],[54,81], [37,85],[49,104],[32,90],[22,104],[56,95],[63,110],[19,85],[11,97]], // dive
  [[25,90],[33,80],[54,66], [47,83],[63,92],[43,96],[34,111],[63,78],[64,98],[21,96],[12,112]], // palms
  [[28,99],[24,89],[37,67], [55,76],[58,95],[41,94],[51,85],[55,65],[63,82],[36,73],[48,80]], // tuck
  [[51,96],[38,100],[22,82],[39,66],[56,81],[29,86],[43,80],[30,61],[48,65],[35,79],[46,72]], // shoulder
  [[53,72],[46,85],[33,96],[31,80],[18,109],[44,83],[32,88],[23,82],[16,96],[34,80],[24,88]], // unfurl
  [[31,62],[37,76],[48,93], [24,92],[29,111],[28,95],[15,112],[50,107],[61,110],[51,85],[62,92]], // brace
  [[33,44],[37,59],[43,81], [29,94],[32,111],[47,79],[38,89],[44,94],[56,111],[24,75],[18,86]],
];
const front = [
  [[39,48],[40,63],[40,85], [56,93],[54,111],[63,79],[53,91],[23,91],[25,111],[16,79],[23,90]],
  [[38,66],[40,69],[41,80],[55,88],[56,107],[63,85],[62,103],[25,89],[25,109],[16,86],[16,104]],
  [[37,92],[39,79],[41,66],[55,68],[54,60],[62,95],[62,112],[26,69],[30,52],[17,94],[18,111]],
  [[37,98],[39,88],[42,66],[54,70],[54,53],[62,91],[56,80],[28,73],[30,58],[17,86],[23,76]],
  [[42,91],[42,94],[40,76],[55,80],[54,60],[63,95],[57,82],[26,78],[28,64],[17,92],[24,79]],
  [[41,66],[40,81],[39,94],[53,87],[54,111],[60,87],[54,92],[26,82],[28,104],[19,84],[26,87]],
  [[38,62],[40,75],[42,92],[56,89],[56,111],[62,97],[65,112],[24,97],[22,110],[19,88],[13,96]],
  [[39,45],[39,60],[40,82],[54,93],[53,111],[61,78],[56,88],[26,92],[27,111],[19,77],[21,87]],
];
const ends = [0.04, 0.075, 0.11, 0.145, 0.18, 0.215, 0.26, 0.3];
export const DODGE_COLS = ends.length;
export const DODGE_DURATION = ends.at(-1);
export function dodgeFrame(time) {
  const i = ends.findIndex(end => time < end);
  return i < 0 ? DODGE_COLS - 1 : i;
}

const cache = new WeakMap();
const pad = 12,
  pitch = W + 2 * pad;
const upright = (a, b) => Math.atan2(a[0] - b[0], b[1] - a[1]);
const mix = (a, b, t) => a + (b - a) * t;
const rad = Math.PI / 180;
const headTurn = [-14, -38, -113, -165, -214, -305, -29, -10];
const pivot = [[39, 34, 50], [40, 32, 46], [39, 34, 49], null, [37, 34, 51], [39, 32, 46]];
const scarfTip = [
  [62, 83],
  [73, 72],
  [67, 54],
  [20, 58],
  [14, 107],
  [67, 104],
  [72, 76],
  [65, 81],
];

function drawCell(stands, tile, look, row, key) {
  const back = row === 1 || row === 5;
  const side = row === 2,
    diagonal = row >= 4;
  const view = side ? 2 : (diagonal ? 4 : 0) + Number(back);
  const folded = key >= 2 && key <= 4;
  // A turn over the shoulder means that we see the back of the shirt on
  // the way over, then the knees and soles coming towards the viewer.
  const reverse = key === 2 || key === 3;
  const torso = side ? 2 : view ^ Number(reverse);
  const points = profile[key].map(([x, y], i) => {
    const [fx, fy] = front[key][i];
    if (side) return [x, y];
    if (!diagonal) return [back ? 79 - fx : fx, fy];
    const leg = i === 3 || i === 4 || i === 7 || i === 8;
    const z = back || (leg && !folded) ? -0.58 : 0.58;
    return [Math.round(40 + 0.72 * (x - 40) + z * (fx - 40)), Math.round(mix(y, fy, 0.44))];
  });
  const [head, neck, hip] = points;
  const put = (x, y, c) => {
    if (x > -pad && x < W + pad - 1 && y > 0 && y < H + pad - 1) tile[y * pitch + x + pad] = 0x1000000 | c;
  };
  // Sample each garment independently from the worn sheet. Inverse sampling
  // keeps integer pixel edges and leaves no holes when a joint turns.
  function patch(center, angle, halfWidth, y0, y1, sourceRow, cx, cy, mask, shadow = false) {
    const c = Math.cos(angle),
      s = Math.sin(angle),
      src = stands[sourceRow];
    const span = Math.max(-y0, y1),
      rx = Math.ceil(Math.abs(c) * halfWidth + Math.abs(s) * span);
    const ry = Math.ceil(Math.abs(s) * halfWidth + Math.abs(c) * span);
    for (let j = -ry; j <= ry; j++)
      for (let i = -rx; i <= rx; i++) {
        const u = Math.round(c * i + s * j),
          v = Math.round(c * j - s * i);
        if (Math.abs(u) > halfWidth || v < y0 || v > y1 || (mask && !mask(u, v))) continue;
        const k = ((cy + v) * W + cx + u) * 4;
        if (!src[k + 3]) continue;
        let color = (src[k] << 16) | (src[k + 1] << 8) | src[k + 2];
        if (shadow) color -= (color >>> 2) & 0x3f3f3f;
        put(center[0] + i, center[1] + j, color);
      }
  }

  const chest = pieceColors('chest', look.pieces?.chest || {});
  const cloth = chest.main || [0x20132c, 0x2f203d, 0x3c3055, 0x524065, 0x6d5578];
  const cape = pieceColors('cape', look.pieces?.cape || {});
  const trim = chest.edge || DYES.Crimson;
  // Round the joins underneath the painted cuffs and boots. The knees bend
  // independently of the feet, which stay flat on takeoff and landing.
  function joint(a, b, radius, ramp) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      d2 = dx * dx + dy * dy || 1;
    for (let y = Math.min(a[1], b[1]) - radius; y <= Math.max(a[1], b[1]) + radius; y++)
      for (let x = Math.min(a[0], b[0]) - radius; x <= Math.max(a[0], b[0]) + radius; x++) {
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / d2));
        const u = x - a[0] - t * dx,
          v = y - a[1] - t * dy;
        const d = u * u + v * v;
        if (d > radius * radius) continue;
        const fold = Math.round(13 * t + (u - v) * 0.36),
          lit = -u - v * 0.75;
        const edge = d > (radius - 1.2) ** 2;
        let tone = lit > 4 ? 4 : lit > 1 ? 3 : lit > -2 ? 2 : 1;
        if (fold === 10 || fold === 2) tone = Math.max(1, tone - 1);
        if (t < 0.18) tone = 1;
        put(x, y, ramp[edge ? 0 : tone]);
      }
  }
  function leg(far) {
    const n = far ? 7 : 3,
      knee = points[n],
      ankle = points[n + 1];
    joint(hip, knee, 8, cloth);
    const a = ankle[1] >= 110 ? 0 : upright(knee, ankle);
    joint(knee, ankle, 5, cloth);
    if (side) patch(ankle, a, 11, -14, 7, 2, 41, 111, (x, y) => x > (y < -6 ? -9 : y < 1 ? -7 : -12), far);
    else patch(ankle, a, 9, -14, 7, back ? 1 : 0, 28, 111, null, far);
  }
  function arm(far) {
    const n = far ? 9 : 5,
      elbow = points[n],
      hand = points[n + 1];
    const spread = (side ? 4 : diagonal ? 10 : 13) * (far ? -1 : 1) * (back ? -1 : 1);
    const shoulder = [neck[0] + spread, neck[1] + (folded ? -3 : 6)];
    joint(shoulder, elbow, 6, cloth);
    joint(elbow, hand, 5, DYES.Chestnut);
    patch(shoulder, upright(shoulder, elbow), 8, -5, 12, 0, 26, 59, (x, y) => y < 5 || x < 5, far);
    patch(hand, upright(elbow, hand), 7, -13, 6, 0, 21, 83, (x, y) => Math.abs(x) <= (y < -6 ? 7 : y > 3 ? 8 - y : 5), far);
  }
  function jacket() {
    const [cx, , cy] = pivot[torso];
    const theta = upright(neck, hip);
    const mid = [Math.round((neck[0] + hip[0]) / 2), Math.round((neck[1] + hip[1]) / 2)];
    joint(neck, hip, 11, cloth);
    // As the knees come up the split coat folds onto the hips. Leave the
    // buckle exposed, but round the free hem instead of clipping it at the floor.
    const hem = folded ? 21 : key === 5 ? 20 : key === 6 ? 24 : 30;
    patch(mid, theta, 19, -16, hem, torso, cx, cy + 12, (u, v) => {
      const width = v < -3 ? 16 : v < 13 ? 12 : 16;
      const edge = hem - Math.max(0, Math.abs(u) - 9);
      return Math.abs(u) <= width && v <= edge && (v < 22 || Math.abs(u) > (v - 22) * 0.5);
    });
  }
  function hair() {
    const crown = key >= 1 && key <= 3;
    const facing = side ? 2 : (diagonal ? 4 : 0) + Number(crown || (back && key !== 4));
    const [x, y, ny] = pivot[facing];
    const tilt = side || diagonal ? headTurn[key] : [0, -6, -25, -168, -185, 8, -4, 0][key];
    patch(head, tilt * rad, 24, -23, ny - y + 1, facing, x, y, (u, v) => v < 1 || Math.abs(u) <= (v > 8 ? 15 : 20));
  }
  function train() {
    const [tx, ty] = scarfTip[key];
    const [nx, ny] = neck;
    const endX = side ? tx : diagonal ? tx - 3 : 40 + (back ? -1 : 1) * (folded ? -24 : 24);
    const colors = cape?.main || trim;
    const size = cape ? 13 : 6;
    // Walk the fabric in its own coordinate system. The top edge lifts with
    // the dive. The trailing edge splits into two tapered points.
    const dx = endX - nx,
      dy = ty - ny,
      len = Math.hypot(dx, dy) || 1;
    const c = dx / len,
      s = dy / len;
    const bend = dx < 0 ? -5 : 6;
    for (let y = Math.max(0, Math.min(ny, ty) - size - 7); y <= Math.max(ny, ty) + size + 7; y++) {
      for (let x = Math.min(nx, endX) - size - 7; x <= Math.max(nx, endX) + size + 7; x++) {
        const t = ((x - nx) * c + (y - ny) * s) / len;
        if (t < 0 || t > 1) continue;
        const k = (y - ny) * c - (x - nx) * s + bend * Math.sin(t * Math.PI);
        const r = size * (0.7 + 0.3 * Math.sin(t * Math.PI));
        const lip = (1 - t) * len - Math.max(0, 4 - Math.abs(k)) + (k > 0 ? 0 : -1);
        if (Math.abs(k) > r || lip < 0) continue;
        const shade = k < -r / 2 ? 2 : k < 0 ? 4 : k < r / 2 ? 3 : 1;
        const color = r - Math.abs(k) < 1 || lip < 1 ? colors[0] : cape && lip < 3 ? cape.edge[4] : colors[shade];
        put(x, y, color);
      }
    }
  }
  function scabbard() {
    const id = look.weapon;
    if (!id) return;
    const angle = upright(neck, hip),
      c = Math.cos(angle),
      s = Math.sin(angle);
    const off = side || diagonal ? 18 : back ? 19 : -19;
    const x = neck[0] + off * c,
      y = neck[1] + off * s;
    const dx = hip[0] - off * c * 0.5 - x,
      dy = hip[1] - off * s * 0.5 - y,
      length = Math.hypot(dx, dy);
    const { reach } = weaponSize(id);
    const scale = Math.min(1, (length + 7) / reach);
    const staff = id === 'oak_staff',
      sign = staff ? -1 : 1;
    const grip = { x: staff ? x + dx * 0.62 : x, y: staff ? y + dy * 0.62 : y, dx: (sign * dx) / length, dy: (sign * dy) / length };
    paintWeapon(put, id, grip, { scale, stowed: true });
  }
  train();
  if (!back && key !== 3 && key !== 4) scabbard();
  arm(true);
  if (key !== 5 || back) leg(true);
  const hideHead = folded && !side && (back ? key === 4 : reverse);
  if (hideHead) hair();
  if (back || (!folded && key !== 5 && key !== 6)) leg(false);
  jacket();
  if (back && !folded) scabbard();
  if (!hideHead) hair();
  if (key === 5 && !back) leg(true);
  if ((folded || key === 5 || key === 6) && !back) leg(false);
  arm(false);
  return neck[1] * pitch + neck[0] + pad;
}

// A cropped cuff or hair tip can leave a speck as the joint turns.
// Trace from the neck so that those stray, disconnected pixels stay out.
// Position the final silhouette by its lowest point, even in a helmet.
function place(tile, queue, seed, image, row, col) {
  const { data, width } = image;
  let count = 1,
    left = pitch,
    right = 0,
    floor = 0;
  queue[0] = seed;
  tile[seed] |= 0x2000000;
  for (let n = 0; n < count; n++) {
    const i = queue[n],
      x = i % pitch;
    left = Math.min(left, x);
    right = Math.max(right, x);
    floor = Math.max(floor, Math.floor(i / pitch));
    for (let j = i - pitch; j <= i + pitch; j += pitch) {
      for (let k = j - 1; k <= j + 1; k++) {
        if (tile[k] >>> 24 !== 1) continue;
        queue[count++] = k;
        tile[k] |= 0x2000000;
      }
    }
  }
  const ox = Math.max(right - W + 2, Math.min(pad, left - 1));
  const oy = row * H + (col === 1 ? 116 : 118) - floor;
  const reverse = row === 2 ? 3 : row >= 4 ? row + 2 : null;
  for (let n = 0; n < count; n++) {
    const i = queue[n],
      x = (i % pitch) - ox,
      y = Math.floor(i / pitch) + oy,
      c = tile[i];
    if (x < 0 || x >= W) continue;
    const j = (y * width + col * W + x) * 4;
    data[j] = (c >> 16) & 255;
    data[j + 1] = (c >> 8) & 255;
    data[j + 2] = c & 255;
    data[j + 3] = 255;
    if (reverse) {
      const k = j + ((reverse - row) * H * width + W - 1 - 2 * x) * 4;
      data[k] = data[j];
      data[k + 1] = data[j + 1];
      data[k + 2] = data[j + 2];
      data[k + 3] = 255;
    }
  }
}

export function dodgeSheet(sheet, look = {}) {
  if ((look.sheet ?? sheet.combat?.id) !== 'hero' || sheet.height !== DIAG_ROWS * H) return null;
  if (cache.has(sheet)) return cache.get(sheet);
  const c = document.createElement('canvas');
  c.width = W * DODGE_COLS;
  c.height = H * DIAG_ROWS;
  const ctx = c.getContext('2d');
  const stands = motionStands(sheet, look);
  const output = ctx.createImageData(c.width, c.height);
  const tile = new Uint32Array(pitch * (H + pad)),
    queue = new Uint16Array(tile.length);
  for (const row of [0, 1, 2, 4, 5])
    for (let col = 0; col < DODGE_COLS; col++) {
      tile.fill(0);
      const seed = drawCell(stands, tile, look, row, col);
      place(tile, queue, seed, output, row, col);
    }
  ctx.putImageData(output, 0, 0);
  cache.set(sheet, c);
  return c;
}

// JRPG character sprites in the HD-2D style, after Octopath Traveler's travelers.
// Characters are painted from simple shapes (ellipses, polygons, tapered hair locks) into a material
// buffer, cel-shaded from a top-left light, finished with rim light, strand and fold lines, then given
// tinted ink outlines. Everything about a character
// is data on its `look`, so NPCs, the player creator and equipped armour share one generator.
// Sheet layout: 11 columns (stand, walk1, walk2, walk3, attack, idle1, idle2, idle3, wind-up, wide slash,
// finisher) x 4 rows (down, up, left, right). The last three are the combo poses; see weaponMotion.js. A drawn hero sheet
// may be 8 rows tall, with the three-quarter rows under the four (see ROW3Q).
// Walk plays WALK_FRAMES (contact, passing, contact, passing); standing still plays IDLE_FRAMES (a slow breath).
import { PixelBuffer, hex, mix } from './pixel.js';
import { attackGrip } from './weaponPoses.js';
import { carryWeapon } from './weaponCarry.js';
import { dressSheet } from './wardrobe.js';
import { spriteUrl } from './spriteUrl.js';

// Every shape below is written in a 40x56 design space; RES fine pixels are painted per design unit, so the
// frame is 80x112 and curves, outlines and small features resolve at twice the old grain.
export const RES = 2;
const DW = 40, DH = 60;
// Proportions: everything below the hips is stretched, so legs, boots, hems and capes run longer than the
// shapes are written. That takes the figure from a squat chibi to roughly three heads tall.
const HIP = 33, LEG = 1.22;
const sy = (y) => (y > HIP ? HIP + (y - HIP) * LEG : y), syInv = (y) => (y > HIP ? HIP + (y - HIP) / LEG : y);
export const FRAME_W = DW * RES, FRAME_H = DH * RES, COLS = 11, ROWS = 4;
export const WALK_FRAMES = [1, 2, 3, 0], IDLE_FRAMES = [0, 5, 6, 7];
export const ATTACK = 4, WINDUP = 8, SLASH_WIDE = 9, FINISHER = 10;
// Sitting and working poses (WORLD_PLAN step 4d): a drawn sheet 10 frames wide has them in its columns 8 and 9; the
// loaded sheet keeps the combo columns where they are and puts these after them. People are built POSED_COLS wide.
export const SIT = 11, WORK = 12, POSED_COLS = 13;
// Three-quarter rows (heroes only, for walking on a diagonal): a drawn sheet DIAG_ROWS tall has down-left and up-left
// (drawn) and down-right and up-right (the same, mirrored) under the four. Only standing, walking and idle are drawn
// there; the loader copies the side rows' attack and combo frames in, and the player attacks on the four rows.
export const DIAG_ROWS = 8, ROW3Q = { downleft: 4, upleft: 5, downright: 6, upright: 7 };
// Eight-frame walk (heroes, a facing at a time): a drawn sheet 19 columns wide has, after its 11, an eight-frame walk
// per row (contact, down, passing, up, on each foot). The loaded sheet puts them at WALK8..WALK8+7, after the sitting
// and working poses, and `walk8[row]` says which rows have one; the others keep the four-frame walk.
export const WALK8 = POSED_COLS;
const BASE_COLS = 8; // sheets drawn before the combo poses existed have this many columns
export const CHAR_PPU = 36 * RES; // sprite pixels per world unit: characters stand ~1.45 units, about 80% of a doorway
const OY = 4;                 // design space sits 4 units below the frame top (room for spikes and hats)
const LX = -0.6, LY = -0.8;   // direction towards the light: top-left
const RAD = Math.PI / 180;
const N4 = [[0, 1], [1, 0], [-1, 0], [0, -1]];
const GR = { skin: 1, face: 2, hair: 3, spike: 4, bang: 5, cloth: 6, arm: 7, leg: 8, boot: 9, gear: 10, cape: 11, hat: 12, feat: 13, weapon: 14, farleg: 15, fararm: 16, hand: 17, skirt: 18 };
const HAIRG = [GR.hair, GR.spike, GR.bang];
const mir = (pts) => pts.map(([x, y]) => [40 - x, y]);

export const HAIR_STYLES = ['spiky', 'short', 'swept', 'wild', 'long', 'ponytail', 'bob', 'buns', 'topknot'];
export const OUTFIT_CUTS = ['tunic', 'coat', 'robe', 'vest', 'dress', 'armor', 'apron'];
export const GEAR = ['scarf', 'cape', 'mantle', 'headband', 'shield', 'pack', 'satchel', 'hat', 'circlet', 'flower', 'beard'];

export const DEFAULT_LOOK = {
  skin: '#f4d0ae', hair: '#5a3424', hairStyle: 'spiky', eyes: '#2a4a9a', eyeStyle: 'round',
  outfit: '#2a5cb8', accent: '#f0c050', pants: '#3a3448', boots: '#6a3e26', cut: 'tunic', build: 'normal',
  acc: 'scarf', accColor: '#d83a3a', extra: null, gear: [],
};

const BUILDS = {
  normal: { sh: 7, w: 5, arm: 3.4 },
  broad: { sh: 8.4, w: 6.2, arm: 4.2 },
  slim: { sh: 6.4, w: 4.4, arm: 3.1 },
};

// ---------------------------------------------------------------- painter
// Palette rules (Octopath-style overworld sprites):
//  - colours are graded a little moodier first, so directional light and bloom never wash a sprite out;
//  - every material gets hue-shifted tones: warm highlights, a rich midtone, cool purple-navy shadows;
//  - outlines are tinted by the material they wrap and never pure black (sel-out): deep espresso around warm
//    materials, midnight indigo around cool ones, and a lighter ink for lines inside the figure.
// Ramp slots: 0 deep shadow, 1 shadow, 2 midtone, 3 light, 4 highlight, 5 outer outline, 6 inner outline.
const INK_WARM = [28, 20, 24], INK_COOL = [21, 23, 38], INK_INNER = [58, 40, 44];
const SHADE_DEEP = [34, 26, 66], SHADE_COOL = [62, 46, 102], LIGHT_WARM = [255, 212, 150], LIGHT_HOT = [255, 240, 204];
const mul = (c, f) => c.map((v) => Math.min(255, v * f));
function grade(c) {
  c = hex(c);
  const mx = Math.max(...c), mn = Math.min(...c), sat = mx ? (mx - mn) / mx : 0;
  const k = sat > 0.5 ? 0.82 : 0.92;            // pull the loudest colours back furthest
  const grey = c[0] * 0.3 + c[1] * 0.5 + c[2] * 0.2;
  return c.map((v, i) => Math.round((grey + (v - grey) * k) * (mx > 200 && sat > 0.5 ? 0.95 : 1) + [3, 1, 0][i]));
}
function ramp(c) {
  c = grade(c);
  const cool = c[2] > c[0] + 8;
  return [
    mix(mul(c, 0.46), SHADE_DEEP, 0.42), mix(mul(c, 0.7), SHADE_COOL, 0.26), c,
    mix(mul(c, 1.13), LIGHT_WARM, 0.17), mix(mul(c, 1.26), LIGHT_HOT, 0.36),
    mix(mul(c, 0.26), cool ? INK_COOL : INK_WARM, 0.6), mix(mul(c, 0.46), INK_INNER, 0.46),
  ];
}
// Skin shades by multiplying towards warm reds so shadows never go grey, whatever the tone.
function skinRamp(c) {
  c = hex(c);
  const mul = (k) => c.map((v, i) => Math.round(v * k[i]));
  return [mul([0.68, 0.5, 0.55]), mul([0.9, 0.76, 0.75]), c, mix(c, '#fff0dc', 0.22), mix(c, '#fffaf0', 0.55),
    mix(mul([0.32, 0.2, 0.2]), INK_WARM, 0.5), mix(mul([0.56, 0.36, 0.36]), INK_INNER, 0.3)];
}
const WHITE = [[150, 150, 190], [204, 204, 224], [246, 244, 246], [255, 252, 244], [255, 255, 255], [38, 32, 54], [86, 78, 110]];

function inPoly(p, x, y) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}

function level(px, py, n, o) {
  let nx, ny;
  if (n.line) { const t = Math.max(-1, Math.min(1, ((px - n.ax) * n.nx + (py - n.ay) * n.ny) / n.hw)); nx = n.nx * t; ny = n.ny * t; }
  else {
    nx = (px - n.cx) / n.rx; ny = (py - n.cy) / n.ry;
    if (o.cyl) ny *= 0.3;
    const r = Math.hypot(nx, ny); if (r > 1) { nx /= r; ny /= r; }
  }
  const d = nx * LX + ny * LY + (o.bias || 0);
  const lv = d > 0.6 ? 4 : d > 0.18 ? 3 : d > -0.34 ? 2 : d > -0.74 ? 1 : 0;
  return Math.max(o.min ?? 0, Math.min(o.max ?? 3, lv));
}

class Painter {
  constructor() { const n = FRAME_W * FRAME_H; this.m = new Int16Array(n).fill(-1); this.l = new Int8Array(n); this.g = new Int8Array(n); this.ramps = []; this.oy = OY * RES; } // oy: vertical offset in fine pixels
  mat(c) { this.ramps.push(Array.isArray(c) && Array.isArray(c[0]) ? c : ramp(c)); return this.ramps.length - 1; }
  idx(x, y) { return x < 0 || y < 0 || x >= FRAME_W || y >= FRAME_H ? -1 : y * FRAME_W + x; }
  // px paints one design unit (a RES x RES block); dot paints a single fine pixel at design coordinates.
  px(x, y, m, lv = 2, g = GR.feat) { for (let b = 0; b < RES; b++) for (let a = 0; a < RES; a++) this.dot(Math.floor(x) + (a + 0.5) / RES, Math.floor(y) + (b + 0.5) / RES, m, lv, g); }
  dot(x, y, m, lv = 2, g = GR.feat) { const i = this.idx(Math.floor(x * RES), Math.floor(sy(y) * RES) + this.oy); if (i >= 0) { this.m[i] = m; this.l[i] = lv; this.g[i] = g; } }
  // Fill every pixel whose centre passes `test`. o: g (group), n (normal field), lv (fixed level), clip,
  // ink (darken neighbouring pixels of other groups along the edge), skip (groups ink ignores), seam
  // (shadow line on same-group neighbours: separates hair strands / legs).
  fill(test, bb, m, o = {}) {
    const g = o.g ?? GR.cloth, mask = new Set(), list = [];
    for (let y = Math.floor(sy(bb[1]) * RES) - 1; y <= Math.ceil(sy(bb[3]) * RES); y++) for (let x = Math.floor(bb[0] * RES) - 1; x <= Math.ceil(bb[2] * RES); x++) {
      const cx = (x + 0.5) / RES, cy = syInv((y + 0.5) / RES);
      if (!test(cx, cy) || (o.clip && !o.clip(cx, cy))) continue;
      const i = this.idx(x, y + this.oy); if (i < 0) continue;
      mask.add(i); list.push([i, cx, cy]);
    }
    for (const [i, cx, cy] of list) { this.m[i] = m; this.l[i] = o.lv ?? (o.n ? level(cx, cy, o.n, o) : 2); this.g[i] = g; }
    if (o.ink || o.seam) for (const i of mask) {
      const x = i % FRAME_W, y = (i / FRAME_W) | 0;
      for (const [dx, dy] of N4) {
        const j = this.idx(x + dx, y + dy); if (j < 0 || mask.has(j) || this.m[j] < 0) continue;
        if (this.g[j] === g) { if (o.seam && this.l[j] < 5) this.l[j] = Math.min(this.l[j], o.seamLv ?? 1); }
        else if (o.soft && o.soft.includes(this.g[j])) { if (this.l[j] < 5) this.l[j] = Math.min(this.l[j], 1); }
        else if (o.ink && !(o.skip && o.skip.includes(this.g[j]))) { this.m[j] = m; this.l[j] = 6; }
      }
    }
    return mask;
  }
  ell(cx, cy, rx, ry, m, o = {}) { return this.fill((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, [cx - rx, cy - ry, cx + rx, cy + ry], m, { n: { cx, cy, rx, ry }, ...o }); }
  poly(pts, m, o = {}) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const bb = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    const n = { cx: (bb[0] + bb[2]) / 2, cy: (bb[1] + bb[3]) / 2, rx: (bb[2] - bb[0]) / 2 + 0.5, ry: (bb[3] - bb[1]) / 2 + 0.5 };
    return this.fill((x, y) => inPoly(pts, x, y), bb, m, { n, ...o });
  }
  rect(x0, y0, x1, y1, m, o = {}) { return this.poly([[x0, y0], [x1 + 1, y0], [x1 + 1, y1 + 1], [x0, y1 + 1]], m, o); }
  // Tapered capsule-ish limb from a to b, shaded across its width.
  limb(ax, ay, bx, by, w0, w1, m, o = {}) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const pts = [[ax + nx * w0 / 2, ay + ny * w0 / 2], [bx + nx * w1 / 2, by + ny * w1 / 2], [bx - nx * w1 / 2, by - ny * w1 / 2], [ax - nx * w0 / 2, ay - ny * w0 / 2]];
    return this.poly(pts, m, { n: { line: true, ax: (ax + bx) / 2, ay: (ay + by) / 2, nx, ny, hw: Math.max(w0, w1) / 2 + 0.3 }, ...o });
  }
  // Raise the light level of already-painted pixels of the given groups (glossy streaks on hair).
  lift(test, groups, to = 4) {
    for (let y = 0; y < FRAME_H; y++) for (let x = 0; x < FRAME_W; x++) {
      const i = y * FRAME_W + x;
      if (this.m[i] >= 0 && groups.includes(this.g[i]) && this.l[i] < 5 && test((x + 0.5) / RES, syInv((y + 0.5 - this.oy) / RES))) this.l[i] = Math.min(to, this.l[i] + 1);
    }
  }
  // A one-fine-pixel line that nudges the light level of what it crosses: d < 0 draws a fold or strand
  // shadow, d > 0 a glint. Only touches the given groups, never ink.
  crease(ax, ay, bx, by, groups, d = -1) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * RES * 1.5));
    let last = -1;
    for (let k = 0; k <= n; k++) {
      const i = this.idx(Math.floor((ax + (bx - ax) * k / n) * RES), Math.floor(sy(ay + (by - ay) * k / n) * RES) + this.oy);
      if (i < 0 || i === last || this.m[i] < 0 || this.l[i] > 4 || !groups.includes(this.g[i])) continue;
      last = i; this.l[i] = Math.max(0, Math.min(4, this.l[i] + d));
    }
  }
  // Hand-pixel finish: every form gets a thin lit edge where it faces the light (top-left) and a thin core
  // shadow on the far side, which is what makes flat cel bands read as rounded, layered shapes.
  rim() {
    const src = Int8Array.from(this.l), fam = (g) => (HAIRG.includes(g) ? GR.hair : g === GR.hand ? GR.arm : g);
    const edge = (x, y, f) => { const j = this.idx(x, y); return j < 0 || this.m[j] < 0 || src[j] > 4 || (this.g[j] !== GR.feat && fam(this.g[j]) !== f); };
    for (let y = 0; y < FRAME_H; y++) for (let x = 0; x < FRAME_W; x++) {
      const i = y * FRAME_W + x, g = this.g[i];
      if (this.m[i] < 0 || src[i] > 4 || g === GR.feat || g === GR.farleg || g === GR.fararm) continue;
      const f = fam(g), lit = edge(x - 1, y, f) || edge(x, y - 1, f), dark = edge(x + 1, y, f) || edge(x, y + 1, f);
      if (dark && !lit) this.l[i] = Math.max(0, src[i] - 1);
      else if (lit && !dark && g !== GR.face && g !== GR.skin) this.l[i] = Math.min(4, src[i] + 1);
    }
  }
  toBuffer() {
    const buf = new PixelBuffer(FRAME_W, FRAME_H);
    for (let y = 0; y < FRAME_H; y++) for (let x = 0; x < FRAME_W; x++) {
      const i = y * FRAME_W + x, m = this.m[i];
      if (m >= 0) { buf.set(x, y, this.ramps[m][this.l[i]] || this.ramps[m][5]); continue; }
      // Outer silhouette. Sel-out: the line takes its colour from the material it wraps, and where it runs
      // along a lit top-left edge it relaxes to the lighter ink so highlights are not boxed in.
      for (const [dx, dy] of N4) {
        const j = this.idx(x + dx, y + dy); if (j < 0 || this.m[j] < 0) continue;
        const r = this.ramps[this.m[j]], lit = (dx === 1 || dy === 1) && this.l[j] >= 3 && this.l[j] <= 4;
        buf.set(x, y, (lit && r[6]) || r[5]); break;
      }
    }
    return buf;
  }
}

// ---------------------------------------------------------------- look → materials
function normLook(look) {
  const L = { ...DEFAULT_LOOK, ...look };
  if (!look?.gear) L.gear = [];
  if (look && !('acc' in look)) L.acc = null;
  return L;
}
function gearMap(L) {
  const g = new Map();
  for (const k of [L.acc, L.extra]) if (k) g.set(k, L.accColor);
  for (const e of L.gear || []) { const [k, c] = Array.isArray(e) ? e : [e, L.accColor]; g.set(k, c); }
  return g;
}
function materials(P, L, gear) {
  const M = {
    skin: P.mat(skinRamp(L.skin)), hair: P.mat(L.hair), eye: P.mat(L.eyes), white: P.mat(WHITE),
    lash: P.mat(mix(L.eyes, '#140a18', 0.8)), mouth: P.mat(mix(L.skin, '#5a1828', 0.55)), blush: P.mat(skinRamp(mix(L.skin, '#ff5a6a', 0.3))),
    cloth: P.mat(L.outfit), trim: P.mat(L.accent), inner: P.mat(L.inner || mix(L.accent, '#f2ead8', 0.7)),
    pants: P.mat(L.pants), boots: P.mat(L.boots), belt: P.mat(L.belt || '#5a3620'), gold: P.mat('#f2c250'),
    steel: P.mat('#c4cee2'), wood: P.mat('#7a4a2a'), glove: P.mat(L.gloves || skinRamp(L.skin)),
    brow: P.mat(mix(L.hair, '#1a1020', 0.35)),
  };
  M.gear = {}; for (const [k, c] of gear) M.gear[k] = P.mat(c);
  return M;
}

// ---------------------------------------------------------------- hair
// Each style is assembled from parts so it renders consistently from the front, back and side.
const CROWN = {
  spiky: {
    f: [[-122, 4, 15, -5], [-90, 4.6, 15, 1], [-58, 4, 15, 7], [166, 2.4, 14, 12], [14, 2.4, 14, -12], [-168, 3.4, 16, -12], [-12, 3.4, 16, 12], [-138, 5.2, 16, -8], [-42, 5, 16, 9], [-106, 6.2, 15, -3], [-74, 6, 15, 5]],
    s: [[-118, 4.2, 15, -2], [-86, 4.6, 15, 6], [-54, 4.4, 15, 12], [30, 3, 15, 14], [-166, 2.6, 15, -10], [-6, 4.6, 16, 18], [-134, 4.8, 15, -6], [-38, 5.6, 16, 16], [-102, 6, 15, 2], [-70, 6.2, 15, 10]],
  },
  tufts: {
    f: [[-162, 1.6, 16, -8], [-132, 2.2, 15, -4], [-104, 2.6, 14, 0], [-76, 2.6, 14, 4], [-48, 2.2, 15, 6], [-20, 1.6, 16, 8]],
    s: [[-150, 1.6, 15, -6], [-118, 2.4, 14, 0], [-86, 2.6, 14, 6], [-54, 2.4, 15, 10], [-22, 2.2, 15, 12], [10, 1.8, 15, 12]],
  },
  swept: {
    f: [[-164, 2.4, 14, 14], [-138, 5.4, 13, 26], [-112, 7, 13, 28], [-86, 7.2, 12, 26], [-60, 6, 13, 22], [-34, 4, 14, 16], [-8, 2.2, 14, 12]],
    s: [[-160, 3, 13, 18], [-130, 5.6, 12, 26], [-100, 6.8, 12, 30], [-70, 6.6, 12, 30], [-40, 5.8, 13, 28], [-10, 4.4, 13, 22], [18, 3, 13, 16]],
  },
};
const STYLE = {
  spiky: { crown: 'spiky', bangs: 'pointy', sides: 'short' },
  short: { crown: 'tufts', bangs: 'pointy', sides: 'short' },
  swept: { crown: 'swept', bangs: 'swept', sides: 'short' },
  wild: { crown: 'spiky', bangs: 'pointy', sides: 'short', back: 'wild' },
  long: { crown: null, bangs: 'straight', sides: 'long', back: 'long' },
  ponytail: { crown: 'tufts', bangs: 'pointy', sides: 'short', tail: true },
  bob: { crown: null, bangs: 'straight', sides: 'chin', back: 'chin' },
  buns: { crown: null, bangs: 'pointy', sides: 'chin', buns: true },
  topknot: { crown: null, bangs: 'pointy', sides: 'short', knot: true },
  bald: { none: true },
};

const BANGS = {
  front: {
    pointy: [[[18.2, 8.2], [21.8, 8.2], [20.2, 11.8]], [[12.8, 8.4], [16.6, 8.4], [13.6, 14]], [[23.4, 8.4], [27.2, 8.4], [26.4, 14]], [[15.2, 8.4], [19.6, 8.4], [17, 13.6]], [[20.4, 8.4], [24.8, 8.4], [23, 13.6]]],
    straight: [[[13.4, 8], [17.4, 8], [17, 12.6], [14, 12.4]], [[16.6, 8], [20.4, 8], [20.2, 12.8], [17, 12.8]], [[19.6, 8], [23.4, 8], [23, 12.8], [19.8, 12.8]], [[22.6, 8], [26.6, 8], [26, 12.4], [23, 12.6]]],
    swept: [[[13.4, 8.2], [19.4, 8], [14, 12.6]], [[23.4, 8.2], [27, 8.4], [26.4, 13]]],
  },
  side: {
    pointy: [[[13, 8.6], [17, 8.6], [13, 14]], [[15.6, 8.6], [19.4, 9], [16.2, 13.6]]],
    straight: [[[13.2, 8.2], [18, 8.2], [17.6, 12.6], [13.4, 12.6]]],
    swept: [[[13.4, 8.4], [18.6, 8.4], [12.4, 10.8]]],
  },
};
const SIDES = {
  front: {
    short: [[12.4, 10.5], [15.2, 10.5], [15, 17.2], [14.2, 19.2], [12.8, 16]],
    chin: [[11.6, 10], [15.4, 10], [15.6, 20.8], [14, 21.8], [11.6, 21], [11.2, 15]],
    long: [[11.6, 10], [15.3, 10], [15.8, 26], [14.4, 30], [12.2, 28.5], [11.4, 18]],
  },
  side: {
    short: [[19.2, 10.2], [21.6, 10.2], [20.8, 17.4], [19.6, 16.6]],
    chin: [[17.6, 10], [21, 10], [20.6, 21.2], [18, 21]],
    long: [[17.8, 10], [21, 10], [21.6, 27], [19.4, 26]],
  },
};
const BACKMASS = {
  long: [[12, 12], [28, 12], [29.4, 31], [27, 33.6], [24.6, 32], [22, 34], [20, 32.6], [18, 34], [15.4, 32], [13, 33.6], [10.6, 31]],
  wild: [[11.6, 11], [28.4, 11], [31, 26], [28.4, 25], [29, 31], [26, 28.5], [24.5, 33], [22, 29], [20, 33], [18, 29], [15.5, 33], [14, 28.5], [11, 31], [11.6, 25], [9, 26]],
  chin: [[11.6, 11], [28.4, 11], [28.8, 19], [27.4, 22], [12.6, 22], [11.2, 19]],
};
const BACKMASS_SIDE = {
  long: [[19.4, 9], [26.6, 9.6], [28, 22], [28.6, 31], [26, 33], [24, 30.5], [21.6, 32.5], [20.6, 22]],
  wild: [[19.4, 9], [27, 9.6], [31, 20], [29, 20.5], [30.4, 28], [27.6, 26.5], [27, 33], [24.4, 29], [22, 32.4], [20.6, 22]],
  chin: [[18.6, 9.4], [27.8, 10], [28.6, 17], [27.4, 21.8], [20.4, 21.8], [19.4, 17]],
  short: [[24, 12], [28.2, 12], [27.4, 18.5], [25, 21.2], [22.6, 19]],
};

function hairKit(C, hx, hy) {
  const { P, M } = C;
  const base = { g: GR.hair, n: { cx: hx - 1.2, cy: hy - 4, rx: 10, ry: 10 }, max: 4, bias: 0.06 };
  const hatted = C.gear.has('hat');
  return {
    mass: (pts, o = {}) => P.poly(pts, M.hair, { ...base, ...o }),
    cap: (cx, cy, rx, ry, clip) => P.ell(cx, cy, rx, ry, M.hair, { ...base, clip, n: base.n }),
    lock: (pts, o = {}) => P.poly(pts, M.hair, { ...base, g: GR.bang, seam: true, ink: true, soft: [GR.face], skip: [...HAIRG, GR.hat, GR.gear], ...o }),
    spikes(cx, cy, r, list, mirror = false) {
      for (let [ang, len, half, bend] of list) {
        if (mirror) { ang = -180 - ang; bend = -bend; }
        const a = ((ang % 360) + 360) % 360;
        if (hatted && a > 200 && a < 340) continue; // a hat flattens the crown
        const a0 = (ang - half) * RAD, a1 = (ang + half) * RAD, at = (ang + bend) * RAD, am = ang * RAD;
        // Each spike is shaded across its own axis (lit flank / shadow flank) for a faceted, inked look.
        const n = { line: true, ax: cx + Math.cos(am) * r, ay: cy + Math.sin(am) * r, nx: -Math.sin(at), ny: Math.cos(at), hw: r * Math.sin(half * RAD) + 0.8 };
        P.poly([[cx, cy], [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r], [cx + Math.cos(at) * (r + len), cy + Math.sin(at) * (r + len)], [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r]],
          M.hair, { ...base, g: GR.spike, seam: true, n, bias: (Math.cos(am) * LX + Math.sin(am) * LY) * 0.4 + 0.08 });
      }
    },
  };
}

// Strand lines fanning out from the parting: shadows separate the locks, glints ride beside them.
function strands(C, px, py, dark, light = []) {
  for (const [x, y] of dark) C.P.crease(px + (x - px) * 0.22, py + (y - py) * 0.22, x, y, HAIRG);
  for (const [x, y] of light) C.P.crease(px + (x - px) * 0.3, py + (y - py) * 0.3, x, y, HAIRG, 1);
}
// Glossy highlight: a broken arc of lighter strands across the crown, the way hand-pixelled hair is lit.
function hairShine(C, cx, cy) {
  if (C.gear.has('hat')) return;
  C.P.lift((x, y) => {
    const d = Math.hypot((x - cx) / 1.12, y - cy);
    return d > 7.5 && d < 8.9 && y < cy - 4.6 && x > cx - 6.4 && x < cx + 4.4 && Math.floor(x - cx + 40) % 4 !== 2;
  }, HAIRG);
}

function hair(C, layer) {
  const { P, M, L, view, r } = C;
  const S = STYLE[L.hairStyle] || STYLE.short;
  if (S.none) return;
  const sway = r.sway * 0.8;
  if (view === 'front') {
    const k = hairKit(C, 20, 14.2);
    if (layer === 'behind') {
      if (S.back && S.back !== 'chin') k.mass(BACKMASS[S.back], { bias: -0.3 });
      if (S.tail) k.mass([[26, 8], [28.8, 9.6], [29.8, 15], [29.2 + sway, 21], [28.2 + sway, 23.6], [27.2, 17], [26.4, 12]], { bias: -0.1 });
      return;
    }
    if (S.crown) k.spikes(20, 10.6, 6.2, CROWN[S.crown].f);
    if (S.buns) { k.mass([[9.8, 6.6], [16.6, 6.6], [13.2, 3.4]], { lv: 2 }); P.ell(13.2, 6.4, 3.3, 3.1, M.hair, { g: GR.spike, n: { cx: 12, cy: 5, rx: 4, ry: 4 }, max: 4 }); P.ell(26.8, 6.4, 3.3, 3.1, M.hair, { g: GR.spike, n: { cx: 25.6, cy: 5, rx: 4, ry: 4 }, max: 4, seam: true }); }
    if (S.knot) { P.ell(20, 3.4, 3.1, 2.7, M.hair, { g: GR.spike, n: { cx: 19, cy: 2.4, rx: 3.6, ry: 3.6 }, max: 4 }); }
    k.cap(20, 12.2, 8, 7.4, (x, y) => y < (S.bangs === 'swept' ? 9.4 : 10.2) || Math.abs(x - 20) > 5.0);
    if (S.knot) P.rect(18, 5, 21, 5, M.trim, { g: GR.hair, lv: 3 });
    if (S.buns) { P.px(15.6, 8.2, M.trim, 3, GR.hair); P.px(24.4, 8.2, M.trim, 3, GR.hair); }
    const side = SIDES.front[S.sides];
    if (side) { k.lock(side, { seam: false }); k.lock(mir(side), { seam: false }); }
    for (const b of BANGS.front[S.bangs]) k.lock(b);
    strands(C, 20.5, 5.4, [[13.2, 11.8], [16.2, 9.8], [24.4, 9.6], [27.4, 12.2]], [[14.8, 10.2], [18.6, 9.2]]);
    hairShine(C, 20, 16.6);
  } else if (view === 'back') {
    const k = hairKit(C, 20, 14.2);
    if (layer === 'behind') return;
    if (S.back) k.mass(BACKMASS[S.back]);
    if (S.crown) k.spikes(20, 10.6, 6.2, CROWN[S.crown].f, true);
    if (S.buns) { P.ell(13.2, 6.4, 3.3, 3.1, M.hair, { g: GR.spike, n: { cx: 12, cy: 5, rx: 4, ry: 4 }, max: 4 }); P.ell(26.8, 6.4, 3.3, 3.1, M.hair, { g: GR.spike, n: { cx: 25.6, cy: 5, rx: 4, ry: 4 }, max: 4, seam: true }); }
    if (S.knot) P.ell(20, 3.4, 3.1, 2.7, M.hair, { g: GR.spike, n: { cx: 19, cy: 2.4, rx: 3.6, ry: 3.6 }, max: 4 });
    k.cap(20, 12.6, 8.1, 8.5);
    if (S.knot) P.rect(18, 5, 21, 5, M.trim, { g: GR.hair, lv: 3 });
    if (!S.back || S.back === 'chin') {
      if (S.back !== 'chin') for (const nl of [[[14.2, 16.5], [18.4, 16.5], [15.6, 22.4]], [[17.8, 16.5], [22.2, 16.5], [20, 23]], [[21.6, 16.5], [25.8, 16.5], [24.4, 22.4]]]) k.lock(nl, { ink: false });
    }
    strands(C, 20, 6.4, [[13.2, 17.6], [16.6, 20.4], [20.2, 21.2], [23.4, 20.4], [26.8, 17.6]], [[14.8, 18.4], [18.4, 20], [22, 20.6]]);
    strands(C, 20, 21, [[14.4, 33], [20, 33.5], [25.6, 33]], [[17.2, 33]]);
    hairShine(C, 20, 17);
    if (S.tail) {
      P.ell(20, 9.6, 1.9, 1.4, M.trim, { g: GR.hair, lv: 3 });
      k.lock([[17.6, 10.4], [22.4, 10.4], [23.6, 17], [22.6, 25], [20 - sway, 30.5], [17.6, 25], [16.4, 17]], { ink: true, skip: [...HAIRG] });
    }
  } else {
    const k = hairKit(C, 19.6, 14.2);
    if (layer === 'behind') {
      if (S.back && BACKMASS_SIDE[S.back] && S.back !== 'chin') k.mass(BACKMASS_SIDE[S.back], { bias: -0.2 });
      if (S.tail) k.mass([[24.6, 7.8], [27.6, 8.2], [31.2, 13.4], [32 + sway, 21], [30.4 + sway, 27], [29, 20], [26.4, 13.6]], { bias: -0.1 });
      return;
    }
    if (S.crown) k.spikes(21.4, 10.6, 6, CROWN[S.crown].s);
    if (S.buns) P.ell(24.6, 5.4, 3.2, 3, M.hair, { g: GR.spike, n: { cx: 23.4, cy: 4, rx: 4, ry: 4 }, max: 4 });
    if (S.knot) P.ell(22, 3.4, 3, 2.6, M.hair, { g: GR.spike, n: { cx: 21, cy: 2.4, rx: 3.6, ry: 3.6 }, max: 4 });
    k.cap(21, 12.3, 7.6, 7.5, (x, y) => y < 10 || x > 19.4);
    if (S.knot) P.rect(20, 5, 23, 5, M.trim, { g: GR.hair, lv: 3 });
    const back = BACKMASS_SIDE[S.back === 'chin' ? 'chin' : 'short'];
    k.mass(back);
    if (S.tail) P.ell(25.4, 9.2, 1.4, 1.8, M.trim, { g: GR.hair, lv: 3 });
    const side = SIDES.side[S.sides];
    if (side) k.lock(side, { seam: false });
    for (const b of BANGS.side[S.bangs]) k.lock(b);
    strands(C, 20.6, 5.4, [[27.8, 14.6], [25.6, 18.6], [22.6, 19.6], [15.4, 9.6]], [[24.2, 17.4], [18.2, 9.2]]);
    hairShine(C, 20.6, 16.6);
  }
}

// ---------------------------------------------------------------- face
// Chibi JRPG eyes: 2px wide and 3px tall under a lash line. A white glint sits top-left, the pupil is
// near-black, and the iris colour pools at the bottom, so even red or violet eyes read as eyes, not lamps.
// Eye templates on the fine grid. L lash, W white glint, P pupil, I iris, i lit iris.
const EYES = {
  round: ['LLLL', 'WWPL', 'WPPL', 'IPPL', 'iIIL', '.ii.'],
  soft: ['LLLL', 'WWPL', 'WPPL', 'IPPL', 'iIIL', '.ii.'],
  sharp: ['LLLL', 'WPPL', 'IPPL', '.iI.'],
  old: ['L..L', '.LL.'],
};
function eyes(C, xs, ey, sideView = false) {
  const { P, M, L } = C;
  const st = EYES[L.eyeStyle] ? L.eyeStyle : 'round', rows = EYES[st];
  const ink = { L: [M.lash, 2], W: [M.white, 3], P: [M.eye, 0], I: [M.eye, 2], i: [M.eye, 4] };
  const y0 = ey + (st === 'old' ? 2.5 : st === 'sharp' ? 1 : 0.5);
  xs.forEach((x, k) => {
    rows.forEach((row, r) => { for (let c = 0; c < row.length; c++) if (ink[row[c]]) P.dot(x + (c + 0.5) / RES, y0 + (r + 0.5) / RES, ink[row[c]][0], ink[row[c]][1]); });
    if (st === 'soft' || st === 'sharp') { // lash flick on the outer corner
      const o = sideView || k === 1 ? x + 2.25 : x - 0.25, o2 = sideView || k === 1 ? x + 2.75 : x - 0.75;
      P.dot(o, y0 + 0.25, M.lash, 2); if (st === 'soft') P.dot(o2, y0 - 0.25, M.lash, 2);
    }
  });
}

// Round chibi face: wide cheeks, short soft chin, no ears (the hair covers them), eyes low on the face.
function headFront(C) {
  const { P, M, L } = C;
  P.rect(18, 19, 21, 23, M.skin, { g: GR.skin, lv: 1 });
  const fo = { g: GR.face, n: { cx: 19, cy: 14, rx: 8.4, ry: 8 }, cyl: true, max: 3, bias: 0.02, ink: true, skip: [GR.face] };
  P.ell(20, 14.4, 6.6, 6.2, M.skin, fo);
  P.poly([[13.4, 14.6], [26.6, 14.6], [26.4, 17.6], [25.2, 19.8], [23, 21.2], [17, 21.2], [14.8, 19.8], [13.6, 17.6]], M.skin, fo);
  if (L.blush) for (const x of [14.75, 15.25, 15.75, 16.25, 23.75, 24.25, 24.75, 25.25]) P.dot(x, 18.25, M.blush, 2);
  eyes(C, [16, 22], 14);
  if (!C.gear.has('beard')) { P.dot(19.75, 19.25, M.mouth, 1); P.dot(20.25, 19.25, M.mouth, 1); }
  P.dot(20.25, 17.75, M.skin, 1, GR.face); // nose shadow
}
function brows(C, view) {
  const { P, M, L } = C;
  if (L.eyeStyle === 'sharp') {
    if (view === 'front') { P.px(15, 12, M.brow, 2); P.px(16, 12, M.brow, 2); P.px(17, 13, M.brow, 2); P.px(22, 13, M.brow, 2); P.px(23, 12, M.brow, 2); P.px(24, 12, M.brow, 2); }
    else { P.px(14, 12, M.brow, 2); P.px(15, 12, M.brow, 2); P.px(16, 12, M.brow, 2); }
  } else if (L.eyeStyle === 'old') {
    const c = M.hair;
    if (view === 'front') { for (const x of [15, 16, 17, 22, 23, 24]) P.px(x, 14, c, 3, GR.hair); }
    else for (const x of [13, 14, 15, 16]) P.px(x, 14, c, 3, GR.hair);
  }
}
function headSide(C) {
  const { P, M, L } = C;
  P.rect(19, 19, 21, 23, M.skin, { g: GR.skin, lv: 1 });
  const fo = { g: GR.face, n: { cx: 17, cy: 14, rx: 8, ry: 8 }, cyl: true, max: 3, bias: 0.02, ink: true, skip: [GR.face] };
  P.ell(19.6, 14.4, 6.2, 6.2, M.skin, fo);
  P.poly([[13.5, 14.6], [25.4, 14.6], [25, 18.6], [22, 20.8], [17.6, 21.2], [15, 20.4], [13.6, 18]], M.skin, fo);
  P.px(12, 17, M.skin, 2, GR.face);
  P.ell(22.2, 16.4, 1.2, 1.7, M.skin, { g: GR.face, lv: 1 }); P.px(22, 16, M.skin, 0);
  if (L.blush) for (const x of [15.25, 15.75, 16.25, 16.75]) P.dot(x, 18.25, M.blush, 2);
  eyes(C, [14], 14, true);
  if (!C.gear.has('beard')) { P.dot(13.75, 19.25, M.mouth, 1); P.dot(14.25, 19.25, M.mouth, 1); }
}
function headBack(C) {
  const { P, M } = C;
  P.rect(18, 20, 21, 23, M.skin, { g: GR.skin, lv: 1 });
  P.ell(20, 14.4, 6.4, 6.6, M.skin, { g: GR.face, n: { cx: 19.4, cy: 13.4, rx: 7.6, ry: 8.4 }, max: 3 });
}

// ---------------------------------------------------------------- body
function skirtPoly(C, view) {
  const { L, b } = C, w = b.w;
  const cut = L.cut;
  if (view === 'side') {
    if (cut === 'robe') return [[16, 31], [24, 31], [26.4, 48.6], [13.6, 48.6]];
    if (cut === 'dress') return [[16, 31], [24, 31], [27.6, 43], [13.4, 43]];
    if (cut === 'coat') return [[16.2, 31], [24, 31], [27.4, 43.6], [21, 43.6], [18, 38], [15.4, 38]];
    return [[16.2, 31.5], [23.8, 31.5], [25.4, 37], [14.8, 37]];
  }
  if (cut === 'robe') return [[20 - w - 0.5, 31], [20 + w + 0.5, 31], [20 + w + 4.2, 48.6], [20 - w - 4.2, 48.6]];
  if (cut === 'dress') return [[20 - w, 31], [20 + w, 31], [20 + w + 4.6, 42.6], [20 - w - 4.6, 42.6]];
  if (cut === 'coat' && view === 'back') return [[20 - w - 0.4, 31], [20 + w + 0.4, 31], [20 + w + 3.2, 43.6], [20 - w - 3.2, 43.6]];
  return [[20 - w, 31.5], [20 + w, 31.5], [20 + w + 1.8, 37], [20 - w - 1.8, 37]];
}
function skirt(C, view) {
  const { P, M, L, b } = C;
  const cut = L.cut;
  const mat = cut === 'apron' || cut === 'vest' || cut === 'armor' ? M.inner : M.cloth;
  const o = { g: GR.skirt, n: { cx: 19, cy: 30, rx: b.sh + 3, ry: 18 }, cyl: true, bias: 0.05 };
  const draw = (pts) => {
    P.poly(pts, M.trim, { ...o, ink: true, skip: [GR.skirt, GR.cloth] });
    const ys = pts.map((p) => p[1]), bot = Math.max(...ys);
    P.poly(pts, mat, { ...o, clip: (x, y) => y < bot - 1 });
  };
  if (cut === 'coat' && view === 'front') {
    const w = b.w;
    draw([[20 - w - 0.4, 31], [19.6, 31], [19.2, 43.2], [20 - w - 3.2, 43.6]]);
    draw(mir([[20 - w - 0.4, 31], [19.6, 31], [19.2, 43.2], [20 - w - 3.2, 43.6]]));
  } else draw(skirtPoly(C, view));
  if (cut === 'robe' && view === 'front') P.rect(19, 33, 20, 47, M.trim, { g: GR.skirt, n: { cx: 19, cy: 40, rx: 2, ry: 20 }, cyl: true });
  if (cut === 'armor' && view !== 'side') for (const x of [16, 20.4]) P.rect(x, 32, x + 3, 35, M.cloth, { g: GR.skirt, n: { cx: x + 1, cy: 32, rx: 3, ry: 4 }, max: 4, ink: true, skip: [GR.cloth] });
}

function legsFront(C) {
  const { P, M, r } = C;
  const liftL = r.step === 1 ? 2 : 0, liftR = r.step === -1 ? 2 : 0;
  // A planted, slightly open stance: the feet sit apart and the boots flare outward.
  [[15.2, 18.5, liftL, -1], [20.5, 23.8, liftR, 1]].forEach(([x0, x1, lift, s]) => {
    const cx = (x0 + x1 + 1) / 2, y0 = 43.4 - lift, y1 = 51 - lift;
    P.poly([[x0 + (s < 0 ? 0.6 : 0), 33], [x1 + 1 - (s > 0 ? 0.6 : 0), 33], [x1 + 1, 44 - lift], [x0, 44 - lift]], M.pants, { g: GR.leg, n: { cx, cy: 38, rx: 2.7, ry: 30 }, cyl: true, seam: true, ink: true, skip: [GR.leg, GR.skirt, GR.cloth] });
    P.crease(cx - 1.2, 38.6 - lift, cx + 0.6, 39.1 - lift, [GR.leg]);                       // knee fold
    const boot = s < 0 ? [[x0 - 0.5, y0], [x1 + 1.3, y0], [x1 + 1.1, y1], [x0 - 1.5, y1], [x0 - 1.5, y1 - 2]] : [[x0 - 0.3, y0], [x1 + 1.5, y0], [x1 + 2.5, y1 - 2], [x1 + 2.5, y1], [x0 - 0.1, y1]];
    P.poly(boot, M.boots, { g: GR.boot, n: { cx: cx - 0.4, cy: y0 + 2, rx: 3.2, ry: 5 }, cyl: true, bias: 0.1, ink: true, skip: [GR.boot], seam: true });
    P.rect(x0 - 0.5, y0, x1 + 0.5, y0 + 0.6, M.boots, { g: GR.boot, lv: 3, ink: true, skip: [GR.boot, GR.leg] });  // turned-down cuff
    P.crease(x0 - 0.4, y0 + 1.8, x1 + 1.2, y0 + 1.8, [GR.boot]);
    P.crease(cx - 1, y1 - 3, cx + 1.4, y1 - 2.6, [GR.boot]);                                 // ankle crease
    P.crease(x0 - 1.5, y1 - 0.3, x1 + 2.5, y1 - 0.3, [GR.boot], -2);                          // sole
    P.crease(cx - 1.6, y1 - 1.6, cx - 0.4, y1 - 1.6, [GR.boot], 1);                           // toe glint
  });
}
function legsBack(C) { legsFront(C); }
function legsSide(C) {
  const { P, M, r } = C;
  let near = 19, far = 21, nl = 0, fl = 0;
  if (r.attack) { near = 15.4; far = 24.4; }
  else if (r.walk === 1) { near = 15.6; far = 24.4; fl = 1; }
  else if (r.walk === 2) { near = 19.4; far = 20.8; fl = 2.4; }
  else if (r.walk === 3) { near = 24.4; far = 15.6; nl = 1; }
  const leg = (fx, lift, back) => {
    const o = back ? { bias: -0.5, g: GR.farleg } : { g: GR.leg, ink: true, skip: [GR.leg, GR.boot] };
    P.limb(20, 33.4, fx + 0.6, 44.6 - lift, 4.4, 3.8, M.pants, { ...o, max: 3 });
    const y0 = 43.8 - lift, y1 = 51 - lift;
    P.poly([[fx - 1.6, y0], [fx + 2.2, y0], [fx + 2.4, y1], [fx - 3.8, y1], [fx - 4, y1 - 2], [fx - 1.8, y1 - 3.4]], M.boots,
      { g: back ? GR.farleg : GR.boot, n: { cx: fx - 1, cy: y0 + 1, rx: 4, ry: 6 }, bias: back ? -0.4 : 0.1, ink: !back, skip: [GR.boot, GR.leg] });
    P.rect(fx - 1.6, y0, fx + 1.8, y0, M.boots, { g: back ? GR.farleg : GR.boot, lv: back ? 2 : 3 });
    const bg = [back ? GR.farleg : GR.boot];
    P.crease(fx - 1.6, y0 + 1.8, fx + 2.2, y0 + 1.8, bg); P.crease(fx - 4, y1 - 0.3, fx + 2.4, y1 - 0.3, bg, -2); if (!back) P.crease(fx - 3.2, y1 - 1.8, fx - 2, y1 - 2.2, bg, 1);
  };
  leg(far, fl, true); leg(near, nl, false);
}

// Drape: thin fold lines that pull toward the belt and fall down hems, capes and long hair. Each line only
// marks the cloth it actually crosses, so short tunics take two or three and robes take the full run.
function folds(C, view) {
  const { P, L, b } = C, G = [GR.cloth, GR.skirt], K = [GR.cape];
  const plate = L.cut === 'armor';
  if (view === 'side') {
    if (!plate) { P.crease(16.8, 28, 18.6, 30.6, G); P.crease(22.8, 27.4, 21.8, 30.4, G); }
    P.crease(18, 33, 16.8, 48, G); P.crease(21.8, 33, 23.4, 48, G); P.crease(19.8, 33.6, 19.6, 47, G, 1);
    P.crease(25, 26, 27.6, 44, K); P.crease(23.4, 30, 24.6, 44, K, 1);
    return;
  }
  if (!plate) { P.crease(20 - b.w + 0.6, 27.4, 20 - b.w + 2.4, 30.6, G); P.crease(20 + b.w - 0.6, 27.4, 20 + b.w - 2.4, 30.6, G); P.crease(17.6, 24.6, 18.6, 26.4, G, 1); }
  P.crease(17.4, 33, 15.6, 48, G); P.crease(22.8, 33, 24.6, 48, G); P.crease(18.8, 33.6, 17.8, 47, G, 1); P.crease(21, 34, 21.8, 46, G);
  P.crease(13.6, 26, 11.8, 45, K); P.crease(26.4, 26, 28.2, 45, K); P.crease(15, 27, 14, 44, K, 1);
}

function torsoPts(C, view) {
  const { b } = C, sh = b.sh, w = b.w;
  if (view === 'side') return [[15.6, 22.2], [24.4, 22.2], [24.8, 27], [23.8, 32.2], [16.4, 32.2], [15.4, 27]];
  return [[20 - sh, 22.2], [20 + sh, 22.2], [20 + sh - 0.4, 27], [20 + w, 32.2], [20 - w, 32.2], [20 - sh + 0.4, 27]];
}
function belt(C, view, y = 31) {
  const { P, M, b } = C;
  if (view === 'side') { P.rect(16, y, 23, y + 1, M.belt, { g: GR.cloth, n: { cx: 18, cy: y, rx: 6, ry: 2 }, cyl: true }); P.rect(16, y, 17, y + 1, M.gold, { g: GR.cloth, lv: 3 }); return; }
  P.rect(20 - b.w, y, 19 + b.w, y + 1, M.belt, { g: GR.cloth, n: { cx: 19, cy: y, rx: b.w + 1, ry: 2 }, cyl: true });
  if (view === 'front') { P.rect(19, y, 20, y + 1, M.gold, { g: GR.cloth, lv: 3 }); P.px(20, y + 1, M.gold, 1, GR.cloth); }
}

function torso(C, view) {
  const { P, M, L, b } = C;
  const cut = L.cut, sh = b.sh;
  const body = torsoPts(C, view);
  const tn = view === 'side' ? { cx: 19, cy: 25, rx: 6, ry: 14 } : { cx: 19.4, cy: 25, rx: sh + 1, ry: 14 };
  const shirt = cut === 'apron' || cut === 'vest' || cut === 'armor' ? M.inner : M.cloth;
  P.poly(body, shirt, { g: GR.cloth, n: tn, cyl: true, bias: 0.1, ink: true, skip: [GR.cloth, GR.skirt, GR.skin] });
  const front = view === 'front', side = view === 'side';
  if (cut === 'tunic' || cut === 'dress') {
    if (front) { P.poly([[17.2, 22.2], [22.8, 22.2], [20, 26.6]], M.trim, { g: GR.cloth, n: tn, max: 3 }); P.poly([[18.4, 22.2], [21.6, 22.2], [20, 24.8]], M.inner, { g: GR.cloth, lv: 2 }); }
    if (side) P.poly([[15.4, 22.2], [18.6, 22.2], [16, 25.4]], M.trim, { g: GR.cloth, lv: 3 });
    if (cut === 'tunic') belt(C, view);
    else P.rect(side ? 16 : 20 - b.w, 30, side ? 23 : 19 + b.w, 31, M.trim, { g: GR.cloth, n: tn, cyl: true });
  } else if (cut === 'coat') {
    if (front) {
      P.rect(20, 23, 20, 31, M.cloth, { g: GR.cloth, lv: 1 });
      for (const y of [25, 28]) { P.px(17, y, M.gold, 3); P.px(22, y, M.gold, 2); }
      belt(C, view);
    } else if (side) { for (const y of [25, 28]) P.px(16, y, M.gold, 3); belt(C, view); }
    else { P.rect(20, 24, 20, 31, M.cloth, { g: GR.cloth, lv: 1 }); belt(C, view); }
  } else if (cut === 'robe') {
    if (front) { P.limb(16.4, 22.2, 21.4, 29.6, 1.8, 1.8, M.trim, { g: GR.cloth, max: 3 }); P.limb(23.6, 22.2, 19.6, 27.6, 1.8, 1.8, M.trim, { g: GR.cloth, max: 3 }); }
    if (side) P.limb(15.6, 22.4, 17.6, 29, 1.8, 1.8, M.trim, { g: GR.cloth, max: 3 });
    P.rect(side ? 15.6 : 20 - b.w - 0.4, 29.6, side ? 23.6 : 19.4 + b.w, 31.8, M.trim, { g: GR.cloth, n: tn, cyl: true, bias: 0.1, ink: true, skip: [GR.cloth] });
    if (front) P.ell(22.6, 32.6, 1.4, 1.2, M.trim, { g: GR.cloth, lv: 1 });
  } else if (cut === 'vest') {
    if (side) P.poly([[17, 22.2], [24.4, 22.2], [24.8, 27], [23.8, 32.2], [17.8, 32.2], [17.4, 27]], M.cloth, { g: GR.cloth, n: tn, cyl: true, ink: true, skip: [GR.cloth] });
    else if (front) {
      const l = [[20 - sh, 22.2], [18.8, 22.2], [19, 32.2], [20 - b.w, 32.2], [20 - sh + 0.4, 27]];
      P.poly(l, M.cloth, { g: GR.cloth, n: tn, cyl: true, max: 3 }); P.poly(mir(l), M.cloth, { g: GR.cloth, n: tn, cyl: true, max: 3, ink: true, skip: [GR.skin] });
      for (const y of [25, 28]) P.px(18, y, M.gold, 3);
    } else P.poly(body, M.cloth, { g: GR.cloth, n: tn, cyl: true });
    belt(C, view);
  } else if (cut === 'apron') {
    if (front) {
      P.poly([[16, 24.8], [24, 24.8], [24.8, 41.4], [15.2, 41.4]], M.cloth, { g: GR.gear, n: { cx: 19, cy: 30, rx: 6, ry: 16 }, cyl: true, ink: true, skip: [GR.gear] });
      P.limb(16.6, 25, 15.8, 22.2, 1.4, 1.4, M.cloth, { g: GR.gear, lv: 2 }); P.limb(23.4, 25, 24.2, 22.2, 1.4, 1.4, M.cloth, { g: GR.gear, lv: 1 });
      P.rect(18, 33, 21, 35, M.cloth, { g: GR.gear, lv: 1 }); P.rect(18, 33, 21, 33, M.cloth, { g: GR.gear, lv: 3 });
      P.rect(20 - b.w, 29, 19 + b.w, 29, M.belt, { g: GR.gear, lv: 1 });
    } else if (side) {
      P.poly([[15, 24.6], [18.4, 24.6], [17.6, 41], [14.4, 41]], M.cloth, { g: GR.gear, n: { cx: 16, cy: 30, rx: 3, ry: 16 }, ink: true, skip: [GR.gear] });
      P.limb(17.6, 24.8, 21.6, 22, 1.4, 1.4, M.cloth, { g: GR.gear, lv: 2 });
      P.rect(17, 29, 23, 29, M.belt, { g: GR.gear, lv: 1 });
    } else { P.limb(15.6, 22.4, 23.4, 30, 1.6, 1.6, M.cloth, { g: GR.gear, lv: 1 }); P.limb(24.4, 22.4, 16.6, 30, 1.6, 1.6, M.cloth, { g: GR.gear, lv: 2 }); P.rect(20 - b.w, 29, 19 + b.w, 30, M.cloth, { g: GR.gear, lv: 2 }); }
  } else if (cut === 'armor') {
    const plate = side ? [[15.2, 22.6], [23.6, 22.6], [24, 30], [16.4, 31.2], [14.8, 27]] : [[20 - sh + 0.4, 22.8], [20 + sh - 0.4, 22.8], [20 + sh - 0.6, 29.4], [20, 32.6], [20 - sh + 0.6, 29.4]];
    P.poly(plate, M.cloth, { g: GR.cloth, n: { cx: side ? 17.6 : 18.4, cy: 24.6, rx: 7, ry: 8 }, max: 4, bias: 0.1, ink: true, skip: [GR.cloth] });
    if (front) { for (let y = 24; y <= 30; y++) P.px(19, y, M.cloth, y < 27 ? 4 : 3); P.poly([[17.4, 22.8], [22.6, 22.8], [20, 25]], M.trim, { g: GR.cloth, lv: 3 }); }
    belt(C, view, 32);
  }
}

function sleeveMat(C) { const c = C.L.cut; return c === 'apron' ? C.M.skin : c === 'vest' || c === 'armor' ? C.M.inner : C.M.cloth; }
function pauldron(C, x, y, s) {
  const { P, M } = C;
  P.ell(x, y, 3.4, 2.6, M.trim, { g: GR.gear, n: { cx: x - 1, cy: y - 1, rx: 3.6, ry: 3 }, max: 4, ink: true, skip: [GR.gear] });
}
function armsFront(C, view) {
  const { P, M, L, b, r } = C;
  const sleeve = sleeveMat(C);
  for (const s of [-1, 1]) {
    if (r.attack && s === 1) { if (L.cut === 'armor') pauldron(C, 20 + s * (b.sh - 0.6), 23.4, s); continue; } // sword arm is drawn later
    const sw = (s === -1 ? r.step : -r.step) * (view === 'back' ? -1 : 1);
    const sx = 20 + s * (b.sh + 0.2), hy = 32 + sw;
    const mat = L.cut === 'apron' ? M.inner : sleeve;
    if (L.cut === 'apron') { P.limb(sx, 23, sx + s * 0.4, 26.6, b.arm + 0.4, b.arm + 0.2, M.inner, { g: GR.arm, ink: true, skip: [GR.arm, GR.gear] }); P.limb(sx + s * 0.4, 26.2, sx + s * 0.5, hy - 1.2, b.arm, b.arm - 0.4, M.skin, { g: GR.arm, ink: true, skip: [GR.arm, GR.gear] }); }
    else {
      const ex = sx + s * 1.2, ey = 27.6 + sw * 0.4; // the elbow sits a little out from the body
      P.limb(sx, 23, ex, ey, b.arm, b.arm - 0.1, mat, { g: GR.arm, ink: true, skip: [GR.arm] });
      P.limb(ex, ey - 0.8, sx + s * 0.5, hy - 1.2, b.arm - 0.1, b.arm - 0.4, mat, { g: GR.arm, ink: true, skip: [GR.arm] });
      P.crease(ex - 1.4, ey - 0.4, ex + 1.4, ey, [GR.arm]);
      if (L.cut !== 'armor') P.limb(sx + s * 0.45, hy - 2.6, sx + s * 0.5, hy - 1.4, b.arm + 0.2, b.arm, M.trim, { g: GR.arm, max: 3 });
    }
    P.ell(sx + s * 0.5, hy, 1.8, 1.7, M.glove, { g: GR.hand, n: { cx: sx + s * 0.5 - 0.6, cy: hy - 0.6, rx: 2, ry: 2 }, ink: true, skip: [GR.hand, GR.arm] });
    if (L.cut === 'armor') pauldron(C, 20 + s * (b.sh - 0.6), 23.4, s);
    if (L.cut === 'coat' && view === 'front') P.ell(20 + s * (b.sh - 0.8), 22.8, 2.6, 1.3, M.trim, { g: GR.gear, n: { cx: 20 + s * (b.sh - 1.6), cy: 22, rx: 3, ry: 2 }, max: 4 });
  }
}
function handSide(C) {
  const { r } = C;
  if (r.attack) return null;
  return r.walk === 1 ? [[23.4, 30.6], [16, 30.4]] : r.walk === 3 ? [[16, 30.4], [23.4, 30.6]] : [[19.8, 31.4], [20.6, 31]];
}
function armSide(C, near) {
  const { P, M, L, b } = C;
  const hs = handSide(C); if (!hs) return;
  const [hx, hy] = near ? hs[0] : hs[1];
  const o = near ? { g: GR.arm, ink: true, skip: [GR.arm, GR.hand] } : { g: GR.fararm, bias: -0.5 };
  const sleeve = sleeveMat(C);
  if (L.cut === 'apron') { P.limb(20.2, 23.4, (20.2 + hx) / 2, (23.4 + hy) / 2 - 0.6, b.arm + 0.2, b.arm, M.inner, o); P.limb((20.2 + hx) / 2, (23.4 + hy) / 2 - 1, hx, hy - 1, b.arm, b.arm - 0.4, M.skin, o); }
  else {
    P.limb(20.2, 23.4, hx, hy - 1, b.arm, b.arm - 0.4, sleeve, o);
    if (L.cut !== 'armor') P.limb(hx + (20.2 - hx) * 0.18, hy - 2.4, hx, hy - 1.2, b.arm + 0.2, b.arm, M.trim, { ...o, max: 3, ink: false });
  }
  P.ell(hx, hy, 1.8, 1.7, M.glove, { ...o, g: near ? GR.hand : GR.fararm, n: { cx: hx - 0.6, cy: hy - 0.6, rx: 2, ry: 2 } });
  if (near && L.cut === 'armor') pauldron(C, 20.6, 23.2, -1);
  if (near && L.cut === 'coat') P.ell(20.2, 22.8, 3, 1.3, M.trim, { g: GR.gear, n: { cx: 19.4, cy: 22, rx: 3, ry: 2 }, max: 4 });
}

// ---------------------------------------------------------------- gear
function cape(C, view, layer) {
  const { P, M, gear, r } = C; if (!gear.has('cape')) return;
  const m = M.gear.cape, f = r.step ? 1 : r.sway * 0.7;
  const h = r.step ? 0 : r.sway * 0.7; // hem drift while breathing
  if (view === 'front' && layer === 'behind') P.poly([[12.6, 22], [27.4, 22], [30 + h, 45.6], [26 + h, 44.8], [20 + h, 45.6], [14 + h, 44.8], [10 + h, 45.6]], m, { g: GR.cape, n: { cx: 18, cy: 30, rx: 11, ry: 20 }, cyl: true, bias: -0.35 });
  if (view === 'front' && layer === 'over') { P.ell(15.8, 22.8, 1.2, 1.1, M.gold, { g: GR.gear, lv: 3, ink: true, skip: [GR.gear] }); P.ell(24.2, 22.8, 1.2, 1.1, M.gold, { g: GR.gear, lv: 2, ink: true, skip: [GR.gear] }); }
  if (view === 'back' && layer === 'over') {
    P.poly([[13.4, 21.2], [26.6, 21.2], [28.6, 30], [30 - h, 46], [26.6 - h, 45], [23.4 - h, 46.4], [20 - h, 45.2], [16.6 - h, 46.4], [13.4 - h, 45], [10 - h, 46], [11.4, 30]], m, { g: GR.cape, n: { cx: 18, cy: 30, rx: 11, ry: 20 }, cyl: true, ink: true, skip: [GR.cape] });
    P.limb(16.6, 26, 15.6, 45, 0.9, 0.9, m, { g: GR.cape, lv: 1 }); P.limb(23.4, 26, 24.6, 45, 0.9, 0.9, m, { g: GR.cape, lv: 0 });
    P.poly([[13.6, 20.8], [26.4, 20.8], [26.6, 23], [13.4, 23]], m, { g: GR.cape, n: { cx: 18, cy: 21, rx: 8, ry: 3 }, max: 4, bias: 0.2 });
  }
  if (view === 'side' && layer === 'behind') P.poly([[20.6, 21.6], [25, 22], [29.4 + f, 36], [30 + f, 45.6], [26, 45.6], [22.4, 44.6], [20.4, 30]], m, { g: GR.cape, n: { cx: 22, cy: 30, rx: 8, ry: 18 }, bias: -0.2 });
}
function scarf(C, view) {
  const { P, M, gear, r } = C; if (!gear.has('scarf')) return;
  const m = M.gear.scarf, o = { g: GR.gear, n: { cx: 18.6, cy: 21.4, rx: 6, ry: 4 }, max: 3, ink: true, skip: [GR.gear] };
  const sway = r.sway * 0.7;
  if (view === 'front') {
    P.poly([[22.4, 23.6], [25, 23.6], [25.8 + sway, 31], [23 + sway, 31.6]], m, { ...o, n: { cx: 23, cy: 26, rx: 3, ry: 8 } });
    P.poly([[15.2, 20.6], [24.8, 20.6], [25.4, 24.2], [14.6, 24.2]], m, o);
    P.ell(23.6, 24.4, 1.6, 1.3, m, { ...o, lv: 1 });
    P.crease(15.6, 22.2, 24.4, 22.7, [GR.gear]); P.crease(23.6, 26, 24.6 + sway, 30.4, [GR.gear]);
  } else if (view === 'back') {
    P.poly([[15, 20.6], [25, 20.6], [25.4, 24], [14.6, 24]], m, o);
    P.poly([[17, 23.6], [19.6, 23.6], [19.4 - sway, 32], [16.6 - sway, 31.4]], m, { ...o, n: { cx: 17, cy: 26, rx: 3, ry: 8 } });
    P.poly([[20.4, 23.6], [23, 23.6], [23.6 - sway, 30.4], [20.8 - sway, 31]], m, { ...o, n: { cx: 21, cy: 26, rx: 3, ry: 8 }, seam: true });
  } else {
    const f = r.walk === 0 ? 0 : r.walk === 2 ? 2 : 1.2, d = f ? 0 : sway;
    P.poly([[21.4, 21.6], [23.6, 21.6], [28.4 + f + d, 24.6 + (f ? 0 : 3)], [27.6 + f + d, 27.6 + (f ? 0 : 2.4)], [21.8, 25]], m, { ...o, n: { cx: 24, cy: 24, rx: 5, ry: 4 } });
    P.poly([[15.4, 20.6], [23.2, 20.6], [23.6, 24.2], [15, 24.2]], m, o);
  }
}
// Traveler's mantle: a half-cloak pinned over the left shoulder. It breaks the symmetry of the silhouette,
// and its hem drifts with `sway`.
function mantle(C, view) {
  const { P, M, gear, r } = C; if (!gear.has('mantle')) return;
  const m = M.gear.mantle, s = r.sway * 0.7;
  const o = { g: GR.cape, max: 4, bias: 0.08, ink: true, skip: [GR.cape] };
  const drape = (pts, n, hem) => {
    P.poly(pts, m, { ...o, n });
    for (let i = 0; i < hem.length - 1; i++) P.limb(hem[i][0], hem[i][1] - 0.5, hem[i + 1][0], hem[i + 1][1] - 0.5, 1.1, 1.1, M.trim, { g: GR.cape, lv: 3 });
  };
  if (view === 'side') {
    const hem = [[25.6 + s, 29.4], [23.6 + s, 28.2], [21.4 + s, 30.4], [19.2, 28.4], [17, 29.8]];
    drape([[15.8, 21.4], [24.6, 21.4], [26, 26], ...hem, [15.6, 26.4]], { cx: 19.4, cy: 24, rx: 6.4, ry: 7 }, hem);
    return;
  }
  const flip = view === 'back', k = flip ? -s : s;
  const X = (pts) => (flip ? mir(pts) : pts);
  const hem = [[29.8 + k, 28.6], [27.6 + k, 30.6], [25.4 + k, 29], [23.4, 31.2], [21.6, 28.6]];
  drape(X([[18.4, 21.4], [26.8, 21.4], [29.4, 25], ...hem, [19.6, 24.4]]), { cx: flip ? 16.6 : 22.6, cy: 24, rx: 6.6, ry: 7.4 }, X(hem));
  if (!flip) P.ell(19.8, 23.2, 1.3, 1.2, M.gold, { g: GR.gear, lv: 3, ink: true, skip: [GR.gear, GR.cape] });
}
// Traveler's satchel: a strap across the chest and a bag on the hip that swings a little with each step.
function satchel(C, view) {
  const { P, M, gear, r } = C; if (!gear.has('satchel')) return;
  const m = M.gear.satchel, s = r.sway * 0.6;
  const strap = (ax, bx) => P.limb(ax, 22.4, bx, 31.6, 1.5, 1.5, M.belt, { g: GR.gear, max: 3 });
  const bag = (x, y) => {
    P.rect(x, y, x + 5, y + 5, m, { g: GR.gear, n: { cx: x + 2, cy: y + 1.4, rx: 4.2, ry: 4.4 }, max: 3, ink: true, skip: [GR.gear] });
    P.rect(x, y, x + 5, y + 1, m, { g: GR.gear, lv: 3 });      // the flap catches the light
    P.rect(x, y + 2, x + 5, y + 2, m, { g: GR.gear, lv: 0 });  // shadow under the flap
    P.px(x + 3, y + 2, M.gold, 3, GR.gear); P.px(x + 3, y + 3, M.gold, 1, GR.gear);
  };
  if (view === 'front') { strap(25, 15); bag(10.4 + s, 32); }
  else if (view === 'back') { strap(15, 25); bag(23.6 - s, 32); }
  else { strap(22.8, 17.2); bag(16.2 + s, 32); }
}
function shield(C, view, layer) {
  const { P, M, gear } = C; if (!gear.has('shield')) return;
  const m = M.gear.shield;
  if (view === 'front' && layer === 'behind') P.ell(25.4, 27, 5.4, 6, M.trim, { g: GR.gear, n: { cx: 24, cy: 25, rx: 6, ry: 6 }, max: 4, bias: -0.2 });
  if (view === 'back' && layer === 'over') {
    P.ell(20, 29, 6.3, 6.8, M.trim, { g: GR.gear, n: { cx: 18.6, cy: 27.6, rx: 7, ry: 7 }, max: 4, ink: true, skip: [GR.gear] });
    P.ell(20, 29, 5, 5.5, m, { g: GR.gear, n: { cx: 18.6, cy: 27.6, rx: 6, ry: 6 }, max: 3 });
    P.poly([[20, 24.6], [22.6, 29], [20, 33.4], [17.4, 29]], M.trim, { g: GR.gear, n: { cx: 19, cy: 28, rx: 3, ry: 4 }, max: 4 });
    P.ell(20, 29, 1.2, 1.2, M.gold, { g: GR.gear, lv: 4 });
  }
  if (view === 'side' && layer === 'behind') { P.ell(26, 28.4, 3, 6.6, M.trim, { g: GR.gear, n: { cx: 25, cy: 27, rx: 3, ry: 7 }, max: 4 }); P.ell(26.6, 28.4, 1.8, 5.4, m, { g: GR.gear, n: { cx: 26, cy: 27, rx: 3, ry: 7 } }); }
}
function pack(C, view, layer) {
  const { P, M, gear } = C; if (!gear.has('pack')) return;
  const m = M.gear.pack;
  if (view === 'front' && layer === 'over') { P.limb(16.4, 22.4, 16.8, 30, 1.4, 1.4, M.belt, { g: GR.gear, lv: 2 }); P.limb(23.6, 22.4, 23.2, 30, 1.4, 1.4, M.belt, { g: GR.gear, lv: 1 }); }
  if (view === 'back' && layer === 'over') {
    P.rect(15, 24, 24, 33, m, { g: GR.gear, n: { cx: 18.6, cy: 27, rx: 6, ry: 6 }, ink: true, skip: [GR.gear] });
    P.rect(15, 24, 24, 26, m, { g: GR.gear, n: { cx: 18.6, cy: 24, rx: 6, ry: 3 }, max: 4, bias: 0.3 });
    P.rect(19, 26, 20, 27, M.gold, { g: GR.gear, lv: 3 });
  }
  if (view === 'side' && layer === 'behind') { P.poly([[23.4, 24], [28.2, 24.6], [28.6, 33.4], [23.4, 33.4]], m, { g: GR.gear, n: { cx: 25, cy: 27, rx: 4, ry: 6 } }); P.poly([[23.4, 24], [28.2, 24.6], [28.4, 27], [23.4, 27]], m, { g: GR.gear, lv: 3 }); }
}
function beard(C, view) {
  const { P, M, gear } = C;
  const side = view === 'side';
  if (gear.has('beard') && view !== 'back') {
    const m = M.hair, o = { g: GR.gear, n: { cx: 18.6, cy: 18, rx: 7, ry: 8 }, max: 3, ink: true, skip: [GR.gear, ...HAIRG] };
    if (side) {
      P.poly([[13.2, 18.4], [18.4, 17.6], [21.6, 15.6], [22.4, 19.6], [19.6, 24.6], [15.6, 26], [13, 22.6]], m, o);
      P.poly([[12.6, 18.6], [16.4, 18.2], [16.2, 20], [12.4, 20.2]], m, { ...o, lv: 3 }); P.px(13, 21, M.mouth, 0);
    } else {
      P.poly([[14.2, 17.4], [16, 19.2], [24, 19.2], [25.8, 17.4], [25.6, 20.2], [23.4, 24.8], [20, 26.8], [16.6, 24.8], [14.4, 20.2]], m, o);
      P.poly([[16.6, 19.2], [23.4, 19.2], [24.4, 21], [20, 20.4], [15.6, 21]], m, { ...o, lv: 3, ink: false });
      P.px(19, 21, M.mouth, 0); P.px(20, 21, M.mouth, 0);
    }
  }
}
function headGear(C, view) {
  const { P, M, gear } = C;
  const side = view === 'side';
  const dx = side ? 0.6 : 0;
  if (gear.has('headband')) {
    const m = M.gear.headband, o = { g: GR.hat, n: { cx: 18, cy: 8, rx: 9, ry: 3 }, max: 3, ink: true, skip: [GR.hat] };
    if (side) { P.poly([[25.6, 8.8], [30.4, 11.6], [29.8, 13.8], [25.4, 11]], m, { ...o, n: { cx: 27, cy: 10, rx: 4, ry: 3 } }); P.poly([[12.8, 8.6], [27.6, 8.6], [27.6, 10.8], [12.8, 10.8]], m, o); }
    else P.poly([[11.8, 8.6], [28.2, 8.6], [28.2, 10.8], [11.8, 10.8]], m, o);
    if (view === 'back') { P.poly([[18.6, 10], [21.4, 10], [23 + C.r.sway * 0.6, 16.4], [20.6, 16.8]], m, { ...o, n: { cx: 20, cy: 12, rx: 3, ry: 5 } }); }
  }
  if (gear.has('circlet')) {
    const m = M.gear.circlet;
    if (side) { P.rect(13, 9, 21, 9, M.gold, { g: GR.hat, n: { cx: 15, cy: 8, rx: 6, ry: 2 }, max: 4, ink: true, skip: [GR.hat] }); P.px(14, 9, m, 4, GR.hat); }
    else if (view === 'front') { P.rect(13, 9, 26, 9, M.gold, { g: GR.hat, n: { cx: 18, cy: 8, rx: 8, ry: 2 }, max: 4, ink: true, skip: [GR.hat] }); P.ell(20, 9.4, 1.3, 1.5, m, { g: GR.hat, n: { cx: 19.4, cy: 8.8, rx: 1.4, ry: 1.4 }, max: 4, ink: true, skip: [GR.hat] }); }
  }
  if (gear.has('flower') && view !== 'back') {
    const m = M.gear.flower, x = side ? 22 : 26, y = 8.2;
    for (const [ddx, ddy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) P.px(x + ddx, y + ddy, m, ddy < 0 ? 4 : 3, GR.hat);
    P.px(x, y, M.gold, 3, GR.hat);
  }
  if (gear.has('hat')) {
    const m = M.gear.hat, o = { g: GR.hat, n: { cx: 18 + dx, cy: 2, rx: 11, ry: 8 }, max: 4, ink: true, skip: [GR.hat] };
    const cx = 20 + dx;
    P.poly([[cx - 4.6, 7.6], [cx + 4.6, 7.6], [cx + 3.6, 1.2], [cx + 1.5, 0.2], [cx - 1.5, 0.2], [cx - 3.6, 1.2]], m, o);
    P.rect(Math.round(cx - 4.6), 5.6, Math.round(cx + 3.6), 6.8, M.trim, { g: GR.hat, n: o.n, max: 3 });
    P.ell(cx, 8.4, 11, side ? 1.7 : 2.3, m, { ...o, bias: -0.1 });
  }
}
function swordAt(C, x, y, ang, len) {
  const { P, M } = C;
  const a = ang * RAD, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
  P.limb(x - dx * 2.6, y - dy * 2.6, x + dx * 0.4, y + dy * 0.4, 1.6, 1.6, M.wood, { g: GR.weapon });
  P.limb(x + dx * 1.4, y + dy * 1.4, x + dx * len, y + dy * len, 2.6, 1.3, M.steel, { g: GR.weapon, min: 2, max: 4, bias: 0.35, ink: true, skip: [GR.weapon] });
  P.limb(x + dx * 1 - nx * 2.6, y + dy * 1 - ny * 2.6, x + dx * 1 + nx * 2.6, y + dy * 1 + ny * 2.6, 1.6, 1.6, M.gold, { g: GR.weapon, min: 2, max: 4, ink: true, skip: [GR.weapon] });
}
function attackArm(C, view) {
  const { P, M, L, b } = C;
  const sleeve = L.cut === 'apron' ? M.skin : sleeveMat(C);
  let sh, hand, ang, len;
  if (view === 'front') { sh = [20 + b.sh + 0.2, 23]; hand = [29.4, 30.6]; ang = 66; len = 14; }
  else if (view === 'back') { sh = [20 + b.sh, 23.4]; hand = [28.4, 15.2]; ang = -80; len = 15; }
  else { sh = [19.6, 23.6]; hand = [12.8, 26.4]; ang = 183; len = 12.4; }
  if (L.weapon !== undefined) {
    const grip = attackGrip('generated', C.row, C.frame);
    hand = [grip.x / RES, syInv(grip.y / RES - OY)];
    if (view !== 'side' && grip.x < 40) sh[0] = 40 - sh[0];
  } else if (view === 'back') swordAt(C, hand[0], hand[1], ang, len);
  P.limb(sh[0], sh[1], hand[0], hand[1], b.arm, b.arm - 0.4, sleeve, { g: GR.arm, ink: true, skip: [GR.arm, GR.weapon] });
  if (L.weapon === undefined && view !== 'back') swordAt(C, hand[0], hand[1], ang, len);
  P.ell(hand[0], hand[1], 1.9, 1.8, M.glove, { g: GR.hand, n: { cx: hand[0] - 0.6, cy: hand[1] - 0.6, rx: 2, ry: 2 }, ink: true, skip: [GR.hand, GR.arm] });
  if (L.cut === 'armor' && view === 'side') pauldron(C, 20.6, 23.4, 1);
}

// ---------------------------------------------------------------- frames
// `sway` drives everything loose (scarf tails, capes, ponytails, satchels). It follows the stride while
// walking; standing still, the idle frames breathe: the upper body sinks 1px on the two middle beats and
// cloth and hair drift one way, settle, then drift back.
function pose(frame) {
  const attack = frame === ATTACK || frame >= BASE_COLS, idle = frame > 4 && frame < BASE_COLS ? frame - 4 : 0, walk = attack || idle ? 0 : frame;
  const step = walk === 1 ? 1 : walk === 3 ? -1 : 0;
  return { attack, walk, step, idle, sway: step || [0, 1, 0, -1][idle], bob: step ? RES : idle === 1 || idle === 2 ? 1 : 0 }; // bob is in fine pixels
}

function drawFrame(look, dir, frame) {
  const L = normLook(look);
  const P = new Painter();
  const gear = gearMap(L);
  const M = materials(P, L, gear);
  const view = dir === 'down' ? 'front' : dir === 'up' ? 'back' : 'side';
  const r = pose(frame);
  const row = dir === 'down' ? 0 : dir === 'up' ? 1 : 2;
  const C = { P, M, L, r, row, frame, b: BUILDS[L.build] || BUILDS.normal, view, gear };
  const up = () => { P.oy = OY * RES + r.bob; }, down = () => { P.oy = OY * RES; };
  if (view === 'front') {
    up(); cape(C, view, 'behind'); hair(C, 'behind'); shield(C, view, 'behind');
    down(); legsFront(C); up();
    folds(C, view); skirt(C, view); torso(C, view); folds(C, view); satchel(C, view); armsFront(C, view);
    cape(C, view, 'over'); pack(C, view, 'over'); mantle(C, view);
    headFront(C); beard(C, view); hair(C, 'front'); brows(C, view); scarf(C, view); headGear(C, view);
    if (r.attack) attackArm(C, view);
  } else if (view === 'back') {
    up(); if (r.attack) { /* sword drawn with the arm, over the body */ }
    down(); legsBack(C); up();
    skirt(C, view); torso(C, view); folds(C, view); satchel(C, view); armsFront(C, view);
    headBack(C); hair(C, 'front');
    cape(C, view, 'over'); shield(C, view, 'over'); pack(C, view, 'over'); mantle(C, view); scarf(C, view); headGear(C, view);
    if (r.attack) attackArm(C, view);
  } else {
    up(); cape(C, view, 'behind'); hair(C, 'behind'); shield(C, view, 'behind'); pack(C, view, 'behind'); armSide(C, false);
    down(); legsSide(C); up();
    folds(C, view); skirt(C, view); torso(C, view); folds(C, view); satchel(C, view);
    headSide(C); beard(C, view); hair(C, 'front'); brows(C, view); scarf(C, view); headGear(C, view);
    if (r.attack) attackArm(C, view); else armSide(C, true);
    mantle(C, view);
  }
  P.rim();
  const pixels = P.toBuffer();
  if (L.weapon && !r.attack) {
    carryWeapon({
      pose: [40, 47 + r.bob, 40, 73 + r.bob], dir: row, flip: 1, side: row === 2, back: row === 1,
      occupied: (x, y) => pixels.alpha(x, y), protectedAt: () => false,
      put: (x, y, rgb) => pixels.set(x, y, [rgb >> 16, rgb >> 8 & 255, rgb & 255]),
    }, L.weapon);
  }
  return pixels;
}

// ---------------------------------------------------------------- drawn sheets
// A look with `sheet: 'mira'` uses drawn art from public/sprites/mira.png instead of the generator. The PNG
// has the same layout as a generated sheet (8, 10, 11 or 13 columns x 4 rows of 80x120 frames; a hero's may be
// DIAG_ROWS tall, and 19 wide with eight-frame walks). Sheets load once at startup through preloadSheets(); a missing or wrongly sized file quietly
// falls back to the generator.
const SHEETS = new Map();
export function preloadSheets(looks) {
  const ids = [...new Set(looks.map((l) => l?.sheet).filter((id) => id && !SHEETS.has(id)))];
  return Promise.all(ids.map((id) => new Promise((done) => {
    const img = new Image();
    img.onload = () => {
      const w8 = img.width === FRAME_W * (COLS + 8), whole = img.width === FRAME_W * POSED_COLS, full = whole || w8 || img.width === FRAME_W * COLS, base = img.width === FRAME_W * BASE_COLS, posed = whole || img.width === FRAME_W * (BASE_COLS + 2); // whole: a companion's sheet with combo and poses both (step 4f)
      const tall = img.height === FRAME_H * DIAG_ROWS; // with the three-quarter rows
      if ((full || base || posed) && (img.height === FRAME_H * ROWS || tall)) {
        const c = document.createElement('canvas'); c.width = FRAME_W * (POSED_COLS + (w8 ? 8 : 0)); c.height = img.height;
        const g = c.getContext('2d'); g.drawImage(img, 0, 0, Math.min(img.width, FRAME_W * COLS), img.height, 0, 0, Math.min(img.width, FRAME_W * COLS), img.height);
        // A sheet without combo poses reuses its single attack frame for all three.
        if (!full) for (let k = BASE_COLS; k < COLS; k++) g.drawImage(img, ATTACK * FRAME_W, 0, FRAME_W, img.height, k * FRAME_W, 0, FRAME_W, img.height);
        // Sitting and working: drawn ones from a posed sheet, else the standing frame
        for (const [k, from] of [[SIT, whole ? SIT : posed ? BASE_COLS : 0], [WORK, whole ? WORK : posed ? BASE_COLS + 1 : 0]]) g.drawImage(img, from * FRAME_W, 0, FRAME_W, img.height, k * FRAME_W, 0, FRAME_W, img.height);
        // Three-quarter rows have no attack, sitting or working poses drawn: should anything ask, the side row's attack
        // poses stand in, and the row's own standing frame for sitting and working.
        if (tall) for (const [to, side] of [[ROW3Q.downleft, 2], [ROW3Q.upleft, 2], [ROW3Q.downright, 3], [ROW3Q.upright, 3]]) {
          for (const k of [ATTACK, WINDUP, SLASH_WIDE, FINISHER, SIT, WORK]) {
            const [col, row] = k === SIT || k === WORK ? [0, to] : [k, side];
            g.clearRect(k * FRAME_W, to * FRAME_H, FRAME_W, FRAME_H); g.drawImage(c, col * FRAME_W, row * FRAME_H, FRAME_W, FRAME_H, k * FRAME_W, to * FRAME_H, FRAME_W, FRAME_H);
          }
        }
        c.posed = posed;
        if (w8) { // the eight-frame walks, and which rows have one drawn
          g.drawImage(img, COLS * FRAME_W, 0, 8 * FRAME_W, img.height, WALK8 * FRAME_W, 0, 8 * FRAME_W, img.height);
          const px = g.getImageData(WALK8 * FRAME_W, 0, 8 * FRAME_W, img.height).data, rowPx = 8 * FRAME_W * FRAME_H * 4;
          c.walk8 = Array.from({ length: img.height / FRAME_H }, (_, r) => { for (let i = r * rowPx + 3; i < (r + 1) * rowPx; i += 4) if (px[i]) return true; return false; });
        }
        SHEETS.set(id, c);
      } else console.warn(`sprites/${id}.png is ${img.width}x${img.height}, expected ${FRAME_W * COLS}x${FRAME_H * ROWS} (or ${FRAME_W * BASE_COLS}, ${FRAME_W * (BASE_COLS + 2)} or ${FRAME_W * (COLS + 8)} wide, or ${FRAME_H * DIAG_ROWS} tall); using the generator`);
      done();
    };
    img.onerror = () => done();
    img.src = spriteUrl(id);
  })));
}
export const hasSheet = (id) => SHEETS.has(id); // drawn and loaded (the unnamed never appear without their art)
const drawnSheet = (look) => dressSheet(SHEETS.get(look?.sheet), look) || null;

export function buildCharacterSheet(look) {
  const drawn = drawnSheet(look); if (drawn) return drawn;
  const sheet = new PixelBuffer(FRAME_W * POSED_COLS, FRAME_H * ROWS);
  ['down', 'up', 'left', 'right'].forEach((dir, row) => {
    for (let f = 0; f < POSED_COLS; f++) sheet.blit(drawFrame(look, dir === 'right' ? 'left' : dir, f < COLS ? f : 0), f * FRAME_W, row * FRAME_H, dir === 'right'); // no drawn sitting or working pose: standing
  });
  const canvas = sheet.toCanvas();
  if (look?.weapon !== undefined) canvas.combat = { id: 'generated', weapon: look.weapon };
  return canvas;
}

// Placeholder dialogue portrait: the sprite's head and shoulders, upscaled with nearest-neighbour by CSS.
// Swap for painted portraits by setting `portrait` on the NPC definition.
export function buildPortrait(look) {
  const S = 28 * RES, x0 = 6 * RES;
  const drawn = drawnSheet(look);
  if (drawn) { // head and shoulders of the front standing frame, starting just above the hair
    const d = drawn.getContext('2d').getImageData(0, 0, FRAME_W, FRAME_H).data;
    let top = 0; while (top < FRAME_H - S && !d.subarray(top * FRAME_W * 4, (top + 1) * FRAME_W * 4).some((v, i) => i % 4 === 3 && v)) top++;
    const c = document.createElement('canvas'); c.width = c.height = S;
    c.getContext('2d').drawImage(drawn, x0, Math.max(0, top - 2), S, S, 0, 0, S, S);
    return c;
  }
  const f = drawFrame(look, 'down', 0);
  const y0 = 3 * RES;
  const crop = new PixelBuffer(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const p = f.get(x + x0, y + y0); if (p && p[3]) crop.set(x, y, p, p[3]); }
  return crop.toCanvas();
}

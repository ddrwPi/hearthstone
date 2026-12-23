// Procedural pixel sprites: flora, props, monsters, effects and item icons.
import { PixelBuffer, rng, hex, shade, noise2 } from './pixel.js';
import { FLORA_SHEETS } from './flora_sheets.js';
import { ITEMS } from '../data/items.js';
import { spriteUrl } from './spriteUrl.js';

// Drawn flora: public/sprites/flora/<kind>_<n>.png, listed (with their measured shapes) in flora_sheets.js by
// tools/process_flora.py. Loaded once at startup; a kind with no sheet, or a file that fails to load or has the
// wrong size, quietly keeps its procedural sprite below.
const FLORA_ART = new Map();
export function preloadFlora(skip = []) {
  return Promise.all(Object.entries(FLORA_SHEETS).filter(([kind]) => !skip.includes(kind)).flatMap(([kind, list]) => list.map((d, i) => new Promise((done) => {
    const img = new Image();
    img.onload = () => {
      if (img.width === d.w && img.height === d.h) {
        const c = document.createElement('canvas'); c.width = d.w; c.height = d.h; c.ppu = d.ppu; c.meta = d;
        c.getContext('2d').drawImage(img, 0, 0); FLORA_ART.set(`${kind}:${i}`, c);
      } else console.warn(`sprites/flora/${d.file} is ${img.width}x${img.height}, expected ${d.w}x${d.h}; using the generator`);
      done();
    };
    img.onerror = () => done();
    img.src = spriteUrl('flora/' + d.file);
  }))));
}
export const floraVariants = (kind) => FLORA_SHEETS[kind]?.length || 0;
export const drawnFlora = (kind, variant = 0) => FLORA_ART.get(`${kind}:${variant % (floraVariants(kind) || 1)}`) || null;

const cache = new Map();
const memo = (key, fn) => { if (!cache.has(key)) cache.set(key, fn()); return cache.get(key); };

// ---------- Flora ----------
function canopy(b, circles, ramp, r, light = [-0.55, -0.83]) {
  const n = noise2(Math.floor(r() * 1000), 8);
  circles.sort((a, c) => a.y - c.y);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    let hit = null;
    for (const c of circles) { const dx = (x - c.x) / c.r, dy = (y - c.y) / c.r; if (dx * dx + dy * dy <= 1) hit = { c, dx, dy }; }
    if (!hit) continue;
    const nz = Math.sqrt(Math.max(0, 1 - hit.dx ** 2 - hit.dy ** 2));
    let l = hit.dx * light[0] + hit.dy * light[1] + nz * 0.45;
    l = l * 0.5 + 0.45 + (n(x / 2.5, y / 2.5) - 0.5) * 0.45 + (r() - 0.5) * 0.12;
    const i = Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)));
    b.set(x, y, ramp[i]);
  }
}

function trunk(b, cx, top, bottom, w, bark) {
  for (let y = top; y < bottom; y++) {
    const ww = w + (y > bottom - 4 ? (bottom - y < 2 ? 4 : 2) : 0);
    for (let x = -Math.floor(ww / 2); x < Math.ceil(ww / 2); x++) {
      const t = (x + ww / 2) / ww; const f = t < 0.3 ? 1.15 : t > 0.7 ? 0.7 : 0.92;
      b.set(cx + x, y, shade(bark, f * (0.92 + ((x * 7 + y * 3) % 5) * 0.03)));
    }
  }
}

const GREENS = ['#1e3a1e', '#2a4e24', '#38642c', '#4a7c34', '#5e943e', '#78ac4a'];
const AUTUMN = ['#4a2414', '#6e3418', '#94481c', '#b86224', '#d4842e', '#e8a840'];
const BLOSSOM = ['#6a3a4e', '#9a5a72', '#c47a94', '#e09ab0', '#f0bccc', '#fadae2'];
const CHAOSLEAF = ['#1a0e26', '#2c1640', '#42205c', '#5c2c7c', '#7c3ca0', '#a45cc8'];

export function treeSprite(kind = 'oak', variant = 0) {
  const drawn = drawnFlora(kind, variant); if (drawn) return drawn;
  return memo(`tree:${kind}:${variant}`, () => {
    const r = rng(100 + variant * 17 + kind.length * 31);
    if (kind === 'pine') {
      const w = 48, h = 88, b = new PixelBuffer(w, h);
      trunk(b, w / 2, 62, h - 1, 6, '#4a3020');
      const tiers = 5; const ramp = ['#14301e', '#1c3e26', '#264e2e', '#305e36', '#3e7040', '#4e844a'];
      for (let t = 0; t < tiers; t++) {
        const top = 4 + t * 12, bot = top + 22, half = 7 + t * 4.2;
        for (let y = top; y < bot; y++) {
          const k = (y - top) / (bot - top); const hw = half * k + (r() - 0.5) * 2;
          for (let x = Math.floor(w / 2 - hw); x <= w / 2 + hw; x++) {
            const side = (x - w / 2) / Math.max(1, hw); let l = 0.55 - side * 0.35 - k * 0.2 + (r() - 0.5) * 0.25;
            if (y > bot - 3 && r() < 0.5) continue;
            b.set(x, y, ramp[Math.max(0, Math.min(5, Math.floor(l * 6)))]);
          }
        }
      }
      return b.outline(0.35).toCanvas();
    }
    const w = 64, h = 84, b = new PixelBuffer(w, h);
    const ramp = kind === 'autumn' ? AUTUMN : kind === 'blossom' ? BLOSSOM : kind === 'chaos' ? CHAOSLEAF : GREENS;
    trunk(b, w / 2, 44, h - 1, 7, kind === 'chaos' ? '#2a1e30' : '#5a3a24');
    // branches
    for (let i = 0; i < 2; i++) { const dir = i ? 1 : -1; for (let k = 0; k < 9; k++) { b.set(w / 2 + dir * (3 + k), 48 - k, '#4a3020'); b.set(w / 2 + dir * (3 + k), 49 - k, '#3a2418'); } }
    const circles = [{ x: w / 2, y: 30, r: 21 }];
    for (let i = 0; i < 8; i++) circles.push({ x: w / 2 + (r() - 0.5) * 34, y: 26 + (r() - 0.5) * 26, r: 9 + r() * 8 });
    canopy(b, circles, ramp, r);
    if (kind === 'blossom' || kind === 'oak') for (let i = 0; i < 10; i++) { const x = Math.floor(10 + r() * 44), y = Math.floor(12 + r() * 36); if (b.alpha(x, y)) b.set(x, y, kind === 'oak' ? '#9ccc5c' : '#fff0f4'); }
    return b.outline(0.32).toCanvas();
  });
}

export function bushSprite(kind = 'bush', variant = 0) {
  const drawn = drawnFlora(kind, variant); if (drawn) return drawn;
  return memo(`bush:${kind}:${variant}`, () => {
    const r = rng(300 + variant * 13 + kind.length * 7);
    const w = 32, h = 24, b = new PixelBuffer(w, h);
    const circles = []; for (let i = 0; i < 6; i++) circles.push({ x: 8 + r() * 16, y: 11 + r() * 6, r: 5 + r() * 4 });
    circles.push({ x: 16, y: 14, r: 9 });
    canopy(b, circles, kind === 'chaos' ? CHAOSLEAF : GREENS, r);
    const dots = kind === 'berry' ? '#d0303c' : kind === 'herb' ? '#f4f0d8' : kind === 'flowerbush' ? '#f0a0c0' : null;
    if (dots) for (let i = 0; i < 9; i++) { const x = Math.floor(6 + r() * 20), y = Math.floor(6 + r() * 14); if (b.alpha(x, y)) { b.set(x, y, dots); b.set(x + 1, y, shade(dots, 0.7)); } }
    return b.outline(0.3).toCanvas();
  });
}

export function flowerSprite(color = '#e8c040', variant = 0) {
  const drawn = drawnFlora('flower', variant); if (drawn) return drawn; // drawn flowers come in the same colour order
  return memo(`flower:${color}:${variant}`, () => {
    const r = rng(500 + variant), b = new PixelBuffer(14, 12);
    for (let i = 0; i < 3; i++) {
      const x = 2 + Math.floor(r() * 10), top = 2 + Math.floor(r() * 4);
      for (let y = top; y < 12; y++) b.set(x, y, '#3e6a2a');
      b.set(x - 1, top, color); b.set(x + 1, top, color); b.set(x, top - 1, color); b.set(x, top + 1, shade(color, 0.7)); b.set(x, top, '#fff4c0');
    }
    return b.toCanvas();
  });
}

export function grassSprite(variant = 0, tint = null) {
  const drawn = drawnFlora(tint === 'chaos' ? 'chaosgrass' : 'grass', variant); if (drawn) return drawn;
  return memo(`grass:${variant}:${tint}`, () => {
    const r = rng(600 + variant), b = new PixelBuffer(14, 12);
    const cols = tint === 'chaos' ? ['#3a1c4a', '#5a2c70', '#7c40a0'] : ['#3c662b', '#548436', '#6fa043', '#86b850'];
    for (let i = 0; i < 9; i++) {
      let x = 2 + r() * 10; const hgt = 4 + Math.floor(r() * 7), lean = (r() - 0.5) * 0.6;
      for (let k = 0; k < hgt; k++) { b.set(Math.round(x), 11 - k, cols[Math.min(cols.length - 1, Math.floor(k / hgt * cols.length))]); x += lean; }
    }
    return b.toCanvas();
  });
}

// Water's edge: arching sedge, cattails and a shorter fan of rushes.
export function reedSprite(variant = 0) {
  return memo(`reed:${variant}`, () => {
    const b = new PixelBuffer(32, 32), r = rng(618 + variant);
    const greens = ['#1d382a', '#305236', '#50753a', '#799443', '#a4b95b', '#d3cd7a'];
    if (variant === 1) for (const [x, top, lean] of [[12, 2, -2], [19, 7, 3]]) {
      for (let y = top + 6; y < 32; y++) {
        const stem = x - Math.round(lean * (y - top - 6) / (25 - top));
        b.set(stem, y, greens[3]); b.set(stem + 1, y, greens[0]);
      }
      b.set(x, top - 1, '#cc9a52');
      b.rect(x - 1, top, 3, 7, '#572e1d'); b.rect(x - 1, top, 2, 6, '#9d5528');
      b.rect(x - 1, top + 1, 1, 3, '#df9c4d');
    }
    // Each blade starts in the same root clump. The longest outer blades dip at their tips.
    const reach = [28, 23, 20][variant], spread = [14, 10, 13][variant];
    for (const dir of [-0.8, 0.4, -0.24, 0.86, -1, 0.08, 0.62, -0.55, 1, -0.36, 0.28]) {
      const root = 15 + dir * 3 + r() * 2, height = reach * (0.78 + r() * 0.22);
      const drop = Math.abs(dir) ** 2 * (variant === 0 ? 0.78 : 0.53);
      for (let i = 0; i <= 48; i++) {
        const t = i / 48, x = Math.round(root + dir * (spread - 3) * t * t);
        const y = 31 - Math.round(height * (t - drop * t ** 3));
        const light = Math.floor(t * 3.9) + (dir < 0 ? 1 : 0);
        if (t < 0.83) b.set(x + 1, y, greens[Math.max(0, light - 2)]);
        b.set(x, y, greens[light + (t > 0.88 ? 1 : 0)]);
      }
    }
    const canvas = b.toCanvas(); canvas.ppu = 32; return canvas;
  });
}

export function rockSprite(kind = 'rock', variant = 0) {
  const drawn = drawnFlora(kind, variant); if (drawn) return drawn;
  return memo(`rock:${kind}:${variant}`, () => {
    const r = rng(700 + variant + kind.length), w = 24, h = 18, b = new PixelBuffer(w, h);
    const base = kind === 'ore' ? '#6a6470' : kind === 'crystal' ? '#4a2a6a' : '#8a8478';
    const circles = [{ x: 12, y: 11, r: 7 }, { x: 8 + r() * 3, y: 12, r: 5 }, { x: 15 + r() * 3, y: 12, r: 5 }];
    canopy(b, circles, [shade(base, 0.5), shade(base, 0.68), shade(base, 0.84), base, shade(base, 1.15), shade(base, 1.3)], r);
    if (kind === 'ore') for (let i = 0; i < 7; i++) { const x = Math.floor(6 + r() * 12), y = Math.floor(6 + r() * 9); if (b.alpha(x, y)) { b.set(x, y, '#e8a050'); b.set(x + 1, y, '#ffd890'); } }
    if (kind === 'crystal') for (let i = 0; i < 3; i++) { const x = 7 + i * 4 + Math.floor(r() * 2); for (let y = 2 + i; y < 12; y++) { b.set(x, y, '#c070f0'); b.set(x + 1, y, '#8030c0'); } b.set(x, 1 + i, '#f0c0ff'); }
    return b.outline(0.3).toCanvas();
  });
}

export function moonpetalSprite() {
  const drawn = drawnFlora('moonpetal', 0); if (drawn) return drawn;
  return memo('moonpetal', () => {
    const b = new PixelBuffer(14, 16);
    for (let y = 6; y < 16; y++) b.set(7, y, '#3a6a4a');
    b.set(6, 11, '#4a8a5a'); b.set(5, 10, '#4a8a5a'); b.set(8, 12, '#4a8a5a'); b.set(9, 11, '#4a8a5a');
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]]) b.set(7 + dx, 4 + dy, '#b8e0ff');
    b.set(7, 4, '#ffffff'); b.set(6, 4, '#e0f4ff'); b.set(8, 4, '#e0f4ff');
    return b.outline(0.3).toCanvas();
  });
}

export function stumpSprite(variant = 0) {
  const drawn = drawnFlora('stump', variant); if (drawn) return drawn;
  return memo('stump', () => {
    const b = new PixelBuffer(24, 16);
    for (let i = 0; i < 3; i++) { const y = 6 + i * 3, x0 = 2 + i * 2; for (let x = x0; x < x0 + 18 - i * 2; x++) for (let k = 0; k < 4; k++) b.set(x, y + k, shade('#7a5232', k === 0 ? 1.2 : k === 3 ? 0.6 : 0.9)); b.disc(x0 + 1, y + 1.5, 1.8, '#c8a070'); }
    return b.outline(0.3).toCanvas();
  });
}

// ---------- Monsters ----------
// Each strip is drawn at three pixels per design unit. Keep the old generators
// as fallbacks, as with the flora, so one failed download never blocks a run.
const MONSTER_ART = new Map();
// [frame count, width per frame, height] in tools/pack_enemies.sh.
export const MONSTER_SHEETS = {
  mote: [4, 66, 52], thorn: [4, 76, 68], wisp: [4, 68, 68], cragback: [4, 110, 86],
  hound: [8, 114, 68], brindle: [8, 114, 68], greymaw: [8, 114, 68], warden: [6, 320, 204],
};
export function preloadMonsters() {
  return Promise.all(Object.entries(MONSTER_SHEETS).map(([kind, [frames, w, h]]) => new Promise((done) => {
    const img = new Image();
    img.onload = () => {
      if (img.width === w * frames && img.height === h) MONSTER_ART.set(kind, {
        canvas: img, frames, w: w / 3, h: h / 3, drawn: true,
      });
      done();
    };
    img.onerror = () => done();
    img.src = spriteUrl('enemies/' + kind);
  })));
}

const SLIME = [
  '......gggg......',
  '....gggggggg....',
  '...ggiigggggg...',
  '..ggiigggggggg..',
  '..ggggEggEgggg..',
  '.gggggEggEggggg.',
  '.gggggggggggggg.',
  '.ggggggmmggggGg.',
  '.GgggggggggggGG.',
  '..GGGGGGGGGGGG..',
];

export function monsterSheet(kind) {
  if (MONSTER_ART.has(kind)) return MONSTER_ART.get(kind);
  if (kind === 'greymaw') return monsterSheet('hound');
  if (kind === 'cragback') return monsterSheet('thorn');
  return memo(`mon:${kind}`, () => {
    if (kind === 'mote' || kind === 'wispmote') {
      const pal = kind === 'mote'
        ? { g: hex('#7a3cb0'), i: hex('#c890f0'), G: hex('#4a2070'), E: hex('#ffe060'), m: hex('#2a0a3a') }
        : { g: hex('#3c7cb0'), i: hex('#a0d8f0'), G: hex('#204870'), E: hex('#ffffff'), m: hex('#0a1a3a') };
      const b = new PixelBuffer(20, 16); b.template(SLIME, pal, 2, 4); b.outline(0.3);
      return { canvas: b.toCanvas(), frames: 1, w: 20, h: 16 };
    }
    if (kind === 'hound' || kind === 'brindle') { // Old Brindle (a remnant) is a hound gone grey and brown, with a brass collar
      const W = 32, H = 20, frames = 4, sheet = new PixelBuffer(W * frames, H), old = kind === 'brindle';
      for (let f = 0; f < frames; f++) {
        const b = new PixelBuffer(W, H), r = rng(42);
        const body = old ? '#6a5a48' : '#3c3650', belly = old ? '#4a3e32' : '#2a2438', rim = old ? '#a09078' : '#6a5a90';
        const legOff = [[0, 0, 0, 0], [-2, 1, 2, -1], [0, 0, 0, 0], [2, -1, -2, 1]][f];
        [[9, 0], [12, 1], [20, 2], [23, 3]].forEach(([x, i]) => { for (let y = 12; y < 18; y++) { b.set(x + (y > 15 ? legOff[i] : Math.round(legOff[i] / 2)), y, y > 16 ? '#1e1a28' : belly); b.set(x + 1 + (y > 15 ? legOff[i] : Math.round(legOff[i] / 2)), y, belly); } });
        for (let y = 5; y < 14; y++) for (let x = 7; x < 27; x++) { const dx = (x - 17) / 10, dy = (y - 9.5) / 4.5; if (dx * dx + dy * dy <= 1) b.set(x, y, dy < -0.4 ? rim : dy > 0.5 ? belly : body); }
        for (let y = 2; y < 11; y++) for (let x = 1; x < 11; x++) { const dx = (x - 6) / 5, dy = (y - 6) / 4; if (dx * dx + dy * dy <= 1) b.set(x, y, dy < -0.3 ? rim : body); }
        b.rect(0, 7, 4, 2, body); b.set(0, 7, '#1a1420');
        b.set(4, 1, body); b.set(5, 0, body); b.set(5, 1, rim); b.set(7, 1, body); b.set(8, 0, body); b.set(8, 1, rim);
        b.set(3, 5, old ? '#e0c070' : '#ff3040'); b.set(4, 5, old ? '#fff0c0' : '#ff8080');
        if (old) { for (let y = 5; y < 11; y++) b.set(9, y, '#c09a40'); b.set(9, 11, '#ffe080'); for (let x = 13; x < 25; x += 4) { b.set(x, 6, '#c8c0b0'); b.set(x + 1, 7, '#c8c0b0'); } }
        else for (let x = 13; x < 25; x += 3) { b.set(x, 4, '#c060f0'); b.set(x + 1, 3, '#e0a0ff'); b.set(x + 1, 4, '#9040c0'); }
        for (let k = 0; k < 6; k++) b.set(26 + Math.floor(k / 1.5), 8 - k + (f % 2), k > 3 ? (old ? rim : '#c060f0') : body);
        b.outline(0.3);
        sheet.blit(b, f * W, 0);
      }
      return { canvas: sheet.toCanvas(), frames, w: W, h: H };
    }
    if (kind === 'thorn') {
      const W = 24, H = 26, b = new PixelBuffer(W, H), r = rng(55);
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.55; for (let k = 0; k < 9; k++) { const x = 12 + Math.cos(a) * k, y = 12 + Math.sin(a) * k * 1.1; b.set(Math.round(x), Math.round(y), k > 6 ? '#8ac850' : '#4a8a34'); b.set(Math.round(x) + 1, Math.round(y), '#3a6a28'); } }
      for (let y = 10; y < 25; y++) for (let x = 3; x < 21; x++) { const dx = (x - 12) / 8.5, dy = (y - 18) / 7; if (dx * dx + dy * dy <= 1) b.set(x, y, dy < -0.3 ? '#7aa04a' : dx > 0.4 ? '#3e6a2a' : '#5a8a3a'); }
      b.rect(8, 16, 2, 3, '#ffe050'); b.rect(14, 16, 2, 3, '#ffe050'); b.rect(9, 21, 6, 1, '#2a1a10');
      for (let i = 0; i < 6; i++) b.set(4 + Math.floor(r() * 16), 12 + Math.floor(r() * 12), '#e0d0a0');
      b.outline(0.3);
      return { canvas: b.toCanvas(), frames: 1, w: W, h: H };
    }
    if (kind === 'wisp') {
      const W = 20, H = 24, b = new PixelBuffer(W, H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const dx = (x - 10) / 7, dy = (y - 9) / 7; const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= 1) b.set(x, y, d < 0.4 ? '#ffffff' : d < 0.7 ? '#f0b0ff' : '#b050e0');
        else if (y > 12 && Math.abs(x - 10 + Math.sin(y * 0.7) * 2) < (24 - y) / 4) b.set(x, y, '#8030b0');
      }
      b.rect(7, 8, 2, 2, '#3a0a5a'); b.rect(11, 8, 2, 2, '#3a0a5a');
      return { canvas: b.toCanvas(), frames: 1, w: W, h: H };
    }
    if (kind === 'warden') {
      const W = 48, H = 60, b = new PixelBuffer(W, H);
      const armor = '#4a4658', armorL = '#6e6a84', armorD = '#2c2a38', glow = '#ff50d0', crys = '#a040e0';
      // legs
      for (const lx of [16, 27]) for (let y = 42; y < 59; y++) for (let x = lx; x < lx + 6; x++) b.set(x, y, x === lx ? armorL : y > 55 ? armorD : armor);
      // cape
      for (let y = 18; y < 52; y++) for (let x = 9; x < 39; x++) { const t = Math.abs(x - 24) / (8 + (y - 18) * 0.42); if (t <= 1) b.set(x, y, (x + y) % 7 === 0 ? '#3a0a3a' : '#5a1450'); }
      // torso
      for (let y = 18; y < 44; y++) for (let x = 14; x < 34; x++) { const edge = x < 16 || x > 31; b.set(x, y, edge ? armorD : y < 22 ? armorL : armor); }
      b.rect(20, 26, 8, 8, armorD); b.rect(22, 28, 4, 4, glow); b.set(23, 29, '#ffffff');
      // pauldrons
      for (const px of [6, 32]) for (let y = 14; y < 24; y++) for (let x = px; x < px + 10; x++) { const dx = (x - px - 5) / 5, dy = (y - 19) / 5; if (dx * dx + dy * dy <= 1) b.set(x, y, dy < -0.3 ? armorL : armor); }
      b.set(8, 13, crys); b.set(9, 12, crys); b.set(9, 11, '#f0c0ff'); b.set(39, 13, crys); b.set(38, 12, crys); b.set(38, 11, '#f0c0ff');
      // arms
      for (const ax of [7, 36]) for (let y = 24; y < 40; y++) for (let x = ax; x < ax + 5; x++) b.set(x, y, x === ax ? armorL : armor);
      // helm
      for (let y = 3; y < 18; y++) for (let x = 16; x < 32; x++) { const dx = (x - 24) / 8, dy = (y - 10) / 7.5; if (dx * dx + dy * dy <= 1) b.set(x, y, dy < -0.5 ? armorL : armor); }
      b.rect(18, 9, 12, 2, glow); b.rect(20, 9, 2, 2, '#ffffff'); b.rect(26, 9, 2, 2, '#ffffff');
      for (let k = 0; k < 6; k++) { b.set(17 - k, 4 - Math.floor(k / 2), crys); b.set(30 + k, 4 - Math.floor(k / 2), crys); }
      // greatsword (right hand)
      for (let y = 4; y < 44; y++) { b.set(42, y, y < 36 ? '#c8a0e8' : '#4a3a20'); b.set(43, y, y < 36 ? '#8050b0' : '#3a2a18'); b.set(44, y, y < 36 ? '#5a2c80' : '#4a3a20'); }
      b.rect(39, 36, 9, 2, '#c8a050'); b.set(43, 3, '#f0d0ff');
      b.outline(0.3);
      return { canvas: b.toCanvas(), frames: 1, w: W, h: H };
    }
    if (kind === 'dummy') {
      const W = 20, H = 28, b = new PixelBuffer(W, H);
      for (let y = 6; y < 28; y++) { b.set(9, y, '#6a4a2a'); b.set(10, y, '#5a3a20'); }
      for (let x = 2; x < 18; x++) { b.set(x, 11, '#6a4a2a'); b.set(x, 12, '#5a3a20'); }
      for (let y = 9; y < 22; y++) for (let x = 5; x < 15; x++) b.set(x, y, (x + y) % 5 === 0 ? '#a88850' : '#c8a868');
      b.disc(9.5, 5, 4, '#c8a868'); b.set(8, 4, '#3a2a1a'); b.set(11, 4, '#3a2a1a');
      b.outline(0.3);
      return { canvas: b.toCanvas(), frames: 1, w: W, h: H };
    }
    throw new Error('unknown monster ' + kind);
  });
}

// ---------- Effects & UI sprites ----------
export function shadowBlob() {
  return memo('blob', () => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const grd = g.createRadialGradient(32, 32, 2, 32, 32, 31); grd.addColorStop(0, 'rgba(0,0,0,0.55)'); grd.addColorStop(0.6, 'rgba(0,0,0,0.3)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64); return c;
  });
}

// Export art-src/folk/{npc-markers,wave}.aseprite as untrimmed horizontal strips.
const MARKER_INDEX = { talk: 0, quest: 1, turnin: 2 };
let markers = [], waveFrames = [];
async function bubbleStrip(file, count) {
  const w = 26, h = 22;
  const img = new Image();
  img.src = spriteUrl(file);
  try { await img.decode(); } catch { return []; }
  if (img.width !== count * w || img.height !== h) return [];
  return Array.from({ length: count }, (_, i) => {
    const frame = document.createElement('canvas'); frame.width = w; frame.height = h;
    frame.getContext('2d').drawImage(img, -i * w, 0);
    return frame;
  });
}
export async function preloadBubbles() {
  [markers, waveFrames] = await Promise.all([bubbleStrip('npc-markers.png', 3), bubbleStrip('wave.png', 5)]);
}

// A missing strip falls back to the original templates independently.
const BUBBLES = {
  talk: ['.wwwwwwwwww.', 'wwwwwwwwwwww', 'ww.ww.ww.www', 'wwwwwwwwwwww', '.wwwwwwwwww.', '...ww.......', '...w........'],
  quest: ['.yyyyyyyyy.', 'yyyyyrrryyy', 'yyyyyrrryyy', 'yyyyyrrryyy', 'yyyyyyyyyyy', 'yyyyyrrryyy', '.yyyyyyyyy.', '...yy......', '...y.......'],
  turnin: ['.yyyyyyyyy.', 'yyyyrrrryyy', 'yyyyyyyrryy', 'yyyyyrrryyy', 'yyyyyyyyyyy', 'yyyyyrryyyy', '.yyyyyyyyy.', '...yy......', '...y.......'],
  wave: ['..y.y.y..', '..y.y.y.y', 'y.y.y.y.y', 'yyyyyyyyy', 'yyyyyyyyy', '.yyyyyyy.', '..yyyyy..', '...yyy...'], // a friend's hand up (systems/notice.js)
  heart: ['.pp...pp.', 'pppp.pppp', 'ppppppppp', 'ppppppppp', '.ppppppp.', '..ppppp..', '...ppp...', '....p....'],
};
export function bubbleSprite(kind, frame = 0) {
  const drawn = kind === 'wave' ? waveFrames[frame] : markers[MARKER_INDEX[kind]];
  if (drawn) return drawn;
  return memo('bubble:' + kind, () => {
    const rows = BUBBLES[kind]; const b = new PixelBuffer(rows[0].length + 2, rows.length + 2);
    b.template(rows, { w: hex('#f4f0e6'), y: hex('#ffd860'), r: hex('#8a3a10'), p: hex('#ff6a8a') }, 1, 1);
    if (kind === 'talk') for (const x of [3, 6, 9]) b.set(x, 3, '#4a4040');
    b.outline(0.35); return b.toCanvas();
  });
}

// The bag and loose pickups share art by item ID, including the two different Old Guard Sabres.
// Keep the original 16px generator as a fallback for missing art and interrupted downloads.
const missingIcons = new Set();
export function itemIcon(id) {
  if (id !== 'gold' && !Object.hasOwn(ITEMS, id)) return iconURL('box');
  if (missingIcons.has(id)) return fallbackItemIcon(id);
  return `./sprites/items/${id}.webp`;
}
export function fallbackItemIcon(id) {
  missingIcons.add(id);
  return id === 'gold' ? iconURL('gold') : iconURL(ITEMS[id]?.icon || 'box', ITEMS[id]?.color);
}

function iconBuf(draw) { const b = new PixelBuffer(16, 16); draw(b); b.outline(0.3); return b.toCanvas().toDataURL(); }

const ICON_DRAW = {
  sword: (b, c) => { for (let i = 0; i < 10; i++) { b.set(4 + i, 11 - i, '#e0e6f0'); b.set(5 + i, 11 - i, shade(c, 1)); } b.rect(2, 10, 5, 2, '#c8a050'); b.rect(3, 9, 2, 5, '#c8a050'); b.set(2, 13, '#6a4a2a'); b.set(1, 14, '#6a4a2a'); },
  staff: (b, c) => { for (let i = 0; i < 11; i++) b.set(3 + i, 13 - i, '#8a5a30'); b.disc(13, 3, 2.5, c); b.set(12, 2, '#ffffff'); },
  armor: (b, c) => { for (let y = 3; y < 14; y++) for (let x = 3; x < 13; x++) { if (y < 6 && x > 5 && x < 10) continue; b.set(x, y, y < 6 ? shade(c, 1.2) : x > 9 ? shade(c, 0.75) : c); } b.rect(3, 9, 10, 1, '#5a3a20'); },
  ring: (b, c) => { for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2; b.set(8 + Math.cos(t) * 4, 10 + Math.sin(t) * 3.5, '#d8b050'); } b.disc(8, 5, 2.2, c); b.set(7, 4, '#ffffff'); },
  potion: (b, c) => { b.rect(6, 2, 4, 3, '#c8b8a0'); b.rect(7, 1, 2, 1, '#8a5a30'); for (let y = 5; y < 15; y++) for (let x = 3; x < 13; x++) { const dx = (x - 8) / 5, dy = (y - 10) / 5; if (dx * dx + dy * dy <= 1) b.set(x, y, y > 7 ? (x < 6 ? shade(c, 1.3) : c) : '#d8e8f0'); } b.set(5, 9, '#ffffff'); },
  leaf: (b, c) => { for (let y = 2; y < 14; y++) { const hw = Math.sin((y - 2) / 12 * Math.PI) * 4.5; for (let x = Math.floor(8 - hw); x <= 8 + hw; x++) b.set(x, y, x < 8 ? shade(c, 1.15) : c); } for (let y = 3; y < 15; y++) b.set(8, y, shade(c, 0.6)); },
  flower: (b, c) => { for (let y = 8; y < 15; y++) b.set(8, y, '#3e7a3a'); for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]]) b.disc(8 + dx, 6 + dy, 1.6, c); b.disc(8, 6, 1.5, '#fff4c0'); },
  ore: (b, c) => { b.disc(8, 9, 5.5, '#6a6470'); b.disc(7, 8, 3, '#7a7480'); for (const [x, y] of [[6, 7], [9, 10], [10, 6], [5, 11]]) { b.set(x, y, c); b.set(x + 1, y, shade(c, 1.3)); } },
  stone: (b) => { b.disc(8, 9, 5.5, '#7e786e'); b.disc(6.5, 7.5, 3, '#9a9488'); b.set(6, 6, '#b8b2a6'); },
  wood: (b) => { for (let y = 5; y < 12; y++) for (let x = 2; x < 14; x++) b.set(x, y, y < 7 ? '#a07040' : y > 9 ? '#6a4424' : '#8a5a32'); b.disc(13, 8.5, 3.2, '#d8b080'); b.disc(13, 8.5, 1.5, '#a07a50'); },
  shard: (b, c) => { for (let y = 1; y < 15; y++) { const hw = y < 8 ? (y - 1) * 0.6 : (15 - y) * 0.45; for (let x = Math.floor(8 - hw); x <= 8 + hw; x++) b.set(x, y, x < 8 ? shade(c, 1.35) : c); } b.set(7, 4, '#ffffff'); },
  fish: (b, c) => { for (let y = 5; y < 12; y++) for (let x = 2; x < 12; x++) { const dx = (x - 7) / 5, dy = (y - 8.5) / 3.5; if (dx * dx + dy * dy <= 1) b.set(x, y, y < 8 ? shade(c, 1.2) : c); } for (let k = 0; k < 4; k++) { b.set(12 + k, 8 - k, c); b.set(12 + k, 9 + k, c); b.set(12 + k, 8, c); } b.set(4, 7, '#101010'); },
  bowl: (b, c) => { b.disc(8, 7, 5, c); b.disc(7, 6, 2, shade(c, 1.3)); for (let y = 8; y < 14; y++) for (let x = 2; x < 15; x++) { const dx = (x - 8) / 6.5, dy = (y - 8) / 5.5; if (dx * dx + dy * dy <= 1) b.set(x, y, y < 10 ? '#e0d8c8' : '#b8a890'); } },
  cake: (b, c) => { b.rect(3, 7, 10, 6, '#e8c890'); b.rect(3, 6, 10, 2, c); b.rect(3, 10, 10, 1, '#c89060'); b.set(8, 4, '#d03040'); b.set(8, 5, '#3a7a3a'); },
  seed: (b, c) => { for (let y = 5; y < 14; y++) for (let x = 3; x < 13; x++) { const dx = (x - 8) / 5, dy = (y - 9.5) / 4.5; if (dx * dx + dy * dy <= 1) b.set(x, y, '#c8a878'); } b.rect(6, 3, 4, 3, '#a8885a'); b.disc(8, 10, 1.8, c); },
  gel: (b, c) => { b.disc(8, 10, 5, c); b.disc(8, 7, 3.5, c); b.set(6, 6, '#ffffff'); b.set(6, 7, shade(c, 1.4)); },
  fang: (b) => { for (let y = 2; y < 14; y++) { const hw = (14 - y) * 0.28; for (let x = Math.floor(8 - hw); x <= 8 + hw; x++) b.set(x + Math.floor((y - 2) / 5), y, x < 8 ? '#f4eee0' : '#c8c0a8'); } },
  core: (b, c) => { b.disc(8, 8, 6, shade(c, 0.6)); b.disc(8, 8, 4.2, c); b.disc(7, 7, 2, '#ffffff'); },
  veg: (b, c) => { b.disc(8, 10, 4.5, c); b.disc(7, 9, 2, shade(c, 1.25)); for (let k = 0; k < 4; k++) { b.set(7 - k / 2, 5 - k, '#4a9a3a'); b.set(9 + k / 2, 5 - k, '#3a8a2a'); } },
  sack: (b, c) => { for (let y = 4; y < 15; y++) for (let x = 3; x < 13; x++) { const dx = (x - 8) / 5, dy = (y - 10) / 5.5; if (dx * dx + dy * dy <= 1) b.set(x, y, x < 7 ? shade(c, 1.1) : c); } b.rect(6, 2, 4, 3, shade(c, 0.8)); },
  jar: (b, c) => { b.rect(4, 5, 8, 9, c); b.rect(5, 3, 6, 2, '#c8b8a0'); b.rect(5, 7, 2, 5, shade(c, 1.3)); },
  egg: (b) => { for (let y = 3; y < 14; y++) for (let x = 4; x < 12; x++) { const dx = (x - 8) / 4, dy = (y - 9) / (y < 9 ? 6 : 5); if (dx * dx + dy * dy <= 1) b.set(x, y, x < 7 ? '#fffaf0' : '#e8dcc8'); } },
  berry: (b, c) => { for (const [x, y] of [[6, 9], [10, 9], [8, 11], [8, 7]]) { b.disc(x, y, 2.2, c); b.set(x - 1, y - 1, '#ffb0b8'); } b.set(8, 4, '#3a7a3a'); b.set(9, 5, '#3a7a3a'); },
  gold: (b) => { b.disc(8, 9, 5, '#d8a830'); b.disc(8, 9, 3.5, '#f0c850'); b.rect(7, 7, 2, 4, '#a87818'); },
  box: (b, c) => { b.rect(3, 4, 10, 10, c); b.rect(3, 4, 10, 2, shade(c, 1.25)); b.rect(7, 4, 2, 10, shade(c, 0.6)); },
};

export function iconURL(icon, color = '#cccccc') {
  return memo(`icon:${icon}:${color}`, () => iconBuf((b) => (ICON_DRAW[icon] || ICON_DRAW.box)(b, color)));
}

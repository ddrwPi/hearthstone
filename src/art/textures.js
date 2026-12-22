// Procedural environment textures (32 px per world unit — environments are higher fidelity than sprites,
// the classic HD-2D contrast). Every texture tiles seamlessly.
import { PixelBuffer, rng, noise2, hex, shade, mix, toTexture } from './pixel.js';
import { TEXTURE_SHEETS } from './texture_sheets.js';

// Drawn textures: public/textures/<name>.png, listed in texture_sheets.js by tools/process_texture.py. Loaded once at
// startup; a name with no file, or one that fails to load or has the wrong size, keeps its procedural texture.
const DRAWN = new Map();
export function preloadTextures() {
  return Promise.all(Object.entries(TEXTURE_SHEETS).map(([name, d]) => new Promise((done) => {
    const img = new Image();
    img.onload = () => {
      if (img.width === d.size && img.height === d.size) { const c = document.createElement('canvas'); c.width = c.height = d.size; c.getContext('2d').drawImage(img, 0, 0); DRAWN.set(name, c); }
      else console.warn(`textures/${d.file} is ${img.width}x${img.height}, expected ${d.size}x${d.size}; using the generator`);
      done();
    };
    img.onerror = () => done();
    img.src = `textures/${d.file}`;
  })));
}

const PPU = 32;
const cache = {};

function ramp(buf, colors, field, dither, r) {
  for (let y = 0; y < buf.h; y++) for (let x = 0; x < buf.w; x++) {
    let v = field(x, y) + (r() - 0.5) * dither;
    const i = Math.max(0, Math.min(colors.length - 1, Math.floor(v * colors.length)));
    buf.set(x, y, colors[i]);
  }
}

function voronoiStones(size, count, seed, palette, mortar, gap = 1.6) {
  const r = rng(seed), b = new PixelBuffer(size, size), n = noise2(seed + 7, 16);
  const pts = []; for (let i = 0; i < count; i++) pts.push({ x: r() * size, y: r() * size, c: palette[Math.floor(r() * palette.length)] });
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let d1 = 1e9, d2 = 1e9, best = null;
    for (const p of pts) for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const dx = x - (p.x + ox * size), dy = y - (p.y + oy * size), d = Math.sqrt(dx * dx + dy * dy);
      if (d < d1) { d2 = d1; d1 = d; best = { p, dx, dy }; } else if (d < d2) d2 = d;
    }
    if (d2 - d1 < gap) { b.set(x, y, shade(mortar, 0.85 + r() * 0.3)); continue; }
    const edge = Math.min(1, (d2 - d1 - gap) / 4);
    let f = 0.82 + edge * 0.18 + (n(x / 3, y / 3) - 0.5) * 0.18;
    if (best.dx < 0 && best.dy < 0 && edge < 0.6) f += 0.1; // top-left highlight
    if (best.dx > 0 && best.dy > 0 && edge < 0.5) f -= 0.12;
    b.set(x, y, shade(best.p.c, f));
  }
  return b;
}

function bricks(size, seed, palette, mortar, rowH = 8) {
  const r = rng(seed), b = new PixelBuffer(size, size);
  b.fill(mortar);
  for (let row = 0; row < size / rowH; row++) {
    let x = row % 2 ? -Math.floor(r() * 8) - 4 : 0;
    while (x < size) {
      const w = 10 + Math.floor(r() * 10), c = palette[Math.floor(r() * palette.length)];
      for (let yy = 1; yy < rowH; yy++) for (let xx = 1; xx < w; xx++) {
        let f = 0.9 + r() * 0.15; if (yy === 1) f += 0.12; if (yy === rowH - 1 || xx === w - 1) f -= 0.15;
        b.wrapSet(x + xx, row * rowH + yy, shade(c, f));
      }
      x += w;
    }
  }
  return b;
}

const GEN = {
  grass() {
    const s = 64, b = new PixelBuffer(s, s), r = rng(11), n = noise2(3, 8), n2 = noise2(9, 16);
    ramp(b, ['#3c662b', '#477531', '#548436', '#61923c', '#6fa043'], (x, y) => n(x / 8, y / 8) * 0.7 + n2(x / 4, y / 4) * 0.3, 0.22, r);
    for (let i = 0; i < 150; i++) {
      const x = Math.floor(r() * s), y = Math.floor(r() * s), h = 2 + Math.floor(r() * 2);
      for (let k = 0; k < h; k++) b.wrapSet(x, y - k, k === h - 1 ? '#93c45c' : '#7cb04e');
      b.wrapSet(x, y + 1, '#355a26');
    }
    for (let i = 0; i < 6; i++) { const x = Math.floor(r() * s), y = Math.floor(r() * s); b.wrapSet(x, y, r() < 0.5 ? '#e8e0a0' : '#c8d8f0'); }
    return toTexture(b, { units: s / PPU });
  },
  grass_side() {
    const s = 32, b = new PixelBuffer(s, s), r = rng(12), n = noise2(5, 8);
    ramp(b, ['#4e3b2c', '#5d4733', '#6b543c', '#7a6146'], (x, y) => n(x / 4, y / 4), 0.3, r);
    for (let x = 0; x < s; x++) {
      const h = 6 + Math.floor(n(x / 3, 0) * 5) + (r() < 0.25 ? 2 : 0);
      for (let y = 0; y < h; y++) b.set(x, y, y === h - 1 ? '#3c662b' : y < 2 ? '#6fa043' : '#548436');
      b.set(x, h, '#3a2c20');
    }
    for (let i = 0; i < 10; i++) { const x = Math.floor(r() * s), y = 14 + Math.floor(r() * 16); b.set(x, y, '#948070'); b.set(x + 1, y, '#a08c78'); b.set(x, y + 1, '#3e2e22'); }
    return toTexture(b, { units: s / PPU });
  },
  cliff() {
    const s = 32, b = new PixelBuffer(s, s), r = rng(13), n = noise2(6, 8);
    ramp(b, ['#5a5048', '#665c52', '#72685c', '#7e7468', '#8c8274'], (x, y) => n(x / 6, y / 2.5), 0.3, r);
    for (let y = 0; y < s; y += 6 + Math.floor(r() * 3)) for (let x = 0; x < s; x++) if (r() < 0.75) { b.set(x, y, '#463e38'); b.set(x, y + 1, '#9a9080'); }
    for (let i = 0; i < 8; i++) { let x = Math.floor(r() * s), y = Math.floor(r() * s); for (let k = 0; k < 5; k++) { b.wrapSet(x, y, '#3e3630'); y++; x += r() < 0.5 ? 0 : (r() < 0.5 ? 1 : -1); } }
    return toTexture(b, { units: s / PPU });
  },
  path() {
    const s = 64, b = new PixelBuffer(s, s), r = rng(14), n = noise2(7, 8);
    ramp(b, ['#7a5c40', '#86684a', '#937554', '#a0825e', '#ad9068'], (x, y) => n(x / 8, y / 8), 0.35, r);
    for (let i = 0; i < 40; i++) { const x = Math.floor(r() * s), y = Math.floor(r() * s); b.wrapSet(x, y, '#c0b098'); b.wrapSet(x + 1, y, '#b0a088'); b.wrapSet(x, y + 1, '#5e4630'); b.wrapSet(x + 1, y + 1, '#5e4630'); }
    return toTexture(b, { units: s / PPU });
  },
  cobble() {
    const b = voronoiStones(64, 46, 21, ['#a39683', '#998c78', '#ada08a', '#8f8472', '#b3a790', '#a09078'], '#4a4036', 1.5);
    return toTexture(b, { units: 2 });
  },
  plaza() {
    const b = voronoiStones(64, 18, 23, ['#b8ab92', '#aa9d84', '#c2b59a', '#a09276'], '#5a4e40', 1.2);
    return toTexture(b, { units: 2 });
  },
  // Indoor surfaces. floor_wood and wall_in have drawn versions (tools/process_texture.py); these are the fallbacks.
  dark() { const b = new PixelBuffer(8, 8); b.fill('#0b0a10'); return toTexture(b, { units: 1 }); },
  wall_top() { const b = new PixelBuffer(8, 8); b.fill('#1c1820'); return toTexture(b, { units: 1 }); },
  floor_wood() { return GEN.wood(); },
  wall_in() {
    const s = 96, b = new PixelBuffer(s, s), r = rng(41);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const up = y < 62; b.set(x, y, shade(up ? '#d8c8a8' : '#6a4830', (up ? 0.95 : x % 16 === 0 || y === 62 || y === 63 ? 0.6 : 0.9) + r() * 0.08)); }
    return toTexture(b, { units: 3 });
  },
  carpet() {
    const s = 32, b = new PixelBuffer(s, s), r = rng(42);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) b.set(x, y, shade((x + y) % 8 === 0 || (x - y + 64) % 8 === 0 ? '#a83a36' : '#8e2c2c', 0.94 + r() * 0.1));
    return toTexture(b, { units: 1 });
  },
  // Room styles for the house (data/rooms.js). All four surfaces have drawn versions (art-src/tex_floor_pale.png and
  // the like, through tools/process_texture.py); these are the fallbacks.
  floor_pale() { return boards(51, ['#cbb994', '#c4b18c', '#d1c09d', '#c8b590'], 0.74); },
  floor_oak() { return boards(52, ['#6e4a2c', '#664427', '#765031', '#613f25'], 0.55); },
  wall_white() { // limewash over rough plaster, brushed on, with a plain board along the foot of the wall
    const s = 96, b = new PixelBuffer(s, s), r = rng(53), n = noise2(19, 12);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      if (y >= 88) { b.set(x, y, shade('#8a7458', (y === 88 ? 1.18 : y === 95 ? 0.7 : 0.94) + r() * 0.06)); continue; }
      const f = 0.95 + n(x / 8, y / 5) * 0.07 + (y < 3 ? -0.06 : 0) + (y > 84 ? -0.05 : 0) + r() * 0.025;
      b.set(x, y, shade('#ebe5d6', f));
    }
    return toTexture(b, { units: 3 });
  },
  wall_oak() { // panelled from floor to ceiling: two tiers of framed panels between rails
    const s = 96, b = new PixelBuffer(s, s), r = rng(54), n = noise2(20, 12);
    const rails = [[0, 6], [44, 50], [88, 96]];
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const k = x % 24, rail = rails.find(([a, z]) => y >= a && y < z), stile = k < 3 || k >= 21, grain = n(x / 3, y / 14) * 0.14;
      let c = '#8c5c37', f = 0.92 + grain;
      if (rail) { c = '#764c2d'; f = (y === rail[0] ? 1.2 : y === rail[1] - 1 ? 0.62 : 0.95) + n(x / 12, y / 2) * 0.1; }
      else if (stile) { c = '#764c2d'; f = (k === 2 || k === 21 ? 0.66 : 0.95) + grain; }
      else { // a raised panel: lit along its top and left edges, shaded along the others
        const top = Math.min(...rails.map(([, z]) => y >= z ? y - z : 99)), bot = Math.min(...rails.map(([a]) => y < a ? a - 1 - y : 99));
        if (top === 1 || k === 4) f += 0.16; else if (bot === 1 || k === 19) f -= 0.2;
      }
      b.set(x, y, shade(c, f + r() * 0.04));
    }
    return toTexture(b, { units: 3 });
  },
  rug_rush() { // a mat of plaited rush: bands of weave running across it, bound at the edges
    const w = 96, h = 64, b = new PixelBuffer(w, h), r = rng(55);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const edge = x < 3 || y < 3 || x >= w - 3 || y >= h - 3, band = Math.floor(y / 6), k = (x + (band % 2 ? 3 : 0)) % 6;
      const c = edge ? '#8e7440' : ['#c9ae6a', '#bfa35e', '#d2b874'][(band + Math.floor((x + (band % 2 ? 3 : 0)) / 6)) % 3];
      b.set(x, y, shade(c, (edge ? 0.95 : y % 6 === 0 ? 0.7 : k === 0 ? 0.8 : k === 1 ? 1.1 : 0.96) + r() * 0.08));
    }
    return toTexture(b, { repeat: false });
  },
  rug_red() { // red wool: a gold border, a darker field and a row of diamonds down the middle, fringed at both ends
    const w = 96, h = 64, b = new PixelBuffer(w, h), r = rng(56);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (x < 3 || x >= w - 3) { if ((y + (x < 3 ? x : w - 1 - x)) % 2) b.set(x, y, shade('#e2cf9a', 0.9 + r() * 0.1)); continue; } // fringe
      const e = Math.min(x - 3, w - 4 - x, y, h - 1 - y), dx = Math.abs(((x - 3) % 18) - 9), dy = Math.abs(y - h / 2), dia = dx + dy * 0.9;
      const c = e < 2 ? '#7a1f1f' : e < 4 ? '#d9a441' : e < 7 ? '#8c2626' : e === 7 ? '#d9a441' : dia < 5 ? '#d9a441' : dia < 8 ? '#6e1a1c' : '#a02c2a';
      b.set(x, y, shade(c, 0.92 + r() * 0.1 + ((x + y) % 2 ? 0.03 : 0)));
    }
    return toTexture(b, { repeat: false });
  },
  hanging_plain() { return hanging('#d9cdb0', '#a8946a', 57); },
  hanging_red() { return hanging('#9a2a28', '#d9a441', 58); },
  stone() { return toTexture(bricks(64, 31, ['#a8a090', '#9c9484', '#b2aa98', '#948c7c'], '#4e4840'), { units: 2 }); },
  riverstone() {
    const b = new PixelBuffer(64, 64), r = rng(124), grain = noise2(56, 16), wash = noise2(204, 8);
    ramp(b, ['#686863', '#86847a', '#9d9b8c', '#b2ad99', '#c9bea4'], (x, y) =>
      0.6 * wash(x / 8, y / 8) + 0.4 * grain(x / 4, (x + y) / 4), 0.16, r);
    for (let i = 0; i < 74; i++) b.set(r() * 64, r() * 64, r() < 0.6 ? '#d0c6ad' : '#62645e');
    return toTexture(b, { units: 2 });
  },
  stone_dark() { return toTexture(bricks(64, 33, ['#5e5868', '#544e60', '#686274'], '#28242e'), { units: 2 }); },
  stairs() {
    const s = 32, b = new PixelBuffer(s, s), r = rng(15);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const k = y % 8; const c = k < 5 ? '#b0a690' : k < 7 ? '#8a806c' : '#5a5246';
      b.set(x, y, shade(c, 0.92 + r() * 0.14));
    }
    return toTexture(b, { units: 1 });
  },
  wood() {
    const s = 32, b = new PixelBuffer(s, s), r = rng(16), n = noise2(8, 8);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const row = Math.floor(y / 8), k = y % 8;
      let c = ['#8a5c38', '#7e5434', '#94643e', '#86593a'][row % 4];
      let f = 0.9 + n(x / 6 + row * 3, k / 2) * 0.2; if (k === 0) f = 0.55; if (k === 1) f += 0.12;
      if ((x + row * 11) % 32 === 0) f = 0.5;
      b.set(x, y, shade(c, f));
    }
    return toTexture(b, { units: 1 });
  },
  timber() {
    const s = 64, b = new PixelBuffer(s, s), r = rng(17), n = noise2(9, 8);
    ramp(b, ['#d8c8a4', '#e0d2b0', '#e8dcbc', '#efe4c8'], (x, y) => n(x / 6, y / 6), 0.25, r);
    const beam = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) b.wrapSet(x, y, shade('#5a3a26', 0.85 + r() * 0.2 + (x === x0 || y === y0 ? 0.25 : 0))); };
    beam(0, 0, 5, s); beam(0, s - 5, s, 5); beam(0, 28, s, 4);
    for (let i = 0; i < 30; i++) { const t = i / 30; beam(5 + Math.floor(t * 26), 32 + Math.floor(t * 27), 3, 1); }
    return toTexture(b, { units: 2 });
  },
  roof_teal() { return roof('#3c7c8a', 41); },
  roof_red() { return roof('#a4483a', 42); },
  roof_slate() { return roof('#4e5a74', 43); },
  roof_moss() { return roof('#5f7a44', 44); },
  water() {
    const s = 64, b = new PixelBuffer(s, s), r = rng(18), n = noise2(10, 8);
    ramp(b, ['#1f4a66', '#255674', '#2b6282', '#326e8e'], (x, y) => n(x / 8, y / 8), 0.15, r);
    for (let y = 0; y < s; y += 4) for (let x = 0; x < s; x++) {
      const v = Math.sin((x / s) * Math.PI * 4 + y * 0.9) + n(x / 4, y / 4) * 1.2;
      if (v > 1.45) b.set(x, y, '#6aa8c4'); else if (v > 1.25) b.set(x, y, '#4a8aaa');
    }
    for (let i = 0; i < 14; i++) b.set(Math.floor(r() * s), Math.floor(r() * s), '#cfe8f0');
    return toTexture(b, { units: 2 });
  },
  farmland() {
    const s = 32, b = new PixelBuffer(s, s), r = rng(19);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const k = y % 8; b.set(x, y, shade(k < 2 ? '#3e2a1c' : k < 5 ? '#5a3e28' : '#6a4a30', 0.9 + r() * 0.2)); }
    return toTexture(b, { units: 1 });
  },
  farmland_wet() {
    const s = 32, b = new PixelBuffer(s, s), r = rng(19);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const k = y % 8; b.set(x, y, shade(k < 2 ? '#24180f' : k < 5 ? '#3a2818' : '#46301f', 0.9 + r() * 0.2)); }
    return toTexture(b, { units: 1 });
  },
  riverbank() {
    // Exposed earth between the grass roots and the wet line. The ends of the strip repeat.
    const b = new PixelBuffer(64, 12), r = rng(162), n = noise2(38, 16);
    for (let x = 0; x < b.w; x++) {
      const sod = Math.floor(n(x / 4, 2) * 5 + r() * 2), root = r() < 0.09;
      for (let y = 0; y < b.h; y++) {
        const c = y < sod ? (y === sod - 1 ? '#425028' : '#62813e')
          : y < sod + 1 ? '#493d2f' : root && y < sod + 4 ? '#9a7949'
          : y >= 9 + Math.floor(r() * 2) ? '#514338' : r() < 0.06 ? '#ad9777' : '#805d42';
        b.set(x, y, shade(c, 0.66 + n(x / 4, y / 2) * 0.5 + r() * 0.18));
      }
    }
    return toTexture(b);
  },
  dirt() {
    const s = 32, b = new PixelBuffer(s, s), r = rng(20), n = noise2(12, 8);
    ramp(b, ['#5e4632', '#6a503a', '#765a40', '#826448'], (x, y) => n(x / 4, y / 4), 0.4, r);
    return toTexture(b, { units: 1 });
  },
  sand() {
    const s = 32, b = new PixelBuffer(s, s), r = rng(21), n = noise2(13, 8);
    ramp(b, ['#c8b088', '#d4bc94', '#dcc6a0', '#e4d0ac'], (x, y) => n(x / 4, y / 4), 0.4, r);
    return toTexture(b, { units: 1 });
  },
  chaos() {
    const s = 64, b = new PixelBuffer(s, s), r = rng(22), n = noise2(14, 8);
    ramp(b, ['#1c1224', '#24182e', '#2c1e38', '#362644'], (x, y) => n(x / 6, y / 6), 0.25, r);
    chaosCracks(b, rng(99), '#b03cf0');
    return toTexture(b, { units: 2 });
  },
  chaos_glow() {
    const s = 64, b = new PixelBuffer(s, s); b.fill('#000000');
    chaosCracks(b, rng(99), '#ffffff');
    return toTexture(b, { units: 2 });
  },
  rift_floor() {
    const b = voronoiStones(64, 14, 24, ['#3a3046', '#342a40', '#40364e', '#2e263a'], '#150e1c', 1.4);
    chaosCracks(b, rng(77), '#9a34d8', 5);
    return toTexture(b, { units: 2 });
  },
  rift_floor_glow() {
    const b = new PixelBuffer(64, 64); b.fill('#000000'); chaosCracks(b, rng(77), '#ffffff', 5); return toTexture(b, { units: 2 });
  },
  door() {
    const w = 32, h = 64, b = new PixelBuffer(w, h), r = rng(23);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let c = '#6e4528', f = 0.85 + r() * 0.2;
      if (x % 8 === 0) f = 0.5; if (y === 14 || y === 46) { c = '#3a3a40'; f = 1; }
      if (x < 3 || x > w - 4 || y < 3) { c = '#3e2818'; f = 1; }
      b.set(x, y, shade(c, f));
    }
    b.rect(24, 30, 3, 3, '#c8a050');
    return toTexture(b, { repeat: false });
  },
  window() { return windowTex(false); },
  window_glow() { return windowTex(true); },
  crate() {
    const s = 32, b = new PixelBuffer(s, s), r = rng(24);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) b.set(x, y, shade('#9a6c40', (y % 8 === 0 ? 0.6 : 0.9) + r() * 0.15));
    for (let i = 0; i < s; i++) { b.set(i, i, '#5e3e22'); b.set(i + 1, i, '#5e3e22'); }
    for (let i = 0; i < s; i++) { b.set(i, 0, '#4a3018'); b.set(i, s - 1, '#4a3018'); b.set(0, i, '#4a3018'); b.set(s - 1, i, '#4a3018'); b.set(i, 1, '#4a3018'); b.set(1, i, '#4a3018'); b.set(i, s - 2, '#4a3018'); b.set(s - 2, i, '#4a3018'); }
    return toTexture(b, { units: 1 });
  },
  barrel() {
    const s = 32, b = new PixelBuffer(s, s), r = rng(25);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { let c = x % 6 === 0 ? '#5e3a20' : '#8a5a34'; if (y > 5 && y < 9 || y > 22 && y < 26) c = '#4a4a50'; b.set(x, y, shade(c, 0.88 + r() * 0.18)); }
    return toTexture(b, { units: 1 });
  },
  bark() {
    const s = 32, b = new PixelBuffer(s, s), r = rng(26), n = noise2(15, 8);
    ramp(b, ['#3e2a1c', '#4a3322', '#563c28', '#62462e'], (x, y) => n(x / 2, y / 8), 0.3, r);
    return toTexture(b, { units: 1 });
  },
  leaves() {
    const s = 32, b = new PixelBuffer(s, s), r = rng(27);
    b.fill('#2c4a22');
    for (let i = 0; i < 70; i++) { const x = r() * s, y = r() * s, rad = 1.5 + r() * 2.5; const c = ['#3c6a2c', '#4a7a34', '#5a8c3c', '#6aa044'][Math.floor(r() * 4)]; for (let yy = -3; yy <= 3; yy++) for (let xx = -3; xx <= 3; xx++) if (xx * xx + yy * yy <= rad * rad) b.wrapSet(Math.floor(x + xx), Math.floor(y + yy), yy < -rad / 2 ? shade(c, 1.2) : c); }
    return toTexture(b, { units: 1 });
  },
  cloth_red() { return cloth('#9c2c2c', '#e0b050'); },
  cloth_blue() { return cloth('#2c4c8c', '#d8d0b0'); },
  cloth_green() { return cloth('#3a6a3a', '#e8d8a0'); },
  metal() {
    const s = 32, b = new PixelBuffer(s, s), r = rng(28), n = noise2(16, 8);
    ramp(b, ['#4a4c54', '#585a64', '#666874', '#747684'], (x, y) => n(x / 4, y / 4), 0.3, r);
    return toTexture(b, { units: 1 });
  },
  crystal() {
    const s = 32, b = new PixelBuffer(s, s), r = rng(29);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const v = ((x + y * 0.5) % 12) / 12; b.set(x, y, mix('#5a1a8a', '#e07cff', v * 0.8 + r() * 0.2)); }
    return toTexture(b, { units: 1 });
  },
};

// The four roofs have drawn versions (art-src/tex_roof_*.png, tools/process_texture.py); this is the fallback.
function roof(color, seed) {
  const s = 32, b = new PixelBuffer(s, s), r = rng(seed);
  for (let row = 0; row < 4; row++) {
    const off = row % 2 ? 4 : 0;
    for (let y = 0; y < 8; y++) for (let x = 0; x < s; x++) {
      const lx = (x + off) % 8; let f = 0.9 + r() * 0.12;
      if (y === 7) f = 0.45; else if (y === 6) f = 0.72; else if (y < 2) f += 0.14;
      if (lx === 0) f *= 0.65;
      if (lx === 1 && y < 6) f *= 1.1;
      b.set(x, row * 8 + y, shade(color, f));
    }
  }
  return toTexture(b, { units: 1 });
}

function windowTex(glow) {
  const s = 32, b = new PixelBuffer(s, s);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const frame = x < 4 || x > s - 5 || y < 4 || y > s - 5 || (x >= 15 && x <= 16) || (y >= 15 && y <= 16);
    if (glow) b.set(x, y, frame ? '#000000' : mix('#ffc070', '#ffe0a0', y / s));
    else b.set(x, y, frame ? (x < 2 || y < 2 || x > s - 3 || y > s - 3 ? '#3a2616' : '#5a3a22') : mix('#2a3c52', '#4a6a88', (x + (s - y)) / (2 * s) + ((x + y) % 9 === 0 ? 0.3 : 0)));
  }
  return toTexture(b, { repeat: false });
}

// Floorboards running east to west, two to a unit and two to four units long, so they read as boards and not as
// flags. `gap` is how dark the joints are.
function boards(seed, palette, gap) {
  const s = 128, rowH = 16, b = new PixelBuffer(s, s), r = rng(seed), n = noise2(seed, 16);
  for (let row = 0; row < s / rowH; row++) {
    const j1 = Math.floor(r() * s), j2 = (j1 + 48 + Math.floor(r() * 32)) % s, tones = [palette[Math.floor(r() * palette.length)], palette[Math.floor(r() * palette.length)]];
    for (let y = 0; y < rowH; y++) for (let x = 0; x < s; x++) {
      const first = (x - j1 + s) % s < (j2 - j1 + s) % s; // each row is two boards, meeting at j1 and j2
      let f = 0.94 + n(x / 14 + row * 5, y / 2.5) * 0.11 + r() * 0.03;
      if (y === 0) f = gap; else if (y === 1) f += 0.07; else if (y === rowH - 1) f -= 0.07;
      if (x === j1 || x === j2) f = gap + 0.08;
      b.set(x, row * rowH + y, shade(tones[first ? 0 : 1], f));
    }
  }
  return toTexture(b, { units: 4 });
}
// A woven hanging on a rod: a plain field, a border, two bands near the foot and a fringe. `c` field, `trim` the rest.
function hanging(c, trim, seed) {
  const w = 28, h = 52, b = new PixelBuffer(w, h), r = rng(seed);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (y < 3) { b.set(x, y, shade('#5a4028', y === 0 ? 1.25 : y === 2 ? 0.7 : 1)); continue; } // the rod, a little wider than the cloth
    if (x < 2 || x >= w - 2) continue;
    if (y >= h - 4) { if (x % 2) b.set(x, y, shade(trim, 0.9 + r() * 0.1)); continue; } // fringe
    const band = (y >= h - 16 && y < h - 13) || (y >= h - 10 && y < h - 7) || (y >= 6 && y < 8), side = x < 4 || x >= w - 4;
    b.set(x, y, shade(band || side ? trim : c, 0.9 + r() * 0.1 + Math.sin(x / 3) * 0.05 + (y === 3 ? -0.2 : 0)));
  }
  return toTexture(b, { repeat: false });
}

function cloth(c, trim) {
  const w = 32, h = 64, b = new PixelBuffer(w, h), r = rng(30);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let col = c, f = 0.88 + r() * 0.12 + Math.sin(x / 4) * 0.06;
    if (x < 2 || x > w - 3 || y < 3) col = trim;
    b.set(x, y, shade(col, f));
  }
  // emblem: stylised flame
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const dx = x - 8, dy = y - 10; if (dx * dx * 1.6 + dy * dy < 30 && !(dx * dx + (dy + 3) ** 2 < 6)) b.set(x + 8, y + 18, trim);
  }
  for (let x = 0; x < w; x++) { const tip = Math.abs((x % 16) - 8); for (let y = h - 8 + Math.floor(tip / 2); y < h; y++) b.set(x, y, [0, 0, 0], 0); }
  return toTexture(b, { repeat: false });
}

function chaosCracks(b, r, color, count = 7) {
  for (let i = 0; i < count; i++) {
    let x = r() * b.w, y = r() * b.h, a = r() * Math.PI * 2;
    for (let k = 0; k < 40; k++) {
      b.wrapSet(Math.floor(x), Math.floor(y), color);
      a += (r() - 0.5) * 0.9; x += Math.cos(a); y += Math.sin(a);
      if (r() < 0.04) { const bx = x, by = y; let ba = a + 1.2; for (let j = 0; j < 8; j++) { b.wrapSet(Math.floor(bx + Math.cos(ba) * j), Math.floor(by + Math.sin(ba) * j), color); } }
    }
  }
}

export function tex(name) {
  if (!cache[name]) {
    if (DRAWN.has(name)) cache[name] = toTexture(DRAWN.get(name), { units: TEXTURE_SHEETS[name].units });
    else { if (!GEN[name]) throw new Error('No texture ' + name); cache[name] = GEN[name](); }
  }
  return cache[name];
}
export { PPU };

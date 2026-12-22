// The same small pixel drawings are rotated into the illustrated hero's hand or
// scabbard pose. Local coordinates go from the pommel (negative) to the tip.
import { DYES } from './wardrobeColors.js';

const { Steel, Honey, Bronze, Chestnut, Lapis, Crimson, Moss, Ash, Iris } = DYES;
const bone = [0x251729, 0x493347, 0x815c51, 0xc19774, 0xeec698, 0xffe6b6, 0xfff8e2];
const rift = [0x170d2b, 0x30183f, 0x512673, 0x884ca7, 0xc376e4, 0xedb0ff, 0xffedff];
const fire = [0x380f29, 0x761446, 0xb61159, 0xf02267, 0xff60a0, 0xffaacc, 0xfff7ff];
const moon = [0x10122c, 0x1b2873, 0x235cbb, 0x399cef, 0x73e1ff, 0xbff7ff, 0xfaffff];
const worn = [0x26172a, 0x54303a, 0x925133, 0xb86b38, 0xd38d56, 0xe5b493, 0xf6e1c3];

const weapons = {
  rusty_sword:   { reach: 34, butt: 8,  steel: worn,   trim: Bronze, wrap: Chestnut },
  honed_sword:   { reach: 35, butt: 8,  steel: Steel,  trim: Honey, wrap: Chestnut, sheath: Ash },
  iron_sword:    { reach: 42, butt: 9,  steel: Steel,  trim: Steel,  wrap: Lapis },
  fang_sword:    { reach: 46, butt: 10, steel: bone,   trim: bone,   wrap: Chestnut, gem: rift },
  chaos_blade:   { reach: 49, butt: 10, steel: rift,   trim: rift,   wrap: Iris, gem: fire },
  guard_sabre:   { reach: 43, butt: 9,  steel: Steel,  trim: Honey,  wrap: Moss },
  duellist_edge: { reach: 42, butt: 9,  steel: Steel,  trim: Honey,  wrap: Lapis, gem: moon },
  dawnbrand:     { reach: 49, butt: 10, steel: Honey,  trim: Honey,  wrap: Crimson, gem: fire },
  oak_staff:     { reach: 46, butt: 25, steel: Chestnut, trim: Honey, wrap: Bronze, gem: moon },
};

export function weaponSize(id) {
  const { reach = 0, butt = 0 } = weapons[id] || {};
  return { reach, butt };
}

// Upper case is the metal of the fittings, lower case the leather. The centre
// stone, when present, is picked out in a third ramp (p through u).
const crossbar = [
  '.00000000000.',
  '0EFFFFFFFFFD0',
  '0DFCCCECCCDB0',
  '0BAAAACAAAAB0',
  '.00000000000.',
];
const ironGuard = [
  '..00.........00..',
  '.0F0...000...0F0.',
  '.0E0000EF40000D0.',
  '0FEEEDFFFEDDDCBA0',
  '0BCCCABDECBABBCB0',
  '0BA0000ABA0000AB0',
  '.00....000....00.',
];
const talons = [
  '......00.......00......',
  '....00F0.......0E00....',
  '...0FFD0..000..0EEE0...',
  '..0FED0..0FEA0..0DED0..',
  '.0FEDC000FDFEC000CDED0.',
  '.0FEDDEDFBtuqBDEEDCCD0.',
  '0FDAACEEEtsrrqEEDCAABD0',
  '0D000ABDEsrrqpDCBA000C0',
  '00...0ABCEqpBDCA0....00',
  '......0EAAFBAAE0.......',
  '......00..0A0.00.......',
  '...........0...........',
];
const sunWings = [
  '0.........0.........0',
  '0E0....0.0F0.0....0F0',
  '0FE00.0E0EFE0E0.00FD0',
  '.0FFDE0DFFEEEB0DEFE0.',
  '0BDEFEDFFBDBFFDEEDBA0',
  '.0EECDFFBtuqBDDDCEF0.',
  '..0EFEDBsrrrpBDEFD0..',
  '.0CCCDFFrrqqpDDCCCBA.',
  '..0FEECBFqpBDCCDEC0..',
  '...00DEFBEFABED000...',
  '.....00C0.DB0C0......',
  '.......0..00.0.......',
];
const basket = [
  '.....000......',
  '....0EFD0.....',
  '....0DA00.....',
  '....0ED00000..',
  '..000EFFEEDC0.',
  '.0EFEDCDABBD0.',
  '0FBA00ABC00E0.',
  '0DA0..000.0D0.',
  '0EA0......0C0.',
  '0EA0......0C0.',
  '0DA0......0D0.',
  '.0DA0....0CB0.',
  '.0EDA0000DC0..',
  '..0BEEDDDC0...',
  '...0000000....',
];
const filigree = [
  '.....000...........',
  '....0FED0..........',
  '....0D0B0..........',
  '..000EA0.0.........',
  '.0FE0DE00E000..00..',
  '0FA00BEFFFD0000EB0.',
  '0D0..0DBtuqBFEE0D0.',
  '0E0.0EEsrrpE000CB0.',
  '0D00FB0EqpD0..000..',
  '.0FEA0.0CD0........',
  '..0C0...00.........',
  '...00..............',
];
const orb = [
  '..........00.........',
  '......0000FE00...00..',
  '....00FEEDCB000.0F0..',
  '...0FEDA00qsrtq00ED0.',
  '0..0ED00qtuuttrq0FD0.',
  '0E00D00qtuuttutspEDA0',
  '0DF0EA0ruttussrrpEDA0',
  '.0EED0qsttssrrrqpCEA0',
  '..00EA0stssrrrsqpDE0.',
  '.0E0DA0qrsssrqD0EDF0.',
  '0FFD0E00qrrqq0EFECC00',
  '0DEB0DA00qq0DFECCBDE0',
  '.0000DD000DFECA00AC0.',
  '....0CEEFEEDA00.0ED0.',
  '....0ABCCDCA0..0EFF0.',
  '.....0EDAA00...0FD0..',
  '.....0CDCB0.....00...',
];

// Blade cross sections. A narrow bright edge turns into a broad bevel at the
// point, while the lengthwise hollow on the Iron Sword stays in shadow.
function blade(id, spec, pixel, stowed) {
  const { reach, steel, trim, sheath = spec.wrap } = spec;
  const fang = id === 'fang_sword', chaos = id === 'chaos_blade', sun = id === 'dawnbrand';
  const sabre = id === 'guard_sabre', foil = id === 'duellist_edge', rusty = id === 'rusty_sword';
  const large = fang || chaos || sun;
  const width = foil ? 2 : large ? 5 : id === 'iron_sword' ? 4 : 3;
  for (let v = 6; v <= reach; v++) {
    const d = reach - v;
    // Bow the sabre between the guard and the tip so the point stays on target.
    const t = (v - 6) / (reach - 6);
    const offset = sabre ? Math.round(10 * (t ** 3 - t)) : 0;
    const tip = foil ? Math.ceil(d / 7) : Math.floor((d + 1) / 2);
    let radius = Math.min(width, tip);
    if (stowed) radius = Math.min(width + (width < 4 ? 1 : 0), d + 1);
    else if (fang && d >= 6) radius = [5, 4, 4, 3, 3, 4, 6][d % 7];
    else if (chaos && d >= 8) radius = [5, 4, 4, 4, 5, 6, 6, 5][d % 8];
    else if (sun && d >= 10 && d < 33) radius = 4;
    else if (foil && v < 13) radius = 3;
    else if (rusty && (d === 9 || d === 18 || d === 19)) radius--;
    const groove = [0, 0, -1, -1, 0, 0, 0, 1, 1, 0][v % 10];
    for (let u = -radius; u <= radius; u++) {
      const a = Math.abs(u), rim = radius - a;
      let rgb;
      if (!rim || d === 0) rgb = steel[0];
      else if (stowed) {
        // Fitted metal throat, enamel inlay, rivets and a V-shaped chape.
        const cap = d - a, band = v - Math.floor(a / 2);
        const metal = cap < 4 || band < 12 || band === 14 || (large && cap === 6);
        if (metal) {
          const dark = cap === 3 || band === 11;
          rgb = trim[dark ? 1 : u < -1 ? 5 : u < 1 ? 4 : 2];
          if ((cap === 1 || band === 9) && u <= 0) rgb = trim[6];
        } else if (rusty && (v + u + 1) % 9 < 2) rgb = Bronze[u < 0 ? 3 : 2];
        else if (rim === 1) rgb = trim[u < 0 ? 4 : 2];
        else if (u === 0 && v % 8 === 2) rgb = (spec.gem || trim)[5];
        else if (large && a === 1 && (v + 1) % 8 < 4) rgb = trim[u < 0 ? 4 : 3];
        else rgb = sheath[u < 0 ? 4 : u === 0 ? 3 : 2];
      } else {
        const gleam = (d + u * 2 + 24) % 19 < 4;
        const shade = rim === 1 ? (u < 0 || gleam ? 6 : 4) : u < 0 ? (gleam ? 6 : 5) : u === 0 ? 4 : 2;
        rgb = steel[shade];
        if (rusty) {
          const pit = (d * 3 + u * 7 + 31) % 13;
          rgb = pit < 3 ? worn[2] : pit === 4 ? worn[5] : u < 0 ? worn[4] : worn[3];
          if (u === 0 && d % 3) rgb = Steel[d % 2 ? 5 : 3];
        } else if (chaos) {
          rgb = rim === 1 ? rift[gleam ? 5 : 3] : rift[1];
          if (Math.abs(u - groove) === 1) rgb = fire[2];
          if (u === groove) rgb = fire[gleam ? 6 : 4];
        } else if (sun) {
          if (rim === 1) rgb = Honey[u < 0 ? 5 : 3];
          else if (a <= 1) rgb = u === 1 ? bone[4] : 0xfffce7;
          else rgb = Honey[u < 0 ? 3 : 5];
        } else if (fang) {
          if (u === 0) rgb = bone[6];
          if (u > 0 && rim > 1) rgb = Ash[rim === 2 ? 1 : 2];
          if (rim === 1 && u > 0) rgb = Ash[4];
        } else if (id === 'iron_sword' && a === 0 && d > 9 && v > 9) rgb = Steel[2];
        else if (foil && u === 0) rgb = Steel[6];
        else if (sabre && u < 0 && rim > 1) rgb = Steel[3];
      }
      pixel(u + offset, v, rgb);
    }
  }
  if (sun && !stowed) {
    // A small lens of gold around the spark keeps its rays connected even
    // when the blade is foreshortened toward the camera.
    for (const j of [-1, 1]) {
      pixel(-5, 36 + j, Honey[6]);
      pixel(-6, 36 + j, Honey[4]);
    }
    for (let i = -3; i <= 3; i++) {
      pixel(-4 + i, 36, Math.abs(i) > 1 ? Honey[5] : 0xfffff7);
      pixel(-4, 36 + i, Math.abs(i) > 1 ? Honey[5] : 0xfffff7);
    }
  }
}

// The light is centred seven pixels inside the crown.
export const STAFF_GEM = 39;
function staff(pixel, stamp) {
  for (let v = -22; v <= 34; v++) {
    const braid = v > 4 && v < 31, width = braid ? 3 : 2;
    const bend = braid ? Math.round(Math.sin(v * 0.49)) : 0;
    for (let u = -width; u <= width; u++) {
      const wrap = (v - u + 32) % 7;
      let rgb = Chestnut[u < 0 ? 4 : u === 0 ? 3 : 2];
      if (braid && wrap <= 3) rgb = Bronze[[1, 3, 5, 3][wrap]];
      if (v < -8 && (v - u + 30) % 4 === 0) rgb = Bronze[u < 0 ? 3 : 1];
      if (v === 7 || v === 6 || v === -7 || v === -8 || v < -19) rgb = Honey[u < 0 ? 5 : u === 0 ? 4 : 2];
      pixel(u + bend, v, Math.abs(u) === width ? Chestnut[0] : rgb);
    }
  }
  stamp(orb, 46, -9);
  stamp(['.00000.', '0DEFED0', '0EFECB0', '0DCCBA0', '.0BCB0.', '..000..'], -20);
}

const radius = 12, stride = 2 * radius + 1;
function draw(id, spec, stowed) {
  const { reach, butt, steel, trim, wrap, gem = trim } = spec;
  const image = new Int32Array(stride * (reach + butt + 1));
  const colors = { 0: steel[0] };
  for (let i = 1; i < 7; i++) {
    colors[i] = steel[i];
    colors[' ABCDEF'[i]] = trim[i];
    colors[' abcdef'[i]] = wrap[i];
    colors[' pqrstu'[i]] = gem[i];
  }
  function pixel(u, v, rgb) { image[(v + butt) * stride + u + radius] = rgb; }
  function stamp(rows, top, left) {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j], x = left ?? -(row.length >> 1);
      for (let i = 0; i < row.length; i++) if (row[i] !== '.') pixel(x + i, top - j, colors[row[i]]);
    }
  }
  if (id === 'oak_staff') {
    staff(pixel, stamp);
    return image;
  }
  blade(id, spec, pixel, stowed);
  for (let v = 5; v >= -6; v--) {
    stamp([(v + 6) % 3 === 0 ? '0cba0' : (v + 6) % 3 === 1 ? '0edb0' : '0bdc0'], v);
  }
  stamp(['.00000.', '0EFFFB0', '0FDECB0', '0DCCBA0', '.0ABA0.', '..000..'], 5 - butt);
  if (spec.gem) stamp(['str', 'rqp'], 4 - butt);
  if (id === 'iron_sword') stamp(ironGuard, 9);
  else if (id === 'fang_sword' || id === 'chaos_blade') stamp(talons, 12);
  else if (id === 'dawnbrand') stamp(sunWings, 13);
  else if (id === 'guard_sabre') stamp(basket, 9, -6);
  else if (id === 'duellist_edge') {
    stamp(['000.....', '0de00...', '.0efc00.', '.0ceeeee', '..0cdcc0', '...000..'], 3, 2);
    stamp(filigree, 12, -8);
  } else stamp(crossbar, 8);
  return image;
}

// Inverse sampling keeps the blade solid on diagonal strikes. The caller
// decides which pixels disappear behind the hand, hair or body.
const drawings = new Map();
export function paintWeapon(put, id, grip, { scale = 1, stowed = false } = {}) {
  const spec = weapons[id];
  if (!spec?.reach || !grip || !(scale > 0)) return;
  const key = stowed && id !== 'oak_staff' ? id + ':case' : id;
  if (!drawings.has(key)) drawings.set(key, draw(id, spec, stowed));
  const image = drawings.get(key), { reach, butt } = spec, { x, y, dx, dy } = grip;
  const width = Math.abs(dy) * (radius + 1), height = Math.abs(dx) * (radius + 1);
  const x0 = Math.floor(x + scale * (Math.min(-butt * dx, reach * dx) - width - 1));
  const y0 = Math.floor(y + scale * (Math.min(-butt * dy, reach * dy) - height - 1));
  const x1 = Math.ceil(x + scale * (Math.max(-butt * dx, reach * dx) + width + 1));
  const y1 = Math.ceil(y + scale * (Math.max(-butt * dy, reach * dy) + height + 1));
  for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
    const u = Math.round(((py - y) * dx - (px - x) * dy) / scale);
    const v = Math.round(((px - x) * dx + (py - y) * dy) / scale);
    if (Math.abs(u) > radius || v < -butt || v > reach) continue;
    const rgb = image[(v + butt) * stride + u + radius];
    if (rgb) put(px, py, rgb);
  }
}

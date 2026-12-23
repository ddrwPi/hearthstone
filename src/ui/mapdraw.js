// Bram's map, drawn on a canvas: the parchment, and the valley as he inked it. Used by the map screen (landmap.js)
// and by the map pinned on the house wall (world/props.js `wallmap`). Pure drawing: no game state is read here.
import { VALLEY } from '../data/land.js';

const INK = '#4a3420', INK_FAINT = 'rgba(74, 52, 32, 0.55)', RED = '#a8321e';
export const MAP_FONT = '"Alegreya", "Georgia", serif';

// A small seeded random, so the paper's stains and the pen's wobble are the same every time it is drawn.
function rand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function drawParchment(c, W, H, seed = 7) {
  const r = rand(seed);
  c.fillStyle = '#e8d8b4'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { // stains and foxing
    const x = r() * W, y = r() * H, rad = (0.03 + r() * 0.12) * Math.max(W, H), g = c.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(150, 110, 60, ${0.04 + r() * 0.06})`); g.addColorStop(1, 'rgba(150, 110, 60, 0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  const e = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); // browned edges
  e.addColorStop(0, 'rgba(110, 70, 30, 0)'); e.addColorStop(1, 'rgba(110, 70, 30, 0.45)'); c.fillStyle = e; c.fillRect(0, 0, W, H);
}

// A hand-drawn line: a few wobbles along its length.
function pen(c, pts, r, { width = 1.5, dash = null, color = INK } = {}) {
  c.save(); c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; if (dash) c.setLineDash(dash);
  c.beginPath();
  pts.forEach(([x, y], i) => { const j = i && i < pts.length - 1 ? 1 : 0; const px = x + (r() - 0.5) * 2 * j, py = y + (r() - 0.5) * 2 * j; if (!i) c.moveTo(px, py); else c.lineTo(px, py); });
  c.stroke(); c.restore();
}
function label(c, text, x, y, size, { color = INK, italic = false, align = 'center', halo = false } = {}) {
  c.save(); c.fillStyle = color; c.font = `${italic ? 'italic ' : ''}${Math.round(size)}px ${MAP_FONT}`; c.textAlign = align; c.textBaseline = 'middle';
  if (halo) { c.strokeStyle = 'rgba(239, 224, 182, .85)'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.strokeText(text, x, y); }
  c.fillText(text, x, y); c.restore();
}

// The valley. `known`: area ids you have walked; `here`: the place id you are in now. Returns where each place is
// drawn, so the screen can make them clickable.
export function drawValley(c, W, H, { known = [], here = null, notes = true } = {}) {
  const r = rand(11), S = Math.min(W, H), at = (p) => [p.x * W, p.y * H], P = Object.fromEntries(VALLEY.map((p) => [p.id, at(p)]));
  const narrow = W < H * 1.5;
  drawParchment(c, W, H, 5);
  const road = (a, b, dash = [6, 5]) => { const [x0, y0] = P[a], [x1, y1] = P[b], mx = (x0 + x1) / 2 + (r() - 0.5) * S * 0.04, my = (y0 + y1) / 2 + (r() - 0.5) * S * 0.04; pen(c, [[x0, y0], [mx, my], [x1, y1]], r, { width: 1.4, dash, color: INK_FAINT }); };
  road('deepwood', 'forest'); road('forest', 'millwater', null); road('forest', 'town', null); road('town', 'eastroad'); road('eastroad', 'kingsroad'); road('eastroad', 'farms');
  road('town', 'watchhill'); road('forest', 'lamps'); road('town', 'fen'); road('fen', 'south'); road('town', 'south', null);
  road('town', 'homestead', null);
  // a stream down through the wood
  pen(c, [[W * 0.36, 0], [W * 0.35, H * 0.25], [W * 0.38, H * 0.45], [W * 0.34, H * 0.7], [W * 0.37, H]], r, { width: 2, color: 'rgba(60, 90, 120, 0.6)' });
  const marks = [];
  for (const p of VALLEY) {
    const [x, y] = P[p.id], k = S * 0.045, walked = p.area && known.includes(p.area);
    c.save(); c.strokeStyle = INK; c.fillStyle = INK; c.lineWidth = 1.3;
    if (p.kind === 'town') { for (let i = 0; i < 5; i++) { const hx = x + (i - 2) * k * 0.55, hy = y + (i % 2) * k * 0.4 - k * 0.2; c.strokeRect(hx - k * 0.22, hy - k * 0.18, k * 0.44, k * 0.36); pen(c, [[hx - k * 0.26, hy - k * 0.18], [hx, hy - k * 0.42], [hx + k * 0.26, hy - k * 0.18]], r); } }
    else if (p.kind === 'home') {
      c.strokeRect(x - k * .57, y - k * .12, k * 1.14, k * .73);
      pen(c, [[x - k * .78, y], [x, y - k * .72], [x + k * .78, y]], r);
      c.fillRect(x - k * .14, y + k * .13, k * .28, k * .48);
      c.fillRect(x + k * .35, y - k * .62, k * .18, k * .4);
    }
    else if (p.kind === 'wood') { for (let i = 0; i < 7; i++) { const tx = x + (r() - 0.5) * k * 2.4, ty = y + (r() - 0.5) * k * 1.3; c.beginPath(); c.arc(tx, ty, k * (0.25 + r() * 0.12), 0, Math.PI * 2); c.stroke(); pen(c, [[tx, ty + k * 0.3], [tx, ty + k * 0.5]], r); } }
    else if (p.kind === 'mill') {
      c.beginPath(); c.arc(x, y, k * 0.66, 0, Math.PI * 2); c.stroke();
      for (let i = 0; i < 4; i++) {
        const dx = k * 0.84 * Math.cos(i * Math.PI / 4), dy = k * 0.84 * Math.sin(i * Math.PI / 4);
        pen(c, [[x - dx, y - dy], [x + dx, y + dy]], r, { width: 1.1 });
      }
    }
    else if (p.kind === 'hill') { pen(c, [[x - k * 1.2, y + k * 0.3], [x - k * 0.4, y - k * 0.5], [x + k * 0.2, y + k * 0.1], [x + k * 0.8, y - k * 0.35], [x + k * 1.3, y + k * 0.3]], r); c.beginPath(); c.arc(x - k * 0.4, y - k * 0.7, k * 0.14, 0, Math.PI * 2); c.stroke(); }
    else if (p.kind === 'farms') { for (let i = 0; i < 7; i++) { const fx = x + ((i % 4) - 1.5) * k * 0.7, fy = y + Math.floor(i / 4) * k * 0.7 - k * 0.3; c.strokeRect(fx - k * 0.2, fy - k * 0.2, k * 0.4, k * 0.4); if (i) pen(c, [[fx - k * 0.28, fy - k * 0.28], [fx + k * 0.28, fy + k * 0.28]], r, { color: INK }); } }
    else if (p.kind === 'fen') { for (let i = 0; i < 3; i++) { const fy = y + (i - 1) * k * 0.35; pen(c, [[x - k, fy], [x - k * 0.5, fy - k * 0.12], [x, fy], [x + k * 0.5, fy - k * 0.12], [x + k, fy]], r, { width: 1.1 }); } }
    else { c.beginPath(); c.arc(x, y, k * 0.12, 0, Math.PI * 2); c.fill(); }
    c.restore();
    // Stagger adjacent names when the map is nearly square.
    const above = narrow && (p.id === 'forest' || p.id === 'eastroad');
    const ly = y + k * (above ? -1.85 : p.kind === 'road' ? 0.6 : 1.25);
    const size = Math.max(notes ? 10 : 0, S * (p.kind === 'town' ? 0.05 : 0.038));
    label(c, p.label, Math.min(W - S * 0.12, Math.max(S * 0.12, x)), ly, size, { halo: narrow });
    if (p.cross) pen(c, [[x - k, y - k * 0.6], [x + k, y + k * 0.6]], r, { width: 2.2 });
    if (notes && !narrow && p.note) label(c, p.note, Math.min(W - S * 0.14, Math.max(S * 0.14, x)), ly + size * 1.05, size * 0.72, { italic: true, color: INK_FAINT });
    if (walked) { c.save(); c.strokeStyle = RED; c.lineWidth = 1.8; c.beginPath(); c.ellipse(x, y, k * 1.7, k * 1.1, -0.1, 0, Math.PI * 2); c.stroke(); c.restore(); } // your own marks are in red
    if (here === p.id) { c.save(); c.fillStyle = RED; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? k * 0.18 : k * 0.42; c.lineTo(x + Math.cos(a) * rr, y - k * 0.95 + Math.sin(a) * rr); } c.fill(); c.restore(); }
    marks.push({ id: p.id, area: p.area, x, y, r: k * 1.6 });
  }
  // the compass, and the title in Bram's hand
  const cx = W - S * 0.09, cy = S * 0.1; pen(c, [[cx, cy + S * 0.05], [cx, cy - S * 0.05]], r, { width: 1.6 }); label(c, 'N', cx, cy - S * 0.075, S * 0.035);
  label(c, 'the valley, as I last walked it. B.O.', S * 0.04, H - S * 0.04, S * 0.033, { italic: true, color: INK_FAINT, align: 'left' });
  return marks;
}

export const MAP_INK = { INK, INK_FAINT, RED, pen, label, rand };

// A close view of Emberhollow and the rooms and gates along a quest route.
// Coordinates are tile positions in the built map, the same ones the actors use.
const ground = {
  water: '#779ba8', shallows: '#9db7c2', stairs: '#b89b75', wood: '#ba976e', path: '#dfca9d', dirt: '#c2a87a',
  cobble: '#cab99a', plaza: '#e0cda9', sand: '#d5bd8e', carpet: '#bd7862', chaos: '#977e9e', riftfloor: '#a09caa',
  home_floor: '#d7b083', floor_wood: '#d7b083', home_wall: '#77563c', wall_stone: '#72695e', dark: '#705643',
};
export function drawLocal(c, def, { k, x0, y0 }, home, land) {
  const town = def.id === 'town', yard = def.id === 'homestead', r = rand(22);
  c.save(); c.translate(x0, y0); c.scale(k, k);
  for (let z = 0; z < def.d; z++) for (let x = 0; x < def.w; x++) {
    const t = def.tiles[z * def.w + x];
    if (t.t === 'void' || (t.concealed && land?.areas?.millwater?.cave !== 'open')) continue;
    c.fillStyle = ground[t.t] || (def.indoor ? '#ccb58d' : t.block ? '#839564' : '#b9bf88');
    c.fillRect(x, z, 1.03, 1.03);
    if (t.block && t.t === 'grass' && r() < .36) {
      c.strokeStyle = '#596c47'; c.lineWidth = .16; c.beginPath(); c.arc(x + .5, z + .5, .37, 0, Math.PI * 2); c.stroke();
    } else if (t.block && def.indoor) {
      c.fillStyle = 'rgba(50,29,18,.31)'; c.fillRect(x, z, 1.03, 1.03);
    }
  }
  if (town || yard) {
    const roofs = ['roof_moss', 'roof_moss', 'roof_teal', 'roof_red'];
    const buildings = yard ? [...def.buildings, { ...def.slots.house, roof: roofs[home.level] }] : def.buildings;
    for (const b of buildings) {
      const { x, z, w, d } = b;
      c.fillStyle = 'rgba(48,30,19,.32)'; c.fillRect(x + .45, z + .55, w, d);
      c.fillStyle = b.roof === 'roof_slate' ? '#686b78' : b.roof === 'roof_teal' ? '#487774' : b.roof === 'roof_moss' ? '#687947' : '#a36049';
      c.strokeStyle = INK; c.lineWidth = .22; c.fillRect(x, z, w, d); c.strokeRect(x, z, w, d);
      c.fillStyle = 'rgba(252,225,170,.35)'; c.fillRect(x, z, w, d * .48);
      c.fillStyle = INK; c.fillRect((b.door ?? x + w / 2) - .48, z + d - .6, .96, 1);
    }
  }
  if (town) {
    const [fx, fz] = def.waypoints.fountain_side;
    const fountain = def.props.find((p) => p.kind === 'fountain');
    c.fillStyle = '#6c98a7'; c.strokeStyle = INK; c.lineWidth = .25;
    c.beginPath(); c.arc(fountain?.x ?? fx, fountain?.z ?? fz, 1.6, 0, Math.PI * 2); c.fill(); c.stroke();
  } else if (yard) {
    const { board, beds } = def.slots;
    c.fillStyle = INK; c.fillRect(board[0] - .83, board[1] - .34, 1.66, .68);
    for (const [i, bed] of home.beds.entries()) {
      const [x, z] = beds[i];
      c.fillStyle = bed.watered ? '#795032' : '#9c6c46'; c.fillRect(x, z, .94, .94);
      if (bed.crop) { c.fillStyle = '#a8c471'; c.fillRect(x + .2, z + .2, .55, .55); }
    }
  } else if (def.indoor || def.home) {
    c.fillStyle = '#71523c'; c.strokeStyle = '#eadab0'; c.lineWidth = .06;
    for (const p of def.props) if (p.kind === 'furniture' || p.kind === 'gateportal') {
      c.fillRect(p.x - .42, p.z - .32, .84, .64); c.strokeRect(p.x - .42, p.z - .32, .84, .64);
    }
  }
  c.restore();
}

// Dark edging keeps a quest diamond visible over the road, grass and blank paper.
// The tip of the stem is the exact interaction point, even when the label moves.
export function drawQuestPins(c, W, H, pins, player) {
  const placed = [], named = new Set();
  const dots = [...pins, ...(player ? [player] : [])];
  for (const p of pins) {
    const { x, y } = p, size = H < 225 ? 8 : 10;
    const top = y < size * 2 + 6 ? y + size + 4 : y - size - 4;
    c.save(); c.lineJoin = 'round';
    c.strokeStyle = '#211b21'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, top); c.stroke();
    c.fillStyle = '#241a18'; c.beginPath(); c.arc(x, y, 2.3, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(x, top - size); c.lineTo(x + size * .85, top); c.lineTo(x, top + size); c.lineTo(x - size * .85, top); c.closePath();
    c.strokeStyle = '#fff1c3'; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#211b21'; c.lineWidth = 2.3; c.stroke();
    c.fillStyle = '#ffcb4b'; c.fill(); c.fillStyle = '#211b21'; c.font = 'bold ' + (size + 3) + 'px Georgia, serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', x, top + .5); c.restore();
    p.py = top;
  }
  if (player) {
    c.save(); c.fillStyle = RED; c.strokeStyle = '#fff7d8'; c.lineWidth = 2;
    c.beginPath(); c.arc(player.x, player.y, 5, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore();
  }
  for (const p of pins) {
    if (named.has(p.label)) continue;
    c.save();
    const size = W < 500 || H < 245 ? 13 : 16, height = size + 8;
    c.font = 'bold ' + size + 'px ' + MAP_FONT;
    const width = Math.min(W - 12, c.measureText(p.label).width + 16);
    const right = p.x + 14, left = p.x - width - 14, above = p.py - height - 13, below = p.py + 14;
    const center = Math.min(W - width - 4, Math.max(4, p.x - width / 2));
    const options = [[right, p.py - height / 2], [left, p.py - height / 2], [center, above], [center, below]];
    const fits = ([x, y]) => x >= 3 && x + width <= W - 3 && y >= 3 && y + height <= H - 3
      && dots.every((d) => d.x < x - 10 || d.x > x + width + 10 || Math.max(d.y, d.py ?? d.y) < y - 10 || Math.min(d.y, d.py ?? d.y) > y + height + 10)
      && placed.every((b) => x > b.x + b.width + 2 || x + width + 2 < b.x || y > b.y + height + 2 || y + height + 2 < b.y);
    const at = options.find(fits);
    if (at) {
      const [x, y] = at;
      p.box = { x, y, width, height };
      placed.push(p.box); named.add(p.label);
      c.fillStyle = '#202030'; c.fillRect(x, y, width, height); c.strokeStyle = '#f5ca71'; c.strokeRect(x, y, width, height);
      c.fillStyle = '#fff1c5'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(p.label, x + width / 2, y + height / 2, width - 10);
    }
    c.restore();
  }
}

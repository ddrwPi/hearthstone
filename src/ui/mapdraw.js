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
function label(c, text, x, y, size, { color = INK, italic = false, align = 'center' } = {}) {
  c.save(); c.fillStyle = color; c.font = `${italic ? 'italic ' : ''}${Math.round(size)}px ${MAP_FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(text, x, y); c.restore();
}

// The valley. `known`: area ids you have walked; `here`: the place id you are in now. Returns where each place is
// drawn, so the screen can make them clickable.
export function drawValley(c, W, H, { known = [], here = null, notes = true } = {}) {
  const r = rand(11), S = Math.min(W, H), at = (p) => [p.x * W, p.y * H], P = Object.fromEntries(VALLEY.map((p) => [p.id, at(p)]));
  drawParchment(c, W, H, 5);
  const road = (a, b, dash = [6, 5]) => { const [x0, y0] = P[a], [x1, y1] = P[b], mx = (x0 + x1) / 2 + (r() - 0.5) * S * 0.04, my = (y0 + y1) / 2 + (r() - 0.5) * S * 0.04; pen(c, [[x0, y0], [mx, my], [x1, y1]], r, { width: 1.4, dash, color: INK_FAINT }); };
  road('deepwood', 'forest'); road('forest', 'town', null); road('town', 'eastroad'); road('eastroad', 'kingsroad'); road('eastroad', 'farms');
  road('town', 'watchhill'); road('forest', 'lamps'); road('town', 'fen'); road('fen', 'south'); road('town', 'south', null);
  // a stream down through the wood
  pen(c, [[W * 0.36, 0], [W * 0.35, H * 0.25], [W * 0.38, H * 0.45], [W * 0.34, H * 0.7], [W * 0.37, H]], r, { width: 2, color: 'rgba(60, 90, 120, 0.6)' });
  const marks = [];
  for (const p of VALLEY) {
    const [x, y] = P[p.id], k = S * 0.045, walked = p.area && known.includes(p.area);
    c.save(); c.strokeStyle = INK; c.fillStyle = INK; c.lineWidth = 1.3;
    if (p.kind === 'town') { for (let i = 0; i < 5; i++) { const hx = x + (i - 2) * k * 0.55, hy = y + (i % 2) * k * 0.4 - k * 0.2; c.strokeRect(hx - k * 0.22, hy - k * 0.18, k * 0.44, k * 0.36); pen(c, [[hx - k * 0.26, hy - k * 0.18], [hx, hy - k * 0.42], [hx + k * 0.26, hy - k * 0.18]], r); } }
    else if (p.kind === 'wood') { for (let i = 0; i < 7; i++) { const tx = x + (r() - 0.5) * k * 2.4, ty = y + (r() - 0.5) * k * 1.3; c.beginPath(); c.arc(tx, ty, k * (0.25 + r() * 0.12), 0, Math.PI * 2); c.stroke(); pen(c, [[tx, ty + k * 0.3], [tx, ty + k * 0.5]], r); } }
    else if (p.kind === 'hill') { pen(c, [[x - k * 1.2, y + k * 0.3], [x - k * 0.4, y - k * 0.5], [x + k * 0.2, y + k * 0.1], [x + k * 0.8, y - k * 0.35], [x + k * 1.3, y + k * 0.3]], r); c.beginPath(); c.arc(x - k * 0.4, y - k * 0.7, k * 0.14, 0, Math.PI * 2); c.stroke(); }
    else if (p.kind === 'farms') { for (let i = 0; i < 7; i++) { const fx = x + ((i % 4) - 1.5) * k * 0.7, fy = y + Math.floor(i / 4) * k * 0.7 - k * 0.3; c.strokeRect(fx - k * 0.2, fy - k * 0.2, k * 0.4, k * 0.4); if (i) pen(c, [[fx - k * 0.28, fy - k * 0.28], [fx + k * 0.28, fy + k * 0.28]], r, { color: INK }); } }
    else if (p.kind === 'fen') { for (let i = 0; i < 3; i++) { const fy = y + (i - 1) * k * 0.35; pen(c, [[x - k, fy], [x - k * 0.5, fy - k * 0.12], [x, fy], [x + k * 0.5, fy - k * 0.12], [x + k, fy]], r, { width: 1.1 }); } }
    else { c.beginPath(); c.arc(x, y, k * 0.12, 0, Math.PI * 2); c.fill(); }
    c.restore();
    const ly = y + k * (p.kind === 'road' ? 0.6 : 1.25), size = S * (p.kind === 'town' ? 0.05 : 0.038);
    label(c, p.label, Math.min(W - S * 0.12, Math.max(S * 0.12, x)), ly, size);
    if (p.cross) pen(c, [[x - k, y - k * 0.6], [x + k, y + k * 0.6]], r, { width: 2.2 });
    if (notes && p.note) label(c, p.note, Math.min(W - S * 0.14, Math.max(S * 0.14, x)), ly + size * 1.05, size * 0.72, { italic: true, color: INK_FAINT });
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

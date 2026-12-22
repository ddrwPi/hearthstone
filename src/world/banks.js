// Trace the water's edge once at map load. The collision grid stays intact. Land, slopes and
// water share the same curve samples, including on bends where four tiles meet.
import { noise2, rng } from '../art/pixel.js';
import { LEVEL } from './geo.js';

const wet = (t) => t?.t === 'water' || t?.t === 'shallows';
export const bordersWater = (ground, river) => wet(river) && natural(ground);
const natural = (t) => t?.h === 0 && ['grass', 'path', 'dirt', 'sand'].includes(t.t);
const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const up = [0, 1, 0];
const mix = (a, b, k) => a + (b - a) * k;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const at = ([x, z], y) => [x, y, z];
const uv = (points, units) => points.map(([x, , z]) => [x / units, -z / units]);

// Catmull-Rom between two neighbouring points along the same bank.
function curve(a, b, key, t) {
  const p = (a.prev || a)[key], q = a[key], r = b[key], s = (b.next || b)[key];
  return q.map((v, i) => v + 0.5 * t * (r[i] - p[i] + t * (2 * p[i] - 5 * v + 4 * r[i] - s[i] + t * (3 * (v - r[i]) + s[i] - p[i]))));
}

export function buildBanks({ w, d, tiles }, gb, edges, waterY) {
  const stride = w + 1, nodes = new Map(), spans = [], reeds = [], pebbles = [];
  const corners = (x, z) => { const i = z * stride + x; return [i + stride, i + stride + 1, i + 1, i]; };
  function node(i) {
    if (!nodes.has(i)) nodes.set(i, { x: i % stride, z: Math.floor(i / stride) });
    return nodes.get(i);
  }
  // Edges run clockwise around each pool, with the dry ground on the same side throughout.
  for (let i = 0; i < tiles.length; i++) {
    if (!wet(tiles[i])) continue;
    const x = i % w, z = Math.floor(i / w), ids = corners(x, z);
    dirs.forEach(([dx, dz], k) => {
      const nx = x + dx, nz = z + dz;
      if (nx < 0 || nz < 0 || nx >= w || nz >= d) return;
      const dry = tiles[nz * w + nx];
      if (!natural(dry)) return;
      const a = node(ids[(k + 1) % 4]), b = node(ids[k]);
      a.next = b; b.prev = a;
      const ford = tiles[i].t === 'shallows';
      if (ford) a.ford = b.ford = true;
      spans.push({ a, b, path: dry.t === 'path', ford });
    });
  }
  if (!spans.length) return { top: flatTop, reeds, pebbles };

  const noise = noise2(91, 64), fine = noise2(21, 64);
  for (const p of nodes.values()) {
    const { x, z, prev, next } = p;
    // The first and last point butt up to a built edge (e.g. the boards of a pier).
    if (!prev || !next) { p.land = p.water = [x, z]; continue; }
    const dx = next.x - prev.x, dz = next.z - prev.z, len = Math.hypot(dx, dz);
    const bend = len < 2, nx = -dz / len, nz = dx / len;
    const drift = (p.ford ? -0.06 : 0.055) + 0.49 * (noise(x * 0.46, z * 0.46) - 0.5) + 0.16 * (fine(x, z) - 0.5);
    const width = (bend ? 0.13 : 0.22) + fine(x + 12, z) * 0.16;
    const point = (offset) => [
      x + clamp((prev.x + next.x - 2 * x) * 0.245 + nx * offset, -0.34, 0.34),
      z + clamp((prev.z + next.z - 2 * z) * 0.245 + nz * offset, -0.34, 0.34),
    ];
    p.water = point(drift + width * 0.47);
    p.land = point(drift - width * 0.53);
  }

  for (const { a, b, path, ford } of spans) {
    const r = rng(1273 + a.x * 863 + a.z * 3217);
    const samples = a.samples = [];
    for (let i = 0; i <= 4; i++) {
      const land = curve(a, b, 'land', i / 4), water = curve(a, b, 'water', i / 4);
      // A broken turf lip, then damp soil sloping down into the stream.
      const k = 0.25 + 0.32 * fine(land[0] * 3, land[1] * 3);
      const lip = [mix(land[0], water[0], k), -0.035 - k * 0.06, mix(land[1], water[1], k)];
      const reach = 1.28 + fine(water[0] * 2, water[1] * 2) * 0.4;
      const wash = [mix(land[0], water[0], reach), waterY + 0.003, mix(land[1], water[1], reach)];
      samples.push({ land, water, lip, wash });
    }
    for (let i = 0; i < 4; i++) {
      const p = samples[i], q = samples[i + 1];
      const dx = q.water[0] - p.water[0], dz = q.water[1] - p.water[1], len = Math.hypot(dx, dz);
      const slope = [-dz / len * 0.6, 0.8, dx / len * 0.6];
      const shoulder = [p.lip, q.lip, at(q.land, 0), at(p.land, 0)];
      gb.quad(path ? 'path' : 'grass', ...shoulder, up, uv(shoulder, 2), [0.78, 0.78, 1, 1]);
      const u = ((a.x + a.z) % 2 + i / 4) / 2, v = u + 0.125;
      gb.quad(path ? 'dirt' : 'riverbank', at(p.water, waterY), at(q.water, waterY), q.lip, p.lip, slope,
        [[u, 0], [v, 0], [v, 1], [u, 1]], [0.7, 0.7, 1.1, 1.1]);
      gb.wall('dirt', ...p.water, ...q.water, -LEVEL, waterY, [-dz / len, 0, dx / len], 1, 0.25, 0.5);
      edges.quad('wash', p.wash, q.wash, at(q.water, waterY + 0.003), at(p.water, waterY + 0.003),
        up, [[u, 1], [v, 1], [v, 0], [u, 0]]);
    }
    // Leave the approaches clear. Clump sedges and worn pebbles in uneven patches.
    if (path || ford || !a.prev || !b.next) continue;
    if (r() < 0.37) {
      const count = 1 + Math.floor(3 * r());
      for (let j = 0; j < count; j++) {
        const [x, y, z] = samples[1 + j].lip;
        const variant = j === 0 ? Math.floor(r() * 3) : r() < 0.5 ? 0 : 2;
        reeds.push({ x, y: y - 0.04, z, variant, s: 0.58 + r() * 0.46, flip: r() < 0.5 });
      }
    } else if (r() < 0.48) {
      for (const j of r() < 0.55 ? [1, 3] : [2]) {
        const p = samples[j], size = 0.07 + r() * 0.14;
        pebbles.push([mix(p.land[0], p.water[0], 1.3), mix(p.land[1], p.water[1], 1.3), size, size * (0.6 + r() * 0.55)]);
      }
    }
  }

  // Only tessellate tiles touching a bank. The two sides visit each boundary in opposite order.
  function top(builder, key, x, z, y, units, colors = [1, 1, 1, 1], water = false) {
    const ids = corners(x, z);
    if (!ids.some((id) => nodes.has(id))) return flatTop(builder, key, x, z, y, units, colors);
    const side = water ? 'water' : 'land', centre = [x + 0.5, y, z + 0.5];
    const points = ids.map((id) => nodes.get(id)?.[side] || [id % stride, Math.floor(id / stride)]);
    if (key === 'water') colors = ids.map((id) => nodes.has(id) ? 1.34 : 1);
    const shade = colors.reduce((a, b) => a + b) / 4;
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4, a = nodes.get(ids[k]), b = nodes.get(ids[j]);
      const line = water ? (b && b.next === a && b.samples) : (a && a.next === b && a.samples);
      const point = (i) => at(line ? line[water ? 4 - i : i][side] : points[k].map((v, c) => mix(v, points[j][c], i / 4)), y);
      const step = line ? 1 : 2;
      for (let i = 0; i < 4; i += step * 2) {
        const pts = [centre, point(i), point(i + step), point(i + 2 * step)];
        const color = (n) => mix(colors[k], colors[j], n / 4);
        builder.quad(key, ...pts, up, uv(pts, units), [shade, color(i), color(i + step), color(i + 2 * step)]);
      }
    }
  }
  return { top, reeds, pebbles };
}

function flatTop(builder, key, x, z, y, units, colors) {
  builder.top(key, x, z, x + 1, z + 1, y, units, colors);
}

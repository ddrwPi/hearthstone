// Routes (WORLD_PLAN.md §6, step 4a): a way across a map's tiles from one point to another that walks round
// things and takes stairs only at their ends, by the same step rule the player walks by (World.canStep). A* over
// tile centres, eight ways, never cutting a corner past something solid; then pulled straight wherever a straight
// line is clear, so people walk the road rather than zig-zag along it.

const ROAD = new Set(['path', 'plaza', 'cobble', 'dirt', 'carpet', 'floor_wood']);
const D8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];

// Binary heap of [f, index].
class Heap {
  constructor() { this.a = []; }
  push(f, i) { const a = this.a; a.push([f, i]); let k = a.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (a[p][0] <= a[k][0]) break; [a[p], a[k]] = [a[k], a[p]]; k = p; } }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) { a[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < a.length && a[l][0] < a[m][0]) m = l; if (r < a.length && a[r][0] < a[m][0]) m = r; if (m === k) break; [a[m], a[k]] = [a[k], a[m]]; k = m; } }
    return top;
  }
  get size() { return this.a.length; }
}

// The tile a person may stand in: not solid, and with room for a body (radius r) at its centre.
function standable(world, x, z) {
  const cx = x + 0.5, cz = z + 0.5;
  return !world.blocked(cx, cz) && world.canStep(cx, cz, cx, cz);
}

// The nearest standable tile to (x, z), looking out a few tiles: spots and doors sit next to walls.
function nearestOpen(world, x, z, reach = 3) {
  const tx = Math.floor(x), tz = Math.floor(z);
  if (standable(world, tx, tz)) return [tx, tz];
  let best = null, bd = 1e9;
  for (let dz = -reach; dz <= reach; dz++) for (let dx = -reach; dx <= reach; dx++) {
    if (!standable(world, tx + dx, tz + dz)) continue;
    const d = dx * dx + dz * dz; if (d < bd) { bd = d; best = [tx + dx, tz + dz]; }
  }
  return best;
}

// A straight walk from a to b is clear: every quarter tile along it may be stepped onto from the one before.
function clearLine(world, ax, az, bx, bz) {
  const len = Math.hypot(bx - ax, bz - az), n = Math.ceil(len / 0.25);
  let px = ax, pz = az;
  for (let i = 1; i <= n; i++) {
    const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n;
    for (const [ox, oz] of [[0, 0], [0.28, 0.28], [-0.28, 0.28], [0.28, -0.28], [-0.28, -0.28]]) if (world.blocked(x + ox, z + oz)) return false;
    if (!world.canStep(px, pz, x, z)) return false;
    px = x; pz = z;
  }
  return true;
}

// From (ax, az) to (bx, bz) on `world`: a list of points to walk through, ending at (bx, bz), or null if there is
// no way. `limit` caps the search so a hopeless route on a big map costs little.
export function tileRoute(world, ax, az, bx, bz, limit = 12000) {
  const { w, d } = world.def;
  const s = nearestOpen(world, ax, az), g = nearestOpen(world, bx, bz);
  if (!s || !g) return null;
  if (s[0] === g[0] && s[1] === g[1]) return [[bx, bz]];
  const I = (x, z) => z * w + x, start = I(...s), goal = I(...g);
  const gs = new Float32Array(w * d).fill(Infinity), from = new Int32Array(w * d).fill(-1), shut = new Uint8Array(w * d);
  const h = (i) => { const x = i % w, z = (i / w) | 0, dx = Math.abs(x - g[0]), dz = Math.abs(z - g[1]); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
  const open = new Heap(); gs[start] = 0; open.push(h(start), start);
  let seen = 0, found = false;
  while (open.size && seen < limit) {
    const [, i] = open.pop(); if (shut[i]) continue; shut[i] = 1; seen++;
    if (i === goal) { found = true; break; }
    const x = i % w, z = (i / w) | 0;
    for (const [dx, dz, c] of D8) {
      const nx = x + dx, nz = z + dz; if (nx < 0 || nz < 0 || nx >= w || nz >= d) continue;
      const j = I(nx, nz); if (shut[j] || !standable(world, nx, nz)) continue;
      if (!world.canStep(x + 0.5, z + 0.5, nx + 0.5, nz + 0.5)) continue;
      if (dx && dz && (!standable(world, x + dx, z) || !standable(world, x, z + dz) || !world.canStep(x + 0.5, z + 0.5, x + dx + 0.5, z + 0.5) || !world.canStep(x + 0.5, z + 0.5, x + 0.5, z + dz + 0.5))) continue; // no corner-cutting
      const ng = gs[i] + c + (ROAD.has(world.tile(nx, nz)?.t) ? 0 : 0.35); // people keep to paths when they can
      if (ng < gs[j]) { gs[j] = ng; from[j] = i; open.push(ng + h(j), j); }
    }
  }
  if (!found) return null;
  const pts = []; for (let i = goal; i !== -1 && i !== start; i = from[i]) pts.push([i % w + 0.5, ((i / w) | 0) + 0.5]);
  pts.reverse(); pts[pts.length - 1] = [bx, bz];
  return pts;
}

export function route(world, ax, az, bx, bz, limit) {
  const pts = tileRoute(world, ax, az, bx, bz, limit);
  if (!pts) return null;
  // Pull straight: from each point, jump to the furthest later point in clear sight.
  const out = []; let cur = [ax, az], k = 0;
  while (k < pts.length) {
    let far = k; for (let j = pts.length - 1; j > k; j--) if (clearLine(world, cur[0], cur[1], pts[j][0], pts[j][1])) { far = j; break; }
    out.push(pts[far]); cur = pts[far]; k = far + 1;
  }
  return out;
}

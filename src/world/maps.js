// Map definitions built from primitives (deterministic, seeded). Heights are in half-units (h=2 -> 1.0 world units).
import { rng, noise2 } from '../art/pixel.js';
import { FLORA_SHEETS } from '../art/flora_sheets.js';
import { INTERIORS } from './interiors.js';
import { GATE_TIERS } from '../data/gates.js';
import { sootAt, SILL } from '../data/hearth.js';
import { CH1 } from '../data/ch1.js';
import { CH2_TEXT, coldLevel } from '../data/ch2.js';
import { LAND_TEXT } from '../data/land.js';
import { G } from '../core/state.js';
import { flights, apronTiles, stairRamp, stepRule } from './steps.js';

// --- Camera occlusion -------------------------------------------------------------------------------------------
// The camera sits high to the south, so a sprite hides the ground *north* of its base: a point u units up a
// (leaned-back) sprite covers the ground OCCLUDE_K * u tiles behind it. Tall trees are only allowed where that
// strip holds nothing the player needs to see, which is the HD-2D rule of "tall behind the lane, low in front".
export const OCCLUDE_K = 1.35;
// Canopy extents in world units at scale 1: u0..u1 = height range of the foliage, hw = half-width, tri = cone.
export const TREE_SHAPE = {
  oak: { u0: 2.0, u1: 5.1, hw: 1.5 },
  pine: { u0: 0.9, u1: 5.3, hw: 1.3, tri: true },
};
// Buildings hide ground the same way, and they cannot dissolve as a canopy does: a street lies in front of the
// buildings that face it, never behind one (WORLD_PLAN.md §9, rule 6). roofAt() is the height of a building's
// walls and roof over (x, z), the shapes buildings.js builds (walls 2.8 / 4.5 / 6.2 high for one, two or three
// floors, a ridge 0.42 of the span + 0.3 above them, 0.4 of overhang), or -1 off it; `base` is the ground under
// it. shadowOf() names the building hiding a point `y` up over (x, z), looking toward the camera, or null.
// BODY_H: the check looks at a person's middle, so someone shown from the waist up counts as seen.
export const BODY_H = 1.0;
export const WALL_H = [0, 2.8, 4.5, 6.2];
export function roofAt(b, x, z, base = 0) {
  const oh = 0.4, x0 = b.x, x1 = b.x + b.w, z0 = b.z, z1 = b.z + b.d, ry = base + WALL_H[b.floors || 1];
  if (x < x0 - oh || x > x1 + oh || z < z0 - oh || z > z1 + oh) return -1;
  const span = b.ridge === 'z' ? b.w : b.d, off = b.ridge === 'z' ? Math.abs(x - (x0 + x1) / 2) : Math.abs(z - (z0 + z1) / 2);
  return ry - 0.18 + (span * 0.42 + 0.48) * Math.max(0, 1 - off / (span / 2 + oh));
}
export function shadowOf(buildings, x, z, y, baseOf = () => 0) {
  for (const b of buildings) {
    if (x < b.x - 0.4 || x > b.x + b.w + 0.4 || z > b.z + b.d + 0.4 || z < b.z - 0.4 - 16) continue;
    const base = baseOf(b), inX = x >= b.x && x <= b.x + b.w;
    for (let zz = Math.max(z, b.z - 0.4); zz <= b.z + b.d + 0.4; zz += 0.05) {
      const top = roofAt(b, x, zz, base), ry = y + (zz - z) / OCCLUDE_K; // the line toward the camera, at zz
      const bottom = inX && zz >= b.z && zz <= b.z + b.d ? base : base + WALL_H[b.floors || 1] - 0.35; // past the walls, only the eaves
      if (ry < top && ry > bottom) return b;
    }
  }
  return null;
}
// Drawn trees (tools/process_flora.py) carry their own measured shape per variant; the constants above describe the
// procedural sprites and are the fallback.
export const treeVariants = (kind) => FLORA_SHEETS[kind]?.length || 3;
export const treeShape = (kind, variant = 0) => { const d = FLORA_SHEETS[kind]; return d?.length ? d[variant % d.length] : TREE_SHAPE[kind] || TREE_SHAPE.oak; };
const KEY_TILES = new Set(['path', 'cobble', 'plaza', 'stairs', 'wood', 'farmland', 'chaos']);
const TREE_SCALES = [1.2, 1.0, 0.85, 0.72];

export class MapBuilder {
  // `origin` lets a map grow north or west without renumbering what is already on it: every coordinate the map
  // code writes is relative to the origin, and the builder stores world coordinates (local + origin). The town
  // keeps its original numbering this way, with new districts at negative coordinates.
  constructor(id, w, d, base = { t: 'grass', h: 0 }, origin = [0, 0]) {
    this.id = id; this.w = w; this.d = d; this.ox = origin[0]; this.oz = origin[1];
    this.tiles = Array.from({ length: w * d }, () => ({ ...base, block: false }));
    this.decor = []; this.props = []; this.buildings = []; this.resources = []; this.spawns = [];
    this.waypoints = {}; this.entries = {}; this.exits = []; this.triggers = []; this.slots = {};
    this.stats = { stripped: 0, widened: 0, filled: 0 }; // what the ground rules took out or filled in, for the map check
  }
  cell(x, z) { return (x < 0 || z < 0 || x >= this.w || z >= this.d) ? null : this.tiles[z * this.w + x]; } // by world tile index
  at(x, z) { return this.cell(Math.floor(x) + this.ox, Math.floor(z) + this.oz); } // by local coordinate
  set(x, z, p) { const t = this.at(x, z); if (t) Object.assign(t, p); }
  rect(x0, z0, x1, z1, p) { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) this.set(x, z, p); return this; }
  ellipse(cx, cz, rx, rz, p) { for (let z = Math.floor(cz - rz); z <= cz + rz; z++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const dx = (x + 0.5 - cx) / rx, dz = (z + 0.5 - cz) / rz; if (dx * dx + dz * dz <= 1) this.set(x, z, p); } return this; }
  path(points, width = 2, p = { t: 'path' }) {
    for (let i = 0; i < points.length - 1; i++) {
      const [ax, az] = points[i], [bx, bz] = points[i + 1]; const len = Math.hypot(bx - ax, bz - az);
      for (let s = 0; s <= len * 3; s++) {
        const t = s / (len * 3), x = ax + (bx - ax) * t, z = az + (bz - az) * t;
        for (let dz = -width; dz <= width; dz++) for (let dx = -width; dx <= width; dx++) if (Math.hypot(dx, dz) <= width / 2 && this.at(x + dx, z + dz)?.t !== 'stairs') this.set(x + dx, z + dz, p); // a path laid up to a flight of stairs must not pave over it
      }
    }
    return this;
  }
  block(x, z) { const t = this.at(x, z); if (t) { t.block = true; delete t.post; } } // whatever else is put on a post's tile makes the whole tile solid again
  tree(x, z, kind = 'oak', variant = 0, scale = 1) { this.decor.push({ kind: 'tree', tree: kind, variant, x: x + this.ox, z: z + this.oz, scale }); this.block(x, z); }
  // A hand-placed tree. It goes at (x, z) if its canopy there hides no must-see ground, else a tile away, else
  // smaller, else nowhere: no tree placed by hand can cover a path, paving, stairs or kept ground.
  accent(x, z, kind, variant = 1, want = 1, tol = 4) {
    for (const [dx, dz] of [[0, 0], [0, 1], [1, 0], [-1, 0], [1, 1], [-1, 1], [0, 2], [0, -1]]) {
      const tx = x + dx, tz = z + dz; if (!this.free(tx, tz) || this.at(tx, tz).apron || KEY_TILES.has(this.at(tx, tz).t)) continue;
      const s = this.fitScale(tx, tz, kind, variant, want, tol); if (s >= 0.85) { this.tree(tx, tz, kind, variant, s); return true; }
    }
    return false;
  }
  // Lanes are two tiles wide (WORLD_PLAN.md §9, rule 4). Every point of interest must be reachable by a body two
  // tiles across. Where planted trees or hedge make the only way to one single file, the fewest of them are taken
  // out along the way, as thickets() tunnels through a stand. Buildings and props are the map's to fix: the map
  // check reports those.
  widen() {
    const { w, d } = this, T = (x, z) => this.cell(x, z), I = (x, z) => z * w + x, N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], Q = [[0, 0], [1, 0], [0, 1], [1, 1]];
    const e = Object.values(this.entries)[0]; if (!e) return;
    const stairs = []; for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) { const t = T(x, z); if (t.t === 'stairs') { const r = stairRamp(T, x, z); t.ramp = r && { dx: r.dx, dz: r.dz, lo: r.lo, hi: r.hi }; stairs.push(t); } }
    const fixed = new Set([...this.buildings.flatMap((b) => { const o = []; for (let z = b.z; z < b.z + b.d; z++) for (let x = b.x; x < b.x + b.w; x++) o.push(I(x, z)); return o; }), ...this.props.filter((p) => SOLID_PROPS.has(p.kind) && p.solid !== false).map((p) => I(Math.floor(p.x), Math.floor(p.z))), ...this.resources.map((q) => I(Math.floor(q.x), Math.floor(q.z)))]);
    const plantedAt = new Map(); for (const q of this.decor) if ((q.kind === 'tree' || q.kind === 'bush') && q.y === undefined) { const k = I(Math.floor(q.x), Math.floor(q.z)); if (!plantedAt.has(k)) plantedAt.set(k, []); plantedAt.get(k).push(q); }
    const ground = (t) => t && t.t !== 'water' && t.t !== 'void';
    const open = (x, z) => { const t = T(x, z); return ground(t) && !t.block; };
    const clearable = (x, z) => { const t = T(x, z); return ground(t) && t.block && !fixed.has(I(x, z)) && plantedAt.has(I(x, z)); };
    const fits = (x, z, loose) => { for (const [ox, oz] of Q) if (!(open(x + ox, z + oz) || (loose && clearable(x + ox, z + oz)))) return false; const a = T(x, z), b = T(x + 1, z), c = T(x, z + 1), dd = T(x + 1, z + 1); return stepRule(a, b, 1, 0) && stepRule(a, c, 0, 1) && stepRule(b, dd, 0, 1) && stepRule(c, dd, 1, 0); };
    const moves = (x, z, dx, dz) => Q.every(([ox, oz]) => stepRule(T(x + ox, z + oz), T(x + ox + dx, z + oz + dz), dx, dz));
    const inside = (x, z) => x >= 0 && z >= 0 && x < w - 1 && z < d - 1;
    const flood = () => {
      const wide = new Uint8Array(w * d), ex = Math.floor(e[0]) + this.ox, ez = Math.floor(e[1]) + this.oz;
      const s0 = [[ex, ez], [ex - 1, ez], [ex, ez - 1], [ex - 1, ez - 1]].find(([x, z]) => inside(x, z) && fits(x, z)); if (!s0) return wide;
      const q = [s0]; wide[I(...s0)] = 1;
      while (q.length) { const [x, z] = q.pop(); for (const [dx, dz] of N4) { const nx = x + dx, nz = z + dz; if (!inside(nx, nz) || wide[I(nx, nz)] || !fits(nx, nz) || !moves(x, z, dx, dz)) continue; wide[I(nx, nz)] = 1; q.push([nx, nz]); } }
      return wide;
    };
    // Only points someone can already reach single file are widened to; ground the map keeps out of reach on
    // purpose (past a barred gate, behind a fence) is never tunnelled to.
    const seen = new Uint8Array(w * d); { const q = [[Math.floor(e[0]) + this.ox, Math.floor(e[1]) + this.oz]]; seen[I(...q[0])] = 1; while (q.length) { const [x, z] = q.pop(), a = T(x, z); for (const [dx, dz] of N4) { const b = T(x + dx, z + dz); if (!ground(b) || b.block || seen[I(x + dx, z + dz)] || !stepRule(a, b, dx, dz)) continue; seen[I(x + dx, z + dz)] = 1; q.push([x + dx, z + dz]); } } }
    let wide = flood();
    const covered = (x, z) => Q.some(([ox, oz]) => inside(x - ox, z - oz) && wide[I(x - ox, z - oz)]);
    for (const [px, pz, rad] of this.reachPoints()) {
      const near = [];
      for (let z = Math.floor(pz - rad - 1); z <= pz + rad + 1; z++) for (let x = Math.floor(px - rad - 1); x <= px + rad + 1; x++) if (T(x, z) && Math.hypot(x + 0.5 - px, z + 0.5 - pz) <= rad + 0.25) near.push([x, z]);
      if (!near.some(([x, z]) => seen[I(x, z)]) || near.some(([x, z]) => covered(x, z))) continue;
      // Cheapest way out to ground a wide body already reaches, counting each planted tile it would take out.
      const cost = new Map(), prev = new Map(), dq = [], walkable = (ax, az) => Q.every(([qx, qz]) => !T(ax + qx, az + qz)?.shut);
      for (const [x, z] of near) for (const [ox, oz] of Q) { const ax = x - ox, az = z - oz; if (!inside(ax, az) || !fits(ax, az, true) || !walkable(ax, az) || cost.has(I(ax, az))) continue; const c = Q.filter(([qx, qz]) => clearable(ax + qx, az + qz)).length; cost.set(I(ax, az), c); prev.set(I(ax, az), -1); dq.push([c, ax, az]); }
      let hit = -1;
      while (dq.length) {
        dq.sort((a, b) => a[0] - b[0]); const [c, x, z] = dq.shift(); if (c > cost.get(I(x, z))) continue;
        if (wide[I(x, z)]) { hit = I(x, z); break; }
        for (const [dx, dz] of N4) { const nx = x + dx, nz = z + dz; if (!inside(nx, nz) || !fits(nx, nz, true) || !walkable(nx, nz) || !moves(x, z, dx, dz)) continue; const nc = c + Q.filter(([qx, qz]) => clearable(nx + qx, nz + qz)).length; if (cost.has(I(nx, nz)) && cost.get(I(nx, nz)) <= nc) continue; cost.set(I(nx, nz), nc); prev.set(I(nx, nz), I(x, z)); dq.push([nc, nx, nz]); }
      }
      if (hit < 0) continue;
      for (let k = hit; k >= 0; k = prev.get(k)) { const x = k % w, z = Math.floor(k / w); for (const [qx, qz] of Q) if (clearable(x + qx, z + qz)) { for (const q of plantedAt.get(I(x + qx, z + qz))) q.gone = true; plantedAt.delete(I(x + qx, z + qz)); T(x + qx, z + qz).block = false; } }
      wide = flood();
    }
    this.stats.widened = this.decor.filter((q) => q.gone).length; this.decor = this.decor.filter((q) => !q.gone);
    for (const t of stairs) delete t.ramp;
  }
  // Everything the player must be able to walk up to, as [x, z, r] in world coordinates: within r of the point is
  // close enough. The same list the map check (tools/checks/maps.mjs) walks to.
  reachPoints() {
    const { ox, oz } = this, out = [];
    for (const q of this.resources) out.push([q.x, q.z, 1.4]);
    for (const q of this.spawns) out.push([q.x, q.z, q.r]);
    for (const v of Object.values(this.entries)) out.push([v[0] + ox, v[1] + oz, 0.8]);
    for (const t of this.triggers) out.push([t.x + ox, t.z + oz, t.r]);
    for (const v of Object.values(this.waypoints)) out.push([v[0] + ox, v[1] + oz, 1.2]);
    for (const x of this.exits) out.push([(x.x0 + x.x1) / 2 + ox, (x.z0 + x.z1) / 2 + oz, Math.max(x.x1 - x.x0, x.z1 - x.z0) / 2 + 0.6]);
    for (const b of this.buildings) if (b.interact) out.push([b.door ?? b.x + b.w / 2, b.z + b.d + 0.4, 1.2]);
    for (const p of this.props) {
      if (p.use) out.push([p.x + (p.use.dx || 0), p.z + (p.use.dz ?? 0.9), p.use.r || 1.3]);
      if (p.read) out.push([p.x + (p.read.dx || 0), p.z + (p.read.dz ?? 0.8), p.read.r || 1.3]);
      if (p.shop) out.push([p.x, p.z + 0.9, 1.3]);
      const fixed = REACH_PROPS[p.kind];
      if (fixed && !(p.kind === 'gate' && !p.gate && !p.district && !p.rank)) out.push([p.x, p.z + fixed[0] * (p.kind === 'gate' ? (p.side || 1) : 1), fixed[1]]);
    }
    return out;
  }
  // Ground the map fences off on purpose (a back yard, a garden behind a fence, the road past a barred gate). The
  // map check does not count it as open ground nobody can reach.
  shut(x0, z0, x1, z1) { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) this.set(x, z, { shut: true }); return this; }
  // Open ground in a building's shadow (rule 6) is planted out with hedge, as Octopath leaves nothing walkable behind
  // a building but a secret. Only plain ground is planted: paving, stairs and anything already solid are left.
  hedge(x0, z0, x1, z1) {
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      const t = this.at(x, z); if (!t || t.block || t.t === 'water' || t.t === 'void' || KEY_TILES.has(t.t)) continue;
      t.block = true; this.decor.push({ kind: 'bush', x: x + this.ox + 0.5, z: z + this.oz + 0.5, variant: Math.abs(x * 7 + z * 3) % 3, big: true });
    }
    return this;
  }
  // Open ground nobody can reach in a pocket of six tiles or fewer (a sliver behind a fence, a gap between two
  // buildings, a corner walled off by trees) is planted with hedge and made solid, so nothing looks walkable that
  // is not. Bigger pockets are left for the map check to report: they are a mistake, or should be shut().
  fillPockets(most = 6) {
    const { w, d } = this, T = (x, z) => this.cell(x, z), I = (x, z) => z * w + x, N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const e = Object.values(this.entries)[0]; if (!e) return;
    const stairs = []; for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) { const t = T(x, z); if (t.t === 'stairs') { const r = stairRamp(T, x, z); t.ramp = r && { dx: r.dx, dz: r.dz, lo: r.lo, hi: r.hi }; stairs.push(t); } }
    const open = (t) => t && !t.block && t.t !== 'water' && t.t !== 'void';
    const seen = new Uint8Array(w * d), q = [[Math.floor(e[0]) + this.ox, Math.floor(e[1]) + this.oz]]; seen[I(...q[0])] = 1;
    while (q.length) { const [x, z] = q.pop(), a = T(x, z); for (const [dx, dz] of N4) { const b = T(x + dx, z + dz); if (!open(b) || seen[I(x + dx, z + dz)] || !stepRule(a, b, dx, dz)) continue; seen[I(x + dx, z + dz)] = 1; q.push([x + dx, z + dz]); } }
    for (const t of stairs) delete t.ramp; // the world works the flights out again when it builds the map
    const done = new Uint8Array(w * d);
    for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) {
      if (done[I(x, z)] || seen[I(x, z)] || !open(T(x, z)) || T(x, z).shut) continue;
      const cells = [[x, z]], st = [[x, z]]; done[I(x, z)] = 1;
      while (st.length) { const [cx, cz] = st.pop(); for (const [dx, dz] of N4) { const nx = cx + dx, nz = cz + dz, t = T(nx, nz); if (!t || done[I(nx, nz)] || seen[I(nx, nz)] || !open(t) || t.shut) continue; done[I(nx, nz)] = 1; cells.push([nx, nz]); st.push([nx, nz]); } }
      if (cells.length > most) continue;
      this.stats.filled += cells.length;
      for (const [cx, cz] of cells) { T(cx, cz).block = true; this.decor.push({ kind: 'bush', x: cx + 0.5, z: cz + 0.5, variant: (cx * 7 + cz * 3) % 3, big: true }); }
    }
  }
  free(x, z) { const t = this.at(x, z); return t && !t.block && t.t !== 'water' && t.t !== 'void'; }
  // Marks ground the camera must always be able to see (never hidden by a canopy, never swallowed by a thicket).
  keep(cx, cz, rad) { for (let z = Math.floor(cz - rad); z <= cz + rad; z++) for (let x = Math.floor(cx - rad); x <= cx + rad; x++) if (Math.hypot(x + 0.5 - cx, z + 0.5 - cz) <= rad) this.set(x, z, { keep: true }); }
  keepPoints() { const L = (q) => [q.x - this.ox, q.z - this.oz]; return [...this.resources.map((q) => [...L(q), 1.6]), ...this.spawns.map((q) => [...L(q), q.r + 0.5]), ...Object.values(this.entries).map((q) => [q[0], q[1], 2.5]), ...this.triggers.map((q) => [q.x, q.z, q.r]), ...this.props.filter((q) => q.kind !== 'shaft' && q.kind !== 'fence' && q.kind !== 'balustrade').map((q) => [q.x - this.ox, q.z - this.oz + 0.8, 1.5])]; } // in local coordinates
  markKeep() { this.markAprons(); for (const [x, z, rad] of this.keepPoints()) this.keep(x, z, rad); }
  // Stair aprons (WORLD_PLAN.md §9, rule 1): the ground round each flight is marked `apron`. Nothing is planted on
  // it, no canopy may hang over it (seeClass counts it as must-see) and done() strips any tree or bush that still
  // stands there. Run again whenever trees are planted, so stairs laid after markKeep() are covered too.
  markAprons() {
    const T = (x, z) => this.cell(x, z);
    for (const f of flights(T, this.w, this.d)) for (const [x, z, corner] of apronTiles(f)) { const t = T(x, z); if (t && t.t !== 'void') { t.apron = true; if (!corner) t.apronCore = true; } }
  }
  // What a canopy would be hiding on this tile: 0 nothing (off-map, water, void, solid), 1 open ground, 2 must-see.
  seeClass(x, z) {
    const t = this.at(x, z); if (!t || t.t === 'water' || t.t === 'void') return 0;
    if (t.keep || t.apron || KEY_TILES.has(t.t)) return 2;
    return t.block ? 0 : 1;
  }
  // True if a tree of this kind/scale at (x,z) hides no must-see tile and at most `tol` tiles of open ground.
  treeFits(x, z, kind, variant, scale, tol = 2) {
    const sh = treeShape(kind, variant), base = this.at(x, z); if (!base) return false;
    const lift = Math.max(0, base.h) * 0.5 * 1.15; // trees on raised ground reach further back
    const zNear = z - lift - OCCLUDE_K * sh.u0 * scale, zFar = z - lift - OCCLUDE_K * sh.u1 * scale, hw = sh.hw * scale;
    const zc = (zNear + zFar) / 2, rz = (zNear - zFar) / 2;
    let open = 0;
    for (let tz = Math.floor(zFar); tz <= Math.floor(zNear); tz++) for (let tx = Math.floor(x - hw); tx <= Math.floor(x + hw); tx++) {
      const cx = tx + 0.5, cz = tz + 0.5; if (cz < zFar || cz > zNear) continue;
      if (sh.tri) { if (Math.abs(cx - x) > hw * (cz - zFar) / (zNear - zFar) + 0.25) continue; }
      else if (((cx - x) / hw) ** 2 + ((cz - zc) / rz) ** 2 > 1) continue;
      const c = this.seeClass(tx, tz); if (c === 2) return false; if (c === 1 && ++open > tol) return false;
    }
    return true;
  }
  // Largest scale (<= want) at which the tree fits, or 0.
  fitScale(x, z, kind, variant, want, tol) { for (const s of TREE_SCALES) if (s <= want + 0.2 && this.treeFits(x, z, kind, variant, Math.min(s, want), tol)) return Math.min(s, want); return 0; }
  forest(x0, z0, x1, z1, density, r, kinds = ['oak', 'pine'], avoid = null, { low = null, tol = 2 } = {}) {
    this.markAprons();
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      if (r() > density || !this.free(x, z)) continue;
      const t = this.at(x, z); if (t.keep || ['path', 'cobble', 'plaza', 'stairs', 'farmland', 'wood'].includes(t.t)) continue;
      if (avoid && avoid(x, z)) continue;
      const tx = x + 0.3 + r() * 0.4, tz = z + 0.3 + r() * 0.4, kind = kinds[Math.floor(r() * kinds.length)], variant = Math.floor(r() * treeVariants(kind)), want = 0.85 + r() * 0.35;
      if (t.apron) continue; // after the draws, so the trees beyond stay where they were
      const s = this.fitScale(tx, tz, kind, variant, want, tol);
      if (s) this.tree(tx, tz, kind, variant, s);
      else if (low) { this.decor.push({ kind: low, x: tx + this.ox, z: tz + this.oz, variant, big: true }); this.block(x, z); } // too tall here: a low hedge instead
    }
  }
  // Solid stands of trees the player walks around. A noise field picks the blobs; must-see ground is kept clear,
  // every point of interest stays reachable, and each stand is filled back-to-front so its far (north) edge is low.
  thickets(r, { seed = 1, scale = 7, cut = 0.5, border = 3, kinds = ['oak', 'pine'], borderKinds = kinds, from = null, density = 0.42, margin = 1, extra = null } = {}) {
    // Works in world tile indices throughout; `from`, the points of interest and `extra` (a test for land that is
    // forest regardless of the noise) are given in local coordinates.
    this.markAprons();
    const ox = this.ox, oz = this.oz;
    const { w, d } = this, n = noise2(seed, 16), idx = (x, z) => z * w + x;
    const bx = border.x ?? border, bz = border.z ?? border, rim = (x, z) => Math.min(x, w - 1 - x) < bx || Math.min(z, d - 1 - z) < bz; // the solid ring that hides the map edge
    const wild = (t) => t && t.t === 'grass' && !t.block && !t.keep;
    // Breathing room beside paths and other must-see tiles.
    const near = new Uint8Array(w * d);
    for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) { const t = this.cell(x, z); if (t.keep || KEY_TILES.has(t.t)) for (let dz = -margin; dz <= margin; dz++) for (let dx = -margin; dx <= margin; dx++) if (x + dx >= 0 && z + dz >= 0 && x + dx < w && z + dz < d) near[idx(x + dx, z + dz)] = 1; }
    const thick = new Uint8Array(w * d);
    for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) {
      if (!wild(this.cell(x, z)) || near[idx(x, z)]) continue;
      const v = n(x / scale, z / scale) * 0.75 + n(x / (scale * 0.45) + 5.3, z / (scale * 0.45) + 9.1) * 0.25;
      if (rim(x, z) || v > cut || (extra && extra(x - ox, z - oz))) thick[idx(x, z)] = 1;
    }
    // Reachability: flood from the entry; tunnel a 2-wide lane through any stand that cuts a point of interest off.
    const step = (a, b) => a.h === b.h || ((a.t === 'stairs' || b.t === 'stairs') && Math.abs(a.h - b.h) <= 1);
    const land = (t) => t && t.t !== 'water' && t.t !== 'void';
    const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const flood = () => {
      const seen = new Uint8Array(w * d), q = [[Math.floor(from[0]) + ox, Math.floor(from[1]) + oz]]; seen[idx(q[0][0], q[0][1])] = 1;
      while (q.length) { const [x, z] = q.pop(), a = this.cell(x, z); for (const [dx, dz] of N4) { const b = this.cell(x + dx, z + dz); if (!land(b) || b.block || thick[idx(x + dx, z + dz)] || seen[idx(x + dx, z + dz)] || !step(a, b)) continue; seen[idx(x + dx, z + dz)] = 1; q.push([x + dx, z + dz]); } }
      return seen;
    };
    if (from) for (const [px, pz] of this.keepPoints()) {
      let seen = flood(); const sx = Math.floor(px) + ox, sz = Math.floor(pz) + oz;
      const reached = (x, z) => x >= 0 && z >= 0 && x < w && z < d && seen[idx(x, z)];
      if (reached(sx, sz) || N4.some(([dx, dz]) => reached(sx + dx, sz + dz))) continue;
      // BFS outward through anything walkable-if-cleared until we touch reached ground, then clear the route.
      const prev = new Int32Array(w * d).fill(-1), q = [[sx, sz]]; prev[idx(sx, sz)] = idx(sx, sz); let hit = -1;
      for (let qi = 0; qi < q.length && hit < 0; qi++) {
        const [x, z] = q[qi], a = this.cell(x, z);
        for (const [dx, dz] of N4) { const nx = x + dx, nz = z + dz, b = this.cell(nx, nz); if (!land(b) || prev[idx(nx, nz)] >= 0 || b.block || (thick[idx(nx, nz)] && rim(nx, nz)) || (!a.block && !step(a, b))) continue; prev[idx(nx, nz)] = idx(x, z); if (seen[idx(nx, nz)]) { hit = idx(nx, nz); break; } q.push([nx, nz]); }
      }
      for (let k = hit; k >= 0 && prev[k] !== k; k = prev[k]) { const x = k % w, z = Math.floor(k / w); for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (x + dx < w && z + dz < d && !rim(x + dx, z + dz)) thick[idx(x + dx, z + dz)] = 0; }
    }
    // Solidify, then plant. Blocking first lets trees deep in a stand stand tall (they only hide more thicket).
    // A stair apron stays open ground even inside a stand: it is left out here, after its draws, so the rest of the
    // stand is planted exactly as before.
    const cells = []; for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) if (thick[idx(x, z)]) { if (!this.cell(x, z).apron) this.cell(x, z).block = true; cells.push([x, z]); }
    for (const [x, z] of cells) {
      const onRim = rim(x, z), ks = onRim ? borderKinds : kinds;
      const tx = x + 0.3 + r() * 0.4, tz = z + 0.3 + r() * 0.4, kind = ks[Math.floor(r() * ks.length)], variant = Math.floor(r() * treeVariants(kind)), want = 0.9 + r() * 0.3, roll = r();
      if (this.cell(x, z).apron) continue;
      // The ring exists to hide the map edge, so it is planted densely and may overhang a little more plain grass
      // (less along the south edge, where a tall tree would stand between the camera and the playfield).
      const s = this.fitScale(tx - ox, tz - oz, kind, variant, want, !onRim ? 2 : z >= d - bz ? 4 : 6);
      // Deep inside a stand nothing a tree could shade is ever seen, so those sprites skip the shadow pass.
      let deep = true; for (let dz = -2; dz <= 2 && deep; dz++) for (let dx = -2; dx <= 2; dx++) if (x + dx >= 0 && z + dz >= 0 && x + dx < w && z + dz < d && !thick[idx(x + dx, z + dz)]) { deep = false; break; }
      if (s && roll < (onRim ? 0.88 : density)) this.decor.push({ kind: 'tree', tree: kind, variant, x: tx, z: tz, scale: s, noShadow: deep });
      else this.decor.push({ kind: 'bush', x: tx, z: tz, variant, big: true, noShadow: deep }); // no solid tile is left looking walkable; the far edge of a stand becomes hedge
    }
    return this;
  }
  // The woods carry on past the east and west map edges on lower ground. Standing beside the playfield rather than
  // in front of it, these hide the void next to exits and border hedges without covering anything walkable.
  backdrop(r, kinds = ['pine', 'oak', 'pine'], { cols = 3, y = -0.8 } = {}) {
    for (const side of [-1, 1]) for (let c = 0; c < cols; c++) for (let z = -3; z < this.d + 1; z += 1.1 + r() * 0.5) {
      const off = 0.6 + c * 1.3 + r() * 0.4;
      const kind = kinds[Math.floor(r() * kinds.length)];
      this.decor.push({ kind: 'tree', tree: kind, variant: Math.floor(r() * treeVariants(kind)), x: side < 0 ? -off : this.w + off, z: z + r() * 0.4, scale: 1 + r() * 0.25, y: y - c * 0.15, noShadow: true });
    }
    // Undergrowth hugging the edge closes the gap perspective opens between the ground and those lower trunks.
    for (const side of [-1, 1]) for (let c = 0; c < 2; c++) for (let z = -1; z < this.d + 1; z += 0.8 + r() * 0.3) {
      const off = 0.3 + c * 0.9 + r() * 0.3;
      this.decor.push({ kind: 'bush', variant: Math.floor(r() * 3), x: side < 0 ? -off : this.w + off, z, big: true, y: -0.3 - c * 0.3, noShadow: true });
    }
    return this;
  }
  scatter(kind, x0, z0, x1, z1, density, r, opts = {}) {
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      if (r() > density) continue; const t = this.at(x, z);
      if (!t || t.block || !['grass', 'chaos', 'riftfloor'].includes(t.t)) continue;
      this.decor.push({ kind, x: x + r() + this.ox, z: z + r() + this.oz, variant: Math.floor(r() * 4), ...opts });
    }
  }
  prop(kind, x, z, opts = {}) { const p = { kind, x: x + this.ox, z: z + this.oz, ...opts }; this.props.push(p); if (opts.solid !== false && !opts.if && SOLID_PROPS.has(kind)) { const t = this.at(x, z), post = !!POST_PROPS[kind] && !!t && (!t.block || t.post); this.block(x, z); if (post) t.post = true; } return p; } // a prop with `if` is blocked by the world when it is there
  // A town gate across a road running north-south, w tiles wide, centred on (cx, row + 0.5). Closed gates are solid.
  gate(cx, row, w, opts = {}) {
    const x0 = Math.round(cx - w / 2);
    const reach = 1 + Math.ceil(opts.wing || 0); // the posts, plus any stub of wall either side
    for (let x = x0 - reach; x < x0 + w + reach; x++) if (opts.closed || x < x0 || x >= x0 + w) this.block(x, row);
    // A district gate is opened by a town project (see World), so the map leaves its doorway clear and records it.
    if (opts.district) opts = { ...opts, doorway: Array.from({ length: w }, (_, i) => [x0 + i + this.ox, row + this.oz]) };
    return this.prop('gate', cx, row + 0.5, { w, solid: false, ...opts });
  }
  building(def) { this.buildings.push({ ...def, x: def.x + this.ox, z: def.z + this.oz, ...(def.door !== undefined ? { door: def.door + this.ox } : {}) }); for (let z = def.z; z < def.z + def.d; z++) for (let x = def.x; x < def.x + def.w; x++) this.block(x, z); }
  resource(kind, x, z) { this.resources.push({ id: `${this.id}:${kind}:${Math.floor(x)},${Math.floor(z)}`, kind, x: x + this.ox, z: z + this.oz }); this.block(x, z); } // the id keeps local coordinates, so saved harvests survive the map growing
  spawn(kind, x, z, n = 1, r = 2, lvl = 1, opts = {}) { this.spawns.push({ kind, x: x + this.ox, z: z + this.oz, n, r, lvl, ...opts }); } // opts.if: spawned only while it holds
  done(extra) {
    this.markAprons();
    // Whatever was planted on a stair apron by hand or by scatter comes off it, and the tile is opened again if a
    // tree was what made it solid. Anything else solid there (a building, a prop) is a mistake in the map's code:
    // it is recorded in `problems`, which the map check reports.
    const problems = [];
    const onApron = (q) => this.cell(Math.floor(q.x), Math.floor(q.z))?.apron, I = (x, z) => Math.floor(z) * this.w + Math.floor(x);
    const built = new Set([...this.buildings.flatMap((b) => { const o = []; for (let z = b.z; z < b.z + b.d; z++) for (let x = b.x; x < b.x + b.w; x++) o.push(I(x, z)); return o; }), ...this.props.filter((p) => SOLID_PROPS.has(p.kind) && p.solid !== false && !p.if).map((p) => I(p.x, p.z)), ...this.resources.map((q) => I(q.x, q.z))]);
    for (const q of this.decor) if ((q.kind === 'tree' || q.kind === 'bush') && q.y === undefined && onApron(q)) { q.gone = true; this.stats.stripped++; if (!built.has(I(q.x, q.z))) this.tiles[I(q.x, q.z)].block = false; }
    this.decor = this.decor.filter((q) => !q.gone);
    for (let i = 0; i < this.tiles.length; i++) if (this.tiles[i].apronCore && this.tiles[i].block) problems.push(`solid ground on a stair apron at ${i % this.w - this.ox},${Math.floor(i / this.w) - this.oz} (local)`);
    if (extra?.kind !== 'interior') { this.widen(); this.fillPockets(); }
    for (const p of this.props) if (p.clear) this.decor = this.decor.filter((q) => (q.kind === 'tree' && !p.clearTrees) || ((q.x - p.x) / (p.rx + 0.6)) ** 2 + ((q.z - p.z) / (p.rz + 0.6)) ** 2 > 1); // nothing grows where the ground has gone
    for (const q of this.decor) if (q.kind === 'tree' || q.kind === 'bush') delete this.tiles[I(q.x, q.z)]?.post; // a post in a hedge or under a tree: the whole tile stays solid
    const { ox, oz } = this, P = (q) => [q[0] + ox, q[1] + oz, ...q.slice(2)];
    const def = Object.assign({ id: this.id, w: this.w, d: this.d, origin: [ox, oz], problems, stats: this.stats, tiles: this.tiles, decor: this.decor, props: this.props, buildings: this.buildings, resources: this.resources, spawns: this.spawns, waypoints: this.waypoints, entries: this.entries, exits: this.exits, triggers: this.triggers, slots: this.slots }, extra);
    if (ox || oz) { // everything assigned by hand in local coordinates moves to world coordinates here
      const pts = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, P(v)]));
      const box = (b) => b && { ...b, minX: b.minX + ox, maxX: b.maxX + ox, minZ: b.minZ + oz, maxZ: b.maxZ + oz };
      def.waypoints = pts(def.waypoints); def.entries = pts(def.entries);
      def.exits = def.exits.map((e) => ({ ...e, x0: e.x0 + ox, x1: e.x1 + ox, z0: e.z0 + oz, z1: e.z1 + oz }));
      def.triggers = def.triggers.map((t) => ({ ...t, x: t.x + ox, z: t.z + oz }));
      def.slots = Object.fromEntries(Object.entries(def.slots).map(([k, v]) => [k, Array.isArray(v) ? (Array.isArray(v[0]) ? v.map(P) : P(v)) : { ...v, x: v.x + ox, z: v.z + oz }]));
      def.bounds = box(def.bounds);
      if (def.districts) for (const dd of Object.values(def.districts)) dd.bounds = box(dd.bounds);
      if (def.dummies) def.dummies = def.dummies.map((q) => ({ ...q, x: q.x + ox, z: q.z + oz }));
      if (def.arena) def.arena = { ...def.arena, x: def.arena.x + ox, z: def.arena.z + oz, door: def.arena.door.map(P), out: P(def.arena.out) };
    }
    return def;
  }
}

// Props you use where you stand: how far in front of the prop you stand (dz) and how close is close enough (r). As
// World.buildProps places their interactables.
export const REACH_PROPS = { sign: [0.6, 1.1], board: [0.7, 1.3], gong: [0.9, 1.4], waypoint: [0.9, 1.4], ranking: [0.9, 1.3], rift_gate: [1.6, 2.2], portal: [1.2, 2.0], gate: [1.5, 1.3] };
// Thin solid props. The map still marks the tile solid, so nothing is planted there and nobody's route is planned
// through it, but a body walking is stopped only by the post itself: a box this far either side of where it stands
// (World.move). The tile carries `post` while the post is the only solid thing on it.
export const POST_PROPS = { lamp: 0.15 };
const SOLID_PROPS = new Set(['stones', 'namestone', 'campfire', 'logpile', 'lookout', 'pennant', 'wildrift', 'cairn', 'lamp', 'barrel', 'crate', 'stall', 'fountain', 'sign', 'anvil', 'well', 'crystal', 'rift_gate', 'portal', 'board', 'pillar', 'statue', 'fence', 'desk', 'urn', 'waypoint', 'ranking', 'cart', 'gatepost', 'gong', 'rack', 'target', 'standard', 'furniture', 'gateportal']);

function town() {
  // The town has grown 20 tiles west, 18 north and 16 east of its first layout; the origin keeps the old numbering,
  // so the plaza is still around (24, 19), the land to the north and west has negative coordinates and the land to
  // the east runs past x = 53.
  const m = new MapBuilder('town', 90, 82, undefined, [20, 18]), r = rng(7); // 18 rows were added on the south side for the Leisure District
  // North terrace with the Bureau: a paved forecourt as wide as the plaza below, laid out on one axis
  // (fountain -> stairs -> Bureau door) with the monument on one side and the assessor's desk on the other.
  m.rect(12, 0, 37, 11, { h: 2 });
  m.rect(14, 8, 35, 11, { t: 'plaza' });
  m.rect(22, 12, 26, 12, { t: 'stairs', h: 1 });
  // Grand Plaza: the centre of town. Cobbles edge to edge, flagstones round the fountain and along its two axes
  // (Bureau stairs -> fountain -> monument -> south road, and the west-east road), and a raised wooden stage on
  // the north side with two steps up to it.
  m.rect(11, 13, 37, 28, { t: 'cobble' });
  m.ellipse(24.5, 19.5, 8.5, 5.6, { t: 'plaza' });
  m.rect(22, 13, 26, 28, { t: 'plaza' }); m.rect(11, 18, 37, 20, { t: 'plaza' });
  m.rect(13, 13, 18, 14, { t: 'wood', h: 1 }); m.rect(15, 15, 16, 15, { t: 'stairs', h: 0.5 });
  // Roads out of the plaza. West: the Artisan Quarter and the forest road. East: Tobin's and, beyond, the road that
  // turns north to the Combat District gate. South: the main gate. Two avenues run north beside the terrace to the
  // Market District (west) and the Gate Quarter (east).
  m.path([[-20, 19.5], [11, 19.5]], 2);
  // Nothing tall stands on the south side of the west road (rule 6): the three rows below it are the apothecary's
  // low herb garden, and the apothecary itself is down on the pond's north shore beyond, facing a walk along the
  // water. A lane runs down its east side from the road to the walk.
  m.rect(6, 17, 8, 17, { t: 'path' }); m.rect(8, 21, 9, 27, { t: 'path' }); m.rect(0, 28, 10, 29, { t: 'path' });
  m.rect(38, 18, 48, 19, { t: 'cobble' }); m.rect(47, 12, 48, 17, { t: 'cobble' });
  m.rect(10, 8, 11, 12, { t: 'cobble' }); m.rect(38, 8, 39, 13, { t: 'cobble' });
  m.path([[37.5, 28.5], [37.5, 32.5], [43, 32.5]], 2);
  m.path([[24.5, 29], [24.5, 59.5]], 2);
  m.path([[24.5, 33], [33, 33]], 1.6);
  m.ellipse(24.5, 32.5, 3.3, 2.9, { t: 'plaza' }); // the knight's circle, where the south road meets the homestead lane
  // Market District: north of the gate at the top of the north-west avenue. One east-west street with the shops
  // along its north side (so their fronts face the camera) and a flagged forecourt in front of them.
  // It stands two rows further north than it was first laid, so the roofs of the Artisan District, south of it, hide
  // none of the street (rule 6).
  m.rect(10, -6, 11, 7, { t: 'cobble' }); m.rect(-10, -6, 11, -4, { t: 'cobble' }); m.rect(-10, -7, 9, -7, { t: 'plaza' });
  // Artisan District: through a gate just north of the west road, beside the forge. A lane runs up from the gate to
  // the Appraisal Office door; a working street crosses it, with the shuttered Jeweller and Enchanter's Tower on its
  // north side and the Salvage Yard, a fenced dirt lot, on its south.
  m.rect(1, 12, 2, 17, { t: 'cobble' }); m.rect(-17, 9, 2, 11, { t: 'cobble' }); m.rect(-14, 12, -6, 15, { t: 'dirt' });
  // Leisure District: through the gate at the foot of the south road (where the main gate used to stand; that is now
  // at the far end). One cross street, with the Grand Tavern and the Theatre on its north side so their fronts face
  // the camera, and the open Festival Grounds on its south side.
  m.rect(13, 50, 35, 52, { t: 'cobble' }); m.rect(15, 50, 21, 50, { t: 'plaza' }); m.ellipse(18, 54.5, 3.4, 1.4, { t: 'plaza' });
  // Gate Quarter: through the Bureau's sealed gate at the top of the north-east avenue. A lane runs north past the
  // back of Mira's house to a flagged court, with the Gate Chamber facing down the lane and the Hospital beside it.
  m.rect(38, -1, 39, 7, { t: 'cobble' }); m.rect(31, -4, 45, -2, { t: 'plaza' });
  // Gardens and Sanctuary: south of the pond, reached by a path round its west shore. A flagged walk runs from the
  // gate down to a stone bridge over a stream; the Arcane Library and the Greenhouse stand on the north side, the
  // Ancient Sanctuary and the Memorial Garden on the far bank with the water at their backs.
  m.path([[1.2, 29.5], [1.2, 39.2], [3.9, 40.4], [3.9, 44.5]], 1.6);
  m.rect(3, 45, 4, 59, { t: 'plaza' }); m.rect(-11, 50, 10, 51, { t: 'plaza' });
  m.rect(-12, 53, -6, 54, { t: 'water', h: -1 }); m.rect(-6, 54, 11, 55, { t: 'water', h: -1 });
  m.rect(3, 54, 4, 55, { t: 'plaza', h: 0 }); m.rect(8, 54, 9, 54, { t: 'wood', h: 0 }); // the bridge, and a fishing stage
  m.ellipse(-4, 58, 4.4, 1.9, { t: 'plaza' });
  // Residential District: east of the homestead, through a gate at the end of a lane off the east road. Two short
  // streets: the Inn and the Bathhouse on the first, two cottages and the Animal Shelter on the second, with the
  // cottages' fenced back gardens between (ground nobody could be seen on, so nobody walks there).
  m.rect(49, 18, 53, 19, { t: 'cobble' }); m.rect(52, 20, 53, 41, { t: 'cobble' });
  m.rect(52, 29, 66, 30, { t: 'cobble' }); m.rect(52, 40, 66, 41, { t: 'cobble' });
  // The wagon stop (Chapter 2): the east road carried on past the Residential lane to a swept yard, where the
  // capital's wagon stands on Gale-days. Fenced off until the chapter begins.
  m.rect(54, 14, 66, 18, { t: 'dirt' }); m.rect(54, 16, 66, 17, { t: 'cobble' }); // north of the Inn, whose roof would hide anything nearer it (the rows it does hide are hedge)
  // Combat District: north of the gate at the end of the east road. A dirt training yard in front of the Academy,
  // and to its east the trial ring: a sand oval inside a ring of stakes, entered through a gap on its west side.
  m.rect(46, 2, 53, 10, { t: 'dirt' });
  const ring = { x: 60, z: 5.5, rx: 5.5, rz: 4.5, door: [[53, 5], [53, 6]], out: [51.6, 5.9] }, inRing = (x, z, grow) => ((x + 0.5 - ring.x) / (ring.rx + grow)) ** 2 + ((z + 0.5 - ring.z) / (ring.rz + grow)) ** 2 <= 1;
  m.ellipse(ring.x, ring.z, ring.rx, ring.rz, { t: 'sand' }); m.set(54, 6, { t: 'sand' });
  const stakes = [];
  for (let z = -1; z <= 12; z++) for (let x = 52; x <= 68; x++) if (inRing(x, z, 1) && !inRing(x, z, 0) && m.at(x, z)?.t !== 'sand') { if (ring.door.some(([dx, dz]) => dx === x && dz === z)) m.set(x, z, { t: 'dirt' }); else { m.block(x, z); stakes.push([x, z]); } }
  // Pond + dock
  m.ellipse(8, 34.5, 5.5, 3.6, { t: 'water', h: -1 });
  m.ellipse(12.5, 36.5, 3, 2.5, { t: 'water', h: -1 });
  m.rect(9, 30, 9, 32, { t: 'wood', h: 0 });
  // Homestead ground
  m.rect(36, 27, 50, 42, { t: 'grass' });
  m.path([[42.5, 31], [42.5, 33]], 2);
  // Buildings
  m.building({ id: 'bureau', name: 'Bureau of Ascendancy', x: 18, z: 3, w: 13, d: 5, floors: 2, roof: 'roof_slate', ridge: 'x', door: 24.5, interact: 'bureau', enter: { map: 'bureau_1f', entry: 'door' }, banners: true });
  m.building({ id: 'forge', name: 'Vane Forge', x: 4, z: 13, w: 6, d: 4, floors: 1, roof: 'roof_red', ridge: 'z', door: 7, interact: 'forge', chimney: true });
  m.building({ id: 'apoth', name: 'Fen Apothecary', x: 3, z: 24, w: 5, d: 4, floors: 1, roof: 'roof_moss', ridge: 'x', door: 5.5, interact: 'apothecary' }); // on the pond walk: its roof is far enough below the west road to hide none of it
  m.building({ id: 'store', name: 'Tobin\'s Provisions', x: 40, z: 13, w: 6, d: 4, floors: 2, roof: 'roof_teal', ridge: 'x', door: 43, interact: 'general' }); // a tile east of where it first stood, so the Gate Quarter avenue turns into the plaza two wide; its ridge runs along the street, as a gable end toward the camera would hide Mira's door // a tile east of where it first stood, so the Gate Quarter avenue turns into the plaza two wide
  m.building({ id: 'mira_house', x: 40, z: 3, w: 5, d: 3, floors: 1, roof: 'roof_teal', ridge: 'x', door: 42.5, chimney: true }); // a row shallower and its front two rows north of where it was, so its door is clear of Tobin's roof and its own roof clear of the Gate Quarter court
  m.building({ id: 'academy', name: 'Combat Academy', x: 46, z: -2, w: 7, d: 4, floors: 2, roof: 'roof_slate', ridge: 'x', door: 49.5, banners: true, interact: 'academy', enter: { map: 'academy', entry: 'door' } }); // locked until Chapter 2 opens it (game.js)
  m.building({ id: 'bakery', name: 'Emberhollow Bakery', x: -9, z: -11, w: 5, d: 4, floors: 1, roof: 'roof_red', ridge: 'x', door: -6.5, interact: 'bakery', chimney: true });
  m.building({ id: 'tailor', x: -2, z: -11, w: 5, d: 4, floors: 2, roof: 'roof_teal', ridge: 'z', door: 0.5 });
  m.building({ id: 'auction', name: 'Auction House', x: 5, z: -11, w: 5, d: 4, floors: 2, roof: 'roof_slate', ridge: 'x', door: 7.5, interact: 'auction', enter: { map: 'auction', entry: 'door' } });
  m.building({ id: 'appraisal', name: 'Appraisal Office', x: 0, z: 5, w: 4, d: 4, floors: 2, roof: 'roof_slate', ridge: 'z', door: 2, interact: 'appraisal', enter: { map: 'appraisal', entry: 'door' } });
  m.building({ id: 'jeweller', x: -7, z: 5, w: 5, d: 4, floors: 1, roof: 'roof_teal', ridge: 'x', door: -4.5 });
  m.building({ id: 'enchanter', name: "Enchanter's Tower", x: -14, z: 4, w: 4, d: 5, floors: 3, roof: 'roof_slate', ridge: 'z', door: -12, interact: 'tower', enter: { map: 'tower', entry: 'door' } });
  m.building({ id: 'tavern', name: 'Grand Tavern', x: 14, z: 45, w: 8, d: 5, floors: 2, roof: 'roof_red', ridge: 'x', door: 18, interact: 'tavern', enter: { map: 'tavern', entry: 'door' }, chimney: true });
  m.building({ id: 'theatre', x: 27, z: 45, w: 7, d: 5, floors: 2, roof: 'roof_slate', ridge: 'x', door: 30.5, banners: true });
  m.building({ id: 'gate_chamber', name: 'Gate Chamber', x: 36, z: -9, w: 6, d: 5, floors: 2, roof: 'roof_slate', ridge: 'x', door: 39, interact: 'gate_chamber', enter: { map: 'gate_chamber', entry: 'door' }, banners: true });
  m.building({ id: 'hospital', name: 'Ascendant Hospital', x: 31, z: -9, w: 4, d: 5, floors: 1, roof: 'roof_teal', ridge: 'z', door: 33, interact: 'hospital', chimney: true });
  m.building({ id: 'library', name: 'Arcane Library', x: -11, z: 45, w: 7, d: 5, floors: 2, roof: 'roof_slate', ridge: 'x', door: -7.5, interact: 'library', enter: { map: 'library', entry: 'door' } });
  m.building({ id: 'greenhouse', name: 'Botanical Greenhouse', x: 6, z: 45, w: 5, d: 5, floors: 1, roof: 'roof_moss', ridge: 'x', door: 8.5, interact: 'greenhouse' });
  m.building({ id: 'inn', name: "Adventurer's Inn", x: 55, z: 24, w: 6, d: 5, floors: 2, roof: 'roof_red', ridge: 'x', door: 58, interact: 'inn', chimney: true });
  m.building({ id: 'bathhouse', name: 'Bathhouse', x: 62, z: 24, w: 5, d: 5, floors: 1, roof: 'roof_teal', ridge: 'x', door: 64.5, interact: 'bathhouse', chimney: true });
  m.building({ id: 'cottage_a', x: 55, z: 35, w: 4, d: 5, floors: 1, roof: 'roof_moss', ridge: 'x', door: 57, chimney: true });
  m.building({ id: 'cottage_b', x: 59, z: 35, w: 4, d: 5, floors: 1, roof: 'roof_teal', ridge: 'x', door: 61 });
  m.building({ id: 'shelter', name: 'Animal Shelter', x: 63, z: 35, w: 4, d: 5, floors: 1, roof: 'roof_red', ridge: 'x', door: 65, interact: 'shelter' });
  m.building({ id: 'house_nw', x: 4, z: 1, w: 5, d: 4, floors: 1, roof: 'roof_teal', ridge: 'x', door: 6.5, chimney: true }); // north of the forge by more than the forge's shadow, so the door is in sight from the avenue
  // Its yard opens onto the avenue, below the Market gate (which stands level with the house's back, so the house is
  // part of the district's wall). The forge's back yard, in the forge's shadow, is fenced off from it.
  for (let x = 4; x <= 9; x++) m.prop('fence', x + 0.5, 7.5, { axis: 'x' });
  for (let z = 8; z <= 12; z++) m.prop('fence', 9.5, z + 0.5, { axis: 'z' });
  m.shut(4, 8, 8, 12); // the forge's back yard
  // Homestead slots (house is built dynamically by the base system)
  m.slots = {
    house: { x: 40, z: 27, w: 5, d: 4 },
    board: [36.6, 33.5], bin: [39.2, 32.6], workbench: [45.6, 32.6], kitchen: [46.6, 35.2], chest: [38.5, 28.6], dummy: [46.4, 28.8],
    beds: [[38, 35], [39, 35], [40, 35], [38, 37], [39, 37], [40, 37], [42, 37], [43, 37], [44, 37]],
    lanterns: [[36.5, 30.6], [46.5, 38.2]],
  };
  for (let z = 27; z <= 42; z++) if (z < 31 || z > 34) m.prop('fence', 35.5, z + 0.5, { axis: 'z' });
  for (let x = 36; x <= 50; x++) m.prop('fence', x + 0.5, 43.3, { axis: 'x' });
  for (let z = 0; z <= 10; z++) m.prop('fence', 45.5, z + 0.5, { axis: 'z' }); // the Combat District's west side: no way in but its gate
  for (let x = 52; x <= 67; x++) m.prop('fence', x + 0.5, 11.5, { axis: 'x' }); // and its south side, east of the gate
  // Props
  const lamps = [[10.5, 14.6], [38.5, 16.6], [20.6, 27.5], [28.4, 27.5], [21.3, 11.2], [27.7, 11.2], [10.5, 30.5], [1.5, 21.5]];
  lamps.forEach(([x, z]) => m.prop('lamp', x, z));
  m.prop('fountain', 24.5, 19.5, { scale: 1.3 }); // the plaza's centrepiece: solid over a rounded 5x5 footprint
  for (let z = 17; z <= 21; z++) for (let x = 22; x <= 26; x++) if (Math.abs(x - 24) + Math.abs(z - 19) < 4) m.block(x, z);
  m.prop('barrel', 10.6, 15.5); m.prop('barrel', 10.6, 16.5); m.prop('anvil', 9.5, 18.2);
  m.prop('crate', 39.6, 16.5); m.prop('barrel', 46.6, 16.5); m.prop('crate', 46.6, 15.4);
  m.prop('bench', 45.3, 17.45, { solid: false }); // Tobin's bench by his door
  // ---- Chapter 2 (CHAPTER2_PLAN.md §7, §8)
  // The forge gets a fire in front of it: of every fire in town, the one that never goes out.
  m.prop('furniture', 5.2, 17.6, { art: 'brazier', glow: 0xff7a30, glowI: 0.6, spark: false, light: 0xff8040, lightAt: [0, 1.0], embers: 0.8, if: (s) => !!s?.flags?.ch2_started, read: { name: 'Forge Fire', label: 'Look', lines: CH2_TEXT.forgeFire, dz: 0.9 } });
  // Cold spots: a few on the first cold day, more each day after (the second number is the day they appear).
  for (const [x, z, lv] of [[20.5, 16.6, 1], [29.6, 23.0, 1], [16.4, 21.6, 1], [33.0, 19.6, 2], [26.8, 25.8, 2], [13.4, 19.6, 3], [28.0, 16.6, 3], [40.6, 19.0, 4], [24.5, 35.8, 4], [8.6, 25.6, 5]])
    m.prop('coldspot', x, z, { r: 1.1, solid: false, if: (s) => coldLevel(s) >= lv, read: { name: 'Cold Spot', label: 'Look', lines: CH2_TEXT.coldSpot, dz: 0, r: 1.2 } });
  // The wagon stop, past the Residential lane. Fenced off in Chapter 1; the wagon is there while it is expected.
  for (let z = 14; z <= 21; z++) m.prop('fence', 54.5, z + 0.5, { axis: 'z', if: (s) => !s?.flags?.ch2_started });
  m.prop('furniture', 60.6, 14.9, { art: 'coach', solid: false, box: [[2.6, 1.2, 1.2, 'wood', 0.5], [2.8, 0.14, 1.3, 'roof_red', 1.7], [0.16, 0.7, 0.7, 'barrel', 0, 0.62]], show: (s) => !!G.story?.coachShown(s), read: { name: 'Wagon', label: 'Look', lines: CH2_TEXT.coach, dz: 1.4, r: 1.6 } });
  m.prop('gatepost', 66.0, 15.2, { if: (s) => !!s?.flags?.ch2_started, read: { name: 'East Road', lines: CH2_TEXT.eastPost, dx: -0.9, dz: 0.9 } });
  m.prop('gatepost', 66.0, 18.4, { if: (s) => !!s?.flags?.ch2_started });
  m.triggers.push({ id: 'coach_stop', x: 57.6, z: 16.9, r: 1.8 }, { id: 'festival_rope', x: 24.5, z: 40.2, r: 1.6 });
  m.prop('sign', -2.4, 17.6, { text: 'West: Whisperwood' });
  // The apothecary's herb garden, behind it: fenced, as the ground in a building's shadow is (rule 6).
  for (let x = 2; x <= 7; x++) m.prop('fence', x + 0.5, 21.5, { axis: 'x' });
  for (let z = 22; z <= 23; z++) { m.prop('fence', 2.5, z + 0.5, { axis: 'z' }); m.prop('fence', 7.5, z + 0.5, { axis: 'z' }); }
  m.shut(3, 22, 6, 23);
  // Plaza landmarks. North side, either side of the Bureau stairs: the stage and notice board, and the ranking
  // monument. The waypoint is in the south-west. The knight has a circle of its own on the south road, clear of the fountain.
  m.prop('stage_back', 16.0, 13.12, { solid: false, read: { name: 'Performance Stage', label: 'Look', dz: 3.5, r: 1.5, lines: ['The boards are swept and the bunting is up, but nobody is performing today.'] } });
  m.prop('board', 20.5, 14.2, { interact: 'bounty' });
  m.prop('ranking', 28.5, 14.3);
  m.prop('statue', 24.5, 32.4, { read: { name: 'Knight Monument', label: 'Look', dz: 1.2, lines: (sv) => sv?.flags?.plaque_restored ? ['A knight in weathered stone, both hands resting on a planted sword.', 'The plaque is new brass, cut by Garrick: DAME ELSWYTH HOLLIS, WHO KEPT THE FIRE.', 'It already has a thumbprint on it.'] : ['A knight in weathered stone, both hands resting on a planted sword.', 'The bronze plaque has been polished blank by a great many hands.'] } }); // The Ember Knight's Name (systems/knight.js)
  m.prop('waypoint', 15.5, 24.4);
  // Open market along the north-east and east sides: stalls, a couple of travelling carts, stock.
  m.prop('stall', 31.5, 14.8, { cloth: 'cloth_blue' }); m.prop('stall', 35.3, 14.8, { cloth: 'cloth_red' });
  m.prop('stall', 34.6, 23.2, { cloth: 'cloth_red' }); m.prop('stall', 31.2, 26.7, { cloth: 'cloth_blue' });
  m.prop('cart', 33.6, 17.2); m.prop('cart', 34.8, 26.9);
  m.prop('crate', 33.4, 14.2); m.prop('barrel', 29.9, 15.4); m.prop('crate', 37.4, 17.4); m.prop('barrel', 36.4, 22.3); m.prop('crate', 32.9, 22.6);
  // Seating: by the fountain, facing the stage, and by the waypoint; planters at the south entrance.
  m.prop('bench', 19.6, 24.6, { solid: false }); m.prop('bench', 29.4, 24.6, { solid: false });
  m.prop('bench', 14.4, 17.3, { solid: false, flip: true }); m.prop('bench', 17.6, 17.3, { solid: false, flip: true });
  m.prop('bench', 13.0, 22.4, { solid: false }); m.prop('bench', 18.2, 26.9, { solid: false });
  m.prop('urn', 21.4, 28.3); m.prop('urn', 27.6, 28.3); m.prop('urn', 12.4, 27.4); m.prop('urn', 36.6, 20.9);
  // District gates. The Artisan Quarter (west) is open and marked by a pair of gateposts; the others are shut.
  m.prop('gatepost', 10.5, 17.5, { read: { name: 'Artisan Quarter', lines: ['ARTISAN QUARTER. Vane Forge and the Fen Apothecary. The Artisan District gate stands beside the forge; the west road runs on to the Whisperwood.'], dx: 0.9, dz: 0.9 } });
  m.prop('gatepost', 10.5, 21.5);
  m.gate(11.0, 3, 2, { district: 'market', scaffold: true, read: { name: 'Market District', dz: 1.5, lines: ['MARKET DISTRICT. Bakery, pedlars and the market street.'] } });
  // Market street furniture. Tall things stand against the shop fronts; the south side of the street stays low.
  m.prop('cart', -3.0, -7.3, { shop: 'pedlar' });
  m.prop('stall', 3.6, -6.9, { cloth: 'cloth_red' }); m.prop('stall', -9.6, -6.9, { cloth: 'cloth_blue' });
  m.prop('sign', 2.2, -6.5, { text: 'TAILOR. The shutters are closed and the mannequins in the window wear dust sheets.' });
  m.prop('sign', 9.4, -6.5, { text: CH2_TEXT.auctionSign });
  m.prop('lamp', -7.5, -3.4); m.prop('lamp', 4.5, -3.4);
  m.prop('bench', -4.5, -3.3, { solid: false, flip: true }); m.prop('bench', 1.5, -3.3, { solid: false, flip: true });
  m.prop('urn', -10.4, -3.5); m.prop('urn', 8.6, -3.5); m.prop('barrel', -4.4, -7.6); m.prop('crate', 4.6, -7.7); m.prop('crate', -1.6, -7.6, { solid: false });
  // Artisan District. The fences keep it to its gate: one along the west road, one down its east side.
  m.gate(2.0, 16, 2, { district: 'artisan', scaffold: true, read: { name: 'Artisan District', dz: 1.5, lines: ['ARTISAN DISTRICT. The Appraisal Office and the Salvage Yard.'] } });
  for (let x = -17; x <= -1; x++) m.prop('fence', x + 0.5, 16.5, { axis: 'x' });
  for (let z = 9; z <= 15; z++) m.prop('fence', 3.5, z + 0.5, { axis: 'z' });
  for (const [x0, x1, z] of [[-14, -6, 11.9]]) for (let x = x0; x <= x1; x++) if (x < -11 || x > -9) m.prop('fence', x + 0.5, z, { axis: 'x', solid: false }); // the yard's street side, open in the middle
  m.prop('furniture', -0.6, 9.2, { art: 'shopsign', solid: false });
  m.prop('furniture', -12.6, 13.4, { art: 'scrapheap' }); m.prop('furniture', -7.4, 13.2, { art: 'scrapheap' }); m.prop('furniture', -13.2, 15.3, { art: 'ingots' });
  m.prop('furniture', -10.0, 13.6, { art: 'salvagebench', use: { kind: 'salvage', name: 'Salvage Yard', label: 'Dismantle', dz: 1.0, r: 1.4 } });
  m.prop('furniture', -4.4, 13.4, { art: 'grindstone' }); m.prop('barrel', -3.4, 12.6); m.prop('crate', -2.4, 14.6); m.prop('crate', -5.0, 15.2);
  m.prop('sign', -3.4, 9.3, { text: 'JEWELLER. A card in the window: closed until the lapidary arrives from the capital.' });
  m.prop('sign', -9.2, 9.3, { text: (s) => s.flags.ward_broken ? "ENCHANTER'S TOWER. The ward chalked on the door has cracked from top to bottom." : "ENCHANTER'S TOWER. The door is chalked with a ward. Whatever it says, it does not say welcome." });
  m.prop('lamp', -8.5, 11.4); m.prop('lamp', 0.4, 12.5); m.prop('lamp', -15.5, 9.4);
  m.prop('bench', -15.6, 11.3, { solid: false }); m.prop('barrel', -8.6, 8.6); m.prop('crate', -1.5, 8.5); m.prop('urn', 3.4, 17.4);
  // Gate Quarter. Its gate is not opened by a project: the Bureau's seal answers to rank (see `districts`).
  m.gate(39.0, 2, 2, { district: 'gatequarter', read: { name: 'Gate Quarter', dz: 1.5, lines: ['GATE QUARTER. The Gate Chamber and the Ascendant Hospital. Registered Ascendants of Rank E and above.'] } });
  // Fences keep the quarter to its court: no way round to the Combat District, behind the Bureau or behind Mira's house.
  for (let x = 31; x <= 45; x++) if (x < 38 || x > 39) m.prop('fence', x + 0.5, -0.5, { axis: 'x' });
  for (let z = 0; z <= 2; z++) m.prop('fence', 40.5, z + 0.5, { axis: 'z' });
  m.shut(41, 0, 45, 2); // Mira's back yard
  // Her front yard opens onto the lane below the Gate Quarter gate (level with her house's back, so the house is part
  // of the quarter's wall). Tobin's back yard, in the shadow of his roof, is fenced off from it.
  for (let x = 40; x <= 44; x++) m.prop('fence', x + 0.5, 8.5, { axis: 'x' });
  for (let z = 9; z <= 12; z++) m.prop('fence', 40.5, z + 0.5, { axis: 'z' });
  m.prop('fence', 45.5, 12.5, { axis: 'z' });
  m.shut(41, 9, 44, 12); // Tobin's back yard
  for (let z = -9; z <= -1; z++) { m.prop('fence', 30.5, z + 0.5, { axis: 'z' }); if (z <= -2) m.prop('fence', 46.5, z + 0.5, { axis: 'z' }); }
  m.prop('furniture', 35.3, -3.6, { art: 'pylon', glow: 0x8a70ff, spark: false, light: 0x8a80ff, lightAt: [0, 2.0] }); m.prop('furniture', 42.7, -3.6, { art: 'pylon', glow: 0x8a70ff, spark: false, light: 0x8a80ff, lightAt: [0, 2.0] });
  m.prop('furniture', 44.3, -3.6, { art: 'gateboard', use: { kind: 'gate_board', name: 'Gate Board', label: 'Read', dz: 1.0 } });
  m.prop('furniture', 31.5, -3.5, { art: 'healersign', solid: false }); m.prop('furniture', 45.3, -2.6, { art: 'supplies' });
  m.prop('furniture', 37.4, -0.9, { art: 'brazier', glow: 0x7090ff, spark: false, light: 0x7090ff, lightAt: [0, 1.2] }); m.prop('furniture', 40.6, -0.9, { art: 'brazier', glow: 0x7090ff, spark: false, light: 0x7090ff, lightAt: [0, 1.2] });
  m.prop('sign', 43.2, -0.9, { text: "EXPEDITION HEADQUARTERS. A surveyor's stakes and string mark out a foundation here. Nothing has been built on it." });
  m.prop('bench', 33.4, -1.7, { solid: false }); m.prop('urn', 34.4, -3.6);
  m.gate(48.0, 11, 2, { district: 'combat', scaffold: true, wing: 1.4, read: { name: 'Combat District', dz: 1.5, lines: ['COMBAT DISTRICT. Training yard, the Academy and the trial ring.'] } });
  // Training yard and trial ring. Racks and targets stand against the Academy front; the ring's banners stand on its
  // far (north) side; the stakes are low, so the sand stays in view.
  m.prop('rack', 46.7, 2.5); m.prop('rack', 47.9, 2.5); m.prop('target', 51.5, 2.6); m.prop('target', 52.9, 2.6);
  m.prop('sign', 48.6, 2.9, { text: CH2_TEXT.academySign });
  m.prop('standard', 58.2, -0.1, { solid: false, if: (s) => !!s?.flags?.academy_open }); // Commander Calloway's banner over the ring
  for (const [x, z] of stakes) m.prop('post', x + 0.5, z + 0.5, { solid: false });
  m.prop('standard', 56.5, 0.5); m.prop('standard', 60.0, -0.3); m.prop('standard', 63.5, 0.5);
  m.prop('gong', 55.5, 3.5); m.prop('bench', 51.4, 9.7, { solid: false }); m.prop('lamp', 52.6, 8.6);
  // Residential District. Approached from the north; the fence down its west side keeps it apart from the homestead.
  m.gate(53.0, 23, 2, { district: 'residential', scaffold: true, wing: 1, side: -1, read: { name: 'Residential District', dz: -1.5, lines: ["RESIDENTIAL DISTRICT. The Adventurer's Inn, the Bathhouse and the Animal Shelter."] } });
  for (let z = 24; z <= 42; z++) m.prop('fence', 51.5, z + 0.5, { axis: 'z' });
  for (let x = 55; x <= 66; x++) m.prop('fence', x + 0.5, 32.5, { axis: 'x' }); // the street in front of the inn is three deep, so the urns by its door leave it two wide
  for (let z = 32; z <= 34; z++) m.prop('fence', 54.5, z + 0.5, { axis: 'z' });
  m.shut(55, 33, 66, 34); // the inn's garden
  for (let z = 24; z <= 42; z++) m.prop('fence', 67.5, z + 0.5, { axis: 'z' });
  m.prop('furniture', 54.5, 29.3, { art: 'innsign', solid: false }); m.prop('furniture', 61.3, 29.3, { art: 'bathsign', solid: false });
  m.prop('furniture', 61.5, 28.2, { art: 'tub' }); m.prop('furniture', 62.2, 40.4, { art: 'kennel' }); m.prop('furniture', 66.5, 40.4, { art: 'trough' });
  m.prop('sign', 55.6, 40.3, { text: 'TO LET. A furnished cottage with a back garden. Enquire at the Bureau.' });
  m.prop('sign', 59.6, 40.3, { text: (s) => sootAt(s) ? SILL.empty : s.flags?.soot_named ? SILL.soot : SILL.cat }); // on the days the cat is at your house, the sill is empty
  m.prop('lamp', 54.4, 24.6); m.prop('lamp', 54.5, 39.5);
  m.prop('bench', 56.5, 31.0, { solid: false }); m.prop('bench', 63.5, 31.0, { solid: false }); m.prop('urn', 57.0, 29.2); m.prop('urn', 59.0, 29.2); m.prop('barrel', 60.6, 40.4);
  // Gardens and Sanctuary. Like the Leisure gate, this one is approached from the north.
  m.gate(4.0, 42, 2, { district: 'gardens', scaffold: true, wing: 2, side: -1, read: { name: 'Gardens and Sanctuary', dz: -1.5, lines: ['GARDENS AND SANCTUARY. The Arcane Library, the Greenhouse and the old stones across the water.'] } });
  for (let x = -12; x <= 10; x++) m.prop('fence', x + 0.5, 60.5, { axis: 'x' });
  for (let z = 45; z <= 60; z++) m.prop('fence', 12.5, z + 0.5, { axis: 'z' });
  for (let z = 45; z <= 60; z++) m.prop('fence', -12.5, z + 0.5, { axis: 'z' });
  for (let x = -12; x <= 11; x++) if (x < 3 || x > 4) m.prop('fence', x + 0.5, 44.5, { axis: 'x' }); // nobody gets round behind the Library or the Greenhouse
  m.prop('furniture', 4.0, 45.4, { art: 'rosearch', solid: false });
  m.prop('furniture', -3.8, 49.7, { art: 'booksign', solid: false });
  const lantern = { art: 'stonelantern', glow: 0xffb060, spark: false, light: 0xffb060, lightAt: [0, 1.0] };
  for (const [x, z] of [[2.3, 49.4], [5.7, 49.4], [-11.4, 52.3], [10.6, 52.3], [-8.6, 57.3], [0.6, 57.3], [2.3, 56.4], [5.7, 56.4]]) m.prop('furniture', x, z, lantern);
  for (const [x, z] of [[0.6, 52.5], [-2.6, 52.5], [6.4, 52.5], [-8.6, 52.4], [6.3, 59.5], [9.7, 59.5]]) m.prop('furniture', x, z, { art: 'flowerbed' });
  // The Sanctuary: the altar and its stones stand at the water's edge, so nothing walkable is behind them.
  m.prop('furniture', -4.0, 56.9, { art: 'altar', glow: 0xff9040, spark: false, use: { kind: 'blessing', name: 'Ancient Sanctuary', label: 'Pray', dz: 1.1, r: 1.5 } });
  for (const [x, z] of [[-7.4, 56.5], [-5.7, 56.3], [-2.3, 56.3], [-0.6, 56.5]]) m.prop('furniture', x, z, { art: 'menhir', glow: 0x40d0c0, spark: false });
  m.prop('furniture', 8.0, 56.6, { art: 'memorial', read: { name: 'Memorial Stone', label: 'Read', dz: 1.0, lines: ['Names, cut small and close together. The oldest have worn smooth; the newest are still sharp.', 'Somebody has left fresh flowers.'] } });
  m.prop('bench', 8.0, 58.9, { solid: false, flip: true }); m.prop('bench', -1.5, 52.4, { solid: false }); m.prop('bench', 8.6, 52.4, { solid: false });
  [[-2.5, 47.5], [0.5, 47.5], [10.5, 57.5]].forEach(([x, z]) => m.resource('herb', x, z));
  [[-3.5, 46.5], [1.5, 46.5]].forEach(([x, z]) => m.resource('berry', x, z));
  [[-10.5, 57.5], [11.5, 52.5]].forEach(([x, z]) => m.resource('moonpetal', x, z));
  // Leisure District. Its gate is approached from the north, so it is read (and its project paid) on that side.
  m.gate(24.5, 42, 3, { district: 'leisure', scaffold: true, wing: 2.2, side: -1, read: { name: 'Leisure District', dz: -1.5, lines: ['LEISURE DISTRICT. The Grand Tavern, the Theatre and the Festival Grounds.'] } });
  m.shut(-20, 61, 69, 63); // the south road past the barred main gate
  m.gate(24.5, 60, 3, { closed: true, wing: 2.2, read: { name: 'Main Gate', dz: -1.5, lines: ['The main gate is barred. The watch is letting nobody onto the south road.'] } });
  for (let x = 11; x <= 37; x++) if (x < 19 || x > 29) m.prop('fence', x + 0.5, 60.5, { axis: 'x' }); // the district's south side, either side of the main gate
  for (const z of [43, 44]) { m.prop('fence', 22.5, z + 0.5, { axis: 'z' }); m.prop('fence', 26.5, z + 0.5, { axis: 'z' }); } // keeps you on the road between the gate and the street, out from behind the buildings
  m.prop('furniture', 20.9, 50.3, { art: 'tavernsign', solid: false }); m.prop('furniture', 14.6, 50.35, { art: 'kegs' }); m.prop('barrel', 22.4, 49.6, { solid: false });
  for (const [x, z] of [[13.4, 50.2], [26.5, 50.2], [34.6, 50.2], [21.6, 44.6], [27.4, 44.6]]) m.prop('furniture', x, z, { art: 'lanternpole', glow: 0xff8a40, spark: false, light: 0xff9050, lightAt: [0.9, 1.9] });
  // Your letterbox, by the lane to the house (systems/post.js; step 4e; drawn in art-src/props_4e.png).
  m.prop('letterbox', 38.4, 33.1, { solid: false, use: { kind: 'letterbox', name: 'Letterbox', label: 'Open', dz: 0.8, r: 1.2 } });
  m.prop('sign', 27.5, 50.4, { text: 'THEATRE. The playbill by the door is two seasons old, and somebody has drawn a moustache on the lead.' });
  m.prop('sign', 22.4, 53.4, { text: 'FESTIVAL GROUNDS. A board lists the fairs of the season. Every line has been crossed out and written in again.' });
  // Chapter 2: the grounds sink the morning after the first cold night, and Lisle has the road roped off.
  m.prop('pit', 18, 54.5, { solid: false, rx: 3.6, rz: 1.7, clear: true, if: (s) => !!s?.flags?.grounds_sank });
  for (const x of [22.6, 23.6, 25.4, 26.4]) m.prop('post', x, 40.9, { solid: false, if: (s) => !!s?.flags?.grounds_sank });
  m.prop('sign', 22.6, 39.8, { text: CH2_TEXT.order[0], if: (s) => !!s?.flags?.grounds_sank }); // beside the road, out from behind the tavern
  m.prop('bench', 15.0, 53.3, { solid: false, flip: true }); m.prop('bench', 21.0, 53.3, { solid: false, flip: true }); m.prop('bench', 30.5, 53.4, { solid: false, flip: true });
  m.prop('lamp', 13.5, 59.5); m.prop('lamp', 34.5, 59.5); m.prop('lamp', 22.3, 59.3); m.prop('lamp', 26.7, 59.3);
  m.prop('urn', 16.6, 50.3); m.prop('urn', 19.4, 50.3); m.prop('crate', 34.4, 53.5); m.prop('barrel', 33.4, 53.3);
  // Bureau forecourt: the door axis stays clear; the assessor's desk to the right, planters by the door, benches
  // under the windows and a balustrade along the terrace edge either side of the stairs.
  m.prop('desk', 31.3, 9.6); m.prop('urn', 18.5, 9.6);
  m.prop('desk', 34.4, 9.6, { if: (s) => !!s?.flags?.coach_arrived }); // the High Assessor's, from the day she comes
  m.prop('urn', 22.9, 8.6); m.prop('urn', 26.1, 8.6);
  m.prop('bench', 20.5, 8.5, { solid: false }); m.prop('bench', 28.5, 8.5, { solid: false });
  for (let x = 14; x <= 35; x++) if (x < 22 || x > 26) m.prop('balustrade', x + 0.5, 11.86, { solid: false, pier: x % 2 === 0 || x === 27, end: x === 21 || x === 35 });
  m.prop('shaft', 19, 17); m.prop('shaft', 29, 21); m.prop('shaft', 40, 25);
  // Ground behind buildings that nobody's way crosses is planted out (rule 6): behind the Market shops, beside the
  // Market street's west end (the Enchanter's Tower), between the Market street and the Artisan roofs, behind the
  // Bureau, behind the Academy, the rows behind the Inn and the Bathhouse, either side of the south road behind the
  // Tavern and the Theatre, and inside the Gardens gate.
  m.hedge(-11, -12, 11, -12); m.hedge(3, -11, 4, -8); m.hedge(-13, -5, -11, -1); m.hedge(0, -2, 8, 0); m.hedge(17, 0, 31, 2); // (3..4, -11..-8): the gap between the tailor's and the Auction House, whose mouth is a stall and a crate
  m.hedge(46, -5, 53, -3); m.hedge(55, 19, 66, 22); m.hedge(20, 40, 21, 41); m.hedge(27, 40, 28, 41); m.hedge(5, 43, 6, 43); // the last: a nook inside the Gardens gate, behind the Greenhouse
  // Resources (respawn daily)
  [[46.5, 39.5], [44, 39.6], [0.5, 25.5], [15.5, 31.5]].forEach(([x, z]) => m.resource('stump', x, z));
  [[37.5, 39.5], [41.5, 39.6], [14.5, 34.5], [16.5, 37.5]].forEach(([x, z]) => m.resource('rock', x, z));
  [[27.5, 30.5], [30.5, 30.5]].forEach(([x, z]) => m.resource('berry', x, z));
  m.resource('herb', 19.5, 29.5);
  m.entries = { academy_door: [49.5, 3.0, 'down'], auction_door: [7.5, -6.3, 'down'], tower_door: [-12, 9.8, 'down'], start: [2.6, 19.6, 'right'], from_forest: [2.6, 19.6, 'right'], home: [42.5, 32.2, 'down'], market_gate: [11, 1.4, 'up'], combat_gate: [48, 9.3, 'up'], bureau_door: [24.5, 9.0, 'down'], artisan_gate: [2, 14.6, 'up'], appraisal_door: [2, 9.6, 'down'], leisure_gate: [24.5, 44.3, 'down'], tavern_door: [18, 50.6, 'down'], res_gate: [53, 24.6, 'down'], inn: [58, 29.7, 'down'], gardens_gate: [4, 44.4, 'down'], library_door: [-7.5, 50.6, 'down'], gq_gate: [39, 0.4, 'up'], chamber_door: [39, -3.3, 'down'], hospital: [33, -3.0, 'down'] };
  // Trees: a solid border ring (tall only where it hides nothing) + hand-placed accents
  m.markKeep();
  for (let x = 31; x <= 45; x += 2) m.keep(x + 0.5, -2.5, 1.6); // the Gate Quarter's court stays in view
  // Beyond the town the land is forest: everything west, north and east of the first layout, except the districts.
  // The strip west of the north-west house is wooded too, so the Market District can only be entered through its gate.
  const built = (x, z) => (x >= 54 && x <= 66 && z >= 14 && z <= 21) || (x >= -11 && x <= 11 && z >= -12 && z <= -3) || (x >= 10 && x <= 11 && z >= -3 && z <= -1) || (x >= 46 && x <= 67 && z >= -3 && z <= 11) || (x >= -17 && x <= 3 && z >= 5 && z <= 16) || (x >= 31 && x <= 45 && z >= -9 && z <= -2) || (x >= 38 && x <= 39 && z === -1) || (x >= -12 && x <= 11 && z >= 45 && z <= 60) || (x >= 54 && x <= 66 && z >= 24 && z <= 41);
  // South of the plaza a wooded belt hides the backs of the Leisure District's buildings, which would otherwise stand
  // between the camera and the ground north of them; south of that everything but the district itself is forest.
  const leisure = (x, z) => (x >= 22 && x <= 26 && z >= 43) || (x >= 13 && x <= 35 && z >= 45 && z <= 60);
  const gardens = (x, z) => (x >= 3 && x <= 4 && z >= 43) || (x >= -12 && x <= 11 && z >= 45 && z <= 60);
  const belt = (x, z) => z >= 39 && z <= 44 && ((x >= 12 && x <= 21) || (x >= 27 && x <= 35));
  const wilds = (x, z) => ((x < 0 || z < 0 || x > 53) && !built(x, z)) || (x <= 3 && z >= 0 && z <= 4) || belt(x, z) || (z >= 43 && !leisure(x, z) && !gardens(x, z)) || (z >= 40 && z <= 44 && x >= 0 && x <= 11 && !(x >= 3 && x <= 4)); // the last: the same kind of belt behind the Library and Greenhouse // the wooded strip north of the Artisan District keeps it and the Market apart
  m.thickets(r, { cut: 2, border: 3, kinds: ['oak', 'oak', 'pine'], density: 0.6, extra: wilds });
  for (let x = 52; x <= 66; x++) m.prop('fence', x + 0.5, 43.5, { axis: 'x' }); // the Residential District's south fence, a row behind the shelter's street so the street is two wide
  m.backdrop(r, ['oak', 'oak', 'pine']);
  [[12.5, 6.5, 'blossom'], [35.5, 6.5, 'blossom'], [27.5, 36.5, 'autumn'], [19.5, 36.5, 'oak'], [10.2, 23.0, 'blossom'], [37.5, 9.5, 'oak'], [33.5, 36.5, 'oak'], [1.5, 45.5, 'blossom'], [11.5, 47.5, 'blossom'], [47.4, 25.5, 'autumn']]
    .forEach(([x, z, k]) => m.accent(x, z, k));
  m.scatter('flower', 3, 3, 50, 42, 0.07, r); m.scatter('grass', 3, 3, 50, 42, 0.25, r); m.scatter('bush', 3, 3, 50, 42, 0.02, r);
  m.scatter('flower', -11, -12, 11, 3, 0.08, r); m.scatter('grass', -11, -12, 11, 3, 0.2, r);
  m.scatter('grass', -17, 5, 3, 16, 0.2, r);
  m.scatter('grass', 54, 24, 66, 41, 0.2, r); m.scatter('flower', 55, 32, 66, 34, 0.5, r);
  m.scatter('grass', -12, 45, 11, 59, 0.2, r); m.scatter('flower', -12, 45, 11, 59, 0.16, r);
  m.scatter('grass', 13, 45, 35, 60, 0.18, r); m.scatter('flower', 13, 53, 35, 60, 0.08, r);
  m.waypoints = {
    hearing_a: [26.2, 11.2], hearing_b: [29.2, 12.6], hearing_c: [31, 12.4], hearing_d: [32.6, 12], hearing_e: [33.8, 11.2], // the terrace on the day of your hearing (systems/story1.js)
    bureau_desk: [30.1, 9.8], plaza_n: [24.5, 14.6], plaza_s: [24.5, 23.6], plaza_w: [17.5, 19.5], plaza_e: [31.5, 19.5], fountain_side: [22.2, 22.2],
    forge_front: [8.6, 18.6], apoth_front: [5.5, 29.0], store_front: [40.2, 18.4], pond: [11.3, 29.6], gate_w: [4, 20.6], homestead_gate: [34.6, 32.2], mira_home: [43.6, 6.8],
    // Chapter 2: Tobin's porch and who comes by, the arrivals' haunts, the wagon stop
    store_porch: [45.3, 17.95], porch_a: [46.6, 18.9], porch_b: [43.7, 18.9], lisle_desk: [33.3, 9.9], percy_bureau: [28.6, 10.4], inn_front: [56.4, 30.0],
    academy_yard: [49.4, 3.6], ring_watch: [52.2, 8.2], auction_door: [6.2, -6.2], artisan_out: [3.6, 18.3], coach_stop: [58.2, 17.4],
    // The week (npcs.js `week` and `fest`): the porter's post, the bakery and the pedlar's cart, the bathhouse, the
    // tavern, the Library, the Sanctuary altar, the memorial by the water, the Enchanter's door, the Festival board
    bureau_porter: [23.0, 10.2], bakery_front: [-6.5, -5.4], jory_cart: [-3.0, -5.6], bath_front: [64.5, 30.2], tavern_front: [18.0, 51.4],
    library_front: [-7.5, 51.2], altar_front: [-4.0, 58.3], memorial_front: [8.0, 57.8], tower_front: [-12.0, 10.4], grounds_board: [23.4, 54.6],
    // The unnamed townsfolk's haunts (data/townsfolk.js): the market stalls, two benches, the notice board, the
    // stage and the south road
    tf_stall_ne: [33.4, 16.4], tf_stall_e: [33.0, 21.6], tf_bench_s: [19.6, 25.6], tf_bench_w: [13.0, 23.4], tf_board: [20.5, 15.4],
    tf_stage: [16.0, 15.2], tf_lamp_s: [24.5, 29.0],
    // Small life (systems/townlife.js): the hens' corner of grass by the pond, two patches of flowers
    tf_arch_w: [37.6, -3.4], tf_arch_e: [40.4, -3.4], // the two wardens at the Gate Quarter arch (posted: they do not wander)
    tf_coop: [16.5, 31.5], tf_flowers_w: [6.5, 30.4], tf_flowers_e: [39.5, 23.5],
    // Step 4e, the named townsfolk (data/npcs.js): the Appraisal Office step, the shelter's, the Hospital's, and Odessa's
    // lessons out of doors by the old stage, with a place for two pupils in front of her
    appraisal_front: [2.0, 10.0], shelter_front: [65.0, 41.2], hospital_front: [33.0, -3.2],
    lessons: [14.8, 15.4], lessons_a: [14.0, 17.2], lessons_b: [15.6, 17.2],
  };
  m.exits = [{ x0: 0, z0: 17, x1: 0.6, z1: 22, to: 'forest', entry: 'from_town' }];
  // Districts open through town projects. Until one is paid for its gate stays shut and the camera keeps to the old
  // bounds; afterwards the camera may follow you in.
  const districts = {
    market: { name: 'Market District', cost: { gold: 300, wood: 12, stone: 12 }, entry: 'market_gate', bounds: { minX: -1, maxX: 42, minZ: -4, maxZ: 34 } },
    artisan: { name: 'Artisan District', cost: { gold: 350, stone: 14, iron_ore: 4 }, entry: 'artisan_gate', bounds: { minX: -9, maxX: 42, minZ: 8, maxZ: 34 } },
    gatequarter: { name: 'Gate Quarter', rank: 'E', entry: 'gq_gate', bounds: { minX: 9, maxX: 42, minZ: -2, maxZ: 34 } }, // opened by rank, not by a project
    gardens: { name: 'Gardens and Sanctuary', cost: { gold: 400, stone: 16, herb: 8 }, entry: 'gardens_gate', bounds: { minX: -4, maxX: 42, minZ: 9, maxZ: 56 } },
    residential: { name: 'Residential District', cost: { gold: 450, wood: 24, stone: 12 }, entry: 'res_gate', bounds: { minX: 9, maxX: 58, minZ: 9, maxZ: 38 } },
    leisure: { name: 'Leisure District', cost: { gold: 500, wood: 20, stone: 10 }, entry: 'leisure_gate', bounds: { minX: 9, maxX: 42, minZ: 9, maxZ: 54 }, shut: (s) => !!s?.flags?.leisure_shut && !s.flags.ch3_done }, // shut by the High Assessor's order (Chapter 2)
    coach: { name: 'Wagon Stop', flag: 'ch2_started', bounds: { minX: 9, maxX: 61, minZ: 9, maxZ: 34 } }, // opened by the story, not a project
    combat: { name: 'Combat District', cost: { gold: 450, wood: 16, iron_ore: 6 }, entry: 'combat_gate', bounds: { minX: 9, maxX: 58, minZ: 4, maxZ: 34 } },
  };
  // Training dummies stand in the yard once the district is open; `arena` is the trial ring (see systems/trials.js).
  const dummies = [[47.0, 5.6], [50.0, 5.0], [52.3, 7.0]].map(([x, z]) => ({ x, z, district: 'combat' }));
  return m.done({ name: 'Emberhollow', music: 'town', kind: 'town', bounds: { minX: 5, maxX: 42, minZ: 9, maxZ: 34 }, districts, dummies, arena: ring });
}

function forest() {
  const m = new MapBuilder('forest', 62, 52), r = rng(19);
  // Five levels (WORLD_PLAN.md §8): the wood floor (0); the south-west rise (1); the north-east hill (2) with the
  // Burners' Knoll on it (3); and the Crimson Hollow (-1), the dip round the rift, entered down a flight from the east.
  m.rect(44, 2, 58, 14, { h: 2 }); m.rect(48, 15, 49, 15, { t: 'stairs', h: 1 });
  m.rect(53, 5, 57, 8, { h: 3 }); m.rect(56, 9, 57, 9, { t: 'stairs', h: 2.5 });
  m.rect(4, 34, 20, 48, { h: 1 }); m.rect(21, 37, 21, 38, { t: 'stairs', h: 0.5 }); // the south-west rise is climbed from the east, so its treads face the camera's side rather than away from it
  m.ellipse(11, 7, 7, 5.5, { h: -1 }); m.rect(18, 6, 18, 7, { t: 'stairs', h: -0.5 });
  // Stream + bridge, with muddy banks and a ford of stepping stones below the charcoal camp
  m.path([[37, 0], [36, 12], [38, 22], [35, 34], [37, 51]], 3.2, { t: 'water', h: -1 });
  for (let z = 44; z <= 45; z++) for (let x = 30; x <= 44; x++) if (m.at(x, z)?.t === 'water') m.set(x, z, { t: 'shallows', h: 0 });
  // Main path (east -> rift), and the ways to the camp, the rise and the ford
  m.path([[61, 24.5], [50, 24.5], [42, 28], [30, 27.5], [22, 22], [19.5, 14], [20.5, 7.5]], 2.2);
  m.path([[48.5, 24], [48.5, 16]], 1.8);
  m.path([[22, 22.5], [12, 23.6], [0, 23.6]], 2.0); // the knight's road, west to the Deepwood
  m.path([[30, 27.5], [24, 31], [23.5, 37.5]], 1.8); m.path([[20.5, 38], [16, 39.5], [13.5, 39.4]], 1.6); // up to the foot of the flight, and on over the rise to the Merrow house
  m.path([[24.5, 33], [29, 37.5]], 1.6); m.path([[32.5, 41.5], [34, 44.5]], 1.6); m.path([[39.5, 44.5], [46, 43.5]], 1.6);
  m.rect(35, 26, 39, 29, { t: 'wood', h: 0 });
  // Rift clearing: the Crimson Hollow
  m.ellipse(11, 7, 7, 5.5, { t: 'chaos' });
  m.ellipse(30, 40, 5, 4, { t: 'grass' });
  // Props
  m.prop('rift_gate', 11, 4.8); for (let x = 9; x <= 13; x++) m.block(x, 4);
  [[6, 5], [16, 4.5], [7, 10], [15.5, 9.5]].forEach(([x, z]) => m.prop('crystal', x, z));
  m.prop('sign', 58.5, 22.6, { text: 'East: Emberhollow' });
  m.prop('lamp', 56.5, 26.4); m.prop('lamp', 40.5, 25.6);
  m.prop('shaft', 30, 25); m.prop('shaft', 50, 30); m.prop('shaft', 22, 40);
  // ---- The land (WORLD_PLAN.md §4; what each says is in data/land.js, what it does in systems/land.js)
  const lit = (s) => s?.land?.areas?.forest?.hearth === 2, open = (s) => !s?.land?.areas?.forest?.rift;
  const held = (s) => lit(s) && !open(s) && ['merrow', 'crow'].every((n) => s?.land?.names?.includes(n)); // data/land.js AREAS.forest.names
  const near = (x, z, r = 4.5) => () => !!G.lantern && (G.lantern.x - x) ** 2 + (G.lantern.z - z) ** 2 < r * r; // Bram's lantern, raised close by
  // The charcoal-burners' camp: the wood's cold hearth, a clamp that was never opened, a log pile and a lean-to.
  m.prop('campfire', 30, 40.2, { clear: true, rx: 1.4, rz: 1.6, lit, use: { kind: 'land_hearth', name: 'Camp Hearth', label: 'Look', dz: 1.1, r: 1.4 } });
  m.prop('clamp', 33.4, 37.8, { clear: true, rx: 1.6, rz: 1.1, solid: false, use: { kind: 'land_read', name: 'Charcoal Clamp', label: 'Look', lines: LAND_TEXT.clamp, dz: 1.5, r: 1.4 } }); m.block(32, 37); m.block(33, 37); m.block(34, 37);
  m.prop('logpile', 26.6, 38.4, { clear: true, rx: 0.9, rz: 0.6 }); m.prop('leanto', 26.4, 44.1, { clear: true, rx: 1.1, rz: 0.8, solid: false }); m.block(25, 43); m.block(26, 43);
  // The Merrow house on the rise: four broken walls round a cold hearth, and the doorpost with their names.
  m.prop('ruin', 14.5, 37.0, { clear: true, rx: 2.6, rz: 2.2, solid: false, w: 5, d: 4, door: [13, 14] });
  for (let x = 12; x <= 16; x++) m.block(x, 35); for (const x of [12, 15, 16]) m.block(x, 38); for (let z = 36; z <= 37; z++) { m.block(12, z); m.block(16, z); }
  m.prop('doorpost', 12.6, 38.5, { solid: false, use: { kind: 'land_doorpost', nameId: 'merrow', name: 'Doorpost', label: 'Read', dx: 0.3, dz: 1.0, r: 1.3 } });
  m.prop('hearthstone', 14.5, 36.2, { solid: false, glint: true, use: { kind: 'land_secret', name: 'Hearthstone', label: 'Look', dz: 0.9, r: 1.2 } });
  // The Burners' Knoll: the wood's lookout, with a pennant you can see from the camp.
  m.prop('lookout', 55.0, 6.2, { clear: true, rx: 0.6, rz: 0.8, use: { kind: 'land_lookout', name: 'Lookout Post', label: 'Look out', dz: 1.0, r: 1.3 } });
  m.prop('pennant', 53.7, 5.6);
  // A wild rift in the south-east, with its guardian and the foes it lets through while it is open.
  m.prop('wildrift', 49.5, 42.2, { clear: true, rx: 1.2, rz: 1.4, open, use: { kind: 'land_rift', name: 'Wild Rift', label: 'Look', dz: 1.6, r: 1.8 } }); m.block(49, 42);
  // A standing stone by the ford, worn smooth; under the raised lantern a name comes up on it.
  m.prop('namestone', 41.6, 42.6, { clear: true, rx: 0.6, rz: 0.6, lit: near(41.6, 42.6), use: { kind: 'land_namestone', nameId: 'crow', name: 'Standing Stone', label: 'Look', dz: 1.0, r: 1.3 } });
  // While the wood is thin: cold spots, where nothing comes back (as in the plaza in Chapter 2).
  for (const [x, z] of [[44.5, 26.6], [25.5, 28.6], [46.5, 37.5]]) m.prop('coldspot', x, z, { r: 1.1, solid: false, if: (s) => !lit(s), read: { name: 'Cold Spot', label: 'Look', lines: LAND_TEXT.coldSpot, dz: 0, r: 1.2 } });
  // Bram's cairn, under the scar of the Crimson Rift, once its Warden has fallen.
  m.prop('cairn', 14.5, 6.4, { clear: true, clearTrees: true, rx: 1.4, rz: 2.2, if: (s) => !!s?.flags?.warden_defeated, use: { kind: 'land_hollow', name: 'The Scar', label: 'Sit', dz: 1.0, r: 1.4 } });
  // Resources
  [[52, 30], [44, 33], [27, 21], [33, 18], [21, 30], [55, 19], [8, 25], [24, 45]].forEach(([x, z]) => m.resource('stump', x + 0.5, z + 0.5));
  [[46, 31], [41, 21], [29, 33], [19, 19], [58, 31], [8, 18]].forEach(([x, z]) => m.resource('rock', x + 0.5, z + 0.5));
  [[46, 5], [51, 7], [55, 10], [47, 11], [53, 4]].forEach(([x, z]) => m.resource('ore', x + 0.5, z + 0.5));
  [[28, 38], [32, 42], [17, 27], [44, 38], [52, 37], [24, 16]].forEach(([x, z]) => m.resource('herb', x + 0.5, z + 0.5));
  [[24, 36], [27, 42], [46, 36], [57, 34], [20, 26]].forEach(([x, z]) => m.resource('berry', x + 0.5, z + 0.5));
  [[8, 38], [12, 42], [17, 40], [9, 45], [16, 46], [6, 42]].forEach(([x, z]) => m.resource('moonpetal', x + 0.5, z + 0.5));
  // Enemies. The camp's foes go when its hearth is lit; the rift's when the rift is closed.
  // Thin land has more of them; held land fewer.
  m.spawn('mote', 50, 27, 3, 1.4, 1); m.spawn('mote', 44, 30, 2, 2, 1, { if: (s) => !held(s) }); m.spawn('mote', 40, 33, 2, 2, 1, { if: (s) => !lit(s) }); m.spawn('hound', 33, 21, 1, 2, 2, { if: (s) => !lit(s) }); m.spawn('mote', 30, 36.5, 2, 2, 1, { if: (s) => !lit(s) }); m.spawn('mote', 22, 25, 2, 2, 2, { if: (s) => !held(s) });
  m.spawn('hound', 26, 23, 1, 2, 2); m.spawn('hound', 51, 9, 2, 3, 3); m.spawn('hound', 18, 15.5, 1, 1.2, 3);
  m.spawn('thorn', 11, 40, 2, 3, 2); m.spawn('thorn', 33, 47.5, 1, 1, 2, { if: (s) => !lit(s) });
  m.spawn('mote', 47, 40, 2, 2, 2, { if: open }); m.spawn('wisp', 52.5, 44, 1, 1, 3, { if: open });
  m.spawn('mote', 14.5, 16.5, 2, 1.3, 3); // guard the approach, leaving room to return through the portal
  m.entries = { from_town: [59.4, 24.6, 'left'], from_rift: [11, 8.6, 'down'], camp: [30, 42.6, 'up'], from_deepwood: [1.6, 23.6, 'right'] };
  m.triggers = [{ id: 'rift_gate', x: 11, z: 8, r: 3.2 }, { id: 'wildrift', x: 49.5, z: 43.4, r: 4.5 }];
  // Must-see ground: the glades, the rift clearing with its camera-facing south side, and every point of interest.
  m.keep(30, 40, 5); m.keep(49, 28, 4.5); m.keep(49.5, 42.5, 3.6); m.keep(14.5, 37, 3.4); m.keep(36.5, 44.5, 2.2); m.keep(55, 7.5, 3.4);
  for (let z = 0; z < 20; z++) for (let x = 0; x < 24; x++) if (Math.hypot((x - 11) / 10, (z - 10) / 8) < 1) m.set(x, z, { keep: true });
  m.markKeep();
  // Trees: solid stands to walk around (tall at the back, hedged where they would hide the way), then a few loners
  // wherever one hides nothing that matters.
  m.thickets(r, { seed: 41, scale: 7, cut: 0.44, border: { x: 4, z: 3 }, from: [59.4, 24.6], kinds: ['oak', 'pine', 'oak', 'autumn'], borderKinds: ['pine', 'oak', 'pine'] });
  m.backdrop(r);
  m.forest(3, 3, 58, 48, 0.3, r, ['oak', 'autumn', 'oak', 'pine']);           // outliers that hide only thicket, water or map edge
  m.forest(3, 3, 58, 48, 0.035, r, ['oak', 'oak', 'autumn'], null, { tol: 7 }); // rare loners over plain grass (the canopy fade covers these)
  m.forest(2, 0, 20, 14, 0.3, r, ['chaos'], (x, z) => m.at(x, z)?.t === 'chaos' || m.at(x, z)?.t === 'path' || z > 7);
  for (let z = 0; z < 52; z++) for (let x = 0; x < 62; x++) { const t = m.at(x, z); if (t.t === 'grass' && !t.block && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => m.at(x + dx, z + dz)?.t === 'water')) m.set(x, z, { t: 'dirt' }); } // muddy banks wherever the stream runs past open ground
  m.scatter('flower', 3, 3, 58, 48, 0.07, r); m.scatter('grass', 3, 3, 58, 48, 0.35, r); m.scatter('bush', 3, 3, 58, 48, 0.05, r);
  m.scatter('grass', 4, 2, 18, 12, 0.3, r, { tint: 'chaos' });
  m.waypoints = { rift_watch: [14, 9.5], camp_fire: [31.6, 41.4], moon_a: [12.5, 42.5], moon_b: [17.5, 40.5], wren_log: [31.5, 33.4], wren_stake: [43.5, 28.4], // Chapter 1, Root-day: where Wren is, and her second stake (systems/story1.js watches for you there; a trigger would clear the trees round it)
    ford_bank: [38.5, 43], wood_road: [56, 24.5], hollow_cairn: [16.3, 7.6], hollow_edge: [13, 10.5] }; // visitors once the hearth is lit (systems/outings.js)
  m.exits = [{ x0: 61.3, z0: 22, x1: 62, z1: 27, to: 'town', entry: 'from_forest' },
    { x0: 0, z0: 21.5, x1: 0.7, z1: 25.7, to: 'deepwood', entry: 'from_forest', need: (s) => 'FEDCBAS'.indexOf(s.rank) >= 1, needText: LAND_TEXT.edge }]; // Rank E and up (WORLD_PLAN.md §3)
  // Wren's stakes, there while she is being looked for. Placed last, so the wood grows as it did without them.
  const looking = (s) => !!s?.quests?.active?.q_tremor;
  m.prop('sign', 53, 24.6, { solid: false, if: looking, read: { name: 'Hazel Stake', label: 'Look', lines: CH1.stake1, dz: 0.8 } });
  m.prop('sign', 43.5, 28.4, { solid: false, if: looking, read: { name: 'Hazel Stake', label: 'Look', lines: CH1.stake2, dz: 0.8 } });
  return m.done({ name: 'The Whisperwood', music: 'forest', kind: 'forest', bounds: { minX: 9, maxX: 53, minZ: 8, maxZ: 44 },
    heal: { cx: 11, cz: 7, rx: 7, rz: 5.5, core: 1.6 }, // the Crimson Hollow greens from its edge in (Land.healed)
    wildRift: { kind: 'hound', x: 49.5, z: 44.2, lvl: 5, scale: 1.35 } });
}

// The Deepwood (WORLD_PLAN.md §3, step 3): the old forest west of the Whisperwood, where the trees say names.
// Dame Elswyth's road runs in from the east and climbs twice, to her Stand: a ruined watch-post on a rise with her
// last watch-fire in front of it, facing into the wood. Three levels: the road's end (0), the old wood (1), the
// Stand (2). The den of the remnant, Old Brindle, is in a glade to the south.
function deepwood() {
  const m = new MapBuilder('deepwood', 56, 44), r = rng(23);
  m.rect(0, 0, 29, 43, { h: 1 }); m.rect(4, 6, 14, 14, { h: 2 });
  m.path([[56, 22.5], [47, 23.2], [39, 21.6], [31, 22.6]], 2.2); m.path([[29.5, 22.6], [22, 23.2], [16, 20.8], [11, 17.6], [9.8, 16.2]], 2.2);
  m.path([[22, 23.5], [22, 30]], 1.8); m.ellipse(22, 34, 5, 4, { t: 'grass' }); m.path([[25, 22.5], [25.5, 12], [26, 7.5]], 1.8);
m.path([[34, 21.8], [32, 14]], 1.8); // up to the thornlings' clearing
  m.shut(4, 3, 14, 5); m.shut(0, 38, 16, 43); m.shut(28, 38, 56, 43); // the strip behind the Stand, under its cliff; gaps in the south border woods
  m.rect(30, 22, 30, 23, { t: 'stairs', h: 0.5 }); m.rect(9, 15, 10, 15, { t: 'stairs', h: 1.5 });
  const D = (s) => s?.land?.areas?.deepwood, lit = (s) => D(s)?.hearth === 2;
  const held = (s) => lit(s) && !!s?.land?.areas?.deepwood?.rift && ['fenn', 'tey', 'elswyth'].every((n) => s?.land?.names?.includes(n)); // as systems/land.js state(): hearth lit, rift closed, every name read
  const near = (x, z, r2 = 4.5) => () => !!G.lantern && (G.lantern.x - x) ** 2 + (G.lantern.z - z) ** 2 < r2 * r2;
  // Elswyth's Stand: the watch-post, her watch-fire, the oldest tree.
  m.prop('ruin', 9.5, 10.0, { solid: false, w: 5, d: 4, door: [9, 10], clear: true, rx: 2.6, rz: 2.2, crest: true, read: { name: "Elswyth's Stand", label: 'Look', lines: LAND_TEXT.stand.ruin, dx: -1.6, dz: 1.7, r: 1.2 } });
  for (let x = 7; x <= 11; x++) m.block(x, 8); for (const x of [7, 8, 11]) m.block(x, 11); for (let z = 9; z <= 10; z++) { m.block(7, z); m.block(11, z); }
  m.prop('campfire', 6, 12.6, { lit, clear: true, rx: 1.4, rz: 1.4, use: { kind: 'land_hearth', name: 'Watch-fire', label: 'Look', dz: 1.1, r: 1.4 } });
  m.tree(13, 7, 'oak', 1, 1.5); m.prop('speakingtree', 13, 7.4, { nameId: 'elswyth', solid: false, lit: () => true, use: { kind: 'land_tree', nameId: 'elswyth', oldest: true, name: 'The Oldest Tree', label: 'Listen', dz: 1.2, r: 1.3 } });
  // Two more trees by the road that say a name, under the lantern
  m.tree(20, 19, 'oak', 2); m.prop('speakingtree', 20, 19.4, { nameId: 'tey', solid: false, lit: near(20, 19.4, 3), use: { kind: 'land_tree', nameId: 'tey', name: 'Old Tree', label: 'Listen', dz: 1.1, r: 1.3 } });
  m.tree(40, 19, 'oak', 0); m.prop('speakingtree', 40, 19.4, { nameId: 'fenn', solid: false, lit: near(40, 19.4, 3), use: { kind: 'land_tree', nameId: 'fenn', name: 'Old Tree', label: 'Listen', dz: 1.1, r: 1.3 } });
  // Old Brindle's den, with the Hearthwardens' mark on a stone
  m.prop('stones', 25.8, 31.2, { clear: true, rx: 1.0, rz: 0.8, read: { name: 'Marked Stones', label: 'Look', lines: ['Three stones set in a row by somebody who meant them to last. The middle one has the shield and flame scratched on it, and under that, in a hurry: KENNEL.'], dz: 1.0, r: 1.2 } });
  m.spawn('brindle', 22, 35, 1, 1, 6, { tag: 'remnant', if: (s) => !D(s)?.remnant });
  // The wild rift in the thornlings' clearing, where Rhea Voss is met, tracking it too (step 4f; story/love_interests.md).
  const riftOpen = (s) => !D(s)?.rift;
  m.prop('wildrift', 32.5, 13.2, { clear: true, rx: 1.2, rz: 1.3, open: riftOpen, use: { kind: 'land_rift', name: 'Wild Rift', label: 'Look', dz: 1.6, r: 1.8 } }); m.block(32, 13);
  // While the wood is thin: cold spots
  for (const [x, z] of [[35.5, 26.5], [17.5, 27.5]]) m.prop('coldspot', x, z, { r: 1.1, solid: false, if: (s) => !lit(s), read: { name: 'Cold Spot', label: 'Look', lines: LAND_TEXT.coldSpot, dz: 0, r: 1.2 } });
  // Resources
  [[45, 27], [36, 30], [27, 28], [14, 24], [50, 32]].forEach(([x, z]) => m.resource('stump', x + 0.5, z + 0.5));
  [[43, 25], [33, 27], [19, 30], [6, 22]].forEach(([x, z]) => m.resource('rock', x + 0.5, z + 0.5));
  [[26, 6], [24, 8]].forEach(([x, z]) => m.resource('moonpetal', x + 0.5, z + 0.5)); // in the clearing up the side path
  [[24, 37], [18, 36], [46, 33], [37, 17]].forEach(([x, z]) => m.resource('herb', x + 0.5, z + 0.5));
  [[26, 33], [44, 31]].forEach(([x, z]) => m.resource('berry', x + 0.5, z + 0.5));
  [[12, 30], [8, 27], [16, 34]].forEach(([x, z]) => m.resource('moonpetal', x + 0.5, z + 0.5));
  // Foes: deeper than the Whisperwood's. More while thin, fewer once held.
  m.keep(48, 18, 3.5); // room to back out of the stomp
  m.spawn('mote', 48, 18, 2, 1.8, 2); m.spawn('cragback', 46.5, 18.5, 1, 0.7, 3);
  m.spawn('hound', 44, 28, 2, 3, 3, { if: (s) => !held(s) }); m.spawn('thorn', 31, 15, 2, 2, 3); m.spawn('wisp', 14, 30, 1, 2, 4);
  m.spawn('hound', 26, 18, 1, 2, 4, { if: (s) => !lit(s) }); m.spawn('mote', 38, 30, 2, 2, 3, { if: (s) => !lit(s) });
  m.entries = { from_forest: [54.6, 22.6, 'left'], stand: [9.5, 13.2, 'down'] };
  m.triggers = [{ id: 'remnant', x: 22, z: 34, r: 6 }, { id: 'wildrift', x: 32.5, z: 15.4, r: 4 }, { id: 'rhea_meet', x: 34.5, z: 17.4, r: 4.2 }];
  m.keep(9.5, 11, 5.5); m.keep(13.5, 8.6, 2); m.keep(15, 6.5, 2.2); m.keep(12.5, 5.5, 1.5); // room round the oldest tree, so it stands alone m.keep(20.5, 20.4, 2.2); m.keep(40.5, 20.4, 2.2); m.keep(22, 34, 4.6); m.keep(25.8, 31.4, 1.6);
  m.markKeep();
  m.thickets(r, { seed: 77, scale: 6, cut: 0.42, border: { x: 4, z: 3 }, from: [54.6, 22.6], kinds: ['pine', 'oak', 'pine', 'oak'], borderKinds: ['pine', 'pine', 'oak'] });
  m.backdrop(r);
  m.forest(3, 3, 52, 40, 0.3, r, ['pine', 'oak', 'pine']);
  m.forest(3, 3, 52, 40, 0.03, r, ['oak', 'pine'], null, { tol: 7 });
  m.scatter('flower', 3, 3, 52, 40, 0.04, r); m.scatter('grass', 3, 3, 52, 40, 0.4, r); m.scatter('bush', 3, 3, 52, 40, 0.06, r);
  m.waypoints = { stand_fire: [7.4, 13.4], rhea_watch: [36.5, 16.4] };
  m.exits = [{ x0: 55.3, z0: 20, x1: 56, z1: 25.5, to: 'forest', entry: 'from_deepwood' }];
  return m.done({ name: 'The Deepwood', music: 'forest', kind: 'forest', bounds: { minX: 9, maxX: 51, minZ: 8, maxZ: 36 }, remnant: { kind: 'brindle' },
    wildRift: { kind: 'hound', x: 32.5, z: 15.6, lvl: 7, scale: 1.45, name: 'Greymaw', title: 'Guardian of the Deepwood rift' } });
}

function rift() {
  const m = new MapBuilder('rift', 34, 48, { t: 'void', h: -14 }), r = rng(33);
  // Island chain from south to the boss arena
  m.ellipse(17, 42, 5, 4, { t: 'riftfloor', h: 0 });
  m.path([[17, 40], [12, 33], [19, 26], [15, 19], [17, 13]], 3.4, { t: 'riftfloor', h: 0 });
  m.ellipse(11, 33, 4.5, 3.5, { t: 'riftfloor', h: 0 });
  m.ellipse(21, 26, 5, 4, { t: 'chaos', h: 0 });
  m.ellipse(14, 19, 4, 3.5, { t: 'riftfloor', h: 0 });
  m.ellipse(17, 9, 8.5, 6.5, { t: 'riftfloor', h: 2 });
  m.ellipse(17, 9, 4, 3, { t: 'chaos', h: 2 });
  m.rect(16, 15, 18, 15, { t: 'stairs', h: 1 });
  m.rect(15, 16, 19, 17, { t: 'riftfloor', h: 0 });
  m.prop('portal', 12.6, 41.8);
  [[13, 41], [21, 43], [8, 31], [24, 24], [11, 18], [10, 7], [24, 7], [12, 13], [22, 13]].forEach(([x, z]) => m.prop('crystal', x + 0.5, z + 0.5));
  [[15, 35], [18, 22]].forEach(([x, z]) => m.resource('crystalnode', x + 0.5, z + 0.5));
  // One pack per island. The way in stays quiet until you leave the portal.
  m.spawn('mote', 13, 33, 2, 1.2, 3); m.spawn('thorn', 11, 32.5, 1, 0.6, 3);
  m.spawn('wisp', 21, 26, 2, 1.2, 3); m.spawn('hound', 19, 26.5, 1, 0.7, 3);
  m.spawn('hound', 15, 20, 2, 1.2, 4); m.spawn('mote', 13.5, 19, 1, 0.7, 4);
  m.entries = { from_forest: [16.4, 43, 'up'] };
  m.triggers = [{ id: 'boss_arena', x: 17, z: 10, r: 5.5 }];
  m.markKeep();
  m.forest(0, 0, 33, 47, 0.2, r, ['chaos'], (x, z) => { const t = m.at(x, z); return !t || t.t === 'void' || Math.hypot(x - 17, z - 9) < 7 || t.t === 'stairs' || Math.hypot(x - 14.5, z - 43) < 4.2 || (z > 12 && z < 22 && Math.abs(x - 17) < 6); }, { tol: 6 }); // narrow islands: only the must-see ground is protected, the canopy fade covers the rest
  m.scatter('grass', 0, 0, 33, 47, 0.25, r, { tint: 'chaos' });
  return m.done({ name: 'The Crimson Rift', music: 'rift', kind: 'rift', bounds: { minX: 10, maxX: 24, minZ: 8, maxZ: 40 } });
}

// A gate dungeon: a chain of floating islands from the way in (south) to the guardian's island (north), in the same
// broken-sky country as the Crimson Rift. One fixed layout per rank.
function gateMap(id) {
  const g = GATE_TIERS[id], r = rng(g.seed), n = g.rooms.length, D = 22 + n * 10, top = [17, 9], foot = [17, D - 6];
  const m = new MapBuilder(id, 34, D, { t: 'void', h: -14 }), floor = { t: 'riftfloor', h: 0 };
  const rooms = g.rooms.map((_, i) => [17 + (i % 2 ? 1 : -1) * (3 + r() * 3), D - 6 - (i + 1) * 9.6]);
  m.path([foot, ...rooms, [17, 16], top], 3.4, floor);
  m.ellipse(foot[0], foot[1], 5, 4, floor);
  rooms.forEach(([x, z], i) => {
    m.ellipse(x, z, 4.6 + r(), 3.6 + r() * 0.6, { t: i % 2 ? 'chaos' : 'riftfloor', h: 0 });
    for (const [kind, count] of g.rooms[i]) m.spawn(kind, x, z, count, 2.4, g.lvl);
    m.prop('crystal', x + (i % 2 ? 4.2 : -4.2), z - 1.5);
  });
  m.ellipse(top[0], top[1], 7, 5.2, floor); m.ellipse(top[0], top[1], 3.2, 2.3, { t: 'chaos', h: 0 });
  for (const [kind, count] of g.adds) m.spawn(kind, top[0], top[1] + 1, count, 3, g.lvl + 1);
  m.prop('crystal', 11.5, 6.5); m.prop('crystal', 22.5, 6.5); m.prop('crystal', 21.5, D - 3.6);
  m.prop('portal', foot[0] - 3.4, foot[1] - 0.2);                       // the way back, there from the start
  m.prop('portal', top[0] + 2.6, top[1] - 2.2, { hidden: true });       // and the one the guardian's fall opens
  m.prop('furniture', top[0] - 1.6, top[1] - 1.6, { art: 'chest', hidden: true, solid: false, use: { kind: 'gate_chest', name: 'Gate Chest', label: 'Open', dz: 0.9, r: 1.3 } });
  m.entries = { enter: [foot[0], foot[1] + 1, 'up'] };
  m.markKeep();
  // Crystal trees stay off the way through: nothing grows within two tiles of the line the path was laid along,
  // so it stays two wide or more where it runs on the diagonal (WORLD_PLAN.md §9, rule 4).
  const way = [foot, ...rooms, [17, 16], top], offWay = (x, z) => way.slice(1).some((b, i) => { const a = way[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x + 0.5 - a[0]) * dx + (z + 0.5 - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x + 0.5 - a[0] - t * dx, z + 0.5 - a[1] - t * dz) < 2.2; });
  m.forest(0, 0, 33, D - 1, 0.18, r, ['chaos'], (x, z) => { const t = m.at(x, z); return !t || t.t === 'void' || Math.hypot(x - top[0], z - top[1]) < 7 || Math.hypot(x - foot[0], z - foot[1]) < 4.6 || offWay(x, z); }, { tol: 6 });
  m.scatter('grass', 0, 0, 33, D - 1, 0.25, r, { tint: 'chaos' });
  return m.done({ name: g.name, music: 'rift', kind: 'rift', gate: id, guardian: { kind: g.boss[0], lvl: g.boss[1], x: top[0], z: top[1] - 0.6 }, exitTo: ['gate_chamber', 'from_' + id], bounds: { minX: 10, maxX: 24, minZ: 8, maxZ: D - 8 } });
}

const BUILDERS = { town, forest, deepwood, rift, ...INTERIORS, ...Object.fromEntries(Object.keys(GATE_TIERS).map((id) => [id, () => gateMap(id)])) };
export const MAP_IDS = Object.keys(BUILDERS);
const built = {};
export function getMap(id) { if (!built[id]) built[id] = BUILDERS[id](); return built[id]; }

// Map definitions built from primitives (deterministic, seeded). Heights are in half-units (h=2 -> 1.0 world units).
import { rng, noise2 } from '../art/pixel.js';
import { FLORA_SHEETS } from '../art/flora_sheets.js';
import { RESIDENCES, ELDERS_COTTAGE, HOUSEHOLDS } from '../data/residences.js';
import { visitMap } from '../data/households.js';
import { homestead, homesteadBridge } from './homestead.js';
import { millCave } from './millCaveMap.js';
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
export function shadowOf(buildings, x, z, y, baseOf = () => 0, projection = OCCLUDE_K) {
  for (const b of buildings) {
    if (x < b.x - 0.4 || x > b.x + b.w + 0.4 || z > b.z + b.d + 0.4 || z < b.z - 0.4 - 16) continue;
    const base = baseOf(b), inX = x >= b.x && x <= b.x + b.w;
    for (let zz = Math.max(z, b.z - 0.4); zz <= b.z + b.d + 0.4; zz += 0.05) {
      const top = roofAt(b, x, zz, base), ry = y + (zz - z) / projection; // the line toward the camera, at zz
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
    this.decor = []; this.props = []; this.decks = []; this.buildings = []; this.resources = []; this.spawns = [];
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
    for (const b of this.buildings) if (b.interact || b.door !== undefined) out.push([b.door ?? b.x + b.w / 2, b.z + b.d + 0.4, 1.2]);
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
  // Carry the woods across the north and south edges and meet the side
  // backdrops in the corners. Keep the foreground trees low and off the map.
  backdropEnds(r, { overhang = 20 } = {}) {
    for (const row of [-9, -6, -3, 0, this.d + 2, this.d + 5]) {
      for (let x = -overhang; x < this.w + overhang; x += 1.9 + r() * 0.6) {
        const tree = r() < 0.7 ? 'pine' : 'oak';
        this.decor.push({ kind: 'tree', tree, variant: Math.floor(r() * treeVariants(tree)),
          x, z: row + r() * 0.7, y: -0.8, scale: 1.1 + r() * 0.25, noShadow: true });
      }
    }
    return this;
  }
  scatter(kind, x0, z0, x1, z1, density, r, opts = {}) {
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      if (r() > density) continue; const t = this.at(x, z);
      if (!t || t.block || !['grass', 'chaos', 'riftfloor'].includes(t.t)) continue;
      this.decor.push({ kind, x: x + r() + this.ox, z: z + r() + this.oz, variant: Math.floor(r() * 4), scattered: true, ...opts });
    }
  }
  prop(kind, x, z, opts = {}) { const p = { kind, x: x + this.ox, z: z + this.oz, ...opts }; this.props.push(p); if (opts.solid !== false && !opts.if && SOLID_PROPS.has(kind)) { const t = this.at(x, z), post = !!POST_PROPS[kind] && !!t && (!t.block || t.post); this.block(x, z); if (post) t.post = true; } return p; } // a prop with `if` is blocked by the world when it is there
  // Keep the pathfinding and fallback deck under a modeled crossing.
  deck(x0, z0, x1, z1, model) {
    this.rect(x0, z0, x1, z1, { t: 'wood', h: 0 });
    this.decks.push({ model, x0: x0 + this.ox, x1: x1 + this.ox, z0: z0 + this.oz, z1: z1 + this.oz });
  }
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
    // Trees off the sides of a wide map must not wrap onto a post in the next row.
    for (const q of this.decor) if (q.kind === 'tree' || q.kind === 'bush') delete this.cell(Math.floor(q.x), Math.floor(q.z))?.post;
    const { ox, oz } = this, P = (q) => [q[0] + ox, q[1] + oz, ...q.slice(2)];
    const def = Object.assign({ id: this.id, w: this.w, d: this.d, origin: [ox, oz], problems, stats: this.stats, tiles: this.tiles, decor: this.decor, props: this.props, decks: this.decks, buildings: this.buildings, resources: this.resources, spawns: this.spawns, waypoints: this.waypoints, entries: this.entries, exits: this.exits, triggers: this.triggers, slots: this.slots }, extra);
    if (ox || oz) { // everything assigned by hand in local coordinates moves to world coordinates here
      const pts = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, P(v)]));
      const box = (b) => b && { ...b, minX: b.minX + ox, maxX: b.maxX + ox, minZ: b.minZ + oz, maxZ: b.maxZ + oz };
      def.waypoints = pts(def.waypoints); def.entries = pts(def.entries);
      if (def.steppingStones) def.steppingStones = def.steppingStones.map(P);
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
  // Local coordinates keep the fountain at (24.5, 19.5). Each quarter opens into its own street.
  const m = new MapBuilder('town', 134, 114, undefined, [40, 36]), r = rng(7);
  const pave = { t: 'plaza' }, cobble = { t: 'cobble' }, road = { t: 'path' };
  const fenceX = (x0, x1, z) => { for (let x = x0; x <= x1; x++) m.prop('fence', x + 0.5, z + 0.5, { axis: 'x' }); };
  const fenceZ = (x, z0, z1) => { for (let z = z0; z <= z1; z++) m.prop('fence', x + 0.5, z + 0.5, { axis: 'z' }); };

  // North terrace. The two houses have their own landings, well back from the stage and the market.
  m.rect(4, -10, 45, 1, { h: 2 });
  m.rect(6, -3, 43, 1, cobble); m.rect(14, -2, 34, 1, pave);
  m.rect(20, 2, 28, 2, { t: 'stairs', h: 1 });
  m.rect(4, -2, 4, 1, { t: 'cobble', h: 0 }); m.rect(5, -2, 5, 0, { t: 'stairs', h: 1 });
  m.rect(45, -2, 45, 1, { t: 'cobble', h: 0 }); m.rect(44, -2, 44, 0, { t: 'stairs', h: 1 });

  // The long processional walk stays open from the Bureau steps to the knight's circle.
  // The two side courts have grass borders, with broad crossings into the central roundel.
  m.rect(4, 3, 44, 5, cobble); m.rect(16, 3, 32, 4, pave);
  m.rect(5, 8, 18, 16, cobble); m.rect(31, 8, 44, 16, cobble);
  m.rect(5, 22, 16, 31, cobble); m.rect(33, 22, 44, 31, cobble);
  m.rect(3, 16, 45, 22, cobble); m.rect(15, 12, 33, 27, cobble);
  m.rect(12, 28, 36, 30, cobble); m.rect(6, 30, 42, 32, cobble);
  m.ellipse(24.5, 19.5, 10.3, 9.4, pave);
  m.rect(20, 3, 28, 14, pave); m.rect(21, 24, 27, 33, pave);
  m.rect(3, 17, 45, 21, pave);
  m.rect(8, 9, 13, 10, { t: 'wood', h: 1, stage: true });
  m.rect(10, 11, 11, 11, { t: 'stairs', h: 0.5, stage: true });
  // Recessed flower borders around the side courts, outside the paved crossings.
  for (const [x, z, width, depth] of [[6, 8, 2, 6], [42, 8, 2, 4], [5, 23, 2, 6], [14, 24, 2, 4], [42, 26, 2, 3]]) {
    m.rect(x, z, x + width - 1, z + depth - 1, { t: 'grass' });
  }
  // The west lane separates the forge from the apothecary. The east arcade leads to the coach yard.
  m.rect(-10, 17, 2, 21, road); m.rect(-5, 14, 0, 16, cobble);
  m.rect(-2, 22, 1, 33, road); m.rect(-9, 32, 5, 34, road);
  m.rect(46, 17, 65, 21, cobble); m.rect(48, 14, 59, 17, cobble);
  m.rect(1, -18, 3, 16, cobble); m.rect(46, -17, 48, 16, cobble);
  m.rect(57, 1, 60, 17, cobble);
  m.rect(22, 33, 26, 50, road); m.rect(23, 50, 25, 70, road);
  m.ellipse(24.5, 38.5, 4.4, 4.2, pave);
  m.rect(28, 37, 54, 40, road); m.rect(39, 31, 41, 37, road);
  m.rect(45, 37, 51, 40, cobble);

  // Long shop fronts on the north side of each street leave their approach in full view.
  m.rect(-26, -21, 3, -15, cobble); m.rect(-24, -21, 1, -19, pave);
  m.rect(-9, 1, -7, 16, cobble); m.rect(-30, 1, -7, 5, cobble);
  m.rect(-28, 6, -17, 12, { t: 'dirt' });
  m.rect(9, 60, 40, 64, cobble); m.rect(11, 60, 18, 61, pave);
  m.ellipse(15, 64.5, 4.3, 2.3, pave);
  m.rect(35, -18, 55, -13, cobble); m.rect(37, -18, 52, -15, pave);

  // A lake walk from the apothecary to the Gardens, then a footbridge to the memorial.
  m.rect(-9, 34, -6, 45, road); m.path([[-7.5, 45], [-5, 49], [-5, 54]], 2);
  m.rect(-6, 55, -5, 69, pave); m.rect(-20, 60, 1, 61, pave);
  m.rect(-21, 63, -15, 64, { t: 'water', h: -1 }); m.rect(-15, 64, 2, 65, { t: 'water', h: -1 });
  m.rect(-6, 64, -5, 65, { t: 'plaza', h: 0 }); m.rect(-1, 64, 0, 65, { t: 'wood', h: 0 });
  m.ellipse(-13, 68, 4.4, 1.9, pave);
  m.ellipse(-1, 39.5, 5.5, 3.6, { t: 'water', h: -1 });
  m.ellipse(3.5, 41.5, 3, 2.5, { t: 'water', h: -1 });
  m.rect(0, 35, 1, 37, { t: 'wood', h: 0 });

  // Residential streets. Garden walls separate the front row from the staggered cottage roofs.
  m.rect(63, 21, 65, 53, cobble); m.rect(66, 33, 84, 37, cobble);
  m.rect(66, 51, 85, 54, cobble); m.rect(72, 50, 76, 51, pave);
  m.rect(66, 14, 80, 18, { t: 'dirt' }); m.rect(66, 16, 80, 17, cobble);
  m.rect(57, -9, 64, 0, { t: 'dirt' });
  const ring = { x: 71, z: -5.5, rx: 5.5, rz: 4.5, door: [[64, -6], [64, -5]], out: [62.6, -5.1] }, inRing = (x, z, grow) => ((x + 0.5 - ring.x) / (ring.rx + grow)) ** 2 + ((z + 0.5 - ring.z) / (ring.rz + grow)) ** 2 <= 1;
  m.ellipse(ring.x, ring.z, ring.rx, ring.rz, { t: 'sand' }); m.set(65, -5, { t: 'sand' });
  const stakes = [];
  for (let z = -12; z <= 1; z++) for (let x = 63; x <= 79; x++) if (inRing(x, z, 1) && !inRing(x, z, 0) && m.at(x, z)?.t !== 'sand') { if (ring.door.some(([dx, dz]) => dx === x && dz === z)) m.set(x, z, { t: 'dirt' }); else { m.block(x, z); stakes.push([x, z]); } }
  // The side lanes join the pond walk below the forest exit. The flower gardens
  // between rows keep the rear of every roof off the next doorstep.
  m.path([[-8, 33.5], [-15, 33.5], [-23, 35], [-32.5, 33]], 3);
  m.path([[-8, 44], [-13, 46], [-22, 48], [-31.5, 50]], 3);
  m.path([[-28, 34], [-28, 49]], 2);
  m.path([[42, 39], [42.5, 46], [42.5, 54], [46, 57], [57, 57]], 3);
  m.path([[51.5, 57], [51.5, 69], [57.5, 70]], 2);
  m.path([[51.5, 69], [47, 70]], 2);
  m.rect(25, -18, 35, -15, cobble);
  m.path([[62, -2.5], [66, 0], [78, 0], [81, -4], [85, -4]], 2, cobble);
  m.rect(63, 54, 65, 68, cobble);
  m.path([[64, 68], [69, 69], [77.5, 70], [87, 68]], 2, cobble);
  for (const b of RESIDENCES) {
    const door = b.x + b.w / 2, front = b.z + b.d;
    m.building({ ...b, floors: 1, ridge: 'x', door, chimney: true });
    if (['mira_house', 'house_nw', 'cottage_a'].includes(b.id)) continue;
    const walk = b.district ? cobble : road;
    m.rect(Math.floor(door - 1), front, Math.floor(door + 0.5), front + 3, walk);
    m.hedge(b.x, b.z - 4, b.x + b.w - 1, b.z - 1);
  }
  // Buildings
  m.building({ id: 'bureau', name: 'Bureau of Ascendancy', x: 18, z: -7, w: 13, d: 5, floors: 2, roof: 'roof_slate', ridge: 'x', door: 24.5, interact: 'bureau', enter: { map: 'bureau_1f', entry: 'door' }, banners: true });
  m.building({ id: 'forge', name: 'Vane Forge', x: -5, z: 10, w: 6, d: 4, floors: 1, roof: 'roof_red', ridge: 'z', door: -2, interact: 'forge', chimney: true });
  m.building({ id: 'apoth', name: 'Fen Apothecary', x: -6, z: 29, w: 5, d: 3, floors: 1, roof: 'roof_moss', ridge: 'x', door: -3.5, interact: 'apothecary' });
  m.building({ id: 'store', name: 'Tobin\'s Provisions', x: 49, z: 10, w: 6, d: 4, floors: 2, roof: 'roof_teal', ridge: 'x', door: 52, interact: 'general' });
  m.building({ id: 'academy', name: 'Combat Academy', x: 57, z: -13, w: 7, d: 4, floors: 2, roof: 'roof_slate', ridge: 'x', door: 60.5, banners: true, interact: 'academy', enter: { map: 'academy', entry: 'door' } }); // locked until Chapter 2 opens it (game.js)
  m.building({ id: 'bakery', name: 'Emberhollow Bakery', x: -23, z: -25, w: 5, d: 4, floors: 1, roof: 'roof_red', ridge: 'x', door: -20.5, interact: 'bakery', chimney: true });
  m.building({ id: 'tailor', x: -13, z: -25, w: 5, d: 4, floors: 2, roof: 'roof_teal', ridge: 'z', door: -10.5 });
  m.building({ id: 'auction', name: 'Auction House', x: -4, z: -25, w: 5, d: 4, floors: 2, roof: 'roof_slate', ridge: 'x', door: -1.5, interact: 'auction', enter: { map: 'auction', entry: 'door' } });
  m.building({ id: 'appraisal', name: 'Appraisal Office', x: -9, z: -3, w: 4, d: 4, floors: 2, roof: 'roof_slate', ridge: 'z', door: -7, interact: 'appraisal', enter: { map: 'appraisal', entry: 'door' } });
  m.building({ id: 'jeweller', x: -18, z: -3, w: 5, d: 4, floors: 1, roof: 'roof_teal', ridge: 'x', door: -15.5 });
  m.building({ id: 'enchanter', name: "Enchanter's Tower", x: -28, z: -4, w: 4, d: 5, floors: 3, roof: 'roof_slate', ridge: 'z', door: -26, interact: 'tower', enter: { map: 'tower', entry: 'door' } });
  m.building({ id: 'tavern', name: 'Grand Tavern', x: 11, z: 55, w: 8, d: 5, floors: 2, roof: 'roof_red', ridge: 'x', door: 15, interact: 'tavern', enter: { map: 'tavern', entry: 'door' }, chimney: true });
  m.building({ id: 'theatre', x: 30, z: 55, w: 7, d: 5, floors: 2, roof: 'roof_slate', ridge: 'x', door: 33.5, banners: true });
  m.building({ id: 'gate_chamber', name: 'Gate Chamber', x: 45, z: -23, w: 6, d: 5, floors: 2, roof: 'roof_slate', ridge: 'x', door: 48, interact: 'gate_chamber', enter: { map: 'gate_chamber', entry: 'door' }, banners: true });
  m.building({ id: 'hospital', name: 'Ascendant Hospital', x: 36, z: -23, w: 4, d: 5, floors: 1, roof: 'roof_teal', ridge: 'z', door: 38, interact: 'hospital', chimney: true });
  m.building({ id: 'library', name: 'Arcane Library', x: -20, z: 55, w: 7, d: 5, floors: 2, roof: 'roof_slate', ridge: 'x', door: -16.5, interact: 'library', enter: { map: 'library', entry: 'door' } });
  m.building({ id: 'greenhouse', name: 'Botanical Greenhouse', x: -3, z: 55, w: 5, d: 5, floors: 1, roof: 'roof_moss', ridge: 'x', door: -0.5, interact: 'greenhouse' });
  m.building({ id: 'inn', name: "Adventurer's Inn", x: 68, z: 28, w: 6, d: 5, floors: 2, roof: 'roof_red', ridge: 'x', door: 71, interact: 'inn', chimney: true });
  m.building({ id: 'bathhouse', name: 'Bathhouse', x: 79, z: 28, w: 5, d: 5, floors: 1, roof: 'roof_teal', ridge: 'x', door: 81.5, interact: 'bathhouse', chimney: true });
  m.building(ELDERS_COTTAGE);
  m.building({ id: 'shelter', name: 'Animal Shelter', x: 82, z: 47, w: 4, d: 4, floors: 1, roof: 'roof_red', ridge: 'x', door: 84, interact: 'shelter' });
  // Back gardens close the strips of land obscured by each roof.
  m.hedge(25, -14, 30, -12); m.hedge(-20, 50, -14, 54);
  m.hedge(-5, 4, 0, 9); m.hedge(49, 3, 54, 9); m.hedge(-6, 25, -2, 28);
  m.hedge(4, -10, 45, -8); m.hedge(8, -7, 12, -7); m.hedge(37, -7, 40, -6);
  m.hedge(-24, -26, 1, -26); m.hedge(-29, -6, -6, -4); m.hedge(-28, -9, -25, -6);
  m.hedge(25, -25, 55, -24); m.hedge(57, -15, 64, -14);
  m.hedge(67, 22, 84, 27);
  m.prop('bench', -2.5, 2.5, { solid: false }); m.prop('bench', 52.5, 2.5, { solid: false });

  // Paired beds line the processional walk. The views to the north stay clear over low flowers.
  for (const [x, z] of [[5.6, 10.4], [5.6, 12.4], [43.7, 11.4], [5.6, 24.5], [5.6, 26.5], [43.7, 27.5],
    [14.6, 25.6], [10.2, 6.6], [13, 6.6], [36, 6.6], [38.8, 6.6], [19.6, 36.6], [29.4, 41.6]]) {
    m.prop('furniture', x, z, { art: 'flowerbed' });
  }
  for (const [x, z] of [[6.4, 14.6], [42.6, 15.2], [6.4, 23.2], [42.6, 30.4], [19.6, 9.6], [29.4, 9.6],
    [21.4, 42.6], [27.6, 42.6], [-6.4, 14.6], [56.6, 14.6]]) m.prop('urn', x, z);
  for (const [x, z] of [[-3.5, 22.7], [51.5, 23.7], [15.4, 33.6], [32.8, 33.6], [36.6, 36.2], [45.4, 33.5]]) {
    m.prop('bench', x, z, { plazaModel: 'Bench', solid: false });
  }

  // Matched lamp pairs lead out to the stage and market without obstructing the fountain.
  const plazaLamp = { plazaModel: 'Lamp' };
  const lamps = [[1.5, 11.6, plazaLamp], [47.5, 11.6], [19.6, 31.5, plazaLamp], [29.4, 31.5], [19.3, 1.2, plazaLamp], [29.7, 1.2], [1.5, 34.5], [-7.5, 22.5]];
  lamps.forEach(([x, z, opts]) => m.prop('lamp', x, z, opts));
  m.prop('fountain', 24.5, 19.5, { scale: 1.3, compass: true }); // the plaza's centrepiece: solid over a rounded 5x5 footprint
  for (let z = 17; z <= 21; z++) for (let x = 22; x <= 26; x++) if (Math.abs(x - 24) + Math.abs(z - 19) < 4) m.block(x, z);
  m.prop('barrel', 1.6, 12.5, { plazaModel: 'Barrel' }); m.prop('barrel', 1.6, 13.5, { plazaModel: 'Barrel' }); m.prop('anvil', 0.5, 15.2, { plazaModel: 'Anvil' });
  m.prop('crate', 48.6, 13.5); m.prop('barrel', 55.6, 13.5); m.prop('crate', 55.6, 12.4);
  m.prop('bench', 54.3, 14.45, { solid: false }); // Tobin's bench by his door
  // ---- Chapter 2 (CHAPTER2_PLAN.md §7, §8)
  // The forge gets a fire in front of it: of every fire in town, the one that never goes out.
  m.prop('furniture', -3.8, 14.6, { plazaModel: 'Brazier', art: 'brazier', glow: 0xff7a30, glowI: 0.6, spark: false, light: 0xff8040, lightAt: [0, 1.0], embers: 0.8, if: (s) => !!s?.flags?.ch2_started, read: { name: 'Forge Fire', label: 'Look', lines: CH2_TEXT.forgeFire, dz: 0.9 } });
  // Cold spots: a few on the first cold day, more each day after (the second number is the day they appear).
  for (const [x, z, lv] of [[20.5, 16.6, 1], [29.6, 23.0, 1], [16.4, 21.6, 1], [33.0, 19.6, 2], [26.8, 25.8, 2], [13.4, 19.6, 3], [28.0, 16.6, 3], [40.6, 19.0, 4], [24.5, 35.8, 4], [-0.4, 29.6, 5]])
    m.prop('coldspot', x, z, { r: 1.1, solid: false, if: (s) => coldLevel(s) >= lv, read: { name: 'Cold Spot', label: 'Look', lines: CH2_TEXT.coldSpot, dz: 0, r: 1.2 } });
  // The wagon stop, past the Residential lane. Fenced off in Chapter 1; the wagon is there while it is expected.
  for (let z = 14; z <= 21; z++) m.prop('fence', 66.5, z + 0.5, { axis: 'z', if: (s) => !s?.flags?.ch2_started });
  m.prop('furniture', 72.6, 14.9, { art: 'coach', solid: false, box: [[2.6, 1.2, 1.2, 'wood', 0.5], [2.8, 0.14, 1.3, 'roof_red', 1.7], [0.16, 0.7, 0.7, 'barrel', 0, 0.62]], show: (s) => !!G.story?.coachShown(s), read: { name: 'Wagon', label: 'Look', lines: CH2_TEXT.coach, dz: 1.4, r: 1.6 } });
  m.prop('gatepost', 78, 15.2, { if: (s) => !!s?.flags?.ch2_started, read: { name: 'East Road', lines: CH2_TEXT.eastPost, dx: -0.9, dz: 0.9 } });
  m.prop('gatepost', 78, 18.4, { if: (s) => !!s?.flags?.ch2_started });
  m.triggers.push({ id: 'coach_stop', x: 69.6, z: 16.9, r: 1.8 }, { id: 'festival_rope', x: 24.5, z: 50.2, r: 1.6 });
  m.prop('sign', -8.3, 16.6, { text: 'West: Whisperwood' });
  fenceX(-7, -1, 24); fenceZ(-7, 25, 28); fenceZ(-2, 25, 28);
  m.shut(-6, 25, -3, 28);
  // Plaza landmarks. North side, either side of the Bureau stairs: the stage and notice board, and the ranking
  // monument. The waypoint is in the south-west. The knight has a circle of its own on the south road, clear of the fountain.
  m.prop('stage_back', 11, 9.12, { plazaModel: 'Stage', solid: false, read: { name: 'Performance Stage', label: 'Look', dz: 3.5, r: 1.5, lines: ['The boards are swept and the bunting is up, but nobody is performing today.'] } });
  m.prop('board', 16.5, 10.2, { plazaModel: 'Board', interact: 'bounty' });
  m.prop('ranking', 31.5, 10.3);
  m.prop('statue', 24.5, 38.4, { read: { name: 'Knight Monument', label: 'Look', dz: 1.2, lines: (sv) => sv?.flags?.plaque_restored ? ['A knight in weathered stone, both hands resting on a planted sword.', 'The plaque is new brass, cut by Garrick: DAME ELSWYTH HOLLIS, WHO KEPT THE FIRE.', 'It already has a thumbprint on it.'] : ['A knight in weathered stone, both hands resting on a planted sword.', 'The bronze plaque has been polished blank by a great many hands.'] } }); // The Ember Knight's Name (systems/knight.js)
  m.prop('waypoint', 10.5, 28.4, { plazaModel: 'Dais' });
  // Two pairs of market stands across a wide thoroughfare. Handcarts park to the side.
  m.prop('stall', 35, 9.8, { cloth: 'cloth_blue' }); m.prop('stall', 41.3, 9.8, { cloth: 'cloth_red' });
  m.prop('stall', 41.6, 24.6, { cloth: 'cloth_red' }); m.prop('stall', 35.1, 28.9, { cloth: 'cloth_blue' });
  m.prop('cart', 38.2, 13.7); m.prop('cart', 41.2, 29.7);
  m.prop('crate', 37, 9.4); m.prop('barrel', 33.4, 10.4); m.prop('crate', 43.4, 13.4); m.prop('barrel', 43.4, 23.8); m.prop('crate', 39.9, 24.2);
  // Seating: by the fountain, facing the stage, and by the waypoint; planters at the south entrance.
  m.prop('bench', 17.6, 26.6, { plazaModel: 'Bench', solid: false }); m.prop('bench', 31.4, 26.6, { plazaModel: 'Bench', solid: false });
  m.prop('bench', 9.4, 14.3, { plazaModel: 'Bench', solid: false, flip: true }); m.prop('bench', 12.6, 14.3, { plazaModel: 'Bench', solid: false, flip: true });
  m.prop('bench', 8, 26.4, { plazaModel: 'Bench', solid: false }); m.prop('bench', 13.2, 30.9, { plazaModel: 'Bench', solid: false });
  m.prop('urn', 20.4, 32.6); m.prop('urn', 28.6, 32.6); m.prop('urn', 6.4, 30.4); m.prop('urn', 43.6, 22.9);
  for (const x of [17.6, 31.4]) for (const z of [13.6, 25.4]) m.prop('urn', x, z);
  for (const x of [7.4, 15.6, 33.4, 41.6]) m.prop('furniture', x, 6.4, { art: 'flowerbed' });
  for (const x of [18.6, 30.4]) for (const z of [6.4, 29.8]) m.prop('lamp', x, z, plazaLamp);
  // District gates. The Artisan Quarter (west) is open and marked by a pair of gateposts; the others are shut.
  m.prop('gatepost', 1.5, 16.5, { plazaModel: 'Post', read: { name: 'Artisan Quarter', lines: ['ARTISAN QUARTER. Vane Forge and the Fen Apothecary. The Artisan District gate stands beside the forge; the west road runs on to the Whisperwood.'], dx: 0.9, dz: 0.9 } });
  m.prop('gatepost', 1.5, 22.5, { plazaModel: 'Post' });
  // The project gates sit in continuous walls. Paving flares out into wider streets beyond them.
  fenceX(-26, -1, -10);
  fenceX(-26, -15, -13);
  fenceZ(4, -23, -10); fenceZ(0, -14, -11);
  m.hedge(-27, -14, -1, -11);
  m.hedge(-24, -25, -18, -22);
  m.gate(2.5, -10, 3, { district: 'market', scaffold: true, read: { name: 'Market District', dz: 1.5, lines: ['MARKET DISTRICT. Bakery, pedlars and the market street.'] } });
  // Market street furniture. Tall things stand against the shop fronts; the south side of the street stays low.
  // Fit the cart and its handles into the gap between the bakery and tailor, keeping the shop approach clear.
  m.prop('cart', -14, -21.3, { shop: 'pedlar', scale: 0.82, offset: [-0.085, 0.19] });
  m.prop('stall', -5.4, -20.1, { cloth: 'cloth_red' }); m.prop('stall', -23.6, -20.1, { cloth: 'cloth_blue' });
  m.prop('sign', -8.8, -20.5, { text: 'TAILOR. The shutters are closed and the mannequins in the window wear dust sheets.' });
  m.prop('sign', 0.4, -20.5, { text: CH2_TEXT.auctionSign });
  m.prop('lamp', -21.5, -15.4); m.prop('lamp', -4.5, -15.4);
  m.prop('bench', -18.5, -15.3, { solid: false, flip: true }); m.prop('bench', -9.5, -15.3, { solid: false, flip: true });
  m.prop('urn', -24.4, -15.5); m.prop('urn', -0.4, -15.5); m.prop('barrel', -18.4, -21.6); m.prop('crate', -4.4, -21.7); m.prop('crate', -12.6, -21.6, { solid: false });
  // The Artisan District opens off the forest road.
  fenceX(-30, -11, 13); fenceZ(-6, -3, 12);
  fenceX(-28, -26, 6); fenceX(-21, -17, 6);
  m.gate(-7.5, 13, 3, { district: 'artisan', scaffold: true, read: { name: 'Artisan District', dz: 1.5, lines: ['ARTISAN DISTRICT. The Appraisal Office and the Salvage Yard.'] } });
  m.prop('furniture', -9.6, 1.2, { art: 'shopsign', solid: false });
  m.prop('furniture', -26.6, 8.4, { art: 'scrapheap' }); m.prop('furniture', -21.4, 8.2, { art: 'scrapheap' }); m.prop('furniture', -27.2, 10.3, { art: 'ingots' });
  m.prop('furniture', -24, 8.6, { art: 'salvagebench', use: { kind: 'salvage', name: 'Salvage Yard', label: 'Dismantle', dz: 1.0, r: 1.4 } });
  m.prop('furniture', -15.4, 8.4, { art: 'grindstone' }); m.prop('barrel', -14.4, 7.6); m.prop('crate', -13.4, 9.6); m.prop('crate', -16, 10.2);
  m.prop('sign', -14.4, 1.3, { text: 'JEWELLER. A card in the window: closed until the lapidary arrives from the capital.' });
  m.prop('sign', -23.2, 1.3, { text: (s) => s.flags.ward_broken ? "ENCHANTER'S TOWER. The ward chalked on the door has cracked from top to bottom." : "ENCHANTER'S TOWER. The door is chalked with a ward. Whatever it says, it does not say welcome." });
  m.prop('lamp', -22.5, 3.4); m.prop('lamp', -8.6, 7.5); m.prop('lamp', -29.5, 1.4);
  m.prop('bench', -29.6, 3.3, { solid: false }); m.prop('barrel', -22.6, 0.6); m.prop('crate', -10.5, 0.5); m.prop('urn', -5.6, 12.4);
  // Gate Quarter. A wide, railed court between the infirmary and the chamber.
  fenceX(24, 44, -11); fenceX(50, 55, -11);
  fenceZ(24, -24, -12); fenceZ(56, -23, -11);
  m.hedge(35, -23, 55, -19);
  m.gate(47.5, -11, 3, { district: 'gatequarter', read: { name: 'Gate Quarter', dz: 1.5, lines: ['GATE QUARTER. The Gate Chamber and the Ascendant Hospital. Registered Ascendants of Rank E and above.'] } });
  m.prop('furniture', 44.3, -17.6, { art: 'pylon', glow: 0x8a70ff, spark: false, light: 0x8a80ff, lightAt: [0, 2.0] }); m.prop('furniture', 51.7, -17.6, { art: 'pylon', glow: 0x8a70ff, spark: false, light: 0x8a80ff, lightAt: [0, 2.0] });
  m.prop('furniture', 53.3, -17.6, { art: 'gateboard', use: { kind: 'gate_board', name: 'Gate Board', label: 'Read', dz: 1.0 } });
  m.prop('furniture', 36.5, -17.5, { art: 'healersign', solid: false }); m.prop('furniture', 54.3, -16.6, { art: 'supplies' });
  m.prop('furniture', 46.4, -12.9, { art: 'brazier', glow: 0x7090ff, spark: false, light: 0x7090ff, lightAt: [0, 1.2] }); m.prop('furniture', 49.6, -12.9, { art: 'brazier', glow: 0x7090ff, spark: false, light: 0x7090ff, lightAt: [0, 1.2] });
  m.prop('sign', 52.2, -12.9, { text: "EXPEDITION HEADQUARTERS. A surveyor's stakes and string mark out a foundation here. Nothing has been built on it." });
  m.prop('bench', 38.4, -13.7, { solid: false }); m.prop('urn', 39.4, -17.6, { forward: 0.1 });
  fenceZ(56, -10, 2); fenceX(62, 88, 2);
  m.hedge(57, -13, 63, -10);
  m.gate(59, 2, 4, { district: 'combat', scaffold: true, wing: 1.4, read: { name: 'Combat District', dz: 1.5, lines: ['COMBAT DISTRICT. Training yard, the Academy and the trial ring.'] } });
  // Training yard and trial ring. Racks and targets stand against the Academy front; the ring's banners stand on its
  // far (north) side; the stakes are low, so the sand stays in view.
  m.prop('rack', 57.7, -8.5); m.prop('rack', 58.9, -8.5); m.prop('target', 62.5, -8.4); m.prop('target', 63.9, -8.4);
  m.prop('sign', 59.6, -8.1, { text: CH2_TEXT.academySign });
  m.prop('standard', 69.2, -11.1, { solid: false, if: (s) => !!s?.flags?.academy_open }); // Commander Calloway's banner over the ring
  for (const [x, z] of stakes) m.prop('post', x + 0.5, z + 0.5, { solid: false });
  m.prop('standard', 67.5, -10.5); m.prop('standard', 71, -11.3); m.prop('standard', 74.5, -10.5);
  m.prop('gong', 66.5, -7.5); m.prop('bench', 62.4, -1.3, { solid: false }); m.prop('lamp', 63.6, -2.4);
  // The Inn and the Bathhouse share a promenade. A planted belt separates the next row of roofs.
  fenceZ(62, 26, 70); fenceX(67, 85, 38); fenceZ(66, 38, 46);
  m.shut(67, 39, 85, 46); m.hedge(67, 47, 85, 49);
  fenceZ(86, 26, 55); fenceX(87, 90, 55); fenceZ(90, 56, 71); fenceX(63, 89, 71); fenceX(67, 86, 26);
  m.gate(64.5, 26, 3, { district: 'residential', scaffold: true, wing: 1, side: -1, read: { name: 'Residential District', dz: -1.5, lines: ["RESIDENTIAL DISTRICT. The Adventurer's Inn, the Bathhouse and the Animal Shelter."] } });
  m.prop('furniture', 67.5, 33.3, { art: 'innsign', solid: false }); m.prop('furniture', 74.3, 33.3, { art: 'bathsign', solid: false });
  m.prop('furniture', 78.5, 32.2, { art: 'tub' }); m.prop('furniture', 82.3, 51.4, { art: 'kennel' }); m.prop('furniture', 85.5, 51.4, { art: 'trough' });
  m.prop('sign', 75.6, 50.3, { text: (s) => sootAt(s) ? SILL.empty : s.flags?.soot_named ? SILL.soot : SILL.cat }); // on the days the cat is at your house, the sill is empty
  m.prop('lamp', 67.4, 28.6); m.prop('lamp', 71.5, 51.4);
  m.prop('bench', 69.5, 35, { solid: false }); m.prop('bench', 80.5, 35, { solid: false }); m.prop('urn', 69.7, 33.2, { variant: 'UrnWest', forward: 0.31 }); m.prop('urn', 72.3, 33.2, { variant: 'UrnEast', forward: 0.31 }); m.prop('barrel', 78.5, 50.4);
  // Low planting by the cottages, with gaps where the lanes meet.
  for (const [x, z] of [[-34.6, 30.4], [-30.4, 30.4], [-25.5, 32.2], [-29.5, 47.5], [-14.6, 44.3],
    [-10.4, 44.3], [44.3, 54.5], [45.5, 69.2], [66.5, 67.3], [79.5, 69.3], [26.5, -18.6]]) {
    m.prop('furniture', x, z, { art: 'flowerbed' });
  }
  m.prop('anvil', -11.5, 29.9, { plazaModel: 'Anvil' });
  m.prop('furniture', -19.6, 44.7, { art: 'trough' });
  fenceX(-26, -25, 46); fenceX(-20, -19, 46);
  m.prop('barrel', 58.5, 54.6, { plazaModel: 'Barrel' }); m.prop('crate', 59.5, 54.5);
  m.prop('rack', 86.4, -7.5); m.prop('target', 88.2, -7.5);
  m.prop('furniture', 84.6, 65.7, { art: 'supplies' });
  for (const [x, z] of [[-19, 31], [-34, 34], [-27, 45], [-17, 47], [44, 48], [53, 54], [53, 66], [64, 59], [74, 67], [80, -5], [32, -16]]) {
    m.prop('lamp', x + .5, z + .5, plazaLamp);
  }
  for (const [x, z] of [[-18, 36], [-30, 51], [55, 59], [74, 62], [32, -13]]) {
    m.prop('bench', x + .5, z + .5, { plazaModel: 'Bench', solid: false, flip: true });
  }
  m.prop('sign', -9.4, 36.5, { text: 'West to the cottages. South along the pond to the Gardens.' });
  m.prop('sign', 40.5, 43.4, { text: 'South to the riverside cottages. East over the bridge to the Homestead.' });
  // Gardens and Sanctuary
  fenceX(-21, 1, 70); fenceZ(3, 55, 70); fenceZ(-22, 55, 70);
  fenceX(-21, -7, 54); fenceX(-4, 2, 54);
  fenceZ(-7, 52, 53); fenceZ(-4, 52, 53);
  m.gate(-5, 52, 2, { district: 'gardens', scaffold: true, wing: 2, side: -1, read: { name: 'Gardens and Sanctuary', dz: -1.5, lines: ['GARDENS AND SANCTUARY. The Arcane Library, the Greenhouse and the old stones across the water.'] } });
  m.prop('furniture', -5, 55.4, { art: 'rosearch', solid: false });
  m.prop('furniture', -12.8, 59.7, { art: 'booksign', solid: false });
  const lantern = { art: 'stonelantern', glow: 0xffb060, spark: false, light: 0xffb060, lightAt: [0, 1.0], lightI: 0.4 };
  for (const [x, z] of [[-6.7, 59.4], [-3.3, 59.4], [-20.4, 62.3], [1.6, 62.3], [-17.6, 67.3], [-8.4, 67.3], [-6.7, 66.4], [-3.3, 66.4]]) m.prop('furniture', x, z, lantern);
  for (const [x, z] of [[-8.4, 62.5], [-11.6, 62.5], [-2.6, 62.5], [-17.6, 62.4], [-2.7, 69.5], [0.7, 69.5]]) m.prop('furniture', x, z, { art: 'flowerbed' });
  // The Sanctuary: the altar and its stones stand at the water's edge, so nothing walkable is behind them.
  m.prop('furniture', -13, 66.9, { art: 'altar', glow: 0xff9040, spark: false, use: { kind: 'blessing', name: 'Ancient Sanctuary', label: 'Pray', dz: 1.1, r: 1.5 } });
  for (const [x, z] of [[-16.4, 66.5], [-14.7, 66.3], [-11.3, 66.3], [-9.6, 66.5]]) m.prop('furniture', x, z, { art: 'menhir', glow: 0x40d0c0, spark: false });
  m.prop('furniture', -1, 66.6, { art: 'memorial', read: { name: 'Memorial Stone', label: 'Read', dz: 1.0, lines: ['Names, cut small and close together. The oldest have worn smooth; the newest are still sharp.', 'Somebody has left fresh flowers.'] } });
  m.prop('bench', -1, 68.9, { solid: false, flip: true }); m.prop('bench', -10, 62.4, { solid: false }); m.prop('bench', -0.4, 62.4, { solid: false });
  [[-11.5, 57.5], [-8.5, 57.5], [1.5, 67.5]].forEach(([x, z]) => m.resource('herb', x, z));
  [[-12.5, 56.5], [-7.5, 56.5]].forEach(([x, z]) => m.resource('berry', x, z));
  [[-19.5, 67.5], [2.5, 62.5]].forEach(([x, z]) => m.resource('moonpetal', x, z));
  // The two public halls face the festival lawn. The avenue between them is always in view.
  m.shut(-40, 71, 41, 77);
  fenceX(5, 18, 70); fenceX(30, 42, 70);
  fenceZ(22, 53, 54); fenceZ(26, 53, 54);
  fenceX(9, 21, 54); fenceX(27, 40, 54);
  fenceZ(8, 54, 70); fenceZ(41, 54, 70);
  m.gate(24.5, 52, 3, { district: 'leisure', scaffold: true, wing: 2.2, side: -1, read: { name: 'Leisure District', dz: -1.5, lines: ['LEISURE DISTRICT. The Grand Tavern, the Theatre and the Festival Grounds.'] } });
  m.gate(24.5, 70, 3, { closed: true, wing: 2.2, read: { name: 'Main Gate', dz: -1.5, lines: ['The main gate is barred. The watch is letting nobody onto the south road.'] } });
  m.prop('furniture', 17.9, 60.3, { art: 'tavernsign', solid: false }); m.prop('furniture', 11.6, 60.35, { art: 'kegs' }); m.prop('barrel', 22.4, 59.6, { solid: false });
  for (const [x, z] of [[10.4, 60.2], [29.5, 60.2], [37.6, 60.2], [18.6, 54.6], [30.4, 54.6]]) m.prop('furniture', x, z, { art: 'lanternpole', glow: 0xff8a40, spark: false, light: 0xff9050, lightAt: [0.9, 1.9], lightI: 0.55 });
  m.prop('sign', 30.5, 60.4, { text: 'THEATRE. The playbill by the door is two seasons old, and somebody has drawn a moustache on the lead.' });
  m.prop('sign', 22.4, 63.4, { text: 'FESTIVAL GROUNDS. A board lists the fairs of the season. Every line has been crossed out and written in again.' });
  // Chapter 2: the grounds sink the morning after the first cold night, and Lisle has the road roped off.
  m.prop('pit', 15, 64.5, { solid: false, rx: 3.6, rz: 1.7, clear: true, if: (s) => !!s?.flags?.grounds_sank });
  for (const x of [22.6, 23.6, 25.4, 26.4]) m.prop('post', x, 50.9, { solid: false, if: (s) => !!s?.flags?.grounds_sank });
  m.prop('sign', 22.6, 49.8, { text: CH2_TEXT.order[0], if: (s) => !!s?.flags?.grounds_sank }); // beside the road, out from behind the tavern
  m.prop('bench', 12, 63.3, { solid: false, flip: true }); m.prop('bench', 18, 63.3, { solid: false, flip: true }); m.prop('bench', 33.5, 63.4, { solid: false, flip: true });
  m.prop('lamp', 10.5, 69.5); m.prop('lamp', 37.5, 69.5); m.prop('lamp', 22.3, 69.3); m.prop('lamp', 29.7, 69.3);
  m.prop('urn', 13.6, 60.3, { variant: 'UrnWest', forward: 0.2 }); m.prop('urn', 16.4, 60.3, { variant: 'UrnEast', forward: 0.2 }); m.prop('crate', 37.4, 63.5); m.prop('barrel', 36.4, 63.3);
  // Bureau forecourt: the door axis stays clear; the assessor's desk to the right, planters by the door, benches
  // under the windows and a balustrade along the terrace edge either side of the stairs.
  m.prop('desk', 31.3, -0.4); m.prop('urn', 18.5, -0.4);
  m.prop('desk', 33.8, -0.4, { if: (s) => !!s?.flags?.coach_arrived }); // the High Assessor's, from the day she comes
  // Keep the original Blender arrangement against the projecting stone piers.
  m.prop('urn', 22.9, -1.4, { variant: 'UrnWest', scale: 1, forward: 0.189 });
  m.prop('urn', 26.1, -1.4, { variant: 'UrnEast', scale: 1, forward: 0.189 });
  m.prop('bench', 20.5, -1.5, { solid: false }); m.prop('bench', 28.5, -1.5, { solid: false });
  for (let x = 6; x <= 43; x++) if (x < 20 || x > 28) m.prop('balustrade', x + 0.5, 1.86, { solid: false, pier: x % 2 === 0 || x === 29, end: x === 19 || x === 43 });
  m.prop('shaft', 15, 16); m.prop('shaft', 32, 21); m.prop('shaft', 44, 36);

  // The cottage path bends up from the far bank, inside the residential fence.
  // Reserve the view through the trees, including the steps beyond the exit.
  m.ellipse(53.5, 39, 4.2, 8.6, { t: 'water', h: -1 });
  homesteadBridge(m, 49, 36);
  m.rect(58, 37, 60, 40, road);
  m.rect(59, 35, 60, 36, cobble);
  m.rect(57, 31, 61, 34, { block: true });
  m.prop('homesteadView', 59.65, 33.35);
  m.hedge(57, 35, 57, 35); m.hedge(61, 35, 61, 41);
  m.prop('furniture', 58.35, 35.5, { art: 'flowerbed' });
  fenceX(59, 60, 41);
  m.scatter('flower', 57, 42, 60, 43, .8, rng(417));
  for (const z of [36.5, 41.5]) m.prop('furniture', 45.8, z, { art: 'flowerbed' });
  m.prop('sign', 29.5, 36.5, { homeward: true, text: 'East over the bridge to the Homestead. North to the Grand Plaza.' });
  m.prop('sign', 47.5, 36.5, { homeward: true, text: 'Over the bridge to the Homestead. West to the Grand Plaza.' });
  for (const x of [31, 36, 41]) {
    fenceX(x, x + 2, 42);
    m.scatter('flower', x, 41, x + 2, 41, 0.82, rng(x));
  }
  m.exits = [
    { x0: -9, z0: 17, x1: -8.3, z1: 22, to: 'forest', entry: 'from_town' },
    { x0: 59.25, z0: 36, x1: 61, z1: 41, to: 'homestead', entry: 'from_town' },
  ];
  // The path west narrows to the forest crossing. Keep the player on town ground until they cross.
  m.hedge(-12, 13, -10, 16); m.hedge(-12, 22, -10, 26);
  m.resource('stump', -8.5, 29.5); m.resource('stump', 13.5, 37.5);
  m.resource('rock', 11.5, 41.5); m.resource('rock', 16.5, 44.5);
  m.resource('berry', 31.5, 34.5); m.resource('berry', 35.5, 34.5); m.resource('herb', 18.5, 35.5);
  m.entries = {
    start: [-6.4, 19.6, 'right'], from_forest: [-6.4, 19.6, 'right'], home: [48.4, 39, 'left'],
    bureau_door: [24.5, -1, 'down'], market_gate: [2.5, -12, 'up'], auction_door: [-1.5, -20.3, 'down'],
    artisan_gate: [-7.5, 11.6, 'up'], appraisal_door: [-7, 1.6, 'down'], tower_door: [-26, 1.8, 'down'],
    gq_gate: [47.5, -12.8, 'up'], chamber_door: [48, -17.3, 'down'], hospital: [38, -17, 'down'],
    combat_gate: [59, 0.5, 'up'], academy_door: [60.5, -8, 'down'],
    res_gate: [64.5, 27.6, 'down'], inn: [71.5, 34.5, 'down'],
    gardens_gate: [-5, 54.4, 'down'], library_door: [-16.5, 60.6, 'down'],
    leisure_gate: [24.5, 54.3, 'down'], tavern_door: [15, 60.6, 'down'],
  };
  for (const b of HOUSEHOLDS) m.entries[visitMap(b.owner)] = [b.door ?? b.x + b.w / 2, b.z + b.d + 1.1, 'down'];
  m.waypoints = {
    hearing_a: [26.2, 1.2], hearing_b: [29.6, 2.8], hearing_c: [31, 2.4], hearing_d: [32.6, 2.6], hearing_e: [33.8, 1.2],
    bureau_desk: [30.1, -0.2], plaza_n: [22.5, 12.6], plaza_s: [24.5, 24.6], plaza_w: [14.5, 19.5], plaza_e: [34.5, 19.5], fountain_side: [22.2, 22.2],
    west_garden: [-1.5, 2.5], east_garden: [51.5, 2.5], terrace_bench: [20.5, -0.6], mira_home: [40.2, -1.2],
    pond_walk: [-4.5, 35.4], knight_circle: [22.5, 38.5], east_road: [61.5, 20.5], fishing_dock: [0.5, 37.5],
    fountain_east: [29.5, 21.6], tf_bench_e: [31.4, 27.5],
    forge_front: [-0.4, 15.6], training_post: [-2.4, 17.6], apoth_front: [-3.5, 33], store_front: [49.2, 15.4], pond: [2.3, 34.6], gate_w: [-5, 20.6], homestead_gate: [44.6, 38.2],
    store_porch: [54.3, 14.95], porch_a: [55.6, 15.9], porch_b: [52.7, 15.9], lisle_desk: [32.6, -0.1], percy_bureau: [28.6, 0.4], inn_front: [69.4, 34],
    academy_yard: [60.4, -7.4], ring_watch: [62.5, -3.5], auction_door: [-2.8, -20.2], artisan_out: [-5.4, 15.3], coach_stop: [70.2, 17.4],
    bureau_porter: [23, 0.2], bakery_front: [-20.5, -19.4], jory_cart: [-14, -19.6], bath_front: [79.7, 34], tavern_front: [15, 61.4],
    library_front: [-16.5, 61.2], altar_front: [-13, 68.3], memorial_front: [-1, 67.8], tower_front: [-26, 2.4], grounds_board: [23.4, 64.6],
    festival_rope: [24.5, 50.2], festival_grounds: [15.4, 62.6],
    tf_stall_ne: [41.8, 11.6], tf_stall_e: [43.4, 25.8], tf_bench_s: [17.6, 27.6], tf_bench_w: [8, 27.4], tf_board: [15, 11.4],
    tf_stage: [11, 11.2], tf_lamp_s: [22.4, 32.8], tf_arch_w: [46.6, -15.4], tf_arch_e: [49.4, -15.4],
    tf_coop: [15.5, 37.5], tf_flowers_w: [-2.5, 35.4], tf_flowers_e: [48.5, 26.5],
    appraisal_front: [-7, 2], shelter_front: [82.3, 52.5], hospital_front: [38, -17.2],
    lessons: [9.4, 12.6], lessons_a: [9, 14.2], lessons_b: [10.6, 14.2],
  };

  // Preserve sightlines over the rear gardens. Keep the streets and the formal lawns on the public side open.
  m.markKeep();
  const parks = [
    [-9, -6, 54, 46], [-26, -25, 3, -15], [1, -15, 3, 1], [-30, -4, -7, 13],
    [25, -23, 55, -12], [46, -12, 48, 1], [57, -13, 87, 1], [57, 3, 60, 18],
    [55, 14, 65, 25], [66, 14, 80, 18], [63, 27, 85, 54],
    [-36, 25, -10, 51], [42, 44, 60, 70], [63, 55, 89, 70],
    [-21, 55, 2, 69], [-6, 46, -5, 54], [22, 47, 26, 54], [9, 55, 40, 69],
  ];
  const wilds = (x, z) => !parks.some(([x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
  m.thickets(r, { cut: 2, border: 3, kinds: ['oak', 'oak', 'pine'], density: 0.45, extra: wilds });
  m.backdrop(r, ['oak', 'oak', 'pine'], { cols: 13 });
  for (const [x, z, kind] of [
    [-29, 27, 'autumn'], [-18, 28, 'oak'], [-27, 42, 'blossom'], [-17, 43, 'autumn'],
    [50, 50, 'blossom'], [44, 64, 'oak'], [53, 64, 'autumn'], [73, 63, 'blossom'], [81, 64, 'oak'],
    [33, -21, 'autumn'], [79, -9, 'blossom'],
    [-2.7, 3.5, 'blossom'], [52.3, 3.8, 'blossom'], [6.3, 6.8, 'blossom'], [43.4, 6.7, 'blossom'],
    [31.5, 43.5, 'autumn'], [17.5, 44.5, 'oak'], [2.7, 27, 'blossom'], [48.5, 30.5, 'blossom'],
    [10.5, 36, 'autumn'], [38.5, 44.5, 'oak'], [-7.5, 55.5, 'blossom'], [2.5, 57.5, 'blossom'],
    [44.4, 34.5, 'blossom'], [42.5, 44.5, 'autumn'], [49.3, 44.5, 'blossom'], [3.4, 40.6, 'oak'],
  ]) m.accent(x, z, kind);
  for (const [x0, z0, x1, z1] of parks) {
    m.scatter('grass', x0, z0, x1, z1, 0.22, r); m.scatter('flower', x0, z0, x1, z1, 0.06, r);
  }
  m.scatter('flower', 68, 40, 85, 46, 0.36, r);
  m.scatter('flower', -16, 43, -10, 45, 0.42, r);
  m.scatter('flower', 54, 67, 59, 68, 0.26, r);
  m.backdropEnds(r);
  // Districts open through town projects. Until one is paid for its gate stays shut and the camera keeps to the old
  // bounds; afterwards the camera may follow you in.
  const districts = {
    market: { name: 'Market District', cost: { gold: 300, wood: 12, stone: 12 }, entry: 'market_gate', bounds: { minX: -21, maxX: 57, minZ: -18, maxZ: 44 } },
    artisan: { name: 'Artisan District', cost: { gold: 350, stone: 14, iron_ore: 4 }, entry: 'artisan_gate', bounds: { minX: -24, maxX: 57, minZ: -2, maxZ: 44 } },
    gatequarter: { name: 'Gate Quarter', rank: 'E', entry: 'gq_gate', bounds: { minX: -3, maxX: 57, minZ: -17, maxZ: 44 } }, // opened by rank, not by a project
    gardens: { name: 'Gardens and Sanctuary', cost: { gold: 400, stone: 16, herb: 8 }, entry: 'gardens_gate', bounds: { minX: -14, maxX: 57, minZ: -1, maxZ: 64 } },
    residential: { name: 'Residential District', cost: { gold: 450, wood: 24, stone: 12 }, entry: 'res_gate', bounds: { minX: -3, maxX: 85, minZ: -1, maxZ: 69 } },
    leisure: { name: 'Leisure District', cost: { gold: 500, wood: 20, stone: 10 }, entry: 'leisure_gate', bounds: { minX: -3, maxX: 57, minZ: -1, maxZ: 64 }, shut: (s) => !!s?.flags?.leisure_shut && !s.flags.ch3_done }, // shut by the High Assessor's order (Chapter 2)
    coach: { name: 'Wagon Stop', flag: 'ch2_started', bounds: { minX: -3, maxX: 76, minZ: -1, maxZ: 44 } }, // opened by the story, not a project
    combat: { name: 'Combat District', cost: { gold: 450, wood: 16, iron_ore: 6 }, entry: 'combat_gate', bounds: { minX: -3, maxX: 84, minZ: -8, maxZ: 44 } },
  };
  // Training dummies stand in the yard once the district is open; `arena` is the trial ring (see systems/trials.js).
  const dummies = [[58, -5.4], [61, -6], [63.3, -4]].map(([x, z]) => ({ x, z, district: 'combat' }));
  return m.done({ name: 'Emberhollow', music: 'town', kind: 'town', pond: [m.ox - 1, m.oz + 39.5], lampGain: 0.38, bounds: { minX: -32, maxX: 57, minZ: -1, maxZ: 68 }, districts, dummies, arena: ring });
}

function forest() {
  const m = new MapBuilder('forest', 62, 76), r = rng(19);
  // Five levels (WORLD_PLAN.md §8): the wood floor (0); the south-west rise (1); the north-east hill (2) with the
  // Burners' Knoll on it (3); and the Crimson Hollow (-1), the dip round the rift, entered down a flight from the east.
  m.rect(44, 2, 58, 14, { h: 2 }); m.rect(48, 15, 49, 15, { t: 'stairs', h: 1 });
  m.rect(53, 5, 57, 8, { h: 3 }); m.rect(56, 9, 57, 9, { t: 'stairs', h: 2.5 });
  m.rect(4, 34, 20, 48, { h: 1 }); m.rect(21, 37, 21, 38, { t: 'stairs', h: 0.5 }); // the south-west rise is climbed from the east, so its treads face the camera's side rather than away from it
  m.ellipse(11, 7, 7, 5.5, { h: -1 }); m.rect(18, 6, 18, 7, { t: 'stairs', h: -0.5 });
  // Stream + bridge, with muddy banks and a ford of stepping stones below the charcoal camp
  m.path([[37, 0], [36, 12], [38, 22], [35, 34], [37, 51], [32, 61], [36, 76]], 3.2, { t: 'water', h: -1 });
  for (let z = 44; z <= 45; z++) for (let x = 30; x <= 44; x++) if (m.at(x, z)?.t === 'water') m.set(x, z, { t: 'shallows', h: 0 });
  // Main path (east -> rift), and the ways to the camp, the rise and the ford
  m.path([[61, 24.5], [50, 24.5], [42, 28], [30, 27.5], [22, 22], [19.5, 14], [20.5, 7.5]], 2.2);
  m.path([[48.5, 24], [48.5, 16]], 1.8);
  m.path([[22, 22.5], [12, 23.6], [0, 23.6]], 2.0); // the knight's road, west to the Deepwood
  m.path([[30, 27.5], [24, 31], [23.5, 37.5]], 1.8); m.path([[20.5, 38], [17.5, 39.5], [13.5, 39.4]], 1.6); // up to the foot of the flight, and on over the rise to the Merrow house
  m.path([[24.5, 33], [29, 37.5]], 1.6); m.path([[31.5, 41.5], [31.5, 43.5], [33, 44.5], [34, 44.5]], 1.6); m.path([[39.5, 44.5], [46, 43.5]], 1.6);
  m.deck(35, 26, 39, 29, 'KnightBridge');
  // Follow either bank to Millwater. The cart track cuts across the Merrow rise from the old west road.
  m.path([[10, 23.5], [10, 27], [18, 31], [18, 34]], 2);
  m.rect(17, 31, 18, 32, { t: 'path' }); m.rect(17, 33, 18, 33, { t: 'stairs', h: 0.5 });
  m.path([[18, 34], [18.5, 34.5], [19, 41.5], [14, 44], [14, 49]], 2);
  m.rect(13, 49, 14, 49, { t: 'stairs', h: 0.5 });
  m.path([[14, 50], [14, 56], [21, 60], [28, 60]], 2);
  m.path([[31, 42], [31.5, 46], [30, 49], [27, 55], [28, 62], [25, 68], [27, 72], [27, 76]], 2.6);
  m.path([[42, 28], [42, 33], [40.5, 38], [40, 45], [44, 51], [42, 56], [38, 62], [44, 70], [44, 76]], 2.6);
  m.path([[28, 60], [39, 60]], 2);
  m.deck(30, 59, 35, 61, 'WoodlandBridge');
  // A fishing pier on the quiet side of the east bank.
  m.ellipse(52, 60, 6.5, 5, { t: 'water', h: -1 });
  m.path([[41, 57], [44, 58], [46, 60]], 2);
  m.deck(45, 59, 49, 60, 'FishingPier');
  // Rift clearing: the Crimson Hollow
  m.ellipse(11, 7, 7, 5.5, { t: 'chaos' });
  m.ellipse(30, 40, 5, 4, { t: 'grass' });
  m.rect(34, 38, 34, 43, { t: 'water', h: -1 }); // the camp and its approach stop at the stream
  // Props
  m.prop('rift_gate', 11, 4.8); for (let x = 9; x <= 13; x++) m.block(x, 4);
  [[6, 5], [16, 4.5], [7, 10], [15.5, 9.5]].forEach(([x, z]) => m.prop('crystal', x, z));
  m.prop('sign', 58.5, 22.6, { trail: 'Millwater ↓ at the bridge', text: 'Emberhollow lies east. For Millwater, turn south at the bridge and follow the river.' });
  m.prop('sign', 42.5, 26.2, { trail: '← Camp   ·   Millwater ↓', text: 'South to Millwater along either bank. Cross the bridge for the camp and the Crimson Hollow.' });
  m.prop('sign', 8.5, 21.6, { trail: '← Deepwood   ·   Millwater ↓', text: 'West to the Deepwood, Rank E and above. South over the rise to Millwater. The cart road is open to all.' });
  m.prop('sign', 28.5, 46.8, { trail: '↓ Millwater', text: 'Millwater lies downstream. Take the west bank past the timber yard.' });
  m.prop('sign', 43.5, 46.6, { trail: '↓ Millwater', text: 'Millwater lies downstream, past the fishing pond.' });
  m.prop('lamp', 29.5, 58.4); m.prop('lamp', 36.5, 58.4);
  for (const x of [27, 44]) {
    m.prop('lamp', x - 2.5, 71.5);
    m.prop('sign', x + 2.5, 71.5, { trail: '↓ Millwater', text: 'Millwater ahead. Follow the road to the old mill.' });
  }
  m.prop('shaft', 15, 57); m.prop('shaft', 46, 60);
  m.prop('logpile', 10.5, 54.5); m.prop('logpile', 12.3, 54.5);
  m.prop('cart', 16.5, 54.6, { clear: true, rx: 1.4, rz: 1, use: { kind: 'land_fragment', name: 'Carved Cart Rail', label: 'Read', frag: 'ember_cart', dz: 1.3, r: 1.5 } });
  m.prop('leanto', 10, 57.5); m.prop('barrel', 45.5, 57.5);
  m.prop('crate', 45.5, 61.6, { read: { name: 'Bait Box', lines: ['A worm wriggles out through a knothole. Someone has scratched a warning on the lid. "Put my hook back this time."'] } });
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
  m.prop('ruin', 14.5, 37.0, { wildModel: 'MerrowHouse', clear: true, rx: 2.6, rz: 2.2, solid: false, w: 5, d: 4, door: [13, 14] });
  for (let x = 12; x <= 16; x++) m.block(x, 35); for (const x of [12, 15, 16]) m.block(x, 38); for (let z = 36; z <= 37; z++) { m.block(12, z); m.block(16, z); }
  m.prop('doorpost', 12.6, 38.5, { wildModel: 'MerrowPost', solid: false, use: { kind: 'land_doorpost', nameId: 'merrow', name: 'Doorpost', label: 'Read', promptHeight: 3.1, dx: 0.3, dz: 1.0, r: 1.3 } });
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
  for (const [kind, places] of Object.entries({
    stump: [[8, 56], [12, 60], [19, 56], [20, 65], [53, 67]], rock: [[9, 62], [24, 54], [47, 54], [44, 65]],
    herb: [[23, 63], [56, 54]], berry: [[31, 66], [48, 51], [15, 63]],
  })) for (const [x, z] of places) m.resource(kind, x + 0.5, z + 0.5);
  // Enemies. The camp's foes go when its hearth is lit; the rift's when the rift is closed.
  // Thin land has more of them; held land fewer.
  m.spawn('mote', 50, 27, 3, 1.4, 1); m.spawn('mote', 44, 30, 2, 2, 1, { if: (s) => !held(s) }); m.spawn('mote', 40, 33, 2, 2, 1, { if: (s) => !lit(s) }); m.spawn('hound', 33, 21, 1, 2, 2, { if: (s) => !lit(s) }); m.spawn('mote', 30, 36.5, 2, 2, 1, { if: (s) => !lit(s) }); m.spawn('mote', 22, 25, 2, 2, 2, { if: (s) => !held(s) });
  m.spawn('hound', 26, 23, 1, 2, 2); m.spawn('hound', 51, 9, 2, 3, 3); m.spawn('hound', 18, 15.5, 1, 1.2, 3);
  m.spawn('thorn', 11, 40, 2, 3, 2); m.spawn('thorn', 33, 47.5, 1, 1, 2, { if: (s) => !lit(s) });
  m.spawn('mote', 47, 40, 2, 2, 2, { if: open }); m.spawn('wisp', 52.5, 44, 1, 1, 3, { if: open });
  m.spawn('mote', 14.5, 16.5, 2, 1.3, 3); // guard the approach, leaving room to return through the portal
  m.spawn('mote', 21, 57, 2, 2, 2); m.spawn('thorn', 12, 64, 2, 2, 2, { if: (s) => !held(s) });
  m.spawn('hound', 28, 63, 1, 1.3, 2, { if: (s) => !lit(s) });
  m.spawn('mote', 46, 52, 2, 2, 2); m.spawn('thorn', 51, 67, 1, 1.5, 2);
  m.entries = { from_town: [59.4, 24.6, 'left'], from_mill_west: [27, 73.4, 'up'], from_mill_east: [44, 73.4, 'up'], from_rift: [11, 8.6, 'down'], camp: [30, 42.6, 'up'], from_deepwood: [1.6, 23.6, 'right'] };
  m.triggers = [{ id: 'rift_gate', x: 11, z: 8, r: 3.2 }, { id: 'wildrift', x: 49.5, z: 43.4, r: 4.5 }];
  // Must-see ground: the glades, the rift clearing with its camera-facing south side, and every point of interest.
  m.keep(14, 56, 4.5); m.keep(46, 60, 3.5); m.keep(53, 54, 3.5); m.keep(33, 60, 4);
  m.keep(30, 40, 5); m.keep(49, 28, 4.5); m.keep(49.5, 42.5, 3.6); m.keep(14.5, 37, 3.4); m.keep(36.5, 44.5, 2.2); m.keep(55, 7.5, 3.4);
  for (let z = 0; z < 20; z++) for (let x = 0; x < 24; x++) if (Math.hypot((x - 11) / 10, (z - 10) / 8) < 1) m.set(x, z, { keep: true });
  m.markKeep();
  // Trees: solid stands to walk around (tall at the back, hedged where they would hide the way), then a few loners
  // wherever one hides nothing that matters.
  m.thickets(r, { seed: 41, scale: 7, cut: 0.44, border: { x: 4, z: 3 }, from: [59.4, 24.6], kinds: ['oak', 'pine', 'oak', 'autumn'], borderKinds: ['pine', 'oak', 'pine'] });
  m.backdrop(r);
  m.forest(3, 3, 58, 72, 0.3, r, ['oak', 'autumn', 'oak', 'pine']);           // outliers that hide only thicket, water or map edge
  m.forest(3, 3, 58, 72, 0.035, r, ['oak', 'oak', 'autumn'], null, { tol: 7 }); // rare loners over plain grass (the canopy fade covers these)
  m.forest(2, 0, 20, 14, 0.3, r, ['chaos'], (x, z) => m.at(x, z)?.t === 'chaos' || m.at(x, z)?.t === 'path' || z > 7);
  m.scatter('flower', 3, 3, 58, 72, 0.07, r); m.scatter('grass', 3, 3, 58, 72, 0.35, r); m.scatter('bush', 3, 3, 58, 72, 0.05, r);
  m.scatter('grass', 4, 2, 18, 12, 0.3, r, { tint: 'chaos' });
  m.waypoints = { rift_watch: [14, 9.5], camp_fire: [31.6, 41.4], moon_a: [12.5, 42.5], moon_b: [17.5, 40.5], wren_log: [31.5, 33.4], wren_stake: [43.5, 28.4], // Chapter 1, Root-day: where Wren is, and her second stake (systems/story1.js watches for you there; a trigger would clear the trees round it)
    ford_bank: [38.5, 43], wood_road: [56, 24.5], hollow_cairn: [16.3, 7.6], hollow_edge: [13, 10.5] }; // visitors once the hearth is lit (systems/outings.js)
  m.exits = [{ x0: 61.3, z0: 22, x1: 62, z1: 27, to: 'town', entry: 'from_forest' },
    { x0: 24.5, z0: 75.2, x1: 29.5, z1: 76, to: 'millwater', entry: 'from_wood_west' },
    { x0: 41.5, z0: 75.2, x1: 46.5, z1: 76, to: 'millwater', entry: 'from_wood_east' },
    { x0: 0, z0: 21.5, x1: 0.7, z1: 25.7, to: 'deepwood', entry: 'from_forest', need: (s) => 'FEDCBAS'.indexOf(s.rank) >= 1, needText: LAND_TEXT.edge }]; // Rank E and up (WORLD_PLAN.md §3)
  // Wren's stakes, there while she is being looked for. Placed last, so the wood grows as it did without them.
  const looking = (s) => !!s?.quests?.active?.q_tremor;
  m.prop('sign', 53, 24.6, { solid: false, if: looking, read: { name: 'Hazel Stake', label: 'Look', lines: CH1.stake1, dz: 0.8 } });
  m.prop('sign', 43.5, 28.4, { solid: false, if: looking, read: { name: 'Hazel Stake', label: 'Look', lines: CH1.stake2, dz: 0.8 } });
  return m.done({ name: 'The Whisperwood', music: 'forest', kind: 'forest', bounds: { minX: 9, maxX: 53, minZ: 8, maxZ: 68 },
    // Flat stones follow the path, with smaller rocks caught downstream. [x, z, x radius, z radius]
    steppingStones: [
      [35.33, 44.8, 0.34, 0.39], [36.03, 44.57, 0.39, 0.31], [36.81, 44.85, 0.45, 0.4], [37.63, 44.62, 0.36, 0.31],
      [35.64, 45.38, 0.23, 0.18], [35.29, 45.55, 0.1, 0.09], [36.23, 45.25, 0.14, 0.13],
      [37.37, 45.43, 0.31, 0.24], [37.76, 45.31, 0.12, 0.1], [36.61, 44.16, 0.16, 0.12],
    ],
    heal: { cx: 11, cz: 7, rx: 7, rz: 5.5, core: 1.6 }, // the Crimson Hollow greens from its edge in (Land.healed)
    wildRift: { kind: 'hound', x: 49.5, z: 44.2, lvl: 5, scale: 1.35 } });
}

// Millwater. The two roads come together on the mill bridge, then split around the island.
// The cart road climbs the western quarry. The towpath on the east bank has a shorter ford.
function millwater() {
  const m = new MapBuilder('millwater', 72, 62), r = rng(63);
  const area = (s) => s?.land?.areas?.millwater, lit = (s) => area(s)?.hearth === 2, open = (s) => !area(s)?.rift;
  const turning = (s) => !!area(s)?.wheel;

  // The head pond, mill race and two branches of the river.
  const water = { t: 'water', h: -1 };
  m.path([[36, 0], [35, 10], [36, 16], [36, 27]], 5, water);
  m.ellipse(36, 10, 6, 5.5, water); m.rect(33, 14, 38, 24, water);
  m.path([[36, 25], [28, 32], [24, 44], [27, 52], [36, 59], [36, 62]], 4.5, water);
  m.path([[36, 25], [46, 32], [49, 43], [45, 53], [36, 59]], 5, water);
  m.ellipse(46, 52, 6.5, 4, water);
  // Two shelves of old workings and a ridge above the east ford.
  m.rect(0, 0, 16, 44, { h: 1 }); m.rect(0, 0, 12, 15, { h: 2 });
  m.rect(55, 14, 71, 38, { h: 2 });
  m.rect(17, 19, 17, 21, { t: 'stairs', h: 0.5 }); m.rect(17, 37, 17, 39, { t: 'stairs', h: 0.5 });
  m.rect(9, 16, 11, 16, { t: 'stairs', h: 1.5 });
  m.rect(54, 21, 54, 23, { t: 'stairs', h: 1 }); m.rect(59, 39, 61, 39, { t: 'stairs', h: 1 });
  // Roads and crossings. Lay the bridges last to keep both shores level.
  m.path([[27, 0], [27, 6], [23, 11], [24, 17], [27, 20.5], [43, 20.5], [47, 14], [44, 6], [44, 0]], 2.6);
  m.deck(32, 19, 40, 21, 'MillBridge');
  m.path([[46, 11], [53, 10], [59, 9]], 1.6);
  m.path([[25, 20.5], [11, 20.5], [10, 15], [8, 10]], 2.2);
  m.path([[13, 20], [8, 28], [11, 36], [16, 38.5], [20, 38.5], [21, 43], [30, 43], [36, 46]], 2.2);
  m.path([[24, 22], [20, 28], [20, 38]], 1.8);
  m.deck(21, 42, 27, 44, 'IslandBridge');
  m.path([[43, 20], [51, 22.5], [60, 22.5], [65.5, 24.5], [65.5, 28], [60, 35], [60, 42], [56, 44]], 2.2);
  m.path([[49, 22], [51, 30], [53.5, 37], [54, 44], [44, 44], [36, 46]], 2.2);
  m.rect(45, 43, 51, 45, { t: 'shallows', h: 0 });
  m.path([[36, 45], [36.5, 39], [37, 35]], 2.2);
  m.path([[19, 44], [15, 51], [9, 54]], 1.8);
  m.path([[56, 44], [60, 49], [62, 54]], 1.8);

  // The miller's yard. The wheel can be reached from the bridge, even before the fire is lit.
  m.prop('ruin', 30.5, 17, { wildModel: 'ValeMill', solid: false, w: 5, d: 4, door: [29, 30], clear: true, rx: 2.7, rz: 2.2 });
  for (let x = 28; x <= 32; x++) { m.block(x, 15); if (x !== 29 && x !== 30) m.block(x, 18); }
  for (const x of [28, 32]) { m.block(x, 16); m.block(x, 17); }
  m.prop('waterwheel', 36, 17, { solid: false, turning, use: { kind: 'land_mill', name: 'Mill Wheel', label: 'Inspect', dz: 2.6, r: 1.7 } });
  m.prop('campfire', 26.5, 17.5, { lit, clear: true, rx: 1.4, rz: 1.5, use: { kind: 'land_hearth', name: 'Mill Hearth', label: 'Look', dz: 1.2, r: 1.5 } });
  m.prop('barrel', 31.5, 16.5); m.prop('crate', 30.5, 16.4);
  m.prop('lamp', 32.5, 22.6); m.prop('lamp', 40.5, 18.4);
  m.prop('cart', 42.8, 17.6, { clear: true, rx: 1.4, rz: 1 }); m.prop('shaft', 30, 20);
  for (const x of [27, 44]) m.prop('sign', x + 2.5, 5.4, { trail: '↑ Whisperwood   ·   Mill ↓', text: 'North to the Whisperwood and Emberhollow. Both banks lead south to the old mill. To reach the cave, take the stone path across the head pond from the west bank.' });
  m.prop('sign', 21.5, 22.2, { trail: '← Quarry   ·   Island ↓', text: 'West up the quarry steps. Follow the river south to the island bridge.' });
  m.prop('sign', 48.5, 24.4, { trail: 'Island ↓   ·   Ridge →', text: 'East to the ridge. The island ford lies south, below the steps.' });

  // Out on the side trails, the quarry tally, the miller's stone and a high view of the island.
  m.prop('stones', 8.5, 8.5, { clear: true, rx: 1.3, rz: 0.8, use: { kind: 'land_fragment', frag: 'ember_quarry', name: 'Quarry Tally', label: 'Read', dz: 1.1 } });
  m.prop('cart', 12.5, 25.5); m.prop('crate', 13.6, 26.6);
  m.prop('namestone', 10.5, 51.5, { inscription: ['EDDA', 'VALE', '', 'MILLER'], lit: () => !!G.lantern && Math.hypot(G.lantern.x - 10.5, G.lantern.z - 51.5) < 4.5,
    use: { kind: 'land_namestone', nameId: 'vale', name: 'Millstone', label: 'Look', dz: 1, r: 1.4 } });
  m.prop('lookout', 63.5, 25.5, { use: { kind: 'land_lookout', name: 'Ridge Post', label: 'Look out', dz: 1, r: 1.4 } });
  m.prop('pennant', 62, 25); m.prop('shaft', 63, 28);
  m.prop('leanto', 63.5, 51.5); m.prop('logpile', 64.5, 53.5);
  m.prop('crate', 60.5, 53.4, { use: { kind: 'land_fragment', frag: 'ember_mill', name: 'Flour Chest', label: 'Read', dz: 1 } });
  m.prop('wildrift', 36.5, 36.2, { open, clear: true, rx: 1.5, rz: 1.5, use: { kind: 'land_rift', name: 'Wild Rift', label: 'Look', dz: 1.6, r: 1.8 } });
  for (const [x, z] of [[32.5, 36], [40.5, 35.6], [38.5, 32.5]]) m.prop('crystal', x, z, { solid: false, show: open });
  for (const [x, z] of [[15, 32], [56, 46]]) m.prop('coldspot', x, z, { r: 1.2, solid: false, if: (s) => !lit(s), read: { name: 'Cold Spot', label: 'Look', lines: LAND_TEXT.coldSpot, dz: 0, r: 1.2 } });

  for (const [kind, places] of Object.entries({
    rock: [[7, 12], [13, 18], [7, 26], [11, 31], [14, 35], [20, 48], [58, 27], [63, 34]],
    ore: [[10, 7], [6, 23], [7, 33]], stump: [[21, 14], [26, 25], [48, 8], [57, 11], [62, 46], [17, 52]],
    herb: [[28, 11], [22, 34], [43, 25], [55, 51], [33, 48]], berry: [[21, 10], [51, 17], [61, 8], [63, 10], [13, 48], [40, 47]],
    moonpetal: [[59, 18], [64, 21], [66, 29], [58, 32]],
  })) for (const [x, z] of places) m.resource(kind, x + 0.5, z + 0.5);
  // Clear arrivals and a quiet yard. The first Cragback guards the ore, with room to dodge its stomp.
  m.spawn('mote', 19, 13, 2, 1.5, 2, { if: (s) => !lit(s) }); m.spawn('mote', 50, 13, 2, 1.5, 2);
  m.spawn('cragback', 9.5, 27.5, 1, 1, 2); m.spawn('thorn', 10, 10, 2, 1.5, 2);
  m.spawn('hound', 20, 32, 1, 1.5, 2); m.spawn('thorn', 15, 51, 2, 1.6, 3);
  m.spawn('mote', 51, 30, 3, 1.2, 2, { if: open }); m.spawn('hound', 61, 30, 2, 2, 3);
  m.spawn('wisp', 61, 49, 1, 1.2, 3); m.spawn('mote', 38, 47, 2, 1.5, 2, { if: open });
  m.entries = { from_wood_west: [27, 2.6, 'down'], from_wood_east: [44, 2.6, 'down'], mill: [27, 20.3, 'up'] };
  m.exits = [{ x0: 24.5, z0: 0, x1: 29.5, z1: 0.8, to: 'forest', entry: 'from_mill_west' },
    { x0: 41.5, z0: 0, x1: 46.5, z1: 0.8, to: 'forest', entry: 'from_mill_east' }];
  m.triggers = [{ id: 'wildrift', x: 36.5, z: 38.5, r: 5.5 }];
  m.keep(15, 16, 2.5); m.keep(36, 18, 6); m.keep(27, 19, 5); m.keep(36.5, 40, 7.5); m.keep(9.5, 28, 4);
  m.keep(49, 44, 4.5); m.keep(63, 26, 3.5); m.keep(10, 53, 3); m.keep(62, 53, 3);
  m.markKeep();
  m.thickets(r, { seed: 82, scale: 7, cut: 0.39, border: { x: 4, z: 4 }, from: [27, 2.6], kinds: ['autumn', 'oak', 'autumn', 'pine'], borderKinds: ['pine', 'autumn', 'oak'] });
  m.backdrop(r, ['pine', 'autumn']);
  m.forest(3, 3, 68, 58, 0.22, r, ['autumn', 'pine', 'oak'], null, { tol: 4 });
  m.scatter('grass', 3, 3, 68, 58, 0.36, r); m.scatter('flower', 3, 3, 68, 58, 0.1, r); m.scatter('bush', 3, 3, 68, 58, 0.05, r);
  m.backdropEnds(r, { overhang: 4 }); // Carry the treeline behind the head pond.
  // Low brush beyond both exits closes the gaps between distant trunks.
  for (let x = 18; x < 54; x += 0.75 + r() * 0.28) {
    m.decor.push({ kind: 'bush', x, z: -0.2 - r() * 0.3, y: -0.41, big: true, variant: Math.floor(r() * 3), noShadow: true });
  }
  m.prop('waterfall', 36, 9, { wildModel: 'HeadwaterCliff', solid: false });
  // Lay the old causeway after scattering so the banks and the mill keep their seeded foliage.
  const landing = { t: 'cobble', h: 0, landing: true };
  m.rect(30, 12, 34, 13, landing).rect(33, 11, 34, 11, landing).set(34, 10, landing);
  m.entries.from_cave = [34, 12.45, 'down'];
  m.exits.push({ x0: 33, x1: 35, z0: 10, z1: 11.6, to: 'mill_cave', entry: 'door' });
  return m.done({ name: 'Millwater', kind: 'forest', music: 'forest', bounds: { minX: 9, maxX: 63, minZ: 8, maxZ: 54 },
    steppingStones: [
      [45.42, 44.43, 0.44, 0.37], [46.27, 44.66, 0.37, 0.44], [47.12, 44.4, 0.49, 0.42],
      [47.98, 44.03, 0.38, 0.33], [48.81, 43.87, 0.44, 0.41], [49.59, 44.14, 0.37, 0.32],
      [50.26, 44.55, 0.39, 0.46], [51.04, 44.35, 0.38, 0.31], [51.71, 44.15, 0.3, 0.37],
      [45.22, 43.86, 0.16, 0.13], [45.74, 45.16, 0.22, 0.17], [46.05, 45.4, 0.13, 0.09],
      [46.82, 43.46, 0.21, 0.16], [47.15, 43.58, 0.12, 0.1], [47.75, 45.22, 0.16, 0.13],
      [48.35, 44.94, 0.32, 0.29], [48.79, 45.1, 0.18, 0.12], [49.68, 43.52, 0.13, 0.1],
      [50.76, 45.31, 0.28, 0.21], [51.26, 45.19, 0.18, 0.12], [51.56, 43.45, 0.22, 0.18],
    ],
    wildRift: { kind: 'cragback', x: 36.5, z: 38.8, lvl: 3, scale: 1.35, name: 'Grindstone', title: 'Guardian of the millstream' } });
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
  m.prop('ruin', 9.5, 10.0, { wildModel: 'ElswythStand', solid: false, w: 5, d: 4, door: [9, 10], clear: true, rx: 2.6, rz: 2.2, crest: true, read: { name: "Elswyth's Stand", label: 'Look', lines: LAND_TEXT.stand.ruin, dx: -1.6, dz: 1.7, r: 1.2 } });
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
  [[13, 39], [21, 43], [8, 31], [24, 24], [11, 18], [10, 7], [24, 7], [12, 13], [22, 13]].forEach(([x, z]) => m.prop('crystal', x + 0.5, z + 0.5));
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

const BUILDERS = { town, homestead: () => homestead(MapBuilder), forest, millwater, mill_cave: () => millCave(MapBuilder), deepwood, rift, ...INTERIORS, ...Object.fromEntries(Object.keys(GATE_TIERS).map((id) => [id, () => gateMap(id)])) };
export const MAP_IDS = Object.keys(BUILDERS);
const built = {};
export function getMap(id) { if (!built[id]) built[id] = BUILDERS[id](); return built[id]; }

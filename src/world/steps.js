// The step rule: which way a stair tile climbs, and whether one tile may be stepped onto from another. Shared by
// the game (World.prepStairs and World.canStep) and the map check (tools/checks/maps.mjs), so the check walks the
// maps exactly as the player does. Pure: no Three.js, no game state.

const DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0]];

// Which way the stair tile at (x, z) climbs: a higher tile on one side and a lower one opposite, neither of them
// stairs or void. Returns { dx, dz, lo, hi, up, down } with (dx, dz) pointing uphill, or null for a flat slab.
// T(x, z) returns the tile at a world tile index, or null off the map.
export function stairRamp(T, x, z) {
  const t = T(x, z); if (!t || t.t !== 'stairs') return null;
  for (const [dx, dz] of DIRS) {
    const up = T(x + dx, z + dz), down = T(x - dx, z - dz);
    if (!up || !down || up.t === 'stairs' || down.t === 'stairs' || up.t === 'void' || down.t === 'void' || !(up.h > t.h && down.h < t.h)) continue;
    return { dx, dz, lo: down.h, hi: up.h, up, down };
  }
  return null;
}

// May an actor standing on tile a step onto tile b? (ix, iz) is b's tile index minus a's. Level ground connects
// freely. A flight of stairs (tiles with a `ramp`) joins the ground only at its two ends, the low ground below its
// first tread and the high ground above its last; its sides are closed. Stair tiles with no ramp (flat slabs)
// keep the old rule: one step of up to a level either way.
export function stepRule(a, b, ix, iz) {
  if (!a || !b) return false;
  if (a === b) return true;
  const ra = a.ramp, rb = b.ramp;
  if (!ra && !rb) return a.h === b.h || ((a.t === 'stairs' || b.t === 'stairs') && Math.abs(a.h - b.h) <= 1);
  if (ra && rb) return ra.dx === rb.dx && ra.dz === rb.dz && ra.lo === rb.lo && ra.hi === rb.hi; // side by side in one flight
  const r = ra || rb, ground = ra ? b : a, sign = ra ? 1 : -1;
  const along = sign * (ix * r.dx + iz * r.dz); // +1: the row above the flight, -1: the row below
  return along === 1 ? ground.h === r.hi : along === -1 ? ground.h === r.lo : false;
}

// Groups a map's stair tiles into flights: tiles that touch and climb the same way. Each flight is
// { tiles: [[x, z], ...], ramp, x0, x1, z0, z1 } in world tile indices; tiles that fit no direction come back as
// flights with ramp null, so a check can flag them.
export function flights(T, w, d) {
  const seen = new Set(), out = [];
  for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) {
    if (seen.has(z * w + x) || T(x, z)?.t !== 'stairs') continue;
    const ramp = stairRamp(T, x, z), same = (r) => (!r && !ramp) || (r && ramp && r.dx === ramp.dx && r.dz === ramp.dz && r.lo === ramp.lo && r.hi === ramp.hi);
    const f = { tiles: [], ramp: ramp && { dx: ramp.dx, dz: ramp.dz, lo: ramp.lo, hi: ramp.hi }, x0: x, x1: x, z0: z, z1: z }, q = [[x, z]]; seen.add(z * w + x);
    while (q.length) {
      const [cx, cz] = q.pop(); f.tiles.push([cx, cz]);
      f.x0 = Math.min(f.x0, cx); f.x1 = Math.max(f.x1, cx); f.z0 = Math.min(f.z0, cz); f.z1 = Math.max(f.z1, cz);
      for (const [dx, dz] of DIRS) { const nx = cx + dx, nz = cz + dz; if (seen.has(nz * w + nx) || T(nx, nz)?.t !== 'stairs' || !same(stairRamp(T, nx, nz))) continue; seen.add(nz * w + nx); q.push([nx, nz]); }
    }
    out.push(f);
  }
  return out;
}

// The ground a flight keeps clear (WORLD_PLAN.md §9, rule 1): one tile to each side along its length, and three
// tiles above its top tread and below its bottom one, as wide as the flight. A flight climbing east or west keeps
// two tiles on its south side, the camera's: a hedge there would hide its treads and whoever is on them. The
// corners count for plants (no tree or hedge crowds a flight's foot or head) but not for posts: a balustrade or
// gateposts may frame the ends. Returns [[x, z, corner], ...] in world tile indices, the flight itself not included.
export const APRON_SIDE = 1, APRON_END = 3, APRON_SOUTH = 2;
export function apronTiles(f) {
  const out = [], r = f.ramp; if (!r) return out;
  const alongZ = r.dz !== 0;
  const a0 = alongZ ? f.z0 : f.x0, a1 = alongZ ? f.z1 : f.x1, c0 = alongZ ? f.x0 : f.z0, c1 = alongZ ? f.x1 : f.z1;
  const lo = c0 - APRON_SIDE, hi = c1 + (alongZ ? APRON_SIDE : APRON_SOUTH);
  for (let a = a0 - APRON_END; a <= a1 + APRON_END; a++) for (let c = lo; c <= hi; c++) {
    const inA = a >= a0 && a <= a1, inC = c >= c0 && c <= c1; if (inA && inC) continue; // the flight itself
    out.push(alongZ ? [c, a, !inA && !inC] : [a, c, !inA && !inC]);
  }
  return out;
}

// The map check (WORLD_PLAN.md §9, rule 5). Walks every map with the game's own step rule (src/world/steps.js) and
// fails on:
//   - anything the player must reach and cannot: a stair flight's two ends, a door, an exit, a resource, a sign,
//     a chest or anything else you can use, an entry, a spawn, a trigger, a waypoint;
//   - a stair tile that climbs nowhere, a flight narrower than two tiles, or anything solid, planted or hanging
//     over a flight's apron (one tile each side, three above and below);
//   - outdoors, a point of interest that can only be reached down a lane one tile wide;
//   - an outdoor road that cannot be crossed, lands on a blocked tile or sends you straight back;
//   - a missing Chapter 1 crossing or a broken rank requirement on the Deepwood road;
//   - a must-see tile (paths, paving, stairs, aprons, kept ground) under a tree's canopy;
//   - outdoors, ground you can walk on hidden behind a building from the camera (a person's middle out of sight;
//     rule 6), unless it is fenced off (shut); and always a street, a stair or its apron, a door's step or anywhere
//     the player stands to use something;
//   - in town, touching roofs or a roof hiding the ground on the approach to another door;
//   - outdoors, open ground that nobody can reach.
// Run before a build:  npm run check:maps   (or node tools/checks/maps.mjs [path to a bundled maps.js])
// Exits 1 if any map fails. --quiet prints only failures.
import { build } from 'vite';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2), quiet = args.includes('--quiet'), show = args.find((a) => a.startsWith('--show='))?.slice(7); // --show=<map id> prints that map as a grid
let bundle = args.find((a) => !a.startsWith('--'));
// The grid key for --show: # solid, ~ water, S stairs, a apron, . reached by a two-wide body, , reached single file
// only, ! open but unreached, ^ must-see under a canopy, X must-see behind a building, x open ground behind one. Rows and columns are labelled in local coordinates.
if (!bundle) { // bundle src/world/maps.js for node: it imports the game's data, which plain node cannot resolve
  const out = mkdtempSync(join(tmpdir(), 'hm-maps-'));
  await build({ logLevel: 'silent', configFile: false, publicDir: false, build: { ssr: resolve('src/world/maps.js'), outDir: out, emptyOutDir: true, copyPublicDir: false } });
  bundle = join(out, 'maps.js');
}
const { getMap, MAP_IDS, OCCLUDE_K, treeShape, REACH_PROPS, BODY_H, shadowOf } = await import(pathToFileURL(resolve(bundle)).href);
const { stairRamp, stepRule, flights, apronTiles } = await import(pathToFileURL(resolve('src/world/steps.js')).href);

const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const MUST_SEE = new Set(['path', 'cobble', 'plaza', 'stairs', 'wood', 'chaos']);
const roads = MAP_IDS.map(getMap).filter((m) => m.kind !== 'interior').flatMap((m) => m.exits);
const PLAYER_RADIUS = 0.28; // Player.radius, used by World.move
let failed = 0;

// Check the two tiles in front of each town door at foot level, including the tallest homestead upgrade.
// Five tiles south of the approach, the camera projects a roof about (20 + 5) / 17 tiles per unit of height.
function checkTownFronts(buildings, baseOf, fails) {
  for (const [i, b] of buildings.entries()) {
    for (const other of buildings.slice(0, i)) {
      // Both eaves extend 0.4 tiles beyond the wall.
      const gapX = Math.max(b.x - other.x - other.w, other.x - b.x - b.w);
      const gapZ = Math.max(b.z - other.z - other.d, other.z - b.z - b.d);
      if (gapX < 2 && gapZ < 2) fails.push(`no daylight between the roofs of ${b.id} and ${other.id}`);
    }
    // Check across the whole facade, including the outside corners, not just at the door.
    for (let x = b.x; x <= b.x + b.w; x += 0.5) {
      const front = shadowOf(buildings, x, b.z + b.d + 0.5, baseOf(b), baseOf, 1.6);
      if (front) { fails.push(`${front.id} covers the facade of ${b.id}`); break; }
    }
    const door = b.door ?? b.x + b.w / 2;
    for (const dx of [-0.5, 0, 0.5]) {
      const cover = shadowOf(buildings, door + dx, b.z + b.d + 2, baseOf(b), baseOf, 1.5);
      if (cover) { fails.push(`${cover.id} hides the approach to ${b.id}`); break; }
    }
  }
}

// An F-rank can walk out and back along either bank. The Deepwood opens at E.
function checkChapterRoads(m, fails) {
  const routes = (to, rank) => m.exits.filter((ex) => ex.to === to && (!ex.need || ex.need({ rank, flags: {} })));
  const required = { town: ['forest', 'homestead'], homestead: ['town'], forest: ['town', 'millwater'], millwater: ['forest'] };
  for (const to of required[m.id] || []) {
    const open = routes(to, 'F');
    if (!open.length) { fails.push(`missing road to ${to} at Rank F`); continue; }
    if (m.id !== 'millwater' && to !== 'millwater') continue;
    const [west, east] = open.sort((a, b) => a.x0 - b.x0);
    if (!east || west.x1 >= east.x0) fails.push(`expected separate west and east roads to ${to} at Rank F`);
    else if (MAP_IDS.includes(to)) {
      const entries = getMap(to).entries;
      if (!(entries[west.entry]?.[0] < entries[east.entry]?.[0])) fails.push(`the roads to ${to} must arrive on their respective banks`);
    }
  }
  if (m.id === 'forest' && (routes('deepwood', 'F').length || !routes('deepwood', 'E').length)) fails.push('the Deepwood road must be closed at Rank F and open at Rank E');
}

for (const id of MAP_IDS) {
  const m = getMap(id), { w, d } = m, outdoor = m.kind !== 'interior';
  const tiles = m.tiles.map((t) => ({ ...t })); // the check's own copy: ramps are worked out on it, as World.prepStairs does
  const T = (x, z) => (x < 0 || z < 0 || x >= w || z >= d) ? null : tiles[z * w + x], I = (x, z) => z * w + x;
  for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) { const t = T(x, z); if (t.t === 'stairs') { const r = stairRamp(T, x, z); t.ramp = r && { dx: r.dx, dz: r.dz, lo: r.lo, hi: r.hi }; } }
  const open = (t) => t && !t.block && t.t !== 'water' && t.t !== 'void';
  const fails = [], notes = [];

  // 1. Flood from the first entry with the real step rule.
  const e = Object.values(m.entries)[0], seen = new Uint8Array(w * d), q = [[Math.floor(e[0]), Math.floor(e[1])]]; seen[I(q[0][0], q[0][1])] = 1;
  while (q.length) { const [x, z] = q.pop(), a = T(x, z); for (const [dx, dz] of N4) { const b = T(x + dx, z + dz); if (!open(b) || seen[I(x + dx, z + dz)] || !stepRule(a, b, dx, dz)) continue; seen[I(x + dx, z + dz)] = 1; q.push([x + dx, z + dz]); } }

  // 2. Outdoors: the same flood for a body two tiles wide. An anchor (x, z) is the top-left of a 2 x 2 block of
  // open tiles that can all step to each other; anchors move a tile at a time.
  let wide = null;
  if (outdoor) {
    const fits = (x, z) => { const a = T(x, z), b = T(x + 1, z), c = T(x, z + 1), dd = T(x + 1, z + 1); return open(a) && open(b) && open(c) && open(dd) && stepRule(a, b, 1, 0) && stepRule(a, c, 0, 1) && stepRule(b, dd, 0, 1) && stepRule(c, dd, 1, 0); };
    const moves = (x, z, dx, dz) => { // every tile of the block may step to the tile it moves onto
      for (const [ox, oz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (!stepRule(T(x + ox, z + oz), T(x + ox + dx, z + oz + dz), dx, dz)) return false; return true;
    };
    wide = new Uint8Array(w * d); const ex = Math.floor(e[0]), ez = Math.floor(e[1]);
    const start = [[ex, ez], [ex - 1, ez], [ex, ez - 1], [ex - 1, ez - 1]].find(([x, z]) => fits(x, z));
    if (start) {
      const wq = [start]; wide[I(...start)] = 1;
      while (wq.length) { const [x, z] = wq.pop(); for (const [dx, dz] of N4) { const nx = x + dx, nz = z + dz; if (nx < 0 || nz < 0 || nx >= w - 1 || nz >= d - 1 || wide[I(nx, nz)] || !fits(nx, nz) || !moves(x, z, dx, dz)) continue; wide[I(nx, nz)] = 1; wq.push([nx, nz]); } }
    }
    // A tile is "on a wide way" if some reached 2 x 2 block covers it.
    const cov = new Uint8Array(w * d); for (let z = 0; z < d - 1; z++) for (let x = 0; x < w - 1; x++) if (wide[I(x, z)]) for (const [ox, oz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) cov[I(x + ox, z + oz)] = 1;
    wide = cov;
  }

  // 3. Points the player must reach: within `r` of some reached tile's centre.
  const near = (grid, x, z, r) => { for (let tz = Math.floor(z - r - 1); tz <= z + r + 1; tz++) for (let tx = Math.floor(x - r - 1); tx <= x + r + 1; tx++) if (tx >= 0 && tz >= 0 && tx < w && tz < d && grid[I(tx, tz)] && Math.hypot(tx + 0.5 - x, tz + 0.5 - z) <= r + 0.25) return true; return false; };
  // The builder's own list (MapBuilder.reachPoints), rebuilt here from the finished map so the check names each.
  const pts = [
    ...m.resources.map((r) => ['resource ' + r.kind, r.x, r.z, 1.4]),
    ...m.spawns.map((s) => ['spawn ' + s.kind, s.x, s.z, s.r]),
    ...Object.entries(m.entries).map(([k, v]) => ['entry ' + k, v[0], v[1], 0.8]),
    ...m.triggers.map((t) => ['trigger ' + t.id, t.x, t.z, t.r]),
    ...Object.entries(m.waypoints).map(([k, v]) => ['waypoint ' + k, v[0], v[1], 1.2]),
    ...m.exits.map((x) => ['exit to ' + x.to, (x.x0 + x.x1) / 2, (x.z0 + x.z1) / 2, Math.max(x.x1 - x.x0, x.z1 - x.z0) / 2 + 0.6]),
    ...m.buildings.filter((b) => b.interact || b.door !== undefined).map((b) => ['door ' + b.id, b.door ?? b.x + b.w / 2, b.z + b.d + 0.4, 1.2]),
  ];
  for (const p of m.props) {
    const add = (what, x, z, r) => pts.push([what, x, z, r]);
    if (p.use) add(p.use.kind + ' ' + (p.use.name || p.art || ''), p.x + (p.use.dx || 0), p.z + (p.use.dz ?? 0.9), p.use.r || 1.3);
    if (p.read) add('read ' + p.read.name, p.x + (p.read.dx || 0), p.z + (p.read.dz ?? 0.8), p.read.r || 1.3);
    if (p.shop) add('shop ' + p.shop, p.x, p.z + 0.9, 1.3);
    const fixed = REACH_PROPS[p.kind];
    if (fixed && !(p.kind === 'gate' && !p.gate && !p.district && !p.rank)) add(p.kind + (typeof p.text === 'string' ? ' "' + p.text.slice(0, 40) + '"' : ''), p.x, p.z + fixed[0] * (p.kind === 'gate' ? (p.side || 1) : 1), fixed[1]);
  }
  // The narrow place a single-file point is reached through: walk back from the point over single-file ground to
  // the nearest ground a two-wide body reaches, and name the last single-file tile on the way.
  const pinch = (px, pz, r) => {
    const prev = new Int32Array(w * d).fill(-1), q = [];
    for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) if (seen[I(x, z)] && Math.hypot(x + 0.5 - px, z + 0.5 - pz) <= r + 0.25) { prev[I(x, z)] = I(x, z); q.push(I(x, z)); }
    for (let qi = 0; qi < q.length; qi++) {
      const k = q[qi], x = k % w, z = Math.floor(k / w);
      for (const [dx, dz] of N4) { const nx = x + dx, nz = z + dz, nk = I(nx, nz); if (nx < 0 || nz < 0 || nx >= w || nz >= d || prev[nk] >= 0 || !seen[nk] || !stepRule(T(x, z), T(nx, nz), dx, dz)) continue; if (wide[nk]) return where(x, z); prev[nk] = k; q.push(nk); }
    }
    return '?';
  };
  const where = (x, z) => `${(x - m.origin[0]).toFixed(1)},${(z - m.origin[1]).toFixed(1)}`; // reported in the map's own (local) coordinates
  for (const [x, z] of m.steppingStones || []) {
    const tx = Math.floor(x), tz = Math.floor(z);
    if (T(tx, tz)?.t !== 'shallows' || !seen[I(tx, tz)]) fails.push(`stepping stone outside a walkable ford at ${where(x, z)}`);
  }
  if (outdoor) {
    // Game tests the player's centre against the exit rectangle. Even a thin strip at the
    // edge needs room for the player's feet. Check the same four corners as World.move.
    const clear = (x, z) => {
      const tx = Math.floor(x), tz = Math.floor(z), t = T(tx, tz);
      if (!open(t) || !seen[I(tx, tz)]) return false;
      for (const dx of [-PLAYER_RADIUS, PLAYER_RADIUS]) for (const dz of [-PLAYER_RADIUS, PLAYER_RADIUS]) {
        const cx = Math.floor(x + dx), cz = Math.floor(z + dz), c = T(cx, cz);
        if (!open(c) || !stepRule(t, c, cx - tx, cz - tz)) return false;
      }
      return true;
    };
    const crosses = ({ x0, x1, z0, z1 }) => {
      if (x1 <= x0 || z1 <= z0) return false;
      for (let z = Math.max(0, Math.floor(z0)); z < Math.min(d, z1); z++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(w, x1); x++) {
        // Closest point in the strip to this tile's centre, which can lie outside it.
        const px = Math.max(x0, Math.min(x1, x + 0.5)), pz = Math.max(z0, Math.min(z1, z + 0.5));
        if (wide[I(x, z)] && clear(px, pz)) return true;
      }
      return false;
    };
    for (const ex of m.exits) {
      if (!crosses(ex)) fails.push(`no wide path into the exit to ${ex.to} at ${where(ex.x0, ex.z0)}`);
      if (!MAP_IDS.includes(ex.to)) fails.push(`unknown destination: ${ex.to}`);
      else if (!getMap(ex.to).entries[ex.entry]) fails.push(`missing entry: ${ex.to}.${ex.entry}`);
    }
    for (const ex of roads) if (ex.to === id && m.entries[ex.entry]) {
      const [x, z] = m.entries[ex.entry];
      if (!clear(x, z)) fails.push(`blocked arrival: ${ex.entry} at ${where(x, z)}`);
      if (m.exits.some((r) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1)) fails.push(`arrival ${ex.entry} lands inside an exit`);
    }
    checkChapterRoads(m, fails);
  }
  for (const [what, x, z, r] of pts) {
    if (!near(seen, x, z, r)) fails.push(`unreachable: ${what} at ${where(x, z)}`);
    else if (wide && !near(wide, x, z, r)) fails.push(`one-tile lane: ${what} at ${where(x, z)} can only be reached single file, through ${pinch(x, z, r)}`);
  }

  // 4. Stairs: each flight climbs somewhere, is two wide, joins reached ground at both ends, keeps its apron.
  const fl = flights(T, w, d);
  const cover = new Uint8Array(w * d); // tiles under some in-map canopy
  for (const t of m.decor) {
    if (t.kind !== 'tree' || t.y !== undefined) continue;
    const sh = treeShape(t.tree, t.variant), s = t.scale, base = T(Math.floor(t.x), Math.floor(t.z)); if (!base) continue;
    const lift = Math.max(0, base.h) * 0.5 * 1.15, zN = t.z - lift - OCCLUDE_K * sh.u0 * s, zF = t.z - lift - OCCLUDE_K * sh.u1 * s, hw = sh.hw * s, zc = (zN + zF) / 2, rz = (zN - zF) / 2;
    for (let tz = Math.floor(zF); tz <= Math.floor(zN); tz++) for (let tx = Math.floor(t.x - hw); tx <= Math.floor(t.x + hw); tx++) {
      const cx = tx + 0.5, cz = tz + 0.5; if (!T(tx, tz) || cz < zF || cz > zN) continue;
      if (sh.tri ? Math.abs(cx - t.x) > hw * (cz - zF) / (zN - zF) + 0.25 : ((cx - t.x) / hw) ** 2 + ((cz - zc) / rz) ** 2 > 1) continue;
      cover[I(tx, tz)] = 1;
    }
  }
  const planted = new Set(m.decor.filter((q) => (q.kind === 'tree' || q.kind === 'bush') && q.y === undefined).map((q) => I(Math.floor(q.x), Math.floor(q.z))));
  for (const f of fl) {
    const at = where(f.x0, f.z0);
    if (!f.ramp) { fails.push(`stairs at ${at} climb nowhere (no higher tile on one side with a lower one opposite)`); continue; }
    const across = f.ramp.dz ? f.x1 - f.x0 + 1 : f.z1 - f.z0 + 1; if (across < 2) fails.push(`stairs at ${at} are ${across} tile wide; flights are at least two`);
    if (!f.tiles.some(([x, z]) => seen[I(x, z)])) fails.push(`stairs at ${at} cannot be reached`);
    for (const end of [1, -1]) { const ok = f.tiles.some(([x, z]) => { const nx = x + end * f.ramp.dx, nz = z + end * f.ramp.dz; return T(nx, nz)?.t !== 'stairs' && seen[I(nx, nz)]; }); if (!ok) fails.push(`stairs at ${at}: nobody can reach the ${end > 0 ? 'top' : 'foot'} of the flight`); }
    if (outdoor && f.ramp.dz > 0) { // climbing south, away from the camera: allowed only with a paved landing at its foot
      const foot = []; for (let x = f.x0; x <= f.x1; x++) for (let k = 1; k <= 2; k++) foot.push(T(x, f.z0 - k));
      if (!foot.every((t) => t && ['path', 'cobble', 'plaza'].includes(t.t))) fails.push(`stairs at ${at} climb away from the camera with no paved landing at their foot`);
    }
    const bad = apronTiles(f).filter(([x, z, corner]) => { const t = T(x, z); return t && t.t !== 'void' && ((!corner && t.block) || cover[I(x, z)] || planted.has(I(x, z))); }); // a post may stand on a corner, a plant may not
    if (bad.length) fails.push(`stairs at ${at}: apron not clear at ${bad.map(([x, z]) => where(x, z)).join(' ')}`);
    notes.push(`stairs ${at} climbing ${f.ramp.dz < 0 ? 'north' : f.ramp.dz > 0 ? 'south' : f.ramp.dx > 0 ? 'east' : 'west'}, ${across} wide`);
  }
  for (const p of m.problems || []) fails.push(p);

  // 5. Must-see ground under a canopy, and open ground nobody can reach.
  let hidden = [], walk = 0, lost = [];
  for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) {
    const t = T(x, z); if (!open(t)) continue; walk++;
    if (cover[I(x, z)] && (t.keep || t.apron || MUST_SEE.has(t.t))) hidden.push(where(x, z));
    if (outdoor && !seen[I(x, z)] && !t.shut) lost.push(where(x, z)); // `shut`: ground a map fences off on purpose (MapBuilder.shut)
  }
  if (hidden.length) fails.push(`${hidden.length} must-see tiles under a canopy: ${hidden.slice(0, 40).join(' ')}${hidden.length > 40 ? ' ...' : ''}`);
  // 6. Outdoors: nothing a person stands on to use the town is behind a building (rule 6). Paving, stairs and their
  // aprons tile by tile; doors, and every point the player must reach, at the point itself.
  const shade = new Uint8Array(w * d); // 1 open ground behind a building, 2 must-see ground behind one (for --show)
  if (outdoor && (m.buildings.length || m.slots.house)) {
    const baseOf = (b) => { const t = T(Math.floor(b.x + 0.5), Math.floor(b.z + 0.5)); return t ? (t.h || 0) * 0.5 : 0; };
    const buildings = m.slots.house ? [...m.buildings, { ...m.slots.house, id: 'homestead', floors: 2 }] : m.buildings;
    if (id === 'town' || id === 'homestead') checkTownFronts(buildings, baseOf, fails);
    const behind = (x, z) => { const t = T(Math.floor(x), Math.floor(z)); return shadowOf(buildings, x, z, (t ? (t.h || 0) * 0.5 : 0) + BODY_H, baseOf); };
    const byB = new Map(), note = (b, what) => { if (!byB.has(b.id)) byB.set(b.id, []); byB.get(b.id).push(what); };
    for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) {
      const t = T(x, z); if (!open(t) || !seen[I(x, z)]) continue;
      const b = behind(x + 0.5, z + 0.5); if (!b) continue;
      const must = MUST_SEE.has(t.t) || t.apron; shade[I(x, z)] = must ? 2 : 1;
      if (must) note(b, where(x, z));
      else if (!t.shut) note(b, `open ${where(x, z)}`); // anywhere you can walk: fence it off (shut) or plant it out (MapBuilder.hedge)
    }
    const spots = pts.filter(([what]) => !what.startsWith('exit') && !what.startsWith('spawn'));
    for (const [what, x, z] of spots) { const b = behind(x, z); if (b) note(b, `${what} (${where(x, z)})`); }
    for (const [id, list] of byB) fails.push(`behind ${id}, out of the camera's sight: ${list.slice(0, 30).join(' ')}${list.length > 30 ? ` ... (${list.length})` : ''}`);
  }
  if (lost.length) { // grouped into pockets, each named by its extent
    const pk = new Uint8Array(w * d), groups = [];
    for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) {
      if (pk[I(x, z)] || !outdoor || seen[I(x, z)] || !open(T(x, z)) || T(x, z).shut) continue;
      const g = { n: 0, x0: x, x1: x, z0: z, z1: z }, st = [[x, z]]; pk[I(x, z)] = 1;
      while (st.length) { const [cx, cz] = st.pop(); g.n++; g.x0 = Math.min(g.x0, cx); g.x1 = Math.max(g.x1, cx); g.z0 = Math.min(g.z0, cz); g.z1 = Math.max(g.z1, cz); for (const [dx, dz] of N4) { const nx = cx + dx, nz = cz + dz, t = T(nx, nz); if (!t || pk[I(nx, nz)] || seen[I(nx, nz)] || !open(t) || t.shut) continue; pk[I(nx, nz)] = 1; st.push([nx, nz]); } }
      groups.push(g);
    }
    if (groups.length) fails.push(`${lost.length} open tiles nobody can reach, in ${groups.length} pockets: ${groups.map((g) => `${where(g.x0, g.z0)}..${where(g.x1, g.z1)} (${g.n})`).join(', ')}`);
  }

  if (show === id) {
    const [ox, oz] = m.origin; console.log('     ' + Array.from({ length: w }, (_, x) => String(Math.abs((x - ox) % 10))).join(''));
    // Where single-file ground meets ground a two-wide body reaches: the mouths of the narrow places.
    if (wide) { const mouths = []; for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) if (seen[I(x, z)] && !wide[I(x, z)] && N4.some(([dx, dz]) => wide[I(x + dx, z + dz)] && stepRule(T(x, z), T(x + dx, z + dz), dx, dz))) mouths.push(where(x, z)); console.log('mouths: ' + mouths.join(' ')); }
    for (let z = 0; z < d; z++) { let row = String(z - oz).padStart(4) + ' '; for (let x = 0; x < w; x++) { const t = T(x, z), i = I(x, z); row += !t || t.t === 'void' ? ' ' : t.block ? '#' : t.t === 'water' ? '~' : cover[i] && (t.keep || t.apron || MUST_SEE.has(t.t)) ? '^' : shade[i] === 2 ? 'X' : shade[i] === 1 ? 'x' : t.t === 'stairs' ? 'S' : !seen[i] ? '!' : wide && !wide[i] ? ',' : t.apron ? 'a' : '.'; } console.log(row); }
  }
  if (fails.length) failed++;
  if (fails.length || !quiet) console.log(`${fails.length ? 'FAIL' : 'ok  '} ${id}: ${pts.length} points, ${fl.length} flights, ${walk} open tiles${m.stats && (m.stats.stripped || m.stats.widened || m.stats.filled) ? `; the builder took ${m.stats.stripped} plants off stair aprons and ${m.stats.widened} out of narrow ways, and filled ${m.stats.filled} dead tiles` : ''}${notes.length && !quiet ? ' (' + notes.join('; ') + ')' : ''}`);
  for (const f of fails) console.log('       ' + f);
}
console.log(failed ? `\n${failed} map(s) fail the check.` : `\nAll ${MAP_IDS.length} maps pass.`);
process.exit(failed ? 1 : 0);

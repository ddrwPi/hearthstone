const { getMap, OCCLUDE_K, treeShape } = await import(process.argv[2]);
for (const id of ['town', 'forest', 'rift', 'home_0', 'home_1', 'home_2', 'home_2_up', 'home_3', 'home_3_up', 'cellar', 'academy', 'auction', 'tower']) { // the house's rooms (HOUSE_PLAN.md)
  const m = getMap(id), { w, d, tiles } = m, at = (x, z) => (x < 0 || z < 0 || x >= w || z >= d) ? null : tiles[z * w + x];
  const step = (a, b) => a.h === b.h || ((a.t === 'stairs' || b.t === 'stairs') && Math.abs(a.h - b.h) <= 1);
  const e = Object.values(m.entries)[0], seen = new Uint8Array(w * d), q = [[Math.floor(e[0]), Math.floor(e[1])]]; seen[q[0][1] * w + q[0][0]] = 1;
  while (q.length) { const [x, z] = q.pop(), a = at(x, z); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const b = at(x + dx, z + dz); if (!b || b.block || b.t === 'water' || b.t === 'void' || seen[(z + dz) * w + x + dx] || !step(a, b)) continue; seen[(z + dz) * w + x + dx] = 1; q.push([x + dx, z + dz]); } }
  const near = (x, z) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => seen[(Math.floor(z) + dz) * w + Math.floor(x) + dx]);
  const pts = [...m.resources.map((r) => ['res ' + r.kind, r.x, r.z]), ...m.spawns.map((s) => ['spawn ' + s.kind, s.x, s.z]), ...Object.entries(m.entries).map(([k, v]) => ['entry ' + k, v[0], v[1]]), ...m.triggers.map((t) => ['trig ' + t.id, t.x, t.z]), ...Object.entries(m.waypoints).map(([k, v]) => ['wp ' + k, v[0], v[1]])];
  const bad = pts.filter(([, x, z]) => !near(x, z));
  // how many must-see tiles does any (in-map) tree canopy cover?
  let hidden = 0, open = 0; const cover = new Uint8Array(w * d);
  for (const t of m.decor) { if (t.kind !== 'tree' || t.y !== undefined) continue; const sh = treeShape(t.tree, t.variant), s = t.scale, base = at(Math.floor(t.x), Math.floor(t.z)), lift = Math.max(0, base.h) * 0.5 * 1.15; const zN = t.z - lift - OCCLUDE_K * sh.u0 * s, zF = t.z - lift - OCCLUDE_K * sh.u1 * s, hw = sh.hw * s, zc = (zN + zF) / 2, rz = (zN - zF) / 2;
    for (let tz = Math.floor(zF); tz <= Math.floor(zN); tz++) for (let tx = Math.floor(t.x - hw); tx <= Math.floor(t.x + hw); tx++) { const cx = tx + 0.5, cz = tz + 0.5, tt = at(tx, tz); if (!tt || cz < zF || cz > zN) continue; if (sh.tri ? Math.abs(cx - t.x) > hw * (cz - zF) / (zN - zF) + 0.25 : ((cx - t.x) / hw) ** 2 + ((cz - zc) / rz) ** 2 > 1) continue; cover[tz * w + tx] = 1; } }
  let walk = 0; for (let i = 0; i < w * d; i++) { const t = tiles[i]; if (t.block || t.t === 'water' || t.t === 'void') continue; walk++; if (cover[i]) { open++; if (t.keep || ['path', 'cobble', 'plaza', 'stairs', 'wood', 'chaos'].includes(t.t)) hidden++; } }
  console.log(id, 'points', pts.length, 'unreachable', bad.map((b) => b[0] + '@' + b[1] + ',' + b[2]), '| walkable tiles', walk, 'under a canopy', open, 'of which must-see', hidden);
}

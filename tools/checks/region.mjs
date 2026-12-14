const { getMap } = await import(process.argv[2]);
const [x0, x1, z0, z1] = process.argv.slice(3).map(Number);
const m = getMap('town'), { w, d, tiles } = m, [ox, oz] = m.origin, at = (x, z) => (x < 0 || z < 0 || x >= w || z >= d) ? null : tiles[z * w + x];
console.log('    ' + Array.from({ length: x1 - x0 + 1 }, (_, i) => String(Math.abs((x0 + i) % 10))).join(''));
for (let z = z0; z <= z1; z++) { let row = String(z).padStart(3) + ' '; for (let x = x0; x <= x1; x++) { const t = at(x + ox, z + oz); row += !t ? '?' : t.block ? '#' : t.t === 'water' ? '~' : t.t === 'cobble' ? ':' : t.t === 'path' ? '=' : t.t === 'plaza' ? 'p' : t.t === 'dirt' ? 'd' : t.t === 'wood' ? 'w' : '.'; } console.log(row); }

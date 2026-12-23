// The stone shelf runs all the way round the spring. A narrow timber walk
// spans its head. The two tiles behind the millstone open during play.
import { LAND_TEXT } from '../data/land.js';

export function millCave(MapBuilder) {
  const m = new MapBuilder('mill_cave', 26, 20, { t: 'void', h: 0 });
  const floor = { t: 'cobble', h: 0 };
  // West bank, east bank, then the causeway along the water's south edge.
  for (const [z, x0, x1] of [
    [5, 4, 9], [6, 3, 22], [7, 2, 22], [8, 2, 22], [9, 3, 22], [10, 3, 22],
    [11, 3, 21], [12, 5, 21], [13, 5, 20], [14, 6, 17], [15, 8, 16],
    [16, 11, 13], [17, 11, 13], [18, 11, 13],
  ]) m.rect(x0, z, x1, z, floor);
  m.rect(10, 4, 14, 11, { t: 'water', h: -1 });
  m.rect(9, 9, 15, 10, { t: 'water', h: -1 });
  m.rect(10, 6, 14, 7, { t: 'wood', h: 0 });
  m.rect(11, 18, 13, 18, { t: 'sand' });
  const hidden = { ...floor, concealed: true };
  m.rect(16, 2, 21, 4, hidden);
  m.rect(18, 5, 19, 5, hidden);
  m.rect(16, 2, 21, 2, { block: true });
  // The two rock piers on either side of the millstone track.
  m.block(16, 4);
  m.block(15, 6);
  m.rect(4, 5, 7, 6, { block: true });
  m.rect(20, 6, 22, 7, { block: true });
  m.prop('spot', 6, 6, { use: { kind: 'land_cloth', name: 'Breadboard', label: 'Look', dz: 1.38, dx: .35, r: 1.6 } });
  m.prop('spot', 21.5, 7, { read: { name: "Cobbler's tools", label: 'Look', dz: 1.4, lines: LAND_TEXT.cave.last } });
  m.prop('spot', 19, 5.7, { use: { kind: 'land_millstone', name: 'Millstone', label: 'Inspect', dz: 1, r: 1.34 },
    show: s => s.land.areas.millwater.cave !== 'open' });
  m.prop('spot', 19, 2.5, { use: { kind: 'land_shelf', name: 'Bread shelf', label: 'Look', dz: 1, r: 1.22 },
    show: s => s.land.areas.millwater.cave === 'open' });
  m.entries.door = [12.5, 16.6, 'up'];
  m.exits.push({ x0: 11, x1: 14, z0: 18, z1: 19, to: 'millwater', entry: 'from_cave' });
  return m.done({ name: 'Millwater Cave', kind: 'interior', indoor: true, lightAs: 'cave', music: 'forest',
    bounds: { minX: 7, maxX: 19, minZ: 5, maxZ: 14 } });
}

// Keep the cached definition independent of the current save.
export function setCavePassage(world, open) {
  world.block(18, 5, !open);
  world.block(19, 5, !open);
}

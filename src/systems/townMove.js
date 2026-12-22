// Version 1 saves stored a single town including the farmhouse. A save made since
// the move records both origins in Game.start, even before the first visit home.
const harvests = {
  'stump:46,39': 'homestead:stump:26,35', 'stump:44,39': 'homestead:stump:23,37',
  'rock:37,39': 'homestead:rock:15,35', 'rock:41,39': 'homestead:rock:19,38',
  'stump:0,25': 'town:stump:-9,29', 'stump:15,31': 'town:stump:13,37',
  'rock:14,34': 'town:rock:11,41', 'rock:16,37': 'town:rock:16,44',
  'berry:27,30': 'town:berry:31,34', 'berry:30,30': 'town:berry:35,34', 'herb:19,29': 'town:herb:18,35',
  'herb:-3,47': 'town:herb:-12,57', 'herb:0,47': 'town:herb:-9,57', 'herb:10,57': 'town:herb:1,67',
  'berry:-4,46': 'town:berry:-13,56', 'berry:1,46': 'town:berry:-8,56',
  'moonpetal:-11,57': 'town:moonpetal:-20,67', 'moonpetal:11,52': 'town:moonpetal:2,62',
};

// Keep a saved position in its original neighbourhood. World.restorePosition
// resolves small differences at a facade, planting bed or closed gate.
function townOffset(x, z) {
  if (z >= 43 && x < 13) return [-9, 10]; // Gardens
  if (z >= 42 && x <= 36) return [x < 22 ? -3 : x > 26 ? 3 : 0, 10];
  if (x >= 52 && z >= 23) return [x < 59 ? 13 : x < 64 ? 16 : 18, z < 33 ? 4 : 9];
  if (x >= 46 && z < 12) return [11, -11];
  if (x >= 53) return [12, 0];
  if (z < 3 && x >= 31) return [x < 35 ? 5 : 9, -14];
  if (z < 3 && x < 12) return [x < -4 ? -14 : x < 3 ? -11 : -9, -14];
  if (x < 4 && z < 17) return [x < -7 ? -14 : x < 0 ? -11 : -9, -8];
  if (z < 13 && x >= 12 && x < 38) return [x < 18 ? -4 : x < 31 ? 0 : 4, -10];
  if (x < 11) return [-9, z < 19 ? -3 : z >= 25 ? 5 : 0];
  if (x >= 38) return [9, z < 19 ? -3 : 0];
  return [x < 20 ? -5 : x > 29 ? 5 : 0, z < 17 ? -4 : z >= 29 ? 6 : z >= 23 ? 4 : 0];
}

export function migrateTown(save, town, yard) {
  if (save.origins?.homestead) return;
  const [ox, oz] = save.origins?.town || [0, 0];
  const dx = yard.slots.house.x - 40, dz = yard.slots.house.z - 27;
  if (save.map === 'town' && save.pos) {
    const x = save.pos[0] - ox, z = save.pos[1] - oz;
    if (x >= 36 && x < 51 && z >= 27 && z < 43) {
      save.map = 'homestead';
      save.pos = [x + dx, z + dz];
    } else {
      const [sx, sz] = townOffset(x, z);
      save.pos = [town.origin[0] + x + sx, town.origin[1] + z + sz];
    }
  }
  for (const [key, value] of Object.entries(save.clearedBrush?.town || {})) {
    const [x, z] = key.split(',').map(Number);
    (save.clearedBrush.homestead ||= {})[(x + dx - yard.origin[0]) + ',' + (z + dz - yard.origin[1])] = value;
  }
  if (save.clearedBrush) delete save.clearedBrush.town;
  for (const [key, dest] of Object.entries(harvests)) {
    const old = 'town:' + key;
    if (save.resources?.[old] == null) continue;
    save.resources[dest] = save.resources[old];
    delete save.resources[old];
  }
  save.origins ||= {};
  save.origins.town = town.origin;
  save.origins.homestead = yard.origin;
}

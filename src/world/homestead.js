// The private plot starts on the far side of the brook.
import { rng } from '../art/pixel.js';

// The same brook is visible from both maps. The outer two rows carry the
// rails, leaving four clear lanes between the pairs of lamps.
export function homesteadBridge(m, west, north) {
  m.rect(west, north, west + 8, north + 5, { t: 'wood', h: 0 });
  for (const z of [north + .5, north + 5.5]) {
    for (let x = west + 1; x <= west + 8; x++) m.prop('fence', x + .5, z, { axis: 'x' });
    for (const x of [west + .5, west + 9.5]) m.prop('lamp', x, z, { plazaModel: 'Lamp' });
  }
}

export function homestead(MapBuilder) {
  const m = new MapBuilder('homestead', 60, 50), r = rng(1357);
  m.slots = {
    house: { x: 18, z: 13, w: 5, d: 4, ridge: 'x' },
    board: [14.5, 18.5], bin: [14.5, 25.5], workbench: [26.5, 18.5], dummy: [30.5, 16.5],
    // Each upgrade adds a row without changing the index (and crop) of an existing bed.
    beds: [26, 28, 30].flatMap(z => [17, 18, 19].map(x => [x, z])),
    lanterns: [[16.5, 18.5], [24.5, 18.5]],
  };
  m.entries = {
    from_town: [11.5, 21, 'right'], start: [11.5, 21, 'right'], home: [20.5, 18.2, 'down'],
  };
  m.exits = [{ x0: 0, x1: 0.7, z0: 19, z1: 23, to: 'town', entry: 'home' }];
  m.waypoints = {
    homestead_gate: [12.5, 21.5], house_front: [20.5, 17.6], home_board: [14.5, 19.3],
    letterbox: [11.5, 19.3], garden: [18.5, 27.5], orchard: [29.5, 10.5],
    pond: [40.5, 13.5], fishing_dock: [40.5, 13.5],
  };

  // Keep the eastern pasture flat and unbuilt. Only loose vegetation can be cleared.
  m.rect(11, 9, 52, 40, { clearable: true });
  // Every building tier has the same footprint. Reserve it before restoring a saved position.
  const house = m.slots.house;
  m.rect(house.x, house.z, house.x + house.w - 1, house.z + house.d - 1, { block: true });
  m.block(...m.slots.board);
  const water = { t: 'water', h: -1 };
  m.path([[6, -2], [10, 9], [7.5, 20], [7.5, 25], [10.5, 31], [6.5, 42], [5, 51]], 3, water);
  m.ellipse(7.5, 11, 4.4, 5.8, water);
  m.ellipse(45.5, 11.5, 7.6, 5.9, water);
  m.ellipse(49.5, 14.5, 5.6, 4.6, water);
  m.ellipse(42, 15, 3.7, 3.5, water);
  m.rect(43, 17, 45, 18, { t: 'shallows', h: 0 });

  // The town cobbles and the cottage path meet opposite ends of the bridge.
  m.ellipse(5.5, 21, 4.2, 7, water);
  m.rect(0, 19, 0, 22, { t: 'cobble', h: 0 });
  m.rect(10, 19, 13, 22, { t: 'path', h: 0 });
  m.rect(14, 20, 27, 22, { t: 'path', h: 0 });
  m.ellipse(20.5, 20.3, 5, 2.8, { t: 'path' });
  m.rect(19, 17, 21, 19, { t: 'cobble' });
  homesteadBridge(m, 1, 18);
  m.prop('sign', 12.5, 23.5, { text: 'West across the bridge to Emberhollow.' });
  m.prop('letterbox', 11.5, 18.5, { solid: false, use: { kind: 'letterbox', name: 'Letterbox', label: 'Open', dz: 0.8, r: 1.2 } });
  m.prop('furniture', 12.8, 18.2, { art: 'flowerbed' });
  m.prop('furniture', 23.7, 16.4, { art: 'flowerbed' });
  m.prop('logpile', 26.8, 15.9);
  m.prop('barrel', 28.4, 16.4, { plazaModel: 'Barrel' });
  m.ellipse(30.5, 16.5, 1.9, 1.6, { t: 'dirt' });

  // Follow the footpath through the flowering trees to the pond, or go south
  // through the kitchen garden to the meadow where the first roof's timber lies.
  m.path([[27, 21.5], [31, 20.5], [35.5, 15.5], [37.5, 13.5], [39, 13.5]], 2);
  m.rect(37, 12, 40, 14, { t: 'wood', h: 0 });
  m.prop('lamp', 37.5, 11.5, { plazaModel: 'Lamp' });
  m.prop('bench', 38.8, 12.5, { plazaModel: 'Bench', solid: false });
  m.path([[21, 22], [22, 26.5], [22, 30.5], [20.5, 34.5]], 2);
  m.rect(14, 23, 15, 24, { t: 'path' });
  for (const x of [12.5, 13.5, 14.5, 15.5, 16.5, 17.5, 18.5, 19.5, 23.5, 24.5, 25.5, 26.5]) m.prop('fence', x, 32.5, { axis: 'x' });
  for (let z = 24; z <= 31; z++) m.prop('fence', 12.5, z + 0.5, { axis: 'z' });
  for (let x = 17; x <= 19; x++) m.prop('fence', x + 0.5, 24.5, { axis: 'x' });
  m.prop('furniture', 13.7, 30.7, { art: 'tub' });
  m.prop('bench', 25.3, 31.9, { plazaModel: 'Bench', solid: false, flip: true });
  for (const [x, z] of [[26.5, 35.5], [23.5, 37.5], [30.5, 34.5], [28.5, 39.5], [33.5, 37.5]]) m.resource('stump', x, z);
  for (const [x, z] of [[15.5, 35.5], [19.5, 38.5], [14.5, 39.5]]) m.resource('rock', x, z);

  // A wooded shoulder immediately behind the cottage keeps its tallest roof from
  // covering playable ground. Reserve all future facilities before fitting canopies.
  m.markKeep();
  for (const [x, z] of [...Object.values(m.waypoints), ...m.slots.beds, m.slots.bin, m.slots.workbench, m.slots.dummy, ...m.slots.lanterns]) m.keep(x, z, 1.6);
  m.rect(17, 13, 23, 20, { keep: true });
  const edge = (x, z) => (x < 7 && (z < 17 || z > 25))
    || (x >= 16 && x <= 24 && z <= 12) || (x < 32 && z < 7) || (x > 50 && z < 10)
    || z > 42 + 1.6 * Math.sin(x / 3) || x > 54 + Math.sin(z / 4);
  m.thickets(r, { cut: 2, border: 4, margin: 1, extra: edge, kinds: ['oak', 'pine', 'oak', 'blossom'], density: 0.53 });
  m.hedge(17, 4, 23, 12);
  // A wide camera at the bridge can see well beyond the bank. These trees
  // stand below the path and never collide with a player leaving for town.
  m.backdrop(r, ['pine', 'oak', 'pine'], { cols: 15 });
  // The nearest row of off-map pines leans over the west landing.
  for (const tree of m.decor) {
    if (tree.kind === 'tree' && tree.x < 0 && tree.x > -3 && tree.z > 19 && tree.z < 31) tree.scale *= .64;
  }
  for (const [x, z, kind, variant] of [
    [13.5, 15.5, 'blossom', 0], [16.3, 14, 'oak', 1], [24.7, 13.5, 'blossom', 2],
    [27, 9, 'blossom', 0], [31, 8.5, 'blossom', 1], [35.4, 9.8, 'blossom', 3],
    [32.7, 13, 'blossom', 2], [15, 30, 'oak', 1], [52, 17.5, 'oak', 1],
    [52, 30.5, 'blossom', 1], [35.2, 38.6, 'oak', 0], [39.7, 39, 'autumn', 1],
  ]) m.accent(x, z, kind, variant, 1.08, 9);

  // The pasture is open through the middle, with flowers massed at banks and fences.
  m.scatter('grass', 2, 4, 56, 43, 0.30, r);
  m.scatter('flower', 2, 4, 56, 42, 0.055, r);
  for (const [x0, z0, x1, z1] of [[10, 14, 16, 17], [25, 8, 34, 12], [13, 23, 19, 24], [39, 17, 52, 19], [13, 32, 18, 33], [49, 32, 53, 39]]) {
    m.scatter('flower', x0, z0, x1, z1, 0.46, r);
    m.scatter('bush', x0, z0, x1, z1, 0.13, r);
  }
  m.backdropEnds(r);
  // Brush at the head of the stream conceals the water plane's straight edge.
  for (let x = 4.5; x <= 9.5; x++) m.decor.push({ kind: 'bush', x, z: 0.2, y: -0.4, big: true, variant: Math.floor(x) % 3, noShadow: true });
  return m.done({
    name: 'Homestead', kind: 'homestead', music: 'town', lampGain: 0.52,
    pond: [44.5, 12.5], // open water for ducks, separate from the walkable dock waypoint
    bounds: { minX: 8, maxX: 50, minZ: 10, maxZ: 40 },
    steppingStones: [
      [43.28, 17.53, 0.31, 0.26], [43.95, 17.76, 0.25, 0.22], [44.47, 17.45, 0.36, 0.33],
      [44.73, 18.15, 0.28, 0.21], [45.36, 18.32, 0.26, 0.22], [45.57, 17.96, 0.11, 0.12],
    ],
  });
}

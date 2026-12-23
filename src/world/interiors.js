// Indoor maps. A room is drawn like a doll's house: full-height walls on the north, west and east, and only a low
// wall on the south so the camera, which looks north from above, can see in. Outside the walls is unlit dark floor.
// Floors of one building are separate maps joined by flights of stairs; a flight that needs a rank ends at a door.
import { MapBuilder } from './maps.js';
import { rng } from '../art/pixel.js';
import { GATE_TIERS } from '../data/gates.js';
import { chairLines, HATCH_LINES, sootAt, catLines } from '../data/hearth.js';
import { KEEPSAKES, CASE_EMPTY, keepIf, keepHas, keepsAt, keepLines, spotRead } from '../data/keepsakes.js';
import { styleHas, stylePart } from '../data/rooms.js';
import { HOUSEHOLDS } from '../data/residences.js';
import { household, residenceName, visitMap } from '../data/households.js';
import { VISIT_ROOMS } from '../data/visitRooms.js';
import { HOME_DETAILS } from '../data/homeDetails.js';
import { CH2_TEXT, coldLevel } from '../data/ch2.js';
import { G } from '../core/state.js';

const WALL = 6; // wall height in half-units: 3 world units

// A w x d room. Tiles: walls at x = 0 and w + 1 and z = 0; floor at 1..w, 1..d; the low front wall at z = d + 1.
function room(id, w, d, { floor = 'floor_wood', wall = 'wall' } = {}) {
  const m = new MapBuilder(id, w + 2, d + 3, { t: 'dark', h: 0 });
  m.rect(0, 0, w + 1, d + 1, { t: wall, h: WALL });
  m.rect(1, 1, w, d, { t: floor, h: 0 });
  m.rect(0, d + 1, w + 1, d + 1, { t: wall, h: 1 });
  m.room = { w, d, floor };
  return m;
}
// The way out to the street: a two-tile gap in the front wall at x, x + 1.
function door(m, x, to, entry) {
  const { d } = m.room;
  m.rect(x, d + 1, x + 1, d + 1, { t: 'carpet', h: 0 });
  m.exits.push({ x0: x, z0: d + 1.45, x1: x + 2, z1: d + 2.5, to, entry });
  return [x + 1, d + 0.4, 'up']; // where you stand on arriving through it
}
// A flight two tiles wide climbing north from row z to a landing in row z - 1 (up) or descending to a well (down).
// Returns the spot at its foot, for arriving from the floor it leads to.
function flight(m, x, z, dir, to, entry) {
  const { floor } = m.room, h = dir === 'up' ? 2 : -2;
  m.rect(x, z, x + 1, z, { t: 'stairs', h: h / 2 }); m.rect(x, z - 1, x + 1, z - 1, { t: floor, h });
  m.exits.push({ x0: x, z0: z - 1, x1: x + 2, z1: z - 0.3, to, entry });
  if (dir === 'down') m.prop('lamp', x + 2.45, z - 0.35); // a stair well is a dark hole from above: light it
  return [x + 1, z + 1.7, 'down'];
}
function finish(m, name, extra = {}) {
  for (const t of m.tiles) if (t.t === 'dark') t.block = true;
  const { w, d } = m.room, cx = w / 2 + 1, cz = d / 2 + 1, sx = Math.max(0, w / 2 - 6), sz = Math.max(0, d / 2 - 4);
  return m.done({ name, music: 'town', kind: 'interior', indoor: true, bounds: { minX: cx - sx, maxX: cx + sx, minZ: cz - sz, maxZ: cz + sz + 0.5 }, ...extra });
}
const piece = (m, art, x, z, opts = {}) => m.prop('furniture', x, z, { art, ...opts });

// The model draws the furniture. These footprints keep the walking surface, hosts
// and one personal object per household lined up with it, even on a saved visit.
function residence(owner) {
  const { w, d, blocks, spots, detail, furnishings } = VISIT_ROOMS[owner];
  const m = room(visitMap(owner), w, d);
  m.entries.door = door(m, w / 2, 'town', m.id);
  for (const rect of blocks) m.rect(...rect, { block: true });
  const members = household(owner), bedsides = {};
  members.forEach((key, i) => {
    m.waypoints[key] = spots[i];
    if (members.length < 2) return;
    // When one host turns in before the other, walk to their own bed.
    const [, x, z, width = 1, depth = 1] = furnishings.find(([art]) => art === (i ? 'guest' : 'bed'));
    bedsides[key] = [x + width / 2, z + depth + 0.5];
  });
  m.prop('spot', ...detail, { solid: false, read: { ...HOME_DETAILS[owner], label: 'Look', dz: 0, r: 1.1 } });
  // Maps are cached, but the name can change when a resident moves in with you.
  return { ...finish(m, '', { resident: owner, bedsides, music: 'home' }), get name() { return residenceName(owner, G.save); } };
}

// ---------------------------------------------------------------- Bureau of Ascendancy
// Ground floor: assessment and registration. The counter gives your standing; the lectern is the Hall of Records.
function bureau1f() {
  const m = room('bureau_1f', 16, 10);
  m.rect(8, 4, 9, 10, { t: 'carpet' });
  m.entries.door = door(m, 8, 'town', 'bureau_door');
  m.entries.from_b1 = flight(m, 1, 2, 'down', 'bureau_b1', 'from_1f');
  m.entries.from_2f = flight(m, 14, 2, 'up', 'bureau_2f', 'from_1f');
  m.prop('rankdoor', 15, 1.4, { rank: 'A', name: 'Elite Ascendant Lounge', tiles: [[14, 1], [15, 1]], solid: false });
  piece(m, 'counter', 8.05, 3.4); piece(m, 'counter', 9.95, 3.4, { use: { kind: 'assay', name: 'Registry Counter', label: 'Assay', dx: -0.95, dz: 1.0, r: 1.6 } }); for (let x = 7; x <= 10; x++) m.block(x, 3); // two windows, one counter
  for (const x of [4.2, 5.6, 7.0]) piece(m, 'bookshelf', x, 1.5);
  piece(m, 'lectern', 5.6, 3.1, { use: { kind: 'bestiary', name: 'Hall of Records', label: 'Read', dz: 0.9 } });
  m.prop('wallbanner', 11.6, 1.04, { solid: false }); m.prop('wallbanner', 9.0, 1.04, { solid: false, cloth: 'cloth_blue' });
  m.prop('lamp', 6.4, 4.6); m.prop('lamp', 11.6, 4.6);
  m.prop('bench', 4.5, 8.6, { solid: false }); m.prop('bench', 12.5, 8.6, { solid: false });
  m.prop('urn', 7.3, 10.4); m.prop('urn', 10.7, 10.4);
  return finish(m, 'Bureau of Ascendancy');
}
// Basement: the Mana Testing Chamber, where re-assessment for a new rank is taken at the crystal.
function bureauB1() {
  const m = room('bureau_b1', 12, 9, { floor: 'cobble', wall: 'wall_stone' });
  m.ellipse(6.5, 5.5, 3.1, 2.6, { t: 'plaza' });
  m.entries.from_1f = flight(m, 1, 2, 'up', 'bureau_1f', 'from_b1');
  piece(m, 'assaycrystal', 6.5, 4.6, { glow: 0x9a7cff, use: { kind: 'promotion', name: 'Assay Crystal', label: 'Touch', dz: 1.0 } });
  m.prop('lamp', 3.5, 7.4); m.prop('lamp', 9.5, 7.4);
  m.prop('wallbanner', 6.5, 1.04, { solid: false });
  return finish(m, 'Mana Testing Chamber');
}
// Second floor: the Elite Ascendant Lounge (A rank and above).
function bureau2f() {
  const m = room('bureau_2f', 14, 9);
  m.rect(4, 4, 11, 7, { t: 'carpet' });
  m.entries.from_1f = flight(m, 1, 2, 'down', 'bureau_1f', 'from_2f');
  m.entries.from_3f = flight(m, 12, 2, 'up', 'bureau_3f', 'from_2f');
  m.prop('rankdoor', 13, 1.4, { rank: 'S', name: 'Council Chamber', tiles: [[12, 1], [13, 1]], solid: false });
  for (const [tx, tz] of [[5.5, 5.4], [9.5, 5.4]]) { piece(m, 'table', tx, tz); piece(m, 'armchair', tx - 1.2, tz + 0.2); piece(m, 'armchair', tx + 1.2, tz + 0.2); }
  for (const x of [5.2, 6.6, 8.4, 9.8]) piece(m, 'bookshelf', x, 1.5);
  m.prop('wallbanner', 7.5, 1.04, { solid: false }); m.prop('lamp', 3.4, 7.6); m.prop('lamp', 11.6, 7.6);
  return finish(m, 'Elite Ascendant Lounge');
}
// Third floor: the Council Chamber (S rank).
function bureau3f() {
  const m = room('bureau_3f', 14, 9);
  m.rect(3, 3, 12, 8, { t: 'carpet' });
  m.entries.from_2f = flight(m, 1, 2, 'down', 'bureau_2f', 'from_3f');
  [[4.5, 2.6], [6.2, 2.1], [8.0, 1.9], [9.8, 2.1], [11.5, 2.6]].forEach(([x, z], i) => piece(m, 'throne', x, z, i === 2 ? { read: { name: 'Council Seats', label: 'Look', dz: 1.2, lines: ['The seats of the Ascendant Council. Nobody is sitting in them.'] } } : {}));
  m.prop('wallbanner', 6.9, 1.04, { solid: false }); m.prop('wallbanner', 9.1, 1.04, { solid: false, cloth: 'cloth_blue' });
  m.prop('lamp', 3.4, 7.6); m.prop('lamp', 11.6, 7.6);
  return finish(m, 'Council Chamber');
}

// ---------------------------------------------------------------- Artisan District
// The Appraisal Office: one room, Linnet's desk facing the door, the best finds under glass. Linnet works at `desk`,
// beside it, when the Artisan Row is open (data/npcs.js, step 4e).
function appraisal() {
  const m = room('appraisal', 10, 7);
  m.rect(5, 3, 6, 7, { t: 'carpet' });
  m.entries.door = door(m, 5, 'town', 'appraisal_door');
  piece(m, 'appraisaldesk', 6.0, 2.7, { use: { kind: 'appraise', name: 'Appraisal Desk', label: 'Appraise', dz: 1.1, r: 1.5 } }); m.block(5, 2); m.block(6, 2);
  piece(m, 'curioshelf', 1.9, 1.5); piece(m, 'bookshelf', 3.4, 1.5); piece(m, 'curioshelf', 8.6, 1.5); piece(m, 'curioshelf', 10.0, 1.5);
  piece(m, 'displaycase', 2.5, 4.6, { use: { kind: 'ledger', name: 'Display Case', label: 'Look', dz: 1.0 } });
  piece(m, 'displaycase', 9.5, 4.6, { use: { kind: 'ledger', name: 'Display Case', label: 'Look', dz: 1.0 } });
  m.prop('wallbanner', 6.0, 1.04, { solid: false, cloth: 'cloth_blue' });
  m.prop('lamp', 1.5, 6.9); m.prop('lamp', 10.5, 6.9); m.prop('urn', 4.3, 7.4); m.prop('urn', 7.7, 7.4);
  m.waypoints = { desk: [7.5, 3.2] }; // where routines put people (systems/whereabouts.js): Linnet, at the end of her desk
  return finish(m, 'Appraisal Office');
}

// ---------------------------------------------------------------- Leisure District
// The Grand Tavern: bar and kegs on the right, hearth and dice table on the left. The regulars and the bard are only
// there from late afternoon; by day the tables stand empty.
function tavern() {
  const m = room('tavern', 14, 9);
  m.rect(7, 4, 8, 9, { t: 'carpet' });
  m.entries.door = door(m, 7, 'town', 'tavern_door');
  // The instruments, fireplace and backbar run the length of the north wall.
  m.rect(1, 1, 14, 1, { block: true });
  piece(m, 'hearth', 3, 1.5, { glow: 0xff7a30, spark: false, light: 0xff8040, lightAt: [0, 0.8], read: { name: 'Hearth', label: 'Warm up', dz: 1.2, lines: ['The fire is banked high. Somebody has carved initials into the mantel, and somebody else has crossed them out.'] },
    dyn: (s) => coldLevel(s) >= 1 ? { glow: 0, light: 0, tint: 0x8a8a96, read: { name: 'Hearth', label: 'Look', dz: 1.2, lines: CH2_TEXT.tavernCold } } : null });
  piece(m, 'barcounter', 11, 2.9, { use: { kind: 'tavern_bar', name: 'Bar', label: 'Order', dz: 1.1, r: 1.6 } });
  m.rect(9, 2, 12, 2, { block: true });
  piece(m, 'kegs', 13.4, 1.6); piece(m, 'kegs', 8.6, 1.6);
  piece(m, 'dicetable', 3.5, 5.21, { use: { kind: 'dice', name: 'Dice Table', label: 'Play', dz: 1.1, r: 1.4 } });
  m.rect(2, 5, 4, 5, { block: true }); m.block(3, 4);
  // One tile for each stool and one for the table. The room keeps those
  // footprints during the day when the seats are empty.
  for (const [pair, x, z, seat] of [[0, 10.5, 5.5, 0.91], [1, 4.5, 7.56, 0.97], [2, 12.5, 7.56, 0.93]]) {
    piece(m, 'table', x, z, { pair, seat, hours: [0, 17] });
    piece(m, 'patrons', x, z, { hours: [17, 27] });
    m.block(x - 1, z); m.block(x + 1, z);
  }
  m.block(1, 8); m.block(14, 8); // the low cask and planter against the walls
  m.prop('lamp', 1.5, 8.8); m.prop('lamp', 14.5, 8.8); m.prop('wallbanner', 6.2, 1.04, { solid: false });
  m.waypoints = { corner: [12.88, 9.25], bar: [8.4, 3.59], stage: [6.29, 2.94], floor: [5.97, 5.53], end_table: [10.06, 8.38], tap: [13.4, 3.21] };
  return finish(m, 'Grand Tavern', { wanderRadius: 0.57 });
}

// ---------------------------------------------------------------- Gate Quarter
// The Gate Chamber: a stone hall with one arch for each rank of gate along the far wall. You come back out of a gate
// in front of the arch you went in by.
function gateChamber() {
  const m = room('gate_chamber', 16, 8, { floor: 'cobble', wall: 'wall_stone' });
  m.rect(2, 3, 15, 4, { t: 'plaza' }); m.rect(8, 5, 9, 8, { t: 'plaza' });
  m.entries.door = door(m, 8, 'town', 'chamber_door');
  Object.keys(GATE_TIERS).forEach((id, i) => {
    const x = 3 + i * 3.67;
    m.prop('gateportal', x, 2.3, { gate: id }); m.block(x - 1, 2); m.block(x + 1, 2);
    m.entries['from_' + id] = [x, 4.2, 'down'];
  });
  for (const x of [1.5, 16.5]) piece(m, 'brazier', x, 2.4, { glow: 0x7090ff, spark: false, light: 0x7090ff, lightAt: [0, 1.2] });
  piece(m, 'guard', 6.6, 8.3, { read: { name: 'Chamber Warden', label: 'Talk', dz: -1.0, lines: ['“The arches open to rank. Clear a gate and it closes behind you until morning. Fall in one and we carry you to the Hospital, and the Hospital sends you the bill.”'] } });
  piece(m, 'gateboard', 12.4, 8.2, { use: { kind: 'gate_board', name: 'Gate Board', label: 'Read', dz: -1.0 } });
  piece(m, 'supplies', 15.6, 7.6); piece(m, 'pylon', 1.6, 7.6, { glow: 0x8a70ff, spark: false });
  return finish(m, 'Gate Chamber');
}

// ---------------------------------------------------------------- Gardens and Sanctuary
// The Arcane Library: shelves down the far wall, a reading stand, and the desk where a skill can be studied.
function library() {
  const m = room('library', 12, 8);
  m.rect(6, 4, 7, 8, { t: 'carpet' }); m.rect(2, 4, 11, 5, { t: 'carpet' });
  m.entries.door = door(m, 6, 'town', 'library_door');
  for (const x of [1.8, 3.2, 4.6, 6.0, 7.4, 8.8, 10.2, 11.6]) piece(m, 'bookshelf', x, 1.5);
  piece(m, 'studydesk', 9.6, 3.3, { use: { kind: 'study', name: 'Study Desk', label: 'Study', dz: 1.1, r: 1.4 } });
  piece(m, 'lectern', 3.4, 3.2, { read: { name: 'Open Tome', label: 'Read', dz: 0.9, lines: ['A history of the first gates, in a cramped hand. Half the page is a list of villages. Most of the names have been struck through.', 'In the margin, in fresher ink: “they did not close; they were closed.”'] } });
  piece(m, 'table', 3.0, 6.8); piece(m, 'armchair', 1.8, 7.0); piece(m, 'armchair', 4.2, 7.0); piece(m, 'table', 10.6, 6.8, { use: { kind: 'knight_records', name: 'Founding Records', label: 'Read', dz: 1.0, r: 1.3 } }); // The Ember Knight's Name (systems/knight.js)
  m.prop('lamp', 1.5, 3.0); m.prop('lamp', 12.5, 7.6);
  m.waypoints = { club: [3.0, 5.6], books: [7.4, 2.7] }; // the book club round the armchairs; arguing with the shelves (systems/whereabouts.js)
  return finish(m, 'Arcane Library');
}

// ---------------------------------------------------------------- The homestead (HOUSE_PLAN.md)
// Bram's house: one fixed map for each tier, so the reach check covers them all. The hearth and Bram's chair keep
// their places on the west side from tier to tier; each upgrade adds room to the east and then upstairs. The ruin
// has the cottage's floor plan, so the first repair mends the room you have been sleeping in.
// A prop with `if` is only there when its test on the save passes (World.buildProps).
export const HOME_MAPS = ['home_0', 'home_1', 'home_2', 'home_2_up', 'home_3', 'home_3_up'];
const hasBuilt = (id) => (s) => !!s?.home?.built?.[id];
// ---- Room styles (data/rooms.js). A mended room is floored and walled in the house's own tile types, which the
// world textures from the style in use; the style's rug and hanging are there when it has them. Each room has one
// rug (under the table, or by the bed) and one hanging on the north wall (behind Bram's chair, or over the bed).
// The rugs are drawn about seven wide to four deep (art-src/home_keepsakes2.png), and are laid in that shape.
const homeRoom = (id, w, d) => room(id, w, d, { floor: 'home_floor', wall: 'home_wall' });
const rug = (m, x, z, w, d) => m.prop('rug', x, z, { w, d, solid: false, if: styleHas('rug'), dyn: stylePart('rug') });
const hanging = (m, x) => m.prop('hanging', x, 1.0, { solid: false, if: styleHas('hanging'), dyn: stylePart('hanging') });
// Bram's map, pinned to the north wall (WORLD_PLAN.md §5): look at it, and travel from it.
// It hangs high, over the keepsakes' strip of wall, so it is opened from the hearth (Game.hearth), not walked up to.
const wallMap = (m, x) => m.prop('wallmap', x, 1.0, { solid: false });
const CHAIR_WALL = 4.68; // downstairs the hanging is on the strip of wall between the hearth and the window, behind Bram's chair
const sleepHere = (name) => ({ kind: 'home_bed', name, label: 'Sleep', dz: 1.0, r: 1.3 });
const wardrobeUse = { kind: 'wardrobe', name: 'Wardrobe', label: 'Change outfit', dz: 1.0, r: 1.1 };
const homeDone = (m, tier, extra = {}) => finish(m, ['Ruined Homestead', 'Mended Cottage', 'Timber House', 'Hearth Manor'][tier], { home: true, tier, lampGain: 0.4, ...extra }); // lampGain: the lamps are turned low, so after dark the fire is the light of the room
// The fire for each mended tier: a small fire, a full one, the great hearth. Brighter, further-reaching and
// throwing more embers each time (HOUSE_PLAN.md §3). It is one drawn hearth, the farmhouse one, built bigger each time.
const FIRES = [null,
  { glowI: 0.3, lightI: 1.2, lightR: 10, lightD: 1.25, embers: 0.6, scale: 0.8 },
  { glowI: 0.5, lightI: 1.7, lightR: 13, lightD: 1.2, embers: 1.4, scale: 0.9 },
  { glowI: 0.75, lightI: 2.4, lightR: 17, lightD: 1.15, embers: 2.6, scale: 1 },
];
// The hearth stands against the north wall. Its mantel shelf is a real shelf (world/relief.js): this high and this
// far from the wall at full size, and the keepsakes stand on it.
const HEARTH_Z = 1.3, MANTEL_Y = 1.92;
// With the Warden's Core laid in it the fire burns a deeper gold, a little stronger, at any tier.
const goldFire = (f) => (s) => s?.home?.core === 'hearth' ? { glow: 0xffc040, light: 0xffc85a, glowI: f.glowI + 0.2, lightI: f.lightI * 1.15, emberColor: [0xffe9a0, 0xffc040] } : null;
const TABLE = { kind: 'supper', name: 'Table', label: 'Supper', dz: 1.0 }; // where supper is served (systems/supper.js); `seats` on the map are where the guests sit, [x, z, facing]
// ---- Keepsakes (data/keepsakes.js): each has one fixed spot, the same from tier to tier, and is there once earned.
// Each is drawn (art-src/home_keepsakes1.png to home_keepsakes4.png); `box` is what stands there if its picture is missing. On the mantel
// and the sill they are cards with a soft shadow under them (`rest`); on the wall they hang upright and throw a
// shadow on the plaster (`wall`); the lamp's table is folded like any furniture (world/relief.js).
const keepPiece = (m, id, x, z, opts = {}) => piece(m, KEEPSAKES[id].art, x, z, { box: KEEPSAKES[id].box, solid: false, if: keepIf(id), ...opts });
const keepRead = (id, at = {}) => ({ name: KEEPSAKES[id].name, label: 'Look', lines: (s) => keepLines(s, id), ...at });
// The look-at for a spot that several keepsakes share (the mantel, the wall): nothing is drawn, and it is named
// for what is there. `at` is where you stand, as for any `read`.
const keepLook = (m, spot, x, z, at) => m.prop('spot', x, z, { solid: false, if: (s) => keepsAt(s, spot).length > 0, dyn: (s) => ({ read: spotRead(s, spot, at) }) });
const EMBER = { glow: 0xff3a20, glowI: 0.55, spark: false }; // the rift cinder is still warm: its cracks glow, and breathe a little
// On and around the hearth, the windowsill, and the bay of wall between the chest and the shelf.
function keepsDown(m, tier) {
  const k = FIRES[tier].scale || 1, hx = 3.0, top = MANTEL_Y * k, back = HEARTH_Z; // on the mantel shelf, which grows with the hearth
  const cased = (s) => keepHas(s, 'rift_cinder') && s.home.level >= 3; // the Manor keeps the cinder under glass
  keepPiece(m, 'turnip_jar', hx - 0.7 * k, back, { lift: top, rest: true });
  keepPiece(m, 'whetstone', hx + 0.05 * k, back + 0.04, { lift: top, rest: true });
  keepPiece(m, 'rift_cinder', hx + 0.7 * k, back, { lift: top, rest: true, ...EMBER, if: (s) => keepHas(s, 'rift_cinder') && !cased(s) });
  keepPiece(m, 'pocket_code', hx - 0.35 * k, back + 0.02, { lift: top, rest: true }); // Chapter 2's guests
  keepPiece(m, 'tea_cosy', hx + 0.38 * k, back + 0.02, { lift: top, rest: true });
  keepPiece(m, 'kingdom_coin', hx - 0.53 * k, back + 0.05, { lift: top, rest: true }); // Wren's, on its edge (talk system step 6)
  keepLook(m, 'mantel', hx + 0.75, 1.5, { dz: 0.85, r: 0.7 }); // the right-hand end of the hearth: the middle of it is for cooking
  keepPiece(m, 'fire_irons', tier === 3 ? 1.3 : 1.5, 1.45, { solid: true, read: keepRead('fire_irons', { dz: 0.8, r: 0.7 }) });
  // The window is part of the room. Its sill is a real shelf, 1.22 up (world/relief.js): Lio's moonpetal and
  // Hollis's jug stand on it, with one look-at for whatever is there.
  piece(m, 'windowsill', 5.65, 1.0, { box: [[0.8, 0.85, 0.04, 'water', 0.22, 0.04], [0.95, 0.07, 0.26, 'wood', 0.12, 0.14]], lift: 1.03, shelf: true, solid: false });
  keepPiece(m, 'moonpetal_pot', 5.5, 1.15, { lift: 1.22, rest: true, restD: 0.1 });
  keepPiece(m, 'mended_jug', 5.86, 1.15, { lift: 1.22, rest: true, restD: 0.1 });
  keepLook(m, 'sill', 5.65, 1.0, { dz: 0.7, r: 0.8 });
  // The wall: certificate over the chest, pennant and token beside it, the koi along the top.
  keepPiece(m, 'rank_cert', 6.6, 1.03, { lift: 1.55, wall: true });
  keepPiece(m, 'trial_pennant', 7.35, 1.03, { lift: 1.3, wall: true });
  keepPiece(m, 'gate_token', 7.85, 1.03, { lift: 1.5, wall: true });
  keepPiece(m, 'koi_board', 7.5, 1.03, { lift: 2.15, scale: 0.88, wall: true });
  keepPiece(m, 'house_drawing', 6.68, 1.03, { lift: 2.15, scale: 0.88, wall: true }); // Pell's
  keepLook(m, 'wall', 7.5, 1.0, { dz: 0.75, r: 0.8 });
  if (tier >= 2) keepPiece(m, 'pet_basket', 1.5, 3.45, { read: keepRead('pet_basket', { dz: 0.3, r: 0.6 }) });
  if (tier === 3) {
    piece(m, 'displaycase', 11.0, 5.2, { read: { name: 'Display Case', label: 'Look', dz: 1.0, lines: (s) => cased(s) ? keepLines(s, 'rift_cinder') : CASE_EMPTY } });
    keepPiece(m, 'rift_cinder', 11.0, 5.3, { lift: 0.8, ...EMBER, if: cased });
  }
}
// The shelf: a bookshelf until five finds have been named, and the curio shelf after (Timber House on).
function shelf(m, x) {
  piece(m, 'bookshelf', x, 1.5, { if: (s) => !keepHas(s, 'curio_shelf') });
  keepPiece(m, 'curio_shelf', x, 1.5, { solid: true, read: keepRead('curio_shelf', { dz: 1.0, r: 1.0 }) });
}
// Beside the bed, wherever the bed is: the reading lamp on its table. It gives light.
const bedside = (m, bedX) => keepPiece(m, 'reading_lamp', bedX + 1.05, 2.5, { solid: true, light: 0xffe2a8, lightAt: [-0.12, 0.9, 0.15], lightI: 0.55, lightR: 6, lightD: 1.4, read: keepRead('reading_lamp', { dz: 0.8, r: 0.8 }) });

// The cellar hatch (Chapter 2, CHAPTER2_PLAN.md §6): shut in Chapter 1; in Chapter 2 it waits for the Timber House's
// true frame, and then it is the way down.
function hatchState(s) {
  const told = !!s?.quests?.completed?.includes('q2_word') || !!s?.flags?.seen_cellar; // Tobin has spoken of the cellar: before that it is only a hatch that will not open
  if (told && s.home?.level >= 2) return { use: { kind: 'hatch', name: 'Cellar Hatch', label: 'Go down', dz: 0.2, r: 1.0 } };
  return { read: { name: 'Cellar Hatch', label: 'Look', dz: 0.2, r: 1.0, lines: told ? CH2_TEXT.hatchCottage : HATCH_LINES } };
}
// Bram's lantern on its peg inside the door, while you have it (Chapter 2). It is lit like a lamp after dark.
const hasLantern = (s) => !!s?.inv?.some((i) => i.id === 'bram_lantern');
const lanternPeg = (m, x, z) => piece(m, 'lanternpost', x, z, { box: [[0.1, 1.5, 0.1, 'wood'], [0.3, 0.36, 0.3, 'metal', 1.12, 0.1]], glow: 0xffb050, glowI: 0.6, spark: false, light: 0xffc070, lightAt: [0, 1.3, 0.2], lightI: 0.5, lightR: 6, if: hasLantern, read: { name: "Bram's Lantern", label: 'Look', dz: -0.8, r: 0.9, lines: CH2_TEXT.hook } });
// What every mended tier has along the north wall: the hearth, Bram's chair beside it, and the chest once it is built.
// The hearth is where you cook once the Hearth Kitchen is fitted (game.js `hearth`).
function hearthSide(m, tier) {
  const fire = FIRES[tier];
  piece(m, 'greathearth', 3.0, HEARTH_Z, { glow: 0xff7a30, spark: false, light: 0xff8040, lightAt: [0, 0.8, 0.7], ...fire, dyn: goldFire(fire), use: { kind: 'hearth', name: 'Hearth', dz: 1.4 } }); m.block(2, 1);
  piece(m, 'bramchair', 4.9, 1.75, { read: { name: "Bram's Chair", label: 'Look', dz: 1.1, lines: chairLines } });
  // The cellar hatch, flat in the boards by the west wall: shut, and walked over. Chapter 2 opens it.
  m.prop('rug', 1.5, 4.5, { art: 'cellarhatch', w: 0.95, d: 0.95, sunk: true, solid: false, dyn: hatchState });
  m.entries.from_cellar = [2.6, 4.5, 'right'];
  piece(m, 'chesstable', 5.75, 2.35, { box: [[0.55, 0.62, 0.5, 'wood'], [0.42, 0.05, 0.42, 'plaza', 0.62]], solid: false, if: (s) => !!s?.flags?.chess_taken, read: { name: "Bram's Chessboard", label: 'Look', dz: 0.8, r: 0.8, lines: CH2_TEXT.chessHome } }); // Chapter 2: the board, by his chair
  // The black cat, asleep on the hearthstone on the days she comes, once the core lies in it. Her head is toward the chair.
  piece(m, 'blackcat_sleep', 2.2, 1.95, { solid: false, if: (s) => sootAt(s) === 'fire', read: { name: 'Black Cat', label: 'Look', dz: 0.35, r: 0.8, lines: (s) => catLines(s, 'fire') } });
  piece(m, 'chest', 6.5, 1.5, { if: hasBuilt('chest'), use: { kind: 'chest', name: 'Storage Chest', label: 'Open', dz: 1.0 } });
  keepsDown(m, tier);
}
// The supper table and a stool at each guest's seat. A seat is [x, z, facing]; the stool stands a little nearer the
// room than the guest, so whoever is on it is seen from the waist up. The table is laid (a cloth, bowls, cups and
// a loaf, lying on its top) from when your guests sit down until supper is served or they give up and go.
const laid = (s) => { const p = s?.home?.supper, min = s?.time?.min; return !!p && p.day === s.time.day && !p.served && p.guests.length > 0 && min >= 18 * 60 && min < 21 * 60; }; // as Supper.due()
function supperTable(m, art, x, z, seats, extra = []) {
  piece(m, art, x, z, { use: TABLE }); for (const [bx, bz] of extra) m.block(bx, bz);
  for (const dx of art === 'longtable' ? [-0.68, 0.68] : [0]) piece(m, 'tablelaid', x + dx, z, { lie: true, on: art, solid: false, show: laid });
  seats.forEach(([sx, sz], i) => piece(m, 'stool', sx, sz + 0.07, { variant: i % 2, solid: false }));
  return seats;
}
// A bed against the north wall with its head at x; you wake standing beside it.
function bed(m, x, opts = {}, art = 'bed') {
  piece(m, art, x, 1.6, { box: [1.7, 0.55, 1.0], ...opts }); m.block(x + 0.5, 1); m.block(x - 0.5, 1);
  return [x, 2.7, 'down'];
}

// The ruin: four broken walls open to the sky, so daylight, night and rain all come in. It stands in a margin of
// field wide enough to fill the view; only the old floor and the doorway can be walked on.
function home0() {
  const w = 9, d = 6, M = 5, m = new MapBuilder('home_0', w + 2 + M * 2, d + 3 + M * 2, { t: 'grass', h: 0 }, [M, M]), r = rng(41);
  m.room = { w, d, floor: 'floor_wood' };
  m.rect(1, 1, w, d, { t: 'floor_wood', h: 0 });
  const north = [5, 4, 6, 6, 3, 2, 3, 4, 2, 3, 5], sides = [4, 3, 2, 3, 2, 2]; // what is left of the walls; the tall part is the chimney breast
  north.forEach((h, x) => m.set(x, 0, { t: 'cobble', h }));
  sides.forEach((h, i) => { m.set(0, i + 1, { t: 'cobble', h }); m.set(w + 1, i + 1, { t: 'cobble', h: sides[(i + 2) % 6] }); });
  m.rect(0, d + 1, w + 1, d + 1, { t: 'cobble', h: 1 });
  m.entries.door = door(m, 4, 'homestead', 'home'); m.rect(4, d + 1, 5, d + 1, { t: 'dirt', h: 0 });
  for (const [x, z] of [[1, 5], [1, 6], [2, 6], [8, 6], [9, 5], [9, 6], [6, 3], [7, 3]]) m.set(x, z, { t: 'grass' }); // the field coming up through the boards
  for (const [x, z] of [[5, 4], [5, 5], [4, 6], [5, 6]]) m.set(x, z, { t: 'dirt' });
  m.scatter('grass', -M, -M, w + 1 + M, d + 2 + M, 0.3, r); m.scatter('flower', -M, -M, w + 1 + M, d + 2 + M, 0.04, r);
  for (const [x, z, kind, v] of [[-3, -2, 'oak', 0], [3, -4, 'pine', 1], [8, -3, 'oak', 2], [13, -2, 'pine', 0], [-4, 3, 'pine', 2], [14, 4, 'oak', 1]]) m.tree(x, z, kind, v);
  for (let z = -M; z <= d + 2 + M; z++) for (let x = -M; x <= w + 1 + M; x++) if (!(x >= 1 && x <= w && z >= 1 && z <= d) && !((x === 4 || x === 5) && z === d + 1)) m.block(x, z);
  piece(m, 'coldgrate', 3.0, HEARTH_Z, { read: { name: 'Cold Grate', label: 'Look', dz: 1.4, lines: ['A hearth with no fire in it. Ten winters of leaves have blown into the grate and stayed.'] } }); m.block(2, 1);
  piece(m, 'bramchair', 4.9, 1.75, { tint: 0xb0b0b8, read: { name: 'Worn Armchair', label: 'Look', dz: 1.1, lines: chairLines } });
  piece(m, 'bedroll', 8.4, 1.8, { box: [1.5, 0.2, 0.7, 'cloth_blue'], use: sleepHere('Bedroll') }); m.entries.bed = [8.4, 2.8, 'down'];
  // What came down with the roof: a beam propped over the chair, which it missed, and the rubble of the wall.
  piece(m, 'fallenbeam', 5.35, 1.42, { solid: false, shade: false });
  piece(m, 'rubble', 6.6, 1.65); piece(m, 'rubble', 1.6, 3.6); piece(m, 'bush', 9.4, 4.5);
  return homeDone(m, 0, { indoor: false });
}
// The cottage: one room. Hearth, chair, chest, bed, table.
function home1() {
  const m = homeRoom('home_1', 9, 6);
  m.entries.door = door(m, 4, 'homestead', 'home'); lanternPeg(m, 3.3, 6.3);
  rug(m, 6.5, 4.6, 3.6, 2.1); hanging(m, CHAIR_WALL);
  hearthSide(m, 1); wallMap(m, 7.1);
  m.entries.bed = bed(m, 8.5, { use: sleepHere('Bed') }); bedside(m, 8.5);
  const seats = supperTable(m, 'suppertable', 6.5, 4.5, [[5.5, 4.5, 'right'], [7.5, 4.5, 'left']]);
  m.prop('lamp', 1.5, 6.5); m.prop('lamp', 9.5, 6.5);
  return homeDone(m, 1, { seats });
}
// The Timber House: a wider room below and a loft above, where the bed goes.
function home2() {
  const m = homeRoom('home_2', 11, 7);
  m.entries.door = door(m, 5, 'homestead', 'home'); lanternPeg(m, 4.3, 7.3);
  rug(m, 6.5, 4.5, 4.2, 2.4); hanging(m, CHAIR_WALL);
  m.entries.from_up = flight(m, 10, 2, 'up', 'home_2_up', 'from_down');
  hearthSide(m, 2); wallMap(m, 7.1);
  shelf(m, 9.0);
  const seats = supperTable(m, 'suppertable', 6.5, 4.5, [[5.5, 4.5, 'right'], [7.5, 4.5, 'left'], [6.5, 3.5, 'down']]);
  m.prop('lamp', 1.5, 7.5); m.prop('lamp', 11.5, 7.5);
  return homeDone(m, 2, { seats });
}
function home2up() {
  const m = homeRoom('home_2_up', 8, 5);
  rug(m, 6.6, 3.5, 2.7, 1.55); hanging(m, 7.5);
  m.entries.from_down = flight(m, 1, 2, 'down', 'home_2', 'from_up');
  m.entries.bed = bed(m, 7.5, { use: sleepHere('Bed') }); bedside(m, 7.5);
  piece(m, 'wardrobe', 5.4, 1.25, { use: wardrobeUse }); piece(m, 'washstand', 4.2, 1.3);
  m.prop('lamp', 8.5, 5.5);
  return homeDone(m, 2);
}
// The Manor: a great room with a long table, and two bedrooms upstairs. The second is made up for a guest.
function home3() {
  const m = homeRoom('home_3', 13, 8);
  rug(m, 7.5, 5.3, 5.5, 3.15); hanging(m, CHAIR_WALL);
  m.entries.door = door(m, 6, 'homestead', 'home'); lanternPeg(m, 5.3, 8.3);
  m.entries.from_up = flight(m, 12, 2, 'up', 'home_3_up', 'from_down');
  hearthSide(m, 3); wallMap(m, 7.1);
  piece(m, 'bookshelf', 9.0, 1.5); shelf(m, 10.4);
  const seats = supperTable(m, 'longtable', 7.5, 5.5, [[5.6, 5.5, 'right'], [9.4, 5.5, 'left'], [6.9, 4.6, 'down'], [8.1, 4.6, 'down']], [[6, 5], [8, 5]]);
  m.prop('lamp', 1.5, 8.5); m.prop('lamp', 13.5, 8.5);
  return homeDone(m, 3, { seats });
}
function home3up() {
  const m = homeRoom('home_3_up', 11, 6);
  rug(m, 10.0, 4.3, 3.6, 2.1); hanging(m, 10.5);
  m.entries.from_down = flight(m, 1, 2, 'down', 'home_3', 'from_up');
  m.entries.bed = bed(m, 10.5, { use: sleepHere('Bed') }); bedside(m, 10.5);
  bed(m, 6.0, { read: { name: 'Guest Bed', label: 'Look', dz: 1.0, lines: ['A bed made up for a guest, the blanket turned down. Nobody has slept in it yet.'] } }, 'guestbed');
  piece(m, 'wardrobe', 8.2, 1.25, { use: wardrobeUse }); piece(m, 'washstand', 4.4, 1.3);
  m.prop('lamp', 11.5, 6.5);
  return homeDone(m, 3);
}

// ---------------------------------------------------------------- Chapter 2 (CHAPTER2_PLAN.md §6, §8)
// The cellar under the house: down the ladder by the west wall. The foot of the hearth on the old watch-fire's
// stones, the lantern in its niche, the post with the keepers' names, Bram's shelves and trunk, and the chessboard.
// Lit by nothing until the lantern is (time.js `lightAs`).
function cellar() {
  const m = room('cellar', 6, 5, { floor: 'cobble', wall: 'wall_stone' });
  m.entries.ladder = [1.6, 2.9, 'down'];
  piece(m, 'cellarladder', 1.5, 1.75, { box: [[0.12, 2.8, 0.12, 'wood', 0, 0], [0.7, 0.08, 0.1, 'wood', 0.5], [0.7, 0.08, 0.1, 'wood', 1.1], [0.7, 0.08, 0.1, 'wood', 1.7], [0.7, 0.08, 0.1, 'wood', 2.3]], solid: false, use: { kind: 'ladder', ...CH2_TEXT.ladder, dz: 0.8, r: 1.0 } }); // off the wall: a tall card leans back into it
  piece(m, 'hearthfoot', 3.3, 1.6, { box: [[1.7, 0.55, 0.9, 'stone_dark'], [0.9, 2.7, 0.6, 'stone', 0.55]], read: { name: 'Foot of the Hearth', label: 'Look', dz: 1.1, lines: CH2_TEXT.hearthFoot } }); m.block(2, 1); m.block(4, 1);
  piece(m, 'keeperlantern', 4.85, 1.03, { box: [0.3, 0.42, 0.25, 'metal'], lift: 1.15, wall: true, solid: false, if: (s) => !s?.flags?.lantern_lifted, use: { kind: 'lantern', name: 'Old Lantern', label: 'Lift down', dz: 1.0, r: 1.1 } });
  piece(m, 'candle', 4.85, 1.03, { box: [0.08, 0.18, 0.08, 'wall_in'], lift: 1.15, wall: true, solid: false, glow: 0xffc070, spark: false, light: 0xffc070, lightAt: [0, 1.4, 0.3], lightI: 0.6, lightR: 7, if: (s) => !!s?.flags?.lantern_lifted, read: { name: 'Niche', label: 'Look', lines: CH2_TEXT.niche, dz: 1.0 } });
  piece(m, 'cellarshelf', 6.1, 1.4, { box: [1.0, 1.9, 0.45, 'wood'], read: { name: "Bram's Shelves", label: 'Look', dz: 1.0, lines: CH2_TEXT.shelves } });
  piece(m, 'cellarpost', 3.6, 3.4, { box: [0.32, 3.0, 0.32, 'timber'], read: { name: 'Post with Names', label: 'Read', dz: 0.8, r: 1.0, lines: CH2_TEXT.post } });
  piece(m, 'trunk', 6.0, 4.6, { box: [0.95, 0.6, 0.6, 'barrel'], read: { name: 'Trunk', label: 'Open', dz: -0.9, dx: -0.4, r: 1.0, lines: CH2_TEXT.trunk } });
  piece(m, 'chessbox', 4.9, 4.7, { box: [[0.6, 0.55, 0.6, 'crate'], [0.48, 0.1, 0.38, 'wood', 0.55]], if: (s) => !s?.flags?.chess_taken, use: { kind: 'chess', name: 'Chessboard', label: 'Take', dz: -0.9, r: 1.0 } });
  return finish(m, 'The Cellar', { lightAs: 'cellar' });
}
// Bram's house the night he went, for his last night (systems/story2.js): the cottage's own floor plan, dressed as he
// had it. Never walked: only seen while the lantern's record plays. `show` props follow the scene (Stage.flags).
function pastCottage() {
  const m = room('past_cottage', 9, 6);
  m.rect(4, 7, 5, 7, { t: 'floor_wood', h: 0 }); // the doorway, with no way out of it: it is a memory
  m.entries.stage = [4.8, 3.9, 'up'];
  const on = (k) => () => !!G.stage?.flags[k], off = (k) => () => !G.stage?.flags[k]; // G.stage is systems/stage.js
  piece(m, 'greathearth', 3.0, HEARTH_Z, { glow: 0xff7a30, glowI: 0.5, spark: false, embers: 1.2, scale: 0.8, show: off('fireDown') }); m.block(2, 1);
  piece(m, 'coldgrate', 3.0, HEARTH_Z, { show: on('fireDown') });
  m.prop('light', 3.0, 2.1, { color: 0xff8040, i: 2.6, reach: 11, lift: 1.0, solid: false, show: off('fireDown') });
  piece(m, 'bramchair', 4.9, 1.75);
  piece(m, 'blackcat_sleep', 5.25, 1.9, { lift: 0.5, rest: true, solid: false, show: off('catGone') });
  piece(m, 'windowsill', 5.65, 1.0, { box: [[0.8, 0.85, 0.04, 'water', 0.22, 0.04], [0.95, 0.07, 0.26, 'wood', 0.12, 0.14]], lift: 1.03, shelf: true, solid: false });
  m.prop('light', 5.65, 1.4, { color: 0xa050ff, i: 3.2, reach: 7, lift: 1.6, solid: false, show: on('violet') });
  m.prop('light', 4.5, 6.6, { color: 0x8aa8e0, i: 1.4, reach: 6, lift: 1.4, solid: false, show: on('doorOpen') });
  piece(m, 'suppertable', 6.5, 4.5); piece(m, 'chesstable', 5.75, 2.35, { box: [[0.55, 0.62, 0.5, 'wood'], [0.42, 0.05, 0.42, 'plaza', 0.62]], solid: false, show: off('chessGone') }); // his game with Tobin, by his chair, until he boxes it and takes it down
  piece(m, 'stool', 5.5, 4.57, { solid: false }); piece(m, 'stool', 7.5, 4.57, { variant: 1, solid: false });
  m.prop('rug', 1.5, 4.5, { art: 'cellarhatch', w: 0.95, d: 0.95, sunk: true, solid: false });
  bed(m, 8.5);
  return finish(m, "Bram's House, Ten Years Ago", { lightAs: 'night', stage: 'cellar' });
}
// The Combat Academy (Calloway's from Chapter 2): one room, the roll of the trials and the Commander's desk.
function academy() {
  const m = room('academy', 12, 7, { floor: 'floor_wood', wall: 'wall_stone' });
  m.rect(6, 4, 7, 7, { t: 'carpet' });
  m.entries.door = door(m, 6, 'town', 'academy_door');
  piece(m, 'studydesk', 9.6, 2.9, { read: { name: "Commander's Desk", label: 'Look', dz: 1.1, lines: ['A desk squared to the wall, with nothing on it but a blotter, a letter knife and a stack of letters in a girl\'s hand, tied with string.', 'The top one begins "Dear Mother, the Spire is fine." The Commander has underlined "fine" in pencil, twice.'] } });
  piece(m, 'gateboard', 3.4, 1.4, { read: { name: 'Roll of the Trials', label: 'Read', dz: 1.0, lines: (s) => [`The roll of the trials, chalked fresh. Your name is on it, with ${s.trials?.best || 0} of the five cleared.`, "Under it, in the Commander's hand: LYLE, P. — 0. See me."] } });
  m.prop('rack', 1.8, 1.6); m.prop('rack', 5.4, 1.6); m.prop('target', 11.8, 4.6);
  m.prop('wallbanner', 6.5, 1.04, { solid: false }); m.prop('bench', 3.0, 5.8, { solid: false }); m.prop('bench', 10.0, 5.8, { solid: false });
  m.prop('lamp', 1.5, 6.6); m.prop('lamp', 12.5, 6.6);
  return finish(m, 'Combat Academy');
}
// The Auction House (Gaunt's from Chapter 2): one hall. His desk, the block, and lots under cloths.
function auction() {
  const m = room('auction', 12, 8);
  m.rect(6, 4, 7, 8, { t: 'carpet' }); m.rect(3, 3, 10, 4, { t: 'carpet' });
  m.entries.door = door(m, 6, 'town', 'auction_door');
  piece(m, 'counter', 9.6, 3.0, { use: { kind: 'trade', shop: 'auction', name: "Gaunt's Desk", label: 'Sell', dz: 1.0, r: 1.5 } }); m.block(9, 3); m.block(10, 3);
  piece(m, 'lectern', 6.5, 2.4, { read: { name: 'The Block', label: 'Look', dz: 1.1, lines: ['The auctioneer\'s block, new, the varnish still tacky. A gavel lies across it like a sleeping dog.', 'There is a brass plate on the front: THE GILDED COMPACT. EVERYTHING HAS A PRICE.'] } });
  for (const [x, z] of [[2.4, 2.0], [3.8, 2.0], [2.6, 6.4], [11.0, 6.2]]) piece(m, 'covered', x, z, { box: [0.9, 0.9, 0.7, 'cloth_red'], read: { name: 'Covered Lot', label: 'Look', dz: 0.9, lines: ['Something under a cloth, with a lot number pinned to it. You lift a corner.', 'A tag in a tidy hand: RESERVED FOR A FRIEND. Nothing else.'] } });
  m.prop('wallbanner', 4.6, 1.04, { solid: false, cloth: 'cloth_red' }); m.prop('wallbanner', 8.4, 1.04, { solid: false, cloth: 'cloth_red' });
  m.prop('lamp', 1.5, 7.6); m.prop('lamp', 12.5, 7.6); m.prop('urn', 5.3, 8.4); m.prop('urn', 8.7, 8.4);
  return finish(m, 'Auction House');
}
// The Enchanter's Tower (Thessaly's; open once Chapter 2 is over): one round room, books, a teapot and chalk.
function tower() {
  const m = room('tower', 9, 7, { floor: 'floor_wood', wall: 'wall_stone' });
  m.ellipse(5, 4.5, 2.6, 2.0, { t: 'plaza' });
  m.entries.door = door(m, 4, 'town', 'tower_door');
  for (const x of [1.8, 3.2, 6.8, 8.2]) piece(m, 'bookshelf', x, 1.5);
  piece(m, 'studydesk', 5.0, 2.6, { read: { name: 'Teapot', label: 'Look', dz: 1.1, lines: ['A brown teapot under a knitted cosy, on a desk buried in paper. The tea in it is stewed black. It is still warm.', 'A note under it, in a sharp hand: LESSON ONE. WARD. WHEN THERE IS SOMEBODY TO WARD.'] } });
  m.prop('chalk', 5.0, 4.6, { r: 1.2, solid: false, read: { name: 'Chalk Circle', label: 'Look', dz: 0, r: 1.2, lines: ['A circle chalked on the boards, with marks round it you cannot read. Somebody has scuffed one side of it out with a boot, on purpose.'] } });
  piece(m, 'armchair', 8.6, 4.6); m.prop('lamp', 1.5, 7.5); m.prop('lamp', 9.5, 7.5);
  return finish(m, "Enchanter's Tower");
}

export const INTERIORS = { library, gate_chamber: gateChamber, tavern, bureau_1f: bureau1f, bureau_b1: bureauB1, bureau_2f: bureau2f, bureau_3f: bureau3f, appraisal,
  ...Object.fromEntries(HOUSEHOLDS.map(({ owner }) => [visitMap(owner), () => residence(owner)])),
  home_0: home0, home_1: home1, home_2: home2, home_2_up: home2up, home_3: home3, home_3_up: home3up,
  cellar, past_cottage: pastCottage, academy, auction, tower };

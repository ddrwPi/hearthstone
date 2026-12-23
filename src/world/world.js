// Builds a playable diorama from a map definition and answers spatial queries (height, collision, interactables).
import * as THREE from 'three';
import { G } from '../core/state.js';
import { getMap, OCCLUDE_K, POST_PROPS } from './maps.js';
import { stairRamp, stepRule } from './steps.js';
import { tileRoute } from './routes.js';
import { buildBanks, bordersWater } from './banks.js';
import { pathMaterial } from './paths.js';
import { SHOPS } from '../data/items.js';
import { RANKS, RANK_COLORS } from '../systems/stats.js';
import { GATE_TIERS } from '../data/gates.js';
import { VISIT_ROOMS } from '../data/visitRooms.js';
import { styleOf } from '../data/rooms.js';
import { Gates } from '../systems/gates.js';
import { Land } from '../systems/land.js';
import { PRIVATE } from '../systems/whereabouts.js';
import { residenceDoor } from '../systems/doorsteps.js';
import { Time } from '../systems/time.js';
let SMOKE_TEX = null, SMOKE_GEO = null;
import { GeoBuilder, surfaceMat, patchMaterial, LEVEL, SPRITE_PPU, SPRITE_TILT, SHARED } from './geo.js';
import { wildflowerBatch } from './flowers.js';
import { hasWestPlaza } from './westPlaza.js';
import { buildMillCave, addCaveLanding } from './millCave.js';
import { addWildernessTerrain } from './wilderness.js';
import { buildHomeInterior } from './homeInterior.js';
import { Foliage } from './foliage.js';
import { GroundCoverIndex } from './groundcover.js';
import { buildBuilding, getWindowMat, setRoofSheen } from './buildings.js';
import { buildProp, getLanternMat } from './props.js';
import { Particles } from './particles.js';
import { Vfx } from './vfx.js';
import { tex } from '../art/textures.js';
import { FLORA_SHEETS } from '../art/flora_sheets.js';
import { rng, spriteTexture } from '../art/pixel.js';
import { treeSprite, bushSprite, floraVariants, flowerSprite, grassSprite, reedSprite, rockSprite, moonpetalSprite, stumpSprite } from '../art/sprites.js';

// Real lights in a place: a small room's three, or eight. Every lit shader is built for one number of lights, so
// with only these two sizes (and the two in vfx.js) a new place reuses the shaders of the last one.
const LAMP_POOL = 8, ROOM_POOL = 3;
const WATER_Y = -0.2;
// A ford is level with the path for movement, but its riverbed continues below the water.
const terrainLevel = (tile) => tile.t === 'shallows' ? -1 : tile.h;
const EMBER = [0xffb050, 0xff7028]; // a wood fire's sparks; a hearth can name its own pair
const TOP = { home_wall: 'wall_top', floor_wood: 'floor_wood', carpet: 'carpet', wall: 'wall_top', wall_stone: 'wall_top', dark: 'dark', grass: 'grass', path: 'path', cobble: 'cobble', plaza: 'plaza', stairs: 'stairs', wood: 'wood', farmland: 'farmland', dirt: 'dirt', chaos: 'chaos', riftfloor: 'rift_floor', sand: 'sand' };
const SIDE = { home_floor: 'wood', floor_wood: 'wood', carpet: 'wood', wall: 'wall_in', wall_stone: 'stone', dark: 'dark', grass: 'cliff', path: 'cliff', dirt: 'cliff', farmland: 'cliff', cobble: 'stone', plaza: 'stone', stairs: 'stone', wood: 'wood', chaos: 'stone_dark', riftfloor: 'stone_dark', sand: 'cliff' };
// The house's own floor and wall (`home_floor`, `home_wall`) take their textures from the room style in use
// (data/rooms.js); every other tile type has one fixed texture.
const topKey = (t) => t === 'home_floor' ? styleOf(G.save).floor : TOP[t] || 'grass';
const sideKey = (t) => t === 'home_wall' ? styleOf(G.save).wall : SIDE[t] || 'cliff';
const FLOWER_COLORS = ['#f0c040', '#e85a7a', '#a070e0', '#f4f0e0'];

// A broad, worn top, sloping shoulders and a darker wet base. Batch all the stones with the terrain.
function riverStone(gb, edges, x, z, rx, rz) {
  const r = rng(Math.round(x * 100) * 10000 + Math.round(z * 100));
  const n = rx > 0.25 ? 12 : 8, turn = (r() - 0.5) * 1.4, cos = Math.cos(turn), sin = Math.sin(turn);
  const rise = Math.min(0.2, rx * 0.55) * (rx < 0.25 ? 0.45 + r() * 0.45 : 0.85 + r() * 0.15), top = WATER_Y + rise;
  const tint = 0.78 + r() * 0.44, base = [], shoulder = [], crown = [];
  for (let i = 0; i < n; i++) {
    const a = -(i + r() * 0.35) * 2 * Math.PI / n, radius = 0.81 + r() * 0.2;
    const u = Math.cos(a) * radius * rx, v = Math.sin(a) * radius * rz;
    const point = (scale, y) => [x + (cos * u - sin * v) * scale, y, z + (sin * u + cos * v) * scale];
    base.push(point(1.08, -LEVEL));
    shoulder.push(point(1, WATER_Y + rise * (0.27 + r() * 0.26)));
    crown.push(point(0.63 + r() * 0.2, top - rise * r() * 0.12));
  }
  const face = (a, b, c, d, normal, lo, hi) => {
    const uv = [a, b, c, d].map(([px, py, pz]) => [px / 2, (py - pz) / 2]);
    gb.quad('riverstone', a, b, c, d, normal, uv, [lo * tint, lo * tint, hi * tint, hi * tint]);
  };
  // A thin wash of darker water and broken glints where the current meets the rock.
  const atWater = (p, scale) => [x + (p[0] - x) * scale, WATER_Y + 0.003, z + (p[2] - z) * scale];
  const offset = r(), repeats = rx > 0.25 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = shoulder[i], b = shoulder[j];
    const dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz);
    face(base[i], base[j], b, a, [-dz / len, 0, dx / len], 0.22, 0.54);
    face(a, b, crown[j], crown[i], [-0.8 * dz / len, 0.6, 0.8 * dx / len], 0.6, 1.08);
    if (i % 2 === 0) face([x, top, z], crown[i], crown[j], crown[(i + 2) % n], [0, 1, 0], 1.08, 1);
    const u = offset + repeats * i / n, v = u + repeats / n;
    edges.quad('ripple', atWater(a, 1.24), atWater(b, 1.24), atWater(b, 0.98), atWater(a, 0.98),
      [0, 1, 0], [[u, 0], [v, 0], [v, 1], [u, 1]]);
  }
  return { x, z, rx, rz, cos, sin, rise };
}

// Ledge cues, drawn as thin strips on top of the terrain so a change of level reads even when its cliff face
// points away from the camera: the 'rim_*' strips are a dark outline plus a lit lip along the top of every drop
// (tinted for grass, stone or rift floor), 'shade' a contact shadow at the foot of every rise. Row 0 of each
// texture lies on the edge itself.
let edgeMats = null;
function edgeMaterials() {
  if (edgeMats) return edgeMats;
  const make = (rows, px) => {
    const c = document.createElement('canvas'); c.width = 32; c.height = rows; const g = c.getContext('2d'), id = g.createImageData(32, rows);
    for (let i = 0; i < rows; i++) for (let x = 0; x < 32; x++) id.data.set(px(x, i), ((rows - 1 - i) * 32 + x) * 4);
    g.putImageData(id, 0, 0);
    const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  };
  const r = rng(404), lip = Array.from({ length: 32 }, () => 3 + Math.floor(r() * 4)), nick = Array.from({ length: 32 }, () => r() < 0.3);
  edgeMats = {
    wash: make(8, (x, i) => {
      if (i < 2) return [13, 41, 43, 105 - i * 24];
      if ((x < 4 || (x > 16 && x < 23)) && i === (x < 4 ? 3 : 4)) return [157, 214, 211, 94];
      return [69, 155, 160, (8 - i) * 8];
    }),
    ripple: make(6, (x, i) => {
      if (i < 2) return [11, 40, 54, 84];
      const crest = x < 7 || (x >= 12 && x < 15) || (x >= 21 && x < 26);
      if (crest && i === (x < 12 ? 3 : 2)) return [176, 225, 229, 120];
      return [78, 151, 175, (6 - i) * 8];
    }),
    ...Object.fromEntries(Object.entries({ rim_grass: [226, 246, 150], rim_stone: [255, 248, 222], rim_rift: [226, 176, 255] }).map(([k, c]) => // lip colour by ground
      [k, make(10, (x, i) => i === 0 || (i === 1 && !nick[x]) ? [18, 22, 16, 175] : i < 2 + lip[x] ? [...c, i < lip[x] ? 135 : 85] : [0, 0, 0, 0])])),
    // A course of kerb setts, laid where plaza paving meets other ground so its stepped outline reads as built.
    kerb: make(7, (x, i) => { const k = x % 16, stone = [[150, 138, 122], [132, 124, 112], [164, 150, 130]][Math.floor(x / 16 + (x > 15 ? 1 : 0)) % 3]; return i === 0 || i === 6 || k === 0 ? [52, 46, 40, 255] : [...stone.map((c) => c + (i === 1 || k === 1 ? 26 : i === 5 || k === 15 ? -22 : 0)), 255]; }),
    shade: make(16, (x, i) => { const a = i < 3 ? 150 : i < 6 ? 115 : i < 9 ? 80 : i < 12 ? 48 : i < 14 ? 22 : 0; return [8, 12, 22, (i >= 6 && (x + i) % 2 && i % 3 === 0) ? a * 0.6 : a]; }),
  };
  return edgeMats;
}

export const RESOURCE_DEFS = {
  stump: { label: 'Chop', sprite: (v) => stumpSprite(v), drops: () => ({ wood: 2 + (Math.random() < 0.5 ? 1 : 0) }), skill: 'foraging', sfx: 'chop', rp: 2 },
  rock: { label: 'Mine', sprite: (v) => rockSprite('rock', v), drops: () => ({ stone: 1 + (Math.random() < 0.6 ? 1 : 0), ...(Math.random() < 0.2 ? { iron_ore: 1 } : {}) }), skill: 'foraging', sfx: 'mine', rp: 2 },
  ore: { label: 'Mine', sprite: (v) => rockSprite('ore', v), drops: () => ({ iron_ore: 1 + (Math.random() < 0.5 ? 1 : 0), stone: 1 }), skill: 'foraging', sfx: 'mine', rp: 3 },
  herb: { label: 'Pick', sprite: (v) => bushSprite('herb', v), drops: () => ({ herb: 1 + (Math.random() < 0.4 ? 1 : 0) }), skill: 'foraging', sfx: 'pickup', rp: 1 },
  berry: { label: 'Pick', sprite: (v) => bushSprite('berry', v), drops: () => ({ berry: 2 + (Math.random() < 0.4 ? 1 : 0) }), skill: 'foraging', sfx: 'pickup', rp: 1 },
  moonpetal: { label: 'Pick', sprite: () => moonpetalSprite(), drops: () => ({ moonpetal: 1 }), skill: 'foraging', sfx: 'pickup', rp: 1, night: true },
  crystalnode: { label: 'Mine', sprite: (v) => rockSprite('crystal', v), drops: () => ({ chaos_shard: 1 + (Math.random() < 0.4 ? 1 : 0) }), skill: 'foraging', sfx: 'mine', rp: 4 },
};

export class World {
  constructor(mapId) {
    this.id = mapId; this.def = getMap(mapId);
    this.group = new THREE.Group(); G.engine.scene.add(this.group);
    this.lamps = []; this.anims = []; this.waterTex = []; this.shafts = []; this.emitters = []; this.lightCount = 0; this.glows = [];
    this.interactables = []; this.doors = new Set(); this.resources = []; this.extraBlocks = new Set(); this.posts = new Map(); this.coldSpots = [];
    this.particles = new Particles(this.group); this.vfx = new Vfx(this.group);
    this.heal(); this.prepStairs(); this.buildTerrain(); this.buildDecor(); this.buildBuildings(); this.buildProps(); this.buildResources();
    if (!this.def.indoor) { // Bram's lantern, when it is raised after dark: a pooled lamp that walks with you (systems/land.js)
      const l = new THREE.PointLight(0xffc878, 0, 8, 1.6); Object.assign(l.userData, { power: 0.55, reach: 8, on: () => !!G.lantern, follow: (v) => { const p = G.player?.pos; if (p && G.lantern) v.set(p.x + 0.3, p.y + 1.2, p.z + 0.2); } });
      this.group.add(l); this.lamps.push(l);
    }
    // The camera keeps to the base bounds until a district has been opened, then may follow you into it.
    const b = { ...this.def.bounds };
    for (const [id, dd] of Object.entries(this.def.districts || {})) if (this.districtOpen(id)) { b.minX = Math.min(b.minX, dd.bounds.minX); b.maxX = Math.max(b.maxX, dd.bounds.maxX); b.minZ = Math.min(b.minZ, dd.bounds.minZ); b.maxZ = Math.max(b.maxZ, dd.bounds.maxZ); }
    G.engine.bounds = b;
    this.night = -1;
  }

  // ---------------- Queries ----------------
  // A district opens when its town project is paid for, or, if it names a rank, when you hold that rank.
  // `shut` closes one whatever was paid (by order, in Chapter 2); `flag` opens one when the story sets that flag.
  districtOpen(id) { const dd = this.def.districts?.[id]; if (dd?.shut?.(G.save)) return false; if (dd?.flag) return !!G.save?.flags?.[dd.flag]; return dd?.rank ? RANKS.indexOf(G.save?.rank) >= RANKS.indexOf(dd.rank) : !!G.save?.town?.[id]; }
  // Inside one of the cold spots in the plaza (Chapter 2)?
  coldAt(x, z) { for (const [cx, cz, r] of this.coldSpots) if ((x - cx) ** 2 + (z - cz) ** 2 < r * r) return true; return false; }
  // Shows whatever a map kept back (`hidden` props): the chest and way out of a cleared gate.
  revealHidden() { for (const h of this.hidden || []) { h.obj.visible = true; this.interactables.push(...h.its); } this.hidden = []; }
  tile(x, z) { const { w, d, tiles } = this.def; x = Math.floor(x); z = Math.floor(z); return (x < 0 || z < 0 || x >= w || z >= d) ? null : tiles[z * w + x]; }
  heightAt(x, z) {
    const t = this.tile(x, z); if (!t || t.t === 'void') return 0;
    if (t.t === 'shallows') {
      // Feet follow the tops and settle to water level in the gaps. The whole ford stays passable.
      let y = WATER_Y;
      for (const s of this.steppingStones) {
        const dx = x - s.x, dz = z - s.z;
        const u = (dx * s.cos + dz * s.sin) / s.rx, v = (dz * s.cos - dx * s.sin) / s.rz;
        y = Math.max(y, WATER_Y + s.rise * THREE.MathUtils.smoothstep(1.44 - u * u - v * v, 0, 1));
      }
      return y;
    }
    if (t.t !== 'water' && !t.ramp) return t.h * LEVEL; // only water is clamped (you wade, you do not sink); a stair well goes below the floor
    if (t.ramp) { // stairs: stand on the tread under your feet
      const r = t.ramp, fx = x - Math.floor(x), fz = z - Math.floor(z), f = r.dx ? (r.dx > 0 ? fx : 1 - fx) : (r.dz > 0 ? fz : 1 - fz);
      return (r.lo + (r.hi - r.lo) * (Math.min(r.n - 1, Math.floor(f * r.n)) + 1) / (r.n + 1)) * LEVEL;
    }
    return Math.max(t.h * LEVEL, WATER_Y);
  }
  isWater(x, z) { const t = this.tile(x, z); return !!t && t.t === 'water'; }
  // The approach extends past the spots where people stand outside, including under the awning in rain.
  doorAt(x, z) {
    for (const door of this.doors) if (Math.abs(x - door.x) <= door.r && z >= door.z - 0.5 && z <= door.z + 1.9) return door;
    return null;
  }
  inDoorway(x, z) {
    const inside = this.def.entries.door; // the two-tile gap leading back to town (interiors.js)
    return inside ? Math.abs(x - inside[0]) <= 1 && Math.abs(z - inside[1]) <= 1.6 : !!this.doorAt(x, z);
  }
  blocked(x, z) { const t = this.tile(x, z), k = `${Math.floor(x)},${Math.floor(z)}`; return !t || t.block || t.t === 'water' || t.t === 'void' || this.extraBlocks.has(k) || this.posts.has(k); }
  // Height rule between the tile under an actor's centre (ax,az) and a tile its body touches (bx,bz). Level ground
  // connects freely. A flight of stairs joins the ground only at its two ends, the low ground below its first
  // tread and the high ground above its last; its sides are closed, so nobody slips off into the gap beside it.
  canStep(ax, az, bx, bz) { return stepRule(this.tile(ax, az), this.tile(bx, bz), Math.floor(bx) - Math.floor(ax), Math.floor(bz) - Math.floor(az)); } // the rule itself is in steps.js, shared with the map check
  passable(x, z, fx, fz) { return !this.blocked(x, z) && this.canStep(fx, fz, x, z); }
  // Solid to a body: as `blocked`, but a tile that holds only a thin post (a street lamp) is open ground, and the
  // post itself is what stops you (`move`). `blocked` still counts the whole tile, for planning routes and placing things.
  wall(x, z) { const t = this.tile(x, z), k = `${Math.floor(x)},${Math.floor(z)}`; return !t || t.t === 'water' || t.t === 'void' || this.extraBlocks.has(k) || (!!t.block && !this.posts.has(k)); }
  // Stands a post at (x, z), solid for h either side. If something else already fills the tile, the tile is simply solid.
  post(x, z, h) {
    const t = this.tile(x, z), k = `${Math.floor(x)},${Math.floor(z)}`; if (!t) return;
    if (!this.posts.has(k) && !t.post && this.blocked(x, z)) { this.extraBlocks.add(k); return; }
    if (!this.posts.has(k)) this.posts.set(k, []);
    const l = this.posts.get(k); if (!l.some((p) => p.x === x && p.z === z)) l.push({ x, z, h }); // the homestead stands its lanterns again each time it is rebuilt
  }
  hitsPost(x, z, r) {
    if (!this.posts.size) return false;
    const tx = Math.floor(x), tz = Math.floor(z);
    for (let j = tz - 1; j <= tz + 1; j++) for (let i = tx - 1; i <= tx + 1; i++) { const l = this.posts.get(`${i},${j}`); if (l) for (const p of l) if (Math.abs(x - p.x) < r + p.h && Math.abs(z - p.z) < r + p.h) return true; }
    return false;
  }
  fitsAt(x, z, r) {
    const pass = (cx, cz) => !this.wall(cx, cz) && this.canStep(x, z, cx, cz);
    return pass(x - r, z - r) && pass(x + r, z - r) && pass(x - r, z + r) && pass(x + r, z + r) && !this.hitsPost(x, z, r);
  }
  // An old save may now overlap a wall or a lamp. In town the nearest empty tile can be in a fenced garden
  // or beyond a locked gate, so only relocate onto ground connected to the plaza.
  restorePosition(pos, radius) {
    const [x, z] = pos;
    const anchor = this.id === 'town' ? this.def.waypoints.plaza_n : this.id === 'homestead' ? this.def.entries.home
      : this.id === 'tavern' || this.id === 'mill_cave' ? this.def.entries.door : null;
    const safe = (tx, tz) => this.fitsAt(tx, tz, radius) && !this.tile(tx, tz).shut &&
      !this.def.exits.some(e => tx >= e.x0 && tx <= e.x1 && tz >= e.z0 && tz <= e.z1) &&
      tileRoute(this, tx, tz, anchor[0], anchor[1]);
    if (anchor ? safe(x, z) : !this.wall(x, z)) return pos;
    for (let r = 0; r <= 10; r++) {
      let best = null, distance = Infinity;
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r || dx * dx + dz * dz >= distance) continue;
        const tx = Math.floor(x) + dx + 0.5, tz = Math.floor(z) + dz + 0.5;
        if (this.blocked(tx, tz)) continue;
        if (anchor && !safe(tx, tz)) continue;
        best = [tx, tz]; distance = dx * dx + dz * dz;
      }
      if (best) return best;
    }
    return anchor ? anchor.slice(0, 2) : pos;
  }
  // Moves a circle of radius r from (px,pz) by (dx,dz) with axis-separated sliding. Returns new [x,z].
  move(px, pz, dx, dz, r = 0.3) {
    const strict = (x, z) => this.canStep(px, pz, x, z) && this.fitsAt(x, z, r);
    // Already somewhere the rule forbids (an old save, a teleport, a spawn)? Then only solid tiles stop you, so you can walk out.
    const loose = (x, z) => !this.wall(x - r, z - r) && !this.wall(x + r, z - r) && !this.wall(x - r, z + r) && !this.wall(x + r, z + r);
    const ok = strict(px, pz) ? strict : loose;
    // The larger part of the step goes first, so at a corner a push that is mostly one way keeps going that way and
    // loses the small part, rather than sliding off sideways. An even diagonal goes x first, as it always has.
    if (Math.abs(dz) > Math.abs(dx)) {
      let nz = pz + dz; if (!ok(px, nz)) nz = pz;
      let nx = px + dx; if (!ok(nx, nz)) nx = px;
      return [nx, nz];
    }
    let nx = px + dx, nz = pz;
    if (!ok(nx, nz)) nx = px;
    nz = pz + dz; if (!ok(nx, nz)) nz = pz;
    return [nx, nz];
  }
  block(x, z, on = true) { const k = `${Math.floor(x)},${Math.floor(z)}`; if (on) this.extraBlocks.add(k); else this.extraBlocks.delete(k); }

  // ---------------- Build ----------------
  // A healing place (`def.heal`, the Crimson Hollow): its chaos ground greens from the edge in as Land.healed()
  // grows, leaving only a core round the scar. The map's own tile type is kept as `t0`, so it can go either way.
  heal() {
    const hl = this.def.heal; this.healedTile = () => false; if (!hl) return;
    const f = Land.healed(G.save), { w, d, tiles } = this.def, [ox, oz] = this.def.origin || [0, 0], cx = hl.cx + ox, cz = hl.cz + oz;
    const healed = (x, z) => f > 0 && Math.hypot((x + 0.5 - cx) / hl.rx, (z + 0.5 - cz) / hl.rz) > 1 - f && Math.hypot(x + 0.5 - cx, z + 0.5 - cz) > hl.core;
    for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) { const t = tiles[z * w + x]; if (t.t0 === undefined && t.t !== 'chaos') continue; t.t0 ??= t.t; t.t = healed(x, z) ? 'grass' : t.t0; }
    this.healedTile = (x, z) => { const t = this.tile(x, z); return !!t && t.t0 === 'chaos' && t.t === 'grass'; };
  }

  // Stairs are real steps. Work out which way each stair tile climbs (a higher tile on one side, a lower one
  // opposite), how many treads it needs and what it is made of; a tile that fits no direction stays a flat slab.
  prepStairs() {
    const { w, d, tiles } = this.def; const T = (x, z) => (x < 0 || z < 0 || x >= w || z >= d) ? null : tiles[z * w + x];
    for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) {
      const t = T(x, z); if (t.t !== 'stairs') continue; t.ramp = null;
      const s = stairRamp(T, x, z); if (!s) continue;
      const { dx, dz, up, down } = s, paved = [up.t, down.t].some((k) => k === 'cobble' || k === 'plaza');
      t.ramp = { dx, dz, lo: down.h, hi: up.h, n: Math.max(2, Math.round((up.h - down.h) * LEVEL / 0.25)), key: this.def.kind === 'rift' ? 'stone_dark' : up.t === 'wood' ? 'wood' : paved ? 'stone' : 'wood' };
    }
  }

  // Treads for one stair tile, plus a rail (wood) or a stepped parapet (stone) on each open side.
  buildStair(gb, x, z, t, T) {
    const R = t.ramp, lo = R.lo * LEVEL, rise = (R.hi - R.lo) * LEVEL, n = R.n, alongZ = R.dz !== 0, sign = alongZ ? R.dz : R.dx;
    const around = [T(x - 1, z), T(x + 1, z), T(x, z - 1), T(x, z + 1)].filter((q) => q && q.t !== 'void').map((q) => q.h * LEVEL);
    const floor = Math.min(lo, ...around);
    // a..b is the span along the climb (0 = bottom edge, 1 = top edge); u0..u1 the span across it
    const slab = (key, a, b, u0, u1, y0, y1, shade = 0.72) => {
      const p0 = sign > 0 ? a : 1 - b, p1 = sign > 0 ? b : 1 - a;
      if (alongZ) gb.box(key, x + u0, y0, z + p0, x + u1, y1, z + p1, 1, shade); else gb.box(key, x + p0, y0, z + u0, x + p1, y1, z + u1, 1, shade);
    };
    const top = (i) => lo + rise * (i + 1) / (n + 1);
    for (let i = 0; i < n; i++) slab(R.key, i / n, (i + 1) / n, 0, 1, floor, top(i));
    for (const side of [0, 1]) {
      const nb = alongZ ? T(x + (side ? 1 : -1), z) : T(x, z + (side ? 1 : -1));
      if (nb && nb.t === 'stairs') continue; // only the outer edges of a flight get a rail
      const u0 = side ? 0.86 : 0, u1 = side ? 1 : 0.14;
      if (R.key === 'wood') {
        slab('wood', 0, 0.14, u0, u1, lo, lo + 0.82, 0.6); slab('wood', 0.86, 1, u0, u1, lo, lo + rise + 0.82, 0.6);
        for (const h of [0.68, 0.36]) { // two rails following the slope
          const u = side ? 0.93 : 0.07, at = (f, y) => alongZ ? new THREE.Vector3(x + u, y, z + (sign > 0 ? f : 1 - f)) : new THREE.Vector3(x + (sign > 0 ? f : 1 - f), y, z + u);
          const a = at(0.06, lo + h), b = at(0.94, lo + rise + h), rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, a.distanceTo(b)), surfaceMat('wood', { fade: false }));
          rail.position.copy(a).lerp(b, 0.5); rail.lookAt(b); rail.castShadow = true; this.group.add(rail);
        }
      } else {
        for (let i = 0; i < n; i++) slab(R.key, i / n, (i + 1) / n, side ? 0.84 : 0, side ? 1 : 0.16, floor, top(i) + 0.3);
        slab(R.key, 0, 0.2, side ? 0.8 : 0, side ? 1 : 0.2, floor, lo + 0.7); slab(R.key, 0.8, 1, side ? 0.8 : 0, side ? 1 : 0.2, floor, lo + rise + 0.7);
      }
    }
  }

  buildTerrain() {
    if (this.id === 'mill_cave' && buildMillCave(this)) {
      this.steppingStones = [];
      this.reeds = [];
      return;
    }
    this.homeInterior = buildHomeInterior(this.def, G.save);
    if (this.homeInterior) {
      this.group.add(this.homeInterior.group);
      this.steppingStones = [];
      this.reeds = [];
      return;
    }
    const { w, d, tiles } = this.def; const gb = new GeoBuilder(); const r = rng(5);
    const T = (x, z) => (x < 0 || z < 0 || x >= w || z >= d) ? null : tiles[z * w + x];
    const water = new GeoBuilder(), edges = new GeoBuilder();
    const modeled = addWildernessTerrain(this.group, this.def, T);
    const landing = this.id === 'millwater' && addCaveLanding(this.group, this.ctx());
    const { top, reeds, pebbles } = buildBanks(this.def, gb, edges, WATER_Y);
    this.reeds = reeds;
    const paths = this.def.kind === 'interior' ? null : pathMaterial(this.def);
    for (const stone of pebbles) riverStone(gb, edges, ...stone);
    // A strip W deep hugging the (dx,dz) edge of tile (x,z); texture row 0 sits on the edge.
    const strip = (key, x, z, dx, dz, y, W) => {
      let x0 = x, x1 = x + 1, z0 = z, z1 = z + 1, uv;
      if (dz < 0) { z1 = z + W; uv = [[x0, 1], [x1, 1], [x1, 0], [x0, 0]]; }
      else if (dz > 0) { z0 = z + 1 - W; uv = [[x0, 0], [x1, 0], [x1, 1], [x0, 1]]; }
      else if (dx < 0) { x1 = x + W; uv = [[z1, 0], [z1, 1], [z0, 1], [z0, 0]]; }
      else { x0 = x + 1 - W; uv = [[z1, 1], [z1, 0], [z0, 0], [z0, 1]]; }
      edges.quad(key, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], uv);
    };
    for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) {
      const t = T(x, z); if (t.t === 'void') continue;
      // The stage, old bridges and stone flights include their own walking surfaces.
      if ((landing && t.landing) || modeled?.has(t) || (t.stage && hasWestPlaza())) {
        if (!t.ramp) r(); // Keep the same sequence of terrain tints.
        continue;
      }
      if (t.ramp) { this.buildStair(gb, x, z, t, T); continue; }
      const y = terrainLevel(t) * LEVEL;
      if (t.t === 'water' || t.t === 'shallows') {
        top(gb, 'dirt', x, z, y, 1, [0.3, 0.3, 0.3, 0.3], true);
        top(water, 'water', x, z, WATER_Y, 2, undefined, true);
        continue; // no ledge, shadow strip or wall across the current
      } else {
        const hi = (dx, dz) => { const n = T(x + dx, z + dz); return n && n.t !== 'void' && n.h > t.h ? 1 : 0; };
        const corner = (dx, dz) => 1 - 0.3 * Math.min(1, hi(dx, 0) + hi(0, dz) + hi(dx, dz));
        const key = topKey(t.t), road = paths?.has(key);
        // The outdoor material supplies continuous colour variation across tile boundaries.
        const variation = r();
        const tint = (road ? 0.98 : 0.93 + variation * 0.1) * (1 + 0.05 * Math.max(-1, Math.min(3, t.h)));
        const colors = [corner(-1, 1) * tint, corner(1, 1) * tint, corner(1, -1) * tint, corner(-1, -1) * tint];
        if (road) top(gb, 'routes', x, z, y, 1, colors);
        else top(gb, key, x, z, y, tex(key).userData.units, colors);
      }
      if (t.t !== 'dark') for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
        const nt = T(x + dx, z + dz); if (!nt || nt.ramp || bordersWater(t, nt)) continue;
        if (!paths && t.t === 'plaza' && nt.h === t.h && nt.t !== 'plaza' && nt.t !== 'void') strip('kerb', x, z, dx, dz, y + 0.012, 7 / 32);
        if (t.t === 'wall' || t.t === 'wall_stone' || t.t === 'home_wall') continue; // wall tops are cut away, not ledges: no lip
        if (nt.t === 'void' || nt.h < t.h) strip(this.def.kind === 'rift' ? 'rim_rift' : ['grass', 'path', 'dirt', 'farmland'].includes(t.t) ? 'rim_grass' : 'rim_stone', x, z, dx, dz, y + 0.014, 10 / 32);
        else if (nt.t !== 'water' && nt.h > t.h) strip('shade', x, z, dx, dz, y + 0.01, Math.min(0.85, 0.34 + (nt.h - t.h) * LEVEL * 0.55));
      }
      const sides = [[0, 1, [0, 0, 1], x, z + 1, x + 1, z + 1], [0, -1, [0, 0, -1], x + 1, z, x, z], [1, 0, [1, 0, 0], x + 1, z + 1, x + 1, z], [-1, 0, [-1, 0, 0], x, z, x, z + 1]];
      for (const [dx, dz, n, ax, az, bx, bz] of sides) {
        const nt = T(x + dx, z + dz);
        if (bordersWater(t, nt)) continue;
        const nh = !nt ? t.h - 3 : nt.t === 'void' ? -14 : terrainLevel(nt);
        if (nh >= t.h) continue;
        const yb = nh * LEVEL;
        if (t.t === 'grass') {
          const band = Math.min(0.5, y - yb);
          gb.wall('grass_side', ax, az, bx, bz, y - band, y, n, 1, 0.85, 1, 1.0);
          if (y - band > yb) gb.wall('cliff', ax, az, bx, bz, yb, y - band, n, 1, nt && nt.t === 'void' ? 0.15 : 0.5, 0.85);
        } else {
          const key = sideKey(t.t);
          gb.wall(key, ax, az, bx, bz, yb, y, n, tex(key).userData.units, nt && nt.t === 'void' ? 0.12 : 0.55, 1);
        }
      }
    }
    this.steppingStones = (this.def.steppingStones || []).map((stone) => riverStone(gb, edges, ...stone));
    const matFor = (key) => {
      if (key === 'routes') return paths.material;
      if (key === 'chaos') return surfaceMat('chaos', { fade: false, emissiveMap: 'chaos_glow', emissive: 0xc040ff, emissiveIntensity: 1.8 });
      if (key === 'rift_floor') return surfaceMat('rift_floor', { fade: false, emissiveMap: 'rift_floor_glow', emissive: 0x9030d0, emissiveIntensity: 1.4 });
      return surfaceMat(key, { fade: false });
    };
    gb.build(matFor).forEach((m) => this.group.add(m));
    edges.build((key) => edgeMaterials()[key], { castShadow: false }).forEach((m) => { m.renderOrder = 1; this.group.add(m); });
    const wt = tex('water').clone(); wt.needsUpdate = true; this.waterTex.push(wt);
    const wmat = new THREE.MeshLambertMaterial({ map: wt, vertexColors: true, transparent: true, opacity: 0.86, emissive: 0x0c3048, emissiveIntensity: 0.6 });
    water.build(() => wmat, { castShadow: false }).forEach((m) => { m.receiveShadow = true; this.group.add(m); });
  }

  trackGroundCover(mesh, list, w, h, sway) {
    if (list.some((p) => p.clearKey)) {
      // Allocate the selection tint at build time so aiming never recompiles a material.
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(list.length * 3).fill(1), 3).setUsage(THREE.DynamicDrawUsage);
    }
    if (list.some((it) => it.scattered)) this.groundCover.push({ mesh, list, halfWidth: w / 2 + sway, reach: h * OCCLUDE_K });
  }

  spriteBatch(canvas, list, { sway = 0, shadow = true, foliage = false } = {}) {
    if (!list.length) return;
    const t = spriteTexture(canvas);
    const ppu = canvas.ppu || SPRITE_PPU, w = canvas.width / ppu, h = canvas.height / ppu; // drawn sprites bring their own texel density
    const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
    const mat = new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide });
    const mesh = new THREE.InstancedMesh(geo, mat, list.length);
    this.trackGroundCover(mesh, list, w, h, sway);
    if (foliage) this.foliage.add(mesh, list, sway, foliage === 'tree');
    else patchMaterial(mat, { sway, swayH: h, fade: false });
    // Mirror with a half-turn about Y rather than scale.x = -1: a negative scale flips triangle winding, so the
    // camera would see the back face and DoubleSide would invert the normal (sprite lit from behind = dark).
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(SPRITE_TILT, 0, 0));
    const qFlip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI)
      .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-SPRITE_TILT, 0, 0)));
    const m4 = new THREE.Matrix4();
    list.forEach((it, i) => { m4.compose(new THREE.Vector3(it.x, it.y, it.z), it.flip ? qFlip : q, new THREE.Vector3(it.s, it.s, 1)); mesh.setMatrixAt(i, m4); });
    mesh.castShadow = shadow; mesh.receiveShadow = false;
    if (shadow) mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
    mesh.computeBoundingSphere();
    this.group.add(mesh);
    return mesh;
  }

  buildDecor() {
    this.groundCover = [];
    this.foliage = new Foliage();
    const batches = new Map();
    const [ox, oz] = this.def.origin || [0, 0], cleared = G.save?.clearedBrush?.[this.id];
    const bankCorner = (x, z) => {
      const ground = this.tile(x, z);
      for (const dx of [-0.35, 0.35]) for (const dz of [-0.35, 0.35]) {
        if (bordersWater(ground, this.tile(x + dx, z + dz))) return true;
      }
      return false;
    };
    const add = (key, canvasFn, item, opts) => {
      if (!batches.has(key)) batches.set(key, { canvas: canvasFn?.(), list: [], opts });
      batches.get(key).list.push(item);
    };
    const r = rng(77);
    // On healed ground the crystal trees are bushes again and the violet grass is green.
    const decor = this.def.decor.map((dd) => !this.healedTile(dd.x, dd.z) ? dd : dd.kind === 'tree' && dd.tree === 'chaos' ? { ...dd, kind: 'bush', big: true } : dd.tint === 'chaos' ? { ...dd, tint: undefined } : dd);
    for (const dd of decor) {
      const y = dd.y ?? this.heightAt(dd.x, dd.z), flip = r() < 0.5, s = dd.scale || 1;
      const item = { x: dd.x, y, z: dd.z, s, flip, scattered: dd.scattered };
      if (['grass', 'flower', 'bush'].includes(dd.kind)) {
        // Keep roots on the turf at rounded banks. Local tile keys survive a change of map origin.
        if (bankCorner(dd.x, dd.z)) {
          item.x = Math.floor(dd.x) + 0.5; item.z = Math.floor(dd.z) + 0.5;
        }
        if (dd.scattered && this.tile(dd.x, dd.z)?.clearable) item.clearKey = `${Math.floor(dd.x) - ox},${Math.floor(dd.z) - oz}`;
      }
      const sh = !dd.noShadow; // sprites deep in the woods are batched apart and cast no shadow
      if (dd.kind === 'tree') add(`t:${dd.tree}:${dd.variant}:${sh}`, () => treeSprite(dd.tree, dd.variant), item, { sway: 0.07, shadow: sh, foliage: 'tree' });
      else if (dd.kind === 'bush') {
        // Drawn bushes come in more shapes than the map's variant numbers, so spread them by position.
        const n = floraVariants('bush'), v = n ? (dd.variant + Math.floor(dd.x * 7 + dd.z * 13)) % n : dd.variant % 3;
        add(`b:${v}:${sh}`, () => bushSprite(n ? 'bush' : r() < 0.3 ? 'flowerbush' : 'bush', v), { ...item, s: dd.big ? 1.05 + r() * 0.3 : 0.9 + r() * 0.3 }, { sway: 0.03, shadow: sh, foliage: 'bush' });
      }
      else if (dd.kind === 'flower') {
        const variant = dd.variant % 4;
        add(`f:${variant}`, null, { ...item, s: 0.8 + r() * 0.4 }, { flower: variant, sway: 0.05, shadow: false });
      }
      else if (dd.kind === 'grass') add(`g:${dd.variant % 3}:${dd.tint}`, () => grassSprite(dd.variant % 3, dd.tint), { ...item, s: 0.8 + r() * 0.5 }, { sway: 0.06, shadow: false });
    }
    for (const reed of this.reeds) add(`reed:${reed.variant}`, () => reedSprite(reed.variant), reed, { sway: 0.065, shadow: false });
    // Filter after all seeded draws so cutting one patch never reshuffles the remaining plants.
    for (const b of batches.values()) {
      const list = cleared ? b.list.filter((p) => !p.clearKey || !cleared[p.clearKey]) : b.list;
      if (!list.length) continue;
      const variant = b.opts.flower;
      if (variant != null) {
        const mesh = wildflowerBatch(variant, list);
        if (mesh) {
          // Keep the original rooted footprint for the axe, homestead upgrades and planted beds.
          const { w, h, ppu } = FLORA_SHEETS.flower[variant];
          this.trackGroundCover(mesh, list, w / ppu, h / ppu, b.opts.sway);
          this.group.add(mesh);
          continue;
        }
        b.canvas = flowerSprite(FLOWER_COLORS[variant], variant);
      }
      this.spriteBatch(b.canvas, list, b.opts);
    }
    this.cover = new GroundCoverIndex(this.def, this.groundCover);
  }

  // A building or resource only hides plants for this visit. Only a player's axe edits the save.
  clearDecor(x, z, halfW = 0.5, halfD = 0.5) {
    this.cover?.clearFootprint(x, z, halfW, halfD);
  }

  // The hearths you can see (WORLD_PLAN.md §6, step 4a): a home's windows light when someone is in and awake there,
  // and its chimney smokes; the shops, halls and the inn keep their own lamps, and their chimneys smoke by day.
  buildBuildings() {
    this.houses = [];
    for (const b of this.def.buildings) {
      const y = this.heightAt(b.x + 0.5, b.z + 0.5), dark = !!G.story?.darkWindow?.(b.id), home = PRIVATE.has(b.id) && this.def.id === 'town';
      const windowMat = home && !dark ? getWindowMat().clone() : null;
      const grp = buildBuilding(b, y, { dark, windowMat }); // in the cold, more windows dark each night
      this.group.add(grp);
      if (home || grp.userData.chimney) this.houses.push({ b, home, dark, mat: windowMat, l: 0, chimney: grp.userData.chimney, puffs: [], t: Math.random() });
      if (home && b.owner) this.addInteractable(residenceDoor(b));
      if (b.interact) this.addInteractable({ type: 'building', id: b.id, enter: b.enter, interact: b.interact, name: b.name, x: b.door ?? b.x + b.w / 2, z: b.z + b.d + 0.4, r: 1.2 });
    }
  }

  ctx() {
    return {
      homeInterior: this.homeInterior,
      outdoor: !this.def.indoor, // drawn pieces outdoors dissolve when you walk behind them, as trees do
      foliage: this.foliage,
      lamp: (light) => { this.lamps.push(light); this.lightCount++; },
      light: (light, parent, y) => { if (this.lightCount >= 7) return; light.position.y = y; parent.add(light); this.glows.push(light); this.lightCount++; },
      glow: (light) => this.glows.push(light), // one already in place; it always shows
      anim: (fn) => this.anims.push(fn),
      water: (t) => this.waterTex.push(t),
      shaft: (m) => this.shafts.push(m),
      emitter: (e) => { const o = { rate: 4, spread: 0.6, acc: 0, ...e }; this.emitters.push(o); return o; }, // returned, so a prop can turn its rate down (a fire that is not lit)
    };
  }

  buildProps() {
    const ctx = this.ctx();
    this.homeInterior?.dressRoom?.(ctx);
    if (this.def.resident && !this.homeInterior) {
      // Keep solid furniture visible even when a model could not be downloaded.
      const art = { cot: 'bed', guest: 'bed', chair: 'armchair', books: 'bookshelf', locker: 'wardrobe',
        stove: 'hearth', oven: 'hearth', kitchen: 'hearth', fire: 'hearth', curios: 'curioshelf', plant: 'urn',
        letters: 'studydesk', drafts: 'studydesk', bounties: 'studydesk', chess: 'chesstable', supper: 'longtable' };
      for (const [key, x, z, w = 1, d = 1] of VISIT_ROOMS[this.def.resident].furnishings) {
        const model = buildProp({ kind: 'furniture', art: art[key] || key, box: [w - 0.1, 0.72, d - 0.1], x: x + w / 2, z: z + d / 2 }, 0, ctx);
        if (key === 'cot') model.rotation.y = Math.PI / 2;
        this.group.add(model);
      }
    }
    const hour = (G.save?.time.min ?? 720) / 60; // 6 .. 26: the day runs past midnight
    for (let p of this.def.props) {
      if (p.hours && (hour < p.hours[0] || hour >= p.hours[1])) continue; // there only at certain hours (tavern regulars)
      const ph = p.solid !== false && POST_PROPS[p.kind];
      if (p.if) { if (!p.if(G.save)) continue; if (ph) this.post(p.x, p.z, ph); else if (p.solid !== false) this.block(p.x, p.z); }
      else if (ph && this.tile(p.x, p.z)?.post) this.post(p.x, p.z, ph);
      if (p.dyn) p = { ...p, ...p.dyn(G.save) }; // what the save changes about it: the hearth with the core in it // there only when its test on the save passes (the chest indoors)
      const first = this.interactables.length;
      if (p.kind === 'gateportal') { // an arch of the Gate Chamber: lit, and a way in, only while its gate is open to you
        const t = GATE_TIERS[p.gate], state = G.save ? Gates.state(p.gate) : 'locked';
        p = { ...p, lit: state === 'open', color: RANK_COLORS[t.rank] };
        this.interactables.push({ type: 'prop', kind: 'gate_enter', gate: p.gate, state, name: t.name, label: state === 'open' ? 'Enter' : 'Inspect', x: p.x, z: p.z + 1.5, r: 1.3 });
      }
      const y = this.heightAt(p.x, p.z);
      if (p.kind === 'gate' && p.district) { // shut and solid until its project is paid for
        const open = this.districtOpen(p.district), dd = this.def.districts[p.district];
        p = { ...p, closed: !open, scaffold: !open && p.scaffold, read: open ? p.read : null };
        if (!open) { for (const [tx, tz] of p.doorway) this.block(tx, tz); this.interactables.push({ type: 'prop', kind: 'project', district: p.district, name: dd.name, label: 'Inspect', x: p.x, z: p.z + 1.5 * (p.side || 1), r: 1.4 }); }
      }
      if (p.kind === 'rankdoor' && RANKS.indexOf(G.save?.rank) < RANKS.indexOf(p.rank)) { // solid to anyone below its rank; those who hold it walk through
        for (const [tx, tz] of p.tiles) this.block(tx, tz);
        this.interactables.push({ type: 'prop', kind: 'read', name: p.name, label: 'Inspect', lines: [`${p.name.toUpperCase()}.`, `The door does not move. A brass plate reads: Rank ${p.rank}${p.rank === 'S' ? '' : ' and above'}.`], x: p.x, z: p.z + 1.6, r: 1.4 });
      }
      if (p.use) this.interactables.push({ ...p.use, type: 'prop', kind: p.use.kind, name: p.use.name, label: p.use.label, x: p.x + (p.use.dx || 0), z: p.z + (p.use.dz ?? 0.9), r: p.use.r || 1.3 });
      if (p.shop) this.interactables.push({ type: 'building', id: p.shop, interact: p.shop, name: SHOPS[p.shop].name, x: p.x, z: p.z + 0.9, r: 1.3 });
      const obj = buildProp(p, y, ctx);
      this.group.add(obj);
      if (p.kind === 'coldspot') this.coldSpots.push([p.x, p.z, p.r || 1.1]);
      if (p.kind === 'board') this.interactables.push({ type: 'prop', kind: 'bounty', name: 'Bounty Board', x: p.x, z: p.z + 0.7, r: 1.3 });
      if (p.kind === 'gong') this.interactables.push({ type: 'prop', kind: 'trial', name: 'Trial Gong', label: 'Strike', x: p.x, z: p.z + 0.9, r: 1.4 });
      if (p.kind === 'waypoint') this.interactables.push({ type: 'prop', kind: 'waypoint', name: 'Waypoint Crystal', x: p.x, z: p.z + 0.9, r: 1.4 });
      if (p.kind === 'ranking') this.interactables.push({ type: 'prop', kind: 'ranking', name: 'Ranking Monument', x: p.x, z: p.z + 0.9, r: 1.3 });
      // Anything with `read` can be looked at: { name, lines, label?, dx?, dz?, r? } (the offset is where you stand to read it).
      if (p.read) this.interactables.push({ type: 'prop', kind: 'read', name: p.read.name, label: p.read.label, lines: p.read.lines, x: p.x + (p.read.dx || 0), z: p.z + (p.read.dz ?? 0.8), r: p.read.r || 1.3 });
      if (p.kind === 'sign') this.interactables.push({ type: 'prop', kind: 'sign', name: 'Signpost', text: p.text, x: p.x, z: p.z + 0.6, r: 1.1 });
      if (p.kind === 'rift_gate') {
        this.riftGate = obj;
        this.interactables.push({ type: 'prop', kind: 'rift_gate', name: 'The Crimson Rift',
          label: G.save?.flags?.warden_defeated ? 'Look' : 'Enter', x: p.x, z: p.z + 1.6, r: 2.2 });
      }
      if (p.kind === 'portal') this.interactables.push({ type: 'prop', kind: 'portal', name: this.def.gate ? 'Way Out' : 'Rift Exit', x: p.x, z: p.z + 1.2, r: 2.0 });
      if (p.kind === 'fountain') this.interactables.push({ type: 'prop', kind: 'fountain', name: 'Fountain', x: p.x, z: p.z + 0.7 + 1.75 * (p.scale || 1), r: 1.3 });
      if (this.interactables.length > first) this.clearDecor(p.x, p.z);
      if (p.show) { // there all along, seen (and used) only while its test passes: the table laid while guests sit at it
        const shown = p.show, its = this.interactables.slice(first); let on = true;
        const set = (v) => { obj.visible = v; if (v === on) return; on = v; for (const it of its) if (v) this.interactables.push(it); else this.removeInteractable(it); };
        set(!!shown(G.save)); this.anims.push(() => set(!!shown(G.save)));
      }
      if (p.hidden) { obj.visible = false; (this.hidden ||= []).push({ obj, its: this.interactables.splice(first) }); } // kept back until revealHidden()
    }
  }

  buildResources() {
    const day = G.save?.time?.day ?? 1;
    const r = rng(91);
    for (const res of this.def.resources) {
      const def = RESOURCE_DEFS[res.kind];
      const canvas = def.sprite(Math.floor(r() * 3));
      const t = spriteTexture(canvas);
      const ppu = canvas.ppu || SPRITE_PPU, w = canvas.width / ppu, h = canvas.height / ppu;
      const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
      const mat = new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide });
      if (res.kind === 'moonpetal' || res.kind === 'crystalnode') { mat.emissive = new THREE.Color(res.kind === 'moonpetal' ? 0x80c0ff : 0xa040e0); mat.emissiveMap = t; mat.emissiveIntensity = 0.6; }
      const mesh = new THREE.Mesh(geo, mat);
      if (res.kind === 'berry' || res.kind === 'herb') this.foliage.add(mesh);
      mesh.position.set(res.x, this.heightAt(res.x, res.z), res.z); mesh.rotation.x = SPRITE_TILT; mesh.castShadow = true;
      mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
      this.group.add(mesh);
      const entry = { type: 'resource', res, def, mesh, mat, name: { stump: 'Old Stump', rock: 'Rock', ore: 'Ore Vein', herb: 'Mendleaf', berry: 'Berry Bush', moonpetal: 'Moonpetal', crystalnode: 'Chaos Crystal' }[res.kind], x: res.x, z: res.z, r: 1.45 };
      this.resources.push(entry); this.addInteractable(entry);
      const last = G.save?.resources?.[res.id];
      this.setHarvested(entry, last === day);
    }
  }

  setHarvested(entry, on) {
    entry.harvested = on; entry.mesh.visible = !on;
    const t = this.tile(entry.res.x, entry.res.z); if (t) t.block = !on;
  }

  // Walk-in doors never compete with people or other actions for the interact button.
  addInteractable(i, footprint = [i.x, i.z]) {
    this.clearDecor(...footprint);
    if (i.enter) this.doors.add(i); else this.interactables.push(i);
    return i;
  }
  removeInteractable(i) {
    if (i.enter) { this.doors.delete(i); return; }
    const k = this.interactables.indexOf(i); if (k >= 0) this.interactables.splice(k, 1);
  }

  // ---------------- Per-frame ----------------
  // Who is home and awake (npc.js `in`, whereabouts.js `awake`): their windows ease on after dark, and off when they
  // sleep. A home's chimney smokes while someone is up in it; the forge's while Garrick works; a shop's or a hall's
  // from six to eleven. Nothing smokes in the Chapter 2 cold where the story has put the windows out.
  updateHouses(dt, n) {
    const h = Time.hour(), people = G.entities.filter((e) => e.kind === 'npc');
    for (const hs of this.houses) {
      const id = hs.b.id, up = hs.home && people.some((e) => e.in === id && e.plan?.awake);
      if (hs.mat) { hs.l += ((up ? 1 : 0) - hs.l) * Math.min(1, dt * 1.5); hs.mat.emissiveIntensity = n * 2.6 * hs.l; }
      if (!hs.chimney || hs.dark) continue;
      const working = id === 'forge' && people.some((e) => e.id === 'garrick' && e.wp === 'forge_front' && e.visibleNow && !e.route);
      const on = hs.home ? up : id === 'forge' ? working : h >= 6 && h < 23;
      this.puff(hs, dt, on);
    }
  }
  // Smoke: soft grey puffs that rise, drift east, widen and thin out.
  puff(hs, dt, on) {
    if (!SMOKE_TEX) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); SMOKE_TEX = new THREE.CanvasTexture(c); }
    hs.t -= dt;
    if (on && hs.t <= 0) {
      hs.t = 0.8 + Math.random() * 0.5;
      let p = hs.puffs.find((q) => q.age >= q.life);
      if (!p && hs.puffs.length < 7) { p = new THREE.Mesh(SMOKE_GEO ||= new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: SMOKE_TEX, transparent: true, depthWrite: false, color: 0xf2eee8, fog: false })); p.rotation.x = SPRITE_TILT; p.renderOrder = 6; this.group.add(p); hs.puffs.push(p); } // a plane tilted to the camera, as the talk bubbles are
      if (p) { p.age = 0; p.life = 4 + Math.random(); p.position.set(...hs.chimney); p.visible = true; }
    }
    for (const p of hs.puffs) {
      if (p.age >= p.life) { p.visible = false; continue; }
      p.age += dt; const f = p.age / p.life;
      p.position.y += dt * 0.5; p.position.x += dt * 0.18;
      p.scale.setScalar(0.5 + f * 1.6); p.material.opacity = 0.7 * Math.min(1, f * 5) * Math.max(0, 1 - f) ** 0.7;
    }
  }
  // Lamps (`userData.on`: a lamp that can be out, like a camp hearth not yet relit). Every real light costs on every
  // lit surface, and the town has a couple of dozen lamps, so only a small pool of lights exists: each frame they
  // stand at the lamps nearest the player. The number never changes in a place: a change rebuilds every lit shader.
  updateLamps(t, n) {
    if (!this.lampSpots) {
      this.group.updateMatrixWorld(true);
      this.lampSpots = this.lamps.map((l) => ({ v: l.getWorldPosition(new THREE.Vector3()), color: l.color.getHex(), id: l.id, power: l.userData.power ?? 1, reach: l.userData.reach ?? 10, decay: l.userData.decay ?? 1.6, on: l.userData.on, follow: l.userData.follow }));
      for (const l of this.lamps) l.parent?.remove(l);
      for (const l of this.glows) this.glowSpot(l);
      this.lampPool = Array.from({ length: this.lampSpots.length > ROOM_POOL ? LAMP_POOL : ROOM_POOL }, () => { const l = new THREE.PointLight(0xffb060, 0, 10, 1.6); this.group.add(l); return l; });
    }
    const at = G.player?.pos || G.engine.camera.position;
    for (const s of this.lampSpots) {
      s.follow?.(s.v);
      s.lit = s.glow ? s.on?.() !== false && s.glow.intensity > 0 : n > 0 && !(s.on && !s.on());
      s.far = s.lit ? (s.v.x - at.x) ** 2 + (s.v.z - at.z) ** 2 : 1e9; // a lamp that is out gives its place in the pool to one that is lit
    }
    this.lampSpots.sort((a, b) => a.far - b.far); const gain = this.def.lampGain ?? 1;
    this.lampPool.forEach((l, i) => {
      const s = this.lampSpots[i]; if (!s?.lit) { l.intensity = 0; return; }
      l.position.copy(s.v);
      if (s.glow) { l.color.copy(s.glow.color); l.distance = s.glow.distance; l.decay = s.glow.decay; l.intensity = s.glow.intensity; return; }
      l.color.setHex(s.color); l.distance = s.reach; l.decay = s.decay;
      l.intensity = n * 16 * gain * s.power * (0.92 + Math.sin(t * 9 + s.id) * 0.04 + Math.sin(t * 23 + s.id * 3) * 0.04);
    });
  }
  // Build this place's shaders for a small room's lights too, in the background (the title screen does this), so the
  // first room you walk into has them.
  warmRooms() {
    const extra = this.lampPool?.slice(ROOM_POOL) || []; if (!extra.length) return;
    for (const l of extra) l.visible = false;
    G.engine.buildShaders().catch(() => {}); // only started here: it reads the lights at once and builds on its own
    for (const l of extra) l.visible = true;
  }
  // A light with a brightness of its own, day and night (a rift, a crystal, a lantern in a scene). It stays where it
  // was put, unseen, and a light of the pool stands in for it with its colour and strength of the moment.
  glowSpot(light) {
    light.visible = false;
    this.lampSpots.push({ v: new THREE.Vector3(), glow: light, id: light.id, on: light.userData.on, follow: (v) => { light.updateWorldMatrix(true, false); v.setFromMatrixPosition(light.matrixWorld); } });
  }
  setNight(n) {
    if (Math.abs(n - this.night) < 0.01) return; this.night = n;
    getWindowMat().emissiveIntensity = n * 2.6;
    setRoofSheen(n);
    this.homeInterior?.setNight(n);
    getLanternMat().emissiveIntensity = 0.3 + n * 4 * (this.def.lampGain ?? 1);
    for (const s of this.shafts) s.opacity = 0.16 * (1 - n);
    for (const r of this.resources) if (r.res.kind === 'moonpetal') r.mat.emissiveIntensity = 0.3 + n * 2.5;
  }

  update(dt, t) {
    SHARED.uTime.value = t;
    for (const wt of this.waterTex) { wt.offset.x = t * 0.02; wt.offset.y = Math.sin(t * 0.3) * 0.05; }
    for (const fn of this.anims) fn(t);
    const n = Math.max(0, this.night);
    if (this.houses?.length) this.updateHouses(dt, n);
    this.updateLamps(t, n);
    // Emitters
    const P = this.particles;
    for (const e of this.emitters) {
      e.acc += dt * e.rate;
      while (e.acc > 1) {
        e.acc -= 1;
        if (e.kind === 'chaos') P.spawn({ x: e.x + (Math.random() - 0.5) * e.spread * 2, y: e.y + Math.random() * 0.5, z: e.z + (Math.random() - 0.5) * e.spread, vy: 0.6 + Math.random() * 0.8, life: 2 + Math.random(), size: 0.12 + Math.random() * 0.1, color: Math.random() < 0.5 ? 0xd060ff : 0xff60c0, wander: 0.6, drag: 0.995 });
        else if (e.kind === 'spark') P.spawn({ x: e.x + (Math.random() - 0.5) * e.spread * 2, y: e.y + Math.random() * 3, z: e.z + (Math.random() - 0.5) * 0.5, vy: 0.4 + Math.random() * 0.4, life: 1.5, size: 0.1, color: 0x9ae0ff, wander: 0.5 });
        else if (e.kind === 'ember') P.spawn({ x: e.x + (Math.random() - 0.5) * e.spread * 2, y: e.y + Math.random() * 0.3, z: e.z + Math.random() * 0.15, vy: 0.5 + Math.random() * 0.7, life: 0.8 + Math.random() * 0.7, size: 0.06, color: (e.colors || EMBER)[Math.random() < 0.5 ? 0 : 1], wander: 0.4 });
        else if (e.kind === 'drip') P.spawn({ x: e.x + (Math.random() - 0.5) * 0.14, y: e.y, z: e.z + (Math.random() - 0.5) * 0.1, vx: (Math.random() - 0.5) * 0.6, vy: 0.5 + Math.random() * 0.6, vz: (Math.random() - 0.5) * 0.4, life: 0.38, size: 0.06, color: 0xd8f0ff, gravity: -5, alpha: 0.8 });
        else if (e.kind === 'spray') { const a = Math.random() * Math.PI * 2; P.spawn({ x: e.x, y: e.y, z: e.z, vx: Math.cos(a) * 0.7, vy: 1.4 + Math.random() * 0.6, vz: Math.sin(a) * 0.7, life: 0.9, size: 0.07, color: 0xbfe6ff, gravity: -5, alpha: 0.7 }); }
      }
    }
    // Ambient motes / fireflies around the player
    const pl = G.player; if (pl) {
      const kind = this.def.kind, indoor = !!this.def.indoor;
      const want = kind === 'rift' ? 90 : indoor ? 24 : 70;
      const amb = P.count((q) => q.ambient);
      for (let i = amb; i < want; i++) {
        const fire = !indoor && n > 0.5 && kind !== 'rift' && Math.random() < 0.6;
        const col = kind === 'rift' ? (Math.random() < 0.5 ? 0xd070ff : 0xff70c8) : fire ? 0xd8ff70 : 0xffe8b0;
        P.spawn({ ambient: true, x: pl.pos.x + (Math.random() - 0.5) * 30, y: pl.pos.y + 0.3 + Math.random() * 4, z: pl.pos.z + (Math.random() - 0.65) * 26, life: 4 + Math.random() * 5, size: fire ? 0.13 : kind === 'rift' ? 0.12 : 0.07, color: col, wander: fire ? 1.2 : 0.25, twinkle: fire ? 3 : 0.8, alpha: fire ? 1 : kind === 'rift' ? 0.8 : 0.45 * (1 - n * 0.6), drag: 0.99 });
      }
    }
    P.update(dt, t); this.vfx.update(dt);
    const eng = G.engine; const hpx = eng.renderer.getDrawingBufferSize(new THREE.Vector2()).y;
    P.mat.uniforms.uScale.value = hpx / (2 * Math.tan(THREE.MathUtils.degToRad(eng.camera.fov / 2)));
  }

  dispose() {
    G.engine.scene.remove(this.group);
    this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  }
}

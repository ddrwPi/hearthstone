// Homestead: house upgrades, buildable facilities, garden beds with daily crop growth, shipping bin, storage.
import * as THREE from 'three';
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { buildBuilding } from '../world/buildings.js';
import { buildProp } from '../world/props.js';
import { POST_PROPS } from '../world/maps.js';
import { GeoBuilder, surfaceMat, SPRITE_TILT } from '../world/geo.js';
import { PixelBuffer, spriteTexture } from '../art/pixel.js';
import { Inv } from './inventory.js';
import { ITEMS, worth } from '../data/items.js';
import { sootAt } from '../data/hearth.js';
import { STYLES, ownsStyle } from '../data/rooms.js';
import { skillXP, hasTrait, grantTrait, wardPower, hasPerk } from './stats.js';

export const HOUSE_LEVELS = [
  { name: 'Ruined Homestead', desc: 'Four broken walls and a bedroll.' },
  { name: 'Mended Cottage', cost: { wood: 10, stone: 5 }, gold: 0, desc: 'Patch the walls and raise a roof. Unlocks facilities.' },
  { name: 'Timber House', cost: { wood: 30, stone: 20, iron_ore: 3 }, gold: 600, desc: 'A proper two-storey home. +HP, +RP, 3 more garden beds.' },
  { name: 'Hearth Manor', cost: { wood: 60, stone: 40, iron_ore: 10, chaos_shard: 3 }, gold: 2000, desc: 'A manor worthy of a Hearthkeeper. Big HP/RP bonus, 3 more beds.' },
];
export const FACILITIES = {
  workbench: { name: 'Workbench', cost: { wood: 8, stone: 4 }, gold: 0, req: 1, desc: 'Craft weapons, armor, accessories and medicine.' },
  kitchen: { name: 'Hearth Kitchen', cost: { stone: 8, wood: 6 }, gold: 100, req: 1, desc: 'A crane, a pot and a bake-oven for the hearth indoors. Cook meals that heal and grant buffs.' },
  garden: { name: 'Garden Beds', cost: { wood: 5, stone: 3 }, gold: 0, req: 1, desc: 'Beds for growing crops. Water daily.' },
  bin: { name: 'Shipping Bin', cost: { wood: 6 }, gold: 0, req: 1, desc: 'Items placed inside are sold overnight.' },
  chest: { name: 'Storage Chest', cost: { wood: 10 }, gold: 50, req: 1, desc: 'Store items you are not carrying. It stands inside the house.' },
  dummy: { name: 'Training Dummy', cost: { wood: 5 }, gold: 0, req: 1, desc: 'Practice Swordplay safely.' },
  lanterns: { name: 'Hearth Lanterns', cost: { iron_ore: 2, wood: 2 }, gold: 80, req: 2, desc: 'Warm light for the homestead at night.' },
};

const cropCache = {};
function cropSprite(crop, stage) {
  const k = `${crop}:${stage}`; if (cropCache[k]) return cropCache[k];
  const b = new PixelBuffer(16, 16);
  const leaf = (x, y, h, c = '#4a9a3a') => { for (let i = 0; i < h; i++) { b.set(x, y - i, c); b.set(x + (i % 2 ? 1 : -1), y - i, '#3a7a2a'); } };
  if (stage === 0) { b.rect(5, 13, 6, 2, '#5a3e28'); b.set(8, 12, '#6ab04a'); b.set(7, 11, '#6ab04a'); }
  else if (stage === 1) { leaf(6, 14, 4); leaf(10, 14, 5); }
  else if (stage === 2) { leaf(5, 14, 6); leaf(8, 14, 8); leaf(11, 14, 6); }
  else {
    if (crop === 'turnip') { leaf(6, 9, 6); leaf(9, 9, 7); leaf(11, 9, 5); b.disc(8, 12, 3.2, '#f0e8f0'); b.disc(8, 10.5, 2.4, '#b05a9a'); b.set(7, 11, '#ffffff'); }
    else if (crop === 'herb') { leaf(4, 14, 7); leaf(7, 14, 9); leaf(10, 14, 8); leaf(12, 14, 6); [[5, 6], [8, 4], [11, 6]].forEach(([x, y]) => b.set(x, y, '#f4f0d8')); }
    else { leaf(8, 14, 8); [[-2, 0], [2, 0], [0, -2], [0, 2]].forEach(([dx, dy]) => b.set(8 + dx, 5 + dy, '#b8e0ff')); b.set(8, 5, '#ffffff'); }
  }
  b.outline(0.3); return (cropCache[k] = b.toCanvas());
}

// What a save written before the house had rooms is missing (HOUSE_PLAN.md §7).
export function homeDefaults(save) {
  const h = save.home; h.style ||= 'bram'; h.styles ||= ['bram']; h.keeps ||= []; h.hosted ||= {}; h.core ??= null; h.supper ??= null; h.day ||= {}; h.pairSeen ||= {};
  if (h.built.kitchen && !h.tobin) h.tobin = 'due'; // a kitchen fitted before supper existed: Tobin still comes
  // A save that forged the Riftsteel Blade before the hearth could ask: the core went into the blade.
  if (!h.core && !save.inv.some((i) => i.id === 'warden_core') && (save.equip.weapon === 'chaos_blade' || save.inv.some((i) => i.id === 'chaos_blade') || h.chest.some((i) => i?.id === 'chaos_blade'))) h.core = 'blade';
}
// Forging the blade settles what the core was for.
Events.on('crafted', (id) => { if (id === 'chaos_blade' && G.save?.home && !G.save.home.core) G.save.home.core = 'blade'; });

export const Base = {
  group: null, dummy: null,
  // The room the house door opens on, and the room the bed is in (upstairs from the Timber House on).
  homeMap() { return `home_${G.save.home.level}`; },
  bedMap() { const lv = G.save.home.level; return lv >= 2 ? `home_${lv}_up` : `home_${lv}`; },
  bedCount() { const h = G.save.home; if (!h.built.garden) return 0; return [0, 3, 6, 9][h.level] || 3; },
  canAfford(cost = {}, gold = 0) { return Inv.hasAll(cost) && G.save.gold >= gold; },
  upgradeHouse() {
    const h = G.save.home, next = HOUSE_LEVELS[h.level + 1]; if (!next || !this.canAfford(next.cost, next.gold)) return false;
    Inv.removeAll(next.cost); G.save.gold -= next.gold; h.level++;
    if (h.level >= 2) grantTrait('homemaker');
    Audio.sfx('build'); G.shake = 0.3; Events.emit('build', { id: 'house' }); Events.emit('stats');
    Events.emit('system', `${next.name} complete. The Hearth burns brighter.`);
    if (G.save.unlockedArts.includes('hearth_ward')) { const w = wardPower(); Events.emit('toast', { text: `Hearth Ward: heals ${Math.round(w.heal * 100)}%, lasts ${w.secs}s`, kind: 'quest' }); }
    this.refresh(); return true;
  },
  build(id) {
    const f = FACILITIES[id], h = G.save.home; if (h.built[id] || h.level < f.req || !this.canAfford(f.cost, f.gold)) return false;
    Inv.removeAll(f.cost); G.save.gold -= f.gold; h.built[id] = true;
    Audio.sfx('build'); Events.emit('build', { id }); Events.emit('stats'); Events.emit('toast', { text: `Built: ${f.name}`, kind: 'quest' });
    this.refresh(); return true;
  },
  // Room styles (data/rooms.js). Making one at the Workbench pays for it once and does the rooms in it; after that
  // the Home Board switches between the ones you own. The rooms are built when you walk in, so there is nothing
  // to redraw from the yard.
  makeStyle(id) {
    const st = STYLES[id], h = G.save.home; if (!st?.cost || h.level < 1 || ownsStyle(G.save, id) || !this.canAfford(st.cost, st.gold)) return false;
    Inv.removeAll(st.cost); G.save.gold -= st.gold || 0; h.styles.push(id); h.style = id;
    Audio.sfx('build'); Events.emit('stats'); Events.emit('toast', { text: `Rooms done: ${st.name}`, kind: 'quest' });
    return true;
  },
  setStyle(id) {
    const h = G.save.home; if (!STYLES[id] || h.level < 1 || !ownsStyle(G.save, id) || h.style === id) return false;
    h.style = id; Audio.sfx('build'); Events.emit('toast', { text: `Rooms: ${STYLES[id].name}`, kind: 'info' });
    if (G.world?.def.home) G.game.rebuild(); // never from the board in the yard, but a room you are standing in is redone
    return true;
  },
  syncBeds() { const h = G.save.home; while (h.beds.length < this.bedCount()) h.beds.push({ crop: null, days: 0, watered: false }); },

  mount(existingHouse = null) {
    if (G.world.id !== 'homestead') return;
    this.syncBeds(); this.group = new THREE.Group(); G.world.group.add(this.group);
    const slots = G.world.def.slots, h = G.save.home, w = G.world;
    const y = (x, z) => w.heightAt(x, z);
    this.items = [];
    this.blocks = [];
    const block = (x, z) => { w.block(x, z); this.blocks.push([x, z]); };
    const inter = (o, footprint) => { this.items.push(w.addInteractable({ type: 'base', ...o }, footprint)); };
    // House
    const hs = slots.house;
    const lvl = h.level;
    const door = hs.x + hs.w / 2;
    const house = existingHouse || buildBuilding({
      ...hs, id: 'homestead', level: lvl, door, floors: lvl >= 2 ? 2 : 1,
      roof: ['roof_moss', 'roof_moss', 'roof_teal', 'roof_red'][lvl], chimney: lvl >= 1, banners: lvl >= 3,
    }, y(hs.x + 1, hs.z + 1), { ruined: lvl === 0 });
    this.exterior = { level: lvl, house };
    this.group.add(house);
    // Keep the same smoke particles across garden actions and move their source as the roof rises.
    if (house.userData.chimney && !w.homeHearth) {
      w.homeHearth = { b: { id: 'homestead' }, puffs: [], t: 0 };
      (w.houses ||= []).push(w.homeHearth);
    }
    if (w.homeHearth) w.homeHearth.chimney = house.userData.chimney;
    inter({ kind: 'house', enter: { map: this.homeMap(), entry: 'door' }, name: HOUSE_LEVELS[lvl].name, x: door, z: hs.z + hs.d + 0.5, r: 1.3 }, [door, hs.z + hs.d / 2, hs.w / 2, hs.d / 2]);
    // The dormer keeps the cat in view from the yard even after the house gains a second floor.
    if (sootAt(G.save) === 'roof') {
      const [x, ridge, z] = house.userData.dormerRidge;
      this.group.add(buildProp({ kind: 'furniture', art: 'blackcat_sit', shade: false, x, z }, ridge, w.ctx()));
      inter({ kind: 'soot', name: 'Black Cat', x: hs.x + hs.w - 0.4, z: hs.z + hs.d + 0.6, r: 1.1 });
    }
    // Home Board
    const ctx = w.ctx();
    if (!w.homeBoard) {
      w.homeBoard = buildProp({ kind: 'board', plazaModel: 'Board', x: slots.board[0], z: slots.board[1] }, y(...slots.board), ctx);
      w.group.add(w.homeBoard);
    }
    inter({ kind: 'board', name: 'Home Board', x: slots.board[0], z: slots.board[1] + 0.8, r: 1.2 }, slots.board);
    const gbAll = new GeoBuilder();
    if (h.built.bin) { const [bx, bz] = slots.bin, by = y(bx, bz); gbAll.box('crate', bx - 0.45, by, bz - 0.3, bx + 0.45, by + 0.7, bz + 0.3, 0.7); gbAll.box('wood', bx - 0.5, by + 0.7, bz - 0.35, bx + 0.5, by + 0.8, bz + 0.35, 1); block(bx, bz); inter({ kind: 'bin', name: 'Shipping Bin', x: bx, z: bz + 0.8, r: 1.1 }, slots.bin); }
    // The Storage Chest stands indoors (interiors.js); its old spot in the yard is left empty.
    if (h.built.workbench) { const [bx, bz] = slots.workbench, by = y(bx, bz); gbAll.box('wood', bx - 0.8, by + 0.75, bz - 0.4, bx + 0.8, by + 0.9, bz + 0.4, 1); for (const [lx, lz] of [[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]]) gbAll.box('wood', bx + lx - 0.06, by, bz + lz - 0.06, bx + lx + 0.06, by + 0.75, bz + lz + 0.06, 1); gbAll.box('metal', bx + 0.3, by + 0.9, bz - 0.2, bx + 0.6, by + 1.1, bz + 0.1, 1); block(bx, bz); inter({ kind: 'workbench', name: 'Workbench', x: bx, z: bz + 0.9, r: 1.2 }, [bx, bz, 0.8, 0.4]); }
    // The Hearth Kitchen is fitted to the hearth indoors (game.js `hearth`); its old spot in the yard is left empty.
    // World pools lights on the first frame. Reserve each position once per visit so
    // a purchase lights the lane immediately and gardening never duplicates lights.
    const lit = () => !!h.built.lanterns;
    w.homeLamps ||= slots.lanterns.map(([x, z]) => {
      const lamp = buildProp({ kind: 'lamp', plazaModel: 'Lamp', x, z }, y(x, z), {
        ...ctx, lamp(light) { light.userData.on = lit; ctx.lamp(light); },
      });
      w.group.add(lamp);
      return lamp;
    });
    for (const lamp of w.homeLamps) {
      lamp.visible = lit();
      if (!lamp.visible) continue;
      const { x, z } = lamp.position;
      w.post(x, z, POST_PROPS.lamp);
      w.clearDecor(x, z, 0.2, 0.2);
    }
    gbAll.build((k) => surfaceMat(k)).forEach((m) => this.group.add(m));
    // Garden beds
    this.bedMeshes = [];
    h.beds.forEach((bed, i) => {
      const [bx, bz] = slots.beds[i]; const by = y(bx + 0.5, bz + 0.5);
      const gb = new GeoBuilder(); gb.box(bed.watered ? 'farmland_wet' : 'farmland', bx + 0.06, by, bz + 0.06, bx + 0.94, by + 0.14, bz + 0.94, 1);
      gb.build((k) => surfaceMat(k, { fade: false })).forEach((m) => this.group.add(m));
      if (bed.crop) {
        const def = ITEMS[bed.crop + '_seed'] || ITEMS[{ herb: 'herb_seed', moonpetal: 'moon_seed' }[bed.crop]];
        const need = def?.days || 3; const stage = bed.days >= need ? 3 : Math.min(2, Math.floor(bed.days / need * 3));
        const t = spriteTexture(cropSprite(bed.crop, stage));
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, emissive: bed.crop === 'moonpetal' && stage === 3 ? 0x6090ff : 0, emissiveIntensity: 0.6 }));
        m.position.set(bx + 0.5, by + 0.12, bz + 0.5); m.rotation.x = SPRITE_TILT; m.castShadow = true; this.group.add(m);
      }
      inter({ kind: 'bed', bed: i, name: 'Garden Bed', x: bx + 0.5, z: bz + 1.1, r: 0.75 }, [bx + 0.5, bz + 0.5, 0.5, 0.65]); // include the raised back edge
    });
    // Training dummy entity
    if (h.built.dummy) { const [dx, dz] = slots.dummy; this.dummy = G.game.spawnEnemy('dummy', dx, dz, 1); block(dx, dz); w.clearDecor(dx, dz); }
  },
  unmount() {
    if (!this.group) return;
    for (const i of this.items) G.world.removeInteractable(i);
    G.world.group.remove(this.group); this.group.traverse((o) => o.geometry?.dispose());
    if (this.dummy) { this.dummy.remove(); G.entities = G.entities.filter((e) => e !== this.dummy); this.dummy = null; }
    for (const [x, z] of this.blocks) G.world.block(x, z, false);
    this.group = null;
    this.exterior = null;
  },
  refresh() {
    if (G.world?.id !== 'homestead') return;
    // Watering, harvesting and building facilities refresh the yard. Keep the
    // same house geometry on the GPU until an upgrade or a map change.
    const house = this.exterior?.level === G.save.home.level ? this.exterior.house : null;
    house?.removeFromParent();
    this.unmount();
    this.mount(house);
  },

  bedAction(i) {
    const bed = G.save.home.beds[i]; const ui = G.ui;
    // The prompt is in front of the bed. Aim at the soil itself.
    const [x, z] = G.world.def.slots.beds[i], plot = { x: x + 0.5, z: z + 0.5 };
    if (!bed.crop) {
      ui.panels.pickItem('Plant which seed?', (s) => ITEMS[s.id].type === 'seed', (id) => {
        if (!id) return;
        G.player.busy('plant', plot, () => {
          if (bed.crop || !Inv.remove(id, 1)) return;
          bed.crop = ITEMS[id].crop; bed.days = 0; bed.watered = G.save.time.weather === 'rain';
          skillXP('gardening', 2); this.refresh();
        });
      });
      return;
    }
    const seed = Object.values(ITEMS).find((it) => it.type === 'seed' && it.crop === bed.crop); const need = seed?.days || 3;
    if (bed.days >= need) {
      const n = (seed.yield || 1) + (hasTrait('green_thumb') ? 1 : 0) + (hasPerk('full_beds') ? 1 : 0);
      if (!Inv.fits(bed.crop, n)) { Events.emit('toast', { text: 'Bag is full!', kind: 'warn' }); return; } // the crop stays in the bed
      const crop = bed.crop; Inv.add(crop, n);
      if (hasPerk('seed_saver') && Math.random() < 1 / 3) { const sid = Object.keys(ITEMS).find((k) => ITEMS[k] === seed); if (sid) Inv.add(sid, 1); } // Gardening 3 (stats.js PERKS)
      bed.crop = null; bed.days = 0; Audio.sfx('trade_harvest'); skillXP('gardening', 4);
      G.world.particles.burst('leaf', G.player.pos.x, G.player.pos.y, G.player.pos.z, 12);
      Events.emit('harvest', { item: crop }); this.refresh(); return;
    }
    if (!bed.watered) {
      G.player.busy('water', plot, (hit) => {
        bed.watered = true; skillXP('gardening', 1);
        G.world.particles.burst('splash', hit.x, hit.y, hit.z, 10);
        this.refresh();
      });
      return;
    }
    Events.emit('toast', { text: `${ITEMS[bed.crop].name}: ${need - bed.days} day(s) to harvest`, kind: 'info' });
  },
  newDay(rain) {
    const h = G.save.home; let sold = 0;
    for (const bed of h.beds) { if (bed.crop && bed.watered) bed.days++; bed.watered = rain; }
    for (const s of h.shipping) sold += (ITEMS[s.id] ? worth(s.id) : 0) * s.n;
    h.shipping = [];
    if (sold) { G.save.gold += sold; Events.emit('gold', sold); }
    return sold;
  },
};

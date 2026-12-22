// Destinations for requests, favours and gathering. NPC conversations and hand-ins
// follow the speaker's current location in the shared quest marker resolver.
import { G } from '../core/state.js';
import { MOON_SPOTS } from '../data/errands.js';
import { FAVOURS } from '../data/favours.js';
import { ITEMS, RECIPES, SHOPS } from '../data/items.js';
import { getMap } from '../world/maps.js';
import { Errands } from './errands.js';
import { point, usePoint, homeMap, bedPoint, yardPoint, atHomestead } from './markerpoints.js';

const here = () => G.world?.id || G.save.map;
const carrying = (id) => G.save.inv?.some((q) => q.id === id);
const one = (p) => p ? [p] : [];
const waitOvernight = () => one(bedPoint());
const waypoint = (map, key, label) => point(map, ...getMap(map).waypoints[key], label);

function stored(...ids) {
  const h = G.save.home, matches = (q) => ids.includes(q.id);
  if (h?.built?.bin && h.shipping?.some(matches)) return yardPoint('bin', 'Take back from the Shipping Bin');
  if (h?.chest?.some(matches)) return usePoint(homeMap(), 'chest', 'Storage Chest');
  return null;
}

function closest(points) {
  const pos = G.player?.pos;
  if (pos && points[0]?.map === here()) {
    const dist = (p) => (p.x - pos.x) ** 2 + (p.z - pos.z) ** 2;
    points.sort((a, b) => dist(a) - dist(b));
  }
  return points.slice(0, 4);
}

function district(id) {
  const town = getMap('town'), gate = town.props.find((p) => p.district === id);
  return [point('town', gate.x, gate.z + 1.5 * (gate.side || 1), town.districts[id].name + ' gate')];
}

// A shop's door is also its counter. Respect Tobin's day off and district gates.
function shop(id, item, allowEarly = false) {
  const s = G.save, hour = s.time.min / 60, [start, end] = SHOPS[id].open;
  if (id === 'general' && s.ch2?.porch === s.time.day) return null;
  if ((id === 'bakery' && !s.town?.market) || (id === 'greenhouse' && !s.town?.gardens)) return null;
  if (hour >= end || (hour < start && !allowEarly)) return null;
  const b = getMap('town').buildings.find((b) => b.interact === id);
  const label = hour < start ? `${b.name} opens at ${start} AM` : `Buy ${ITEMS[item].name} at ${b.name}`;
  return point('town', b.door, b.z + b.d + 0.4, label);
}

function provisions(item, alternative) {
  const stash = stored(item);
  if (stash) return [stash];
  const door = shop('general', item) || shop(alternative, item) || shop('general', item, true) || shop(alternative, item, true);
  return door ? [door] : waitOvernight();
}
export const turnipSeedMarkers = () => provisions('turnip_seed', 'greenhouse');

export function bedsWhere(test, label) {
  const slots = getMap('homestead').slots.beds, beds = G.save.home?.beds || [];
  return closest(beds.flatMap((b, i) => {
    if (!test(b) || !slots[i]) return [];
    const [x, z] = slots[i];
    return [point('homestead', x + 0.5, z + 1.1, label)];
  }));
}
const ripeTurnips = () => bedsWhere((b) => b.crop === 'turnip' && b.days >= ITEMS.turnip_seed.days, 'Harvest turnips');

const resources = {
  wood: ['stump', 'Chop Old Stump'], stone: ['rock', 'Mine Fieldstone'], iron_ore: ['ore', 'Mine Iron Ore'],
  herb: ['herb', 'Pick Mendleaf'], berry: ['berry', 'Pick Wild Berries'], moonpetal: ['moonpetal', 'Moonpetal from 7 PM'],
};

function fishing(item) {
  const label = `Fish for ${ITEMS[item].name}`;
  if (here() === 'forest') {
    const [ox, oz] = getMap('forest').origin;
    return [point('forest', 49.5 + ox, 60.5 + oz, label)];
  }
  const map = atHomestead(here()) ? 'homestead' : 'town';
  return [waypoint(map, 'fishing_dock', label)];
}

export function resourceMarkers(item, todayOnly = false) {
  const stash = stored(item);
  if (stash) return [stash];
  if (item === 'turnip') return ripeTurnips();
  if (item === 'minnow' || item === 'trout') return fishing(item);
  if (!resources[item]) return [];
  const s = G.save, [kind, label] = resources[item];
  const maps = ['homestead', 'town', 'forest', 'millwater'];
  if (s.rank !== 'F' && (here() === 'deepwood' || s.flags?.seen_deepwood)) maps.push('deepwood');
  // From town, direct the player through the gate to the stumps and rocks south of their cottage.
  const first = here() === 'town' && (item === 'wood' || item === 'stone') ? 'homestead' : here();
  const order = maps.includes(first) ? [first, ...maps.filter((m) => m !== first)] : maps;
  for (const map of order) {
    const def = getMap(map), gardenGate = map === 'town' && !s.town?.gardens && def.props.find((p) => p.district === 'gardens');
    const picked = map === here() ? G.world?.resources?.filter((r) => r.harvested).map((r) => r.res.id) : null;
    const points = def.resources
      .filter((r) => r.kind === kind && s.resources?.[r.id] !== s.time.day && !picked?.includes(r.id) && (!gardenGate || r.z < gardenGate.z))
      .map((r) => point(map, r.x, r.z, label));
    if (map === 'town') {
      const store = { herb: 'apothecary', berry: 'general', wood: 'forge', stone: 'forge' }[item];
      const door = store && (!points.length || item === 'herb') && shop(store, item);
      if (door) points.push(door);
    }
    if (points.length) return closest(points);
  }
  return todayOnly ? [] : waitOvernight();
}

function relicMarkers(item) {
  const s = G.save;
  const stash = stored(item);
  if (stash) return [stash];
  if (carrying('relic') || carrying('relic_rift')) {
    return s.town?.artisan ? one(usePoint('appraisal', 'appraise', 'Appraisal Desk')) : district('artisan');
  }
  const relic = stored('relic', 'relic_rift');
  if (relic) return [relic];
  if (here() === 'gate_e') {
    const foes = G.entities.filter((e) => e.kind === 'enemy' && !e.dead);
    if (foes.length) return closest(foes.map((e) => point('gate_e', e.pos.x, e.pos.z, 'Defeat gate enemies')));
    return one(usePoint('gate_e', 'gate_chest', 'Open Gate Chest'));
  }
  if (s.rank !== 'F' && !(s.gates?.day === s.time.day && s.gates.cleared?.gate_e)) {
    const gate = getMap('gate_chamber').props.find((p) => p.gate === 'gate_e');
    return [point('gate_chamber', gate.x, gate.z + 1.5, 'E-Rank Gate')];
  }
  const hounds = here() === 'forest'
    ? G.entities.filter((e) => e.kind === 'enemy' && e.type === 'hound' && !e.dead).map((e) => e.pos)
    : getMap('forest').spawns.filter((p) => p.kind === 'hound' && (!p.if || p.if(s)));
  if (hounds.length) return closest(hounds.map((p) => point('forest', p.x, p.z, 'Hunt Rift Hounds')));
  return [waypoint('town', 'gate_w', 'Leave the woods and return for more hounds')];
}

function turnipMarkers(i) {
  const s = G.save, h = s.home;
  if (i === 0) {
    if (!h.built.garden) return [yardPoint('board', 'Build Garden Beds')];
    const ripe = ripeTurnips();
    if (ripe.length) return ripe;
    const dry = bedsWhere((b) => b.crop === 'turnip' && !b.watered, 'Water turnips');
    if (dry.length) return dry;
    const growing = h.beds.filter((b) => b.crop === 'turnip').length;
    const harvested = s.quests?.active?.sq_turnip?.prog?.[0] || 0;
    const empty = bedsWhere((b) => !b.crop, 'Plant Turnip Seeds');
    if (growing + harvested >= 3 || (growing && !empty.length)) return waitOvernight();
    if (empty.length && carrying('turnip_seed')) return empty.slice(0, 3 - harvested - growing);
    if (!empty.length) {
      // Other crops cannot be dug up early. Clear a ripe bed or tend it first.
      const ready = bedsWhere((b) => b.days >= Object.values(ITEMS).find((it) => it.crop === b.crop)?.days, 'Harvest to free a bed');
      if (ready.length) return ready;
      const thirsty = bedsWhere((b) => !b.watered, 'Water until ready to harvest');
      return thirsty.length ? thirsty : waitOvernight();
    }
    return turnipSeedMarkers();
  }
  if (!h.built.kitchen) return [yardPoint('board', 'Build a Hearth Kitchen')];
  if (i === 1) return one(usePoint(homeMap(), 'hearth', 'Cook at the hearth'));
  const plan = h.supper, guests = plan?.guests || [], tobin = guests.includes('tobin');
  if (plan?.served || (!tobin && guests.length >= h.level + 1) || s.time.min >= 21 * 60) return waitOvernight();
  if (s.time.min >= 18 * 60 && here() === homeMap() && !G.entities.some((e) => e.seat && e.id === 'tobin')) {
    return [waypoint('homestead', 'house_front', 'Step outside and come back in')];
  }
  const portions = guests.length + (tobin ? 1 : 2);
  if (!s.inv.some((q) => q.n >= portions && RECIPES.cook.some((r) => r.out === q.id))) {
    return one(usePoint(homeMap(), 'hearth', `Cook ${portions} portions of one dish`));
  }
  return one(usePoint(homeMap(), 'supper', 'Serve supper from 6 PM to 9 PM'));
}

export function errandMarkers(id, i) {
  const s = G.save;
  // Four favours are conversations throughout. The others share their item
  // source with contracts, except for the purchases and appraisal below.
  const favour = FAVOURS[id]?.objectives[i];
  if (favour?.type === 'have') {
    if (favour.target === 'corroded_trinket') return relicMarkers(favour.target);
    if (favour.target === 'honey') return provisions('honey', 'bakery');
    return resourceMarkers(favour.target);
  }
  if (id === 'sq_ore' && i === 0) return resourceMarkers('iron_ore');
  if (id === 'sq_turnip') return turnipMarkers(i);
  if (id === 'sq_mill') {
    if (i === 1) return one(usePoint('millwater', 'land_mill', 'Inspect Mill Wheel'));
    const guard = here() === 'millwater' && G.entities.find((e) => e.tag === 'wildrift' && !e.dead);
    const at = guard?.pos || getMap('millwater').triggers.find((t) => t.id === 'wildrift');
    return [point('millwater', at.x, at.z, 'Defeat Grindstone')];
  }
  if (id === 'sq_moon') {
    if (i === 0 && s.time.min >= 22 * 60) return waitOvernight();
    if (i === 1) {
      const foes = Errands.moonFoes?.filter((e) => !e.dead && G.entities.includes(e));
      if (foes?.length) return foes.map((e) => point('forest', e.pos.x, e.pos.z, 'Protect Lio'));
      if (Errands.moonPick) return [waypoint('forest', Errands.moonPick.key, 'Stay with Lio')];
      return MOON_SPOTS.filter((key) => !s.errands?.moonDone?.includes(key))
        .map((key) => waypoint('forest', key, 'Guard Lio from 7 PM'));
    }
    return [waypoint('town', 'gate_w', i === 0 ? 'Meet Lio from 6 PM to 10 PM' : 'Walk Lio home')];
  }
  if (id === 'sq_knight') {
    if (i === 0) return s.town?.gardens ? one(usePoint('library', 'knight_records', 'Founding Records')) : district('gardens');
    if (i === 1 && s.rank !== 'F') {
      const tree = getMap('deepwood').props.find((p) => p.use?.oldest);
      return [point('deepwood', tree.x, tree.z + tree.use.dz, 'Listen to the Oldest Tree')];
    }
    if (i === 3) return relicMarkers('old_guard_sabre');
    if (i === 4) return one(stored('old_guard_sabre'));
    if (i === 5 && s.flags?.knight_cut_day === s.time.day) return waitOvernight();
  }
  // Thessaly's lesson starts with a companion of the player's choice. There is
  // no fixed destination until they agree to come, when the NPC resolver takes over.
  return [];
}

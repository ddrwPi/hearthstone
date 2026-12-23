// Build a fresh route when Bram's map opens. The paused game keeps the pins
// still, and reopening picks up moving NPCs, gathered resources and new steps.
import { G } from '../core/state.js';
import { QUESTS } from '../data/story.js';
import { AREAS } from '../data/land.js';
import { getMap } from '../world/maps.js';
import { Quests } from './quests.js';
import { tracked } from './tracking.js';
import { point, npcMarker, usePoint, homeMap, atHomestead } from './markerpoints.js';
import { npcLocation } from './questguide.js';
import { storyMarkers } from './storymarkers.js';
import { errandMarkers } from './errandmarkers.js';
import { contractMarkers } from './contractmarkers.js';
import { Story1 } from './story1.js';

export function region(map) {
  if (map === 'rift') return 'forest';
  if (map === 'mill_cave') return 'millwater';
  if (atHomestead(map)) return 'homestead';
  return AREAS[map] ? map : 'town';
}

function passages(map) {
  const def = getMap(map);
  const paths = def.exits.map((e) => ({ to: e.to, x: (e.x0 + e.x1) / 2, z: (e.z0 + e.z1) / 2 }));
  for (const b of def.buildings) if (b.enter) paths.push({ to: b.enter.map, x: b.door ?? b.x + b.w / 2, z: b.z + b.d + 0.4 });
  if (map === 'homestead') {
    const h = def.slots.house;
    paths.push({ to: homeMap(), x: h.x + h.w / 2, z: h.z + h.d + 0.5 });
  }
  if (map === homeMap() || map === 'cellar') {
    const p = usePoint(map, map === 'cellar' ? 'ladder' : 'hatch');
    if (p) paths.push({ ...p, to: map === 'cellar' ? homeMap() : 'cellar' });
  }
  for (const p of def.props) {
    if (p.hidden && !(map === G.world.id && G.world.interactables?.some((it) => it.kind === 'portal' && it.x === p.x && it.z === p.z + 1.2))) continue;
    if (p.kind === 'gateportal') paths.push({ to: p.gate, x: p.x, z: p.z + 1.5 });
    if (p.kind === 'rift_gate' && !G.save.flags.warden_defeated) paths.push({ to: 'rift', x: p.x, z: p.z + 1.6 });
    if (p.kind === 'portal') paths.push({ to: def.exitTo?.[0] || 'forest', x: p.x, z: p.z + 1.2 });
  }
  // Millwater has a way out on either bank. Prefer the nearer exit.
  if (map === G.world.id && G.player) {
    const dist = (p) => Math.hypot(p.x - G.player.pos.x, p.z - G.player.pos.z);
    paths.sort((a, b) => dist(a) - dist(b));
  }
  return paths;
}

// Each stop is the real door, staircase or exit that takes the player to the next map.
export function route(from, destination) {
  if (from === destination) return [];
  const queue = [{ map: from, steps: [] }], seen = new Set([from]);
  for (const { map, steps } of queue) {
    for (const { to, x, z } of passages(map)) {
      if (seen.has(to)) continue;
      seen.add(to);
      const label = to.endsWith('_up') ? 'Go upstairs' : map.endsWith('_up') ? 'Go downstairs'
        : to === homeMap() && map === 'homestead' ? 'Enter your home' : 'To ' + getMap(to).name.replace(/^The /, 'the ');
      const next = [...steps, { ...point(map, x, z, label), to }];
      if (to === destination) return next;
      queue.push({ map: to, steps: next });
    }
  }
  return [];
}

export function questMap() {
  const selection = tracked();
  if (!selection) return null;
  const { key, title, contract, guide } = selection;
  const targets = [], notes = [];
  function person(id) {
    const p = npcMarker(id, key);
    if (p) targets.push(p);
    else notes.push(npcLocation(id, key));
  }
  if (contract) {
    notes.push(guide.expired || [guide.progress, guide.hint].filter(Boolean).join(' · '));
    if (contract.to && guide.ready) person(contract.to);
    else if (!guide.expired) targets.push(...contractMarkers(contract));
  } else {
    const resolve = QUESTS[key].kind === 'main' ? storyMarkers : errandMarkers;
    for (const step of Quests.steps(key)) {
      notes.push(step.text);
      if (step.npc) person(step.npc);
      else targets.push(...resolve(key, step.index));
    }
  }
  const pins = targets.filter(Boolean);
  if (!pins.length && Story1.urgent() && key !== 'q_tremor') notes.push('Bring Wren home before you can sleep.');
  const maps = [...new Set(pins.map((p) => p.map))];
  const paths = maps.flatMap((map) => route(G.world.id, map));
  const stops = paths.filter((p, i) => paths.findIndex((q) => q.map === p.map && q.to === p.to) === i);
  return { title, note: notes.filter(Boolean).join(' · '), pins, maps, stops };
}

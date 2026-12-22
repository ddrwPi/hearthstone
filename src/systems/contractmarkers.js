// Contract targets. The Journal routes ready deliveries to their recipients.
import { G } from '../core/state.js';
import { ENEMIES } from '../data/enemies.js';
import { GATE_TIERS } from '../data/gates.js';
import { ITEMS } from '../data/items.js';
import { getMap } from '../world/maps.js';
import { resourceMarkers } from './errandmarkers.js';
import { point } from './markerpoints.js';
import { Rank } from './rank.js';

function liveTargets(map, matches, label) {
  const p = G.player?.pos;
  const foes = G.entities.filter((e) => e.kind === 'enemy' && !e.dead && e.alive !== false && e.targetable !== false && matches(e));
  if (p) {
    const distance = (e) => (e.pos.x - p.x) ** 2 + (e.pos.z - p.z) ** 2;
    foes.sort((a, b) => distance(a) - distance(b));
  }
  return foes.slice(0, 4).map((e) => point(map, e.pos.x, e.pos.z, label || e.named || ENEMIES[e.type].name));
}

function gateArch(id) {
  const s = G.save, tier = GATE_TIERS[id];
  if (!tier || !Rank.holds(tier.rank)) return [];
  if (s.gates?.day === s.time.day && s.gates.cleared?.[id]) return [];
  const arch = getMap('gate_chamber').props.find((p) => p.gate === id);
  return arch ? [point('gate_chamber', arch.x, arch.z + 1.5, tier.name)] : [];
}

function hunt(map, kind) {
  const live = liveTargets(map, (e) => e.type === kind);
  if (live.length) return live;
  // Prefer the D-Rank Gate for Wisps when setting out from town. In the woods
  // follow the actual spawns, which change as hearths are lit and rifts close.
  if (kind === 'wisp' && (map === 'town' || map === 'gate_chamber')) {
    const gate = gateArch('gate_d');
    if (gate.length) return gate;
  }
  const woods = kind === 'wisp' ? ['deepwood', 'forest', 'millwater'] : ['forest', 'millwater'];
  for (const id of woods) {
    // Empty packs on the current map stay empty until you leave and return.
    if (id === map || (id === 'deepwood' && !Rank.holds('E'))) continue;
    const sites = getMap(id).spawns.filter((sp) => sp.kind === kind && (!sp.if || sp.if(G.save)));
    if (sites.length) return sites.slice(0, 4).map((sp) => point(id, sp.x, sp.z, ENEMIES[kind].name));
  }
  return [];
}

export function contractMarkers(b) {
  if (!G.save || !b || b.failed || b.claimed || b.taken === false) return [];
  const map = G.world?.id || G.save.map;
  if (b.done) {
    const board = getMap('town').props.find((p) => p.interact === 'bounty');
    return [point('town', board.x, board.z + 0.7, 'Bounty Board')];
  }
  if (b.type === 'deliver') {
    if (b.target !== '#fish') return resourceMarkers(b.target, true); // sleeping would expire the contract
    // Maddy accepts mixed catches. Use the same item type as the hand-in.
    const home = G.save.home, fish = (q) => ITEMS[q.id]?.type === 'fish';
    const stored = (home.built.bin && home.shipping?.find(fish)) || home.chest?.find(fish);
    if (stored) return resourceMarkers(stored.id, true);
    return resourceMarkers('minnow', true).map((p) => ({ ...p, label: 'Catch any fish' }));
  }
  if (b.named) {
    const { name, at, map: wood } = b.named;
    return map === wood ? liveTargets(map, (e) => e.tag === b.target, name) : [point(wood, at[0], at[1], name)];
  }
  if (b.type === 'kill') return hunt(map, b.target);
  if (b.type === 'gate_clear') return map === b.target ? liveTargets(map, () => true) : gateArch(b.target);
  return [];
}

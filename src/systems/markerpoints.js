// All pins use the same world coordinates as G.player.pos. MapBuilder has already
// added the map origin to props, waypoints, exits and doors.
import { G } from '../core/state.js';
import { getMap } from '../world/maps.js';
import { HOME_MAPS } from '../world/interiors.js';
import { Base } from './base.js';
import { Story1 } from './story1.js';
import { npcPlan } from './questguide.js';

export const point = (map, x, z, label) => ({ map, x, z, label });
export const homeMap = () => Base.homeMap();
export const atHomestead = (map) => map === 'homestead' || map === 'cellar' || HOME_MAPS.includes(map);
export const bedPoint = () => Story1.urgent() ? null : usePoint(Base.bedMap(), 'home_bed', 'Sleep until morning');

// The outdoor Home Board and Shipping Bin are used from the lane in front of them.
export function yardPoint(key, label) {
  const [x, z] = getMap('homestead').slots[key];
  return point('homestead', x, z + 0.8, label);
}

export function usePoint(map, kind, label) {
  const live = G.world?.id === map && G.world.interactables?.find((p) => p.kind === kind);
  if (live) return point(map, live.x, live.z, label || live.name);
  for (const p of getMap(map).props) {
    if (p.hidden || (p.if && !p.if(G.save))) continue;
    const use = p.dyn?.(G.save)?.use || p.use;
    if (use?.kind === kind) return point(map, p.x + (use.dx || 0), p.z + (use.dz ?? 0.9), label || use.name);
  }
  return null;
}

export function npcMarker(id, quest) {
  const who = npcPlan(id, quest);
  if (!who || who.offDuty) return null;
  const { npc, def, plan } = who;
  if (npc?.visibleNow && npc.pos) return point(G.world.id, npc.pos.x, npc.pos.z, def.name);
  if (plan.inside && plan.awake && !plan.recovering) {
    const house = getMap('town').buildings.find((b) => b.owner && b.id === plan.inside);
    if (house) return point('town', house.door, house.z + house.d + 0.55, 'Visit ' + def.name);
  }
  if (!plan.map || plan.follow || plan.map === '@outside') return null;
  const pos = getMap(plan.map).waypoints[plan.wp];
  if (!pos) return null;
  return point(plan.map, pos[0], pos[1], plan.shelter ? def.name + ' · nearby shelter' : def.name);
}

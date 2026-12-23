// Whereabouts (WORLD_PLAN.md §6, step 4a): one answer to "where is this person now": on which map, at which spot,
// or indoors in which building, awake or asleep. Worked out from the hour, the weather, the story and their
// routine (Life.schedule), never stored. npc.js walks them there; world.js lights the windows of the homes people
// are awake in.
//
// A spot named 'tavern:corner' is the spot `corner` on the map `tavern`; a bare name is a spot on the town map.
import { G } from '../core/state.js';
import { Time } from './time.js';
import { Supper } from './supper.js';
import { Life } from './life.js';
import { TOWNSFOLK } from '../data/townsfolk.js';
import { HOUSEHOLDS } from '../data/residences.js';
import { household, livesWithYou } from '../data/households.js';
import { VILLAGERS, villagerId } from '../data/npcs.js';
import { Outings } from './outings.js';
import { Scenes } from './scenes.js';
import { REST_DAYS } from '../data/team.js';

// Allow for a walk across town before a visit. The two families stay up to see
// each other home. Lights-out uses the full game day (06:00 to 26:00).
const BEDTIME = {
  v_marten: 23.5, maddy: 23.5, goldie: 23.5, nell: 23, odessa: 23,
  sable: 25.5, calder: 27, jessamy: 25.5, rhea: 25.5,
};
export const HOMES = {
  v_lisle: { b: 'inn', district: 'residential' },
  v_gaunt: { b: 'inn', district: 'residential' },
};
for (const v of VILLAGERS) if (v.home) HOMES['v_' + villagerId(v)] = v.home;
for (const t of TOWNSFOLK) HOMES[t.id] = t.home;
for (const { id, owner, district } of HOUSEHOLDS) {
  for (const member of household(owner)) HOMES[member] = { b: id, owner, district, bed: BEDTIME[member] ?? HOMES[member]?.bed ?? 24 };
}
// Rooms a routine can put someone in (a spot named 'tavern:corner'): townsfolk are made for these maps too.
export const ROOMS = new Set(['tavern', 'library', 'appraisal']);
// Hours out of doors: [out, in]. Everyone else is out from six until ten.
const HOURS = { sable: [16, 23] };
const OUT = [6, 22];

// The buildings people live in that light up for them alone. Shops, the inn and the halls keep their own lamps.
export const PRIVATE = new Set(HOUSEHOLDS.map((r) => r.id));

const bare = (id) => id.replace(/^v_/, '');
// Your Hearthbond, once she has moved in (systems/romance.js): she sleeps at yours, comes and goes by your gate, and
// stays an hour longer in the mornings, for breakfast.
const YOURS = { edge: 'homestead_gate', yours: true, bed: 23 };
// Who has come to watch a trial in the ring just now (systems/notice.js).
export const Crowd = { ids: new Set() };

export const Where = {
  home(id) { return livesWithYou(id, G.save) ? YOURS : HOMES[id] || null; },
  hours(id) { return HOURS[id] || OUT; },

  // Where someone is now: { map, wp } out of doors on a map; { inside: building, awake } at home; { away: true }
  // when the story or their arrival keeps them out of the town altogether; { shelter: true } in the rain.
  now(npc) {
    const id = npc.id, def = npc.def, h = Time.hour();
    if (def.hideUntilFlag && !G.save.flags[def.hideUntilFlag]) return { away: true };
    if (G.story?.hidden?.(bare(id))) return { away: true }; // somewhere the story has put them out of sight
    if (npc.alwaysVisible) return { map: G.world.def.id, wp: def.at || npc.scheduleWaypoint() }; // Sable at the rift
    { const fell = G.save.team?.[id]?.fell; if (fell != null && G.save.time.day < fell + REST_DAYS) { const hm = this.home(id); return hm ? { inside: hm.b || '@home', awake: true, recovering: true } : { away: true }; } } // a companion carried home after a fall rests there (systems/team.js)
    if (Supper.waiting(id)) return { map: 'town', wp: 'homestead_gate' }; // asked to supper: at your gate from six
    if (Crowd.ids.has(id) && h >= 6 && h < 22) return { map: 'town', wp: 'ring_watch' }; // watching a trial
    const story = G.story?.spotFor?.(bare(id));
    if (!story) { const o = Outings.spotFor(id); if (o) return o; } // walking with you, or out on a visit (systems/outings.js)
    if (!story) { const sc = Scenes.spotFor(id); if (sc) return sc; } // in one of today's town scenes (systems/scenes.js)
    const yours = livesWithYou(id, G.save), [out0, inn] = def.hours || this.hours(id), home = this.home(id);
    const out = yours ? Math.min(out0 + 1, 9) : out0; // breakfast at home before she goes out
    const off = (def.days && !def.days.includes(Time.weekday())) || (def.offHours && h >= def.offHours[0] && h < def.offHours[1]); // not one of their days in the square; or off while someone else holds their post
    if (off || h < out || h >= inn) { // the story can move someone by day, but at night they go home like everyone
      if (!home) return { away: true };
      const hour = Time.t.min / 60; // unlike the clock face, this stays past 24 for late shifts
      const breakfast = hour < out && (yours ? hour >= 6 : home.owner && hour >= out - 2);
      const awake = !off && (!!breakfast || (hour >= inn && hour < (home.bed ?? 23)));
      // The same plan that lights a window in town puts the host at their own
      // mark in the room. A partner who has moved out has no mark here.
      if (awake && home.owner && G.world?.def?.resident === home.owner) return { map: G.world.id, wp: id, awake };
      return { inside: home.b || '@home', awake }; // '@home': a district gate, the road out, or your gate
    }
    if (!story && Time.t.weather === 'rain' && (npc.villager || def.rainIndoors) && !def.allWeather) return { map: 'town', shelter: true, wp: npc.scheduleWaypoint() };
    const wp = story || npc.scheduleWaypoint();
    const k = wp.indexOf(':');
    return k > 0 ? { map: wp.slice(0, k), wp: wp.slice(k + 1) } : { map: 'town', wp };
  },
};

// Today's spot from someone's routine: a festival's, the weekday's or the everyday one (systems/life.js).
export function routineSpot(def, id) {
  const sch = Life.schedule(def, id), h = Time.hour(); let wp = sch[0][1];
  for (const [hr, w] of sch) if (h >= hr) wp = w;
  return wp;
}

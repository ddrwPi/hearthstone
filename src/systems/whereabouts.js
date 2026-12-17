// Whereabouts (WORLD_PLAN.md §6, step 4a): one answer to "where is this person now": on which map, at which spot,
// or indoors in which building, awake or asleep. Worked out from the hour, the weather, the story and their
// routine (Life.schedule), never stored. npc.js walks them there; world.js lights the windows of the homes people
// are awake in.
//
// A spot named 'tavern:corner' is the spot `corner` on the map `tavern`; a bare name is a spot on the town map.
// Homes and hours below are placeholders for Drew: canon says what people do, not where they sleep.
import { G } from '../core/state.js';
import { Time } from './time.js';
import { Supper } from './supper.js';
import { Life } from './life.js';
import { TOWNSFOLK } from '../data/townsfolk.js';
import { VILLAGERS, villagerId } from '../data/npcs.js';
import { Outings } from './outings.js';
import { Scenes } from './scenes.js';
import { REST_DAYS } from '../data/team.js';

// Where each drawn person lives: a building on the town map, and the district it stands in (closed districts are
// walled off, so someone whose home is behind a shut gate goes home through the gate). `bed`: lights out.
export const HOMES = {
  mira: { b: 'mira_house', bed: 23.5 },
  garrick: { b: 'forge', bed: 22.5 },          // the rooms behind the forge
  lio: { b: 'apoth', bed: 23 },                // over the shop
  tobin: { b: 'store', bed: 22.5 },            // upstairs
  pell: { b: 'house_nw', bed: 22.5 },          // with her grandfather Marten
  hollis: { b: 'cottage_a', district: 'residential', bed: 23 },
  wren: { b: 'inn', district: 'residential' }, // her mother Maddy cooks at the inn
  percy: { b: 'inn', district: 'residential' },
  sable: { b: 'inn', district: 'residential' },
  thessaly: { b: 'enchanter', district: 'artisan' },
  v_lisle: { b: 'inn', district: 'residential' },
  v_gaunt: { b: 'inn', district: 'residential' },
  calloway: { b: 'academy', district: 'combat' }, // her quarters at the Academy (bondable from step 4g)
  // Step 4e: the three bondable townsfolk (the fourteen villagers name their own `home` in npcs.js)
  linnet: { b: 'appraisal', district: 'artisan', bed: 23 }, // the rooms over the Appraisal Office
  goldie: { b: 'shelter', district: 'residential', bed: 22 }, // the back room of the shelter
  calder: { b: 'tavern', district: 'leisure', bed: 27 }, // a room over the tavern; he plays until three
  jessamy: { gate: 'gatequarter' }, // her father's house, deeper in the Gate Quarter (step 4f)
  rhea: { b: 'inn', district: 'residential' }, // lodging at the inn; Agathe has given up charging her for tea
  // Step 4g: villagers who became bondable keep the homes they had as villagers
  nell: { b: 'bakery', district: 'market', bed: 21.5 },
  maddy: { b: 'inn', district: 'residential', bed: 21 },
  odessa: { b: 'inn', district: 'residential' },
};
for (const v of VILLAGERS) if (v.home) HOMES['v_' + villagerId(v)] = v.home;
// The unnamed (data/townsfolk.js): a house, a district they live deeper in, or the road out.
for (const t of TOWNSFOLK) HOMES[t.id] = t.home;
// Rooms a routine can put someone in (a spot named 'tavern:corner'): townsfolk are made for these maps too.
export const ROOMS = new Set(['tavern', 'library', 'appraisal']);
// Hours out of doors: [out, in]. Everyone else is out from six until ten.
const HOURS = { sable: [16, 23] };
const OUT = [6, 22];

// The buildings people live in that light up for them alone. Shops, the inn and the halls keep their own lamps.
export const PRIVATE = new Set(Object.values(HOMES).map((h) => h.b).filter((b) => b && !['inn', 'academy', 'enchanter', 'tavern', 'bakery', 'bathhouse', 'hospital', 'appraisal', 'shelter'].includes(b))); // the inn, halls and places of work keep their own lamps

const bare = (id) => id.replace(/^v_/, '');
// Your Hearthbond, once she has moved in (systems/romance.js): she sleeps at yours, comes and goes by your gate, and
// stays an hour longer in the mornings, for breakfast.
const YOURS = { edge: 'homestead_gate', yours: true, bed: 23 };
const livesWithYou = (id) => G.save?.romance?.partner === id && G.save.romance.movedIn != null;
// Who has come to watch a trial in the ring just now (systems/notice.js).
export const Crowd = { ids: new Set() };

export const Where = {
  home(id) { return livesWithYou(id) ? YOURS : HOMES[id] || null; },
  hours(id) { return HOURS[id] || OUT; },

  // Where someone is now: { map, wp } out of doors on a map; { inside: building, awake } at home; { away: true }
  // when the story or their arrival keeps them out of the town altogether; { shelter: true } in the rain.
  now(npc) {
    const id = npc.id, def = npc.def, h = Time.hour();
    if (def.hideUntilFlag && !G.save.flags[def.hideUntilFlag]) return { away: true };
    if (G.story?.hidden?.(bare(id))) return { away: true }; // somewhere the story has put them out of sight
    if (npc.alwaysVisible) return { map: G.world.def.id, wp: def.at || npc.scheduleWaypoint() }; // Sable at the rift
    { const fell = G.save.team?.[id]?.fell; if (fell != null && G.save.time.day < fell + REST_DAYS) { const hm = this.home(id); return hm ? { inside: hm.b || '@home', awake: true } : { away: true }; } } // a companion carried home after a fall rests there (systems/team.js)
    if (Supper.waiting(id)) return { map: 'town', wp: 'homestead_gate' }; // asked to supper: at your gate from six
    if (Crowd.ids.has(id) && h >= 6 && h < 22) return { map: 'town', wp: 'ring_watch' }; // watching a trial
    const story = G.story?.spotFor?.(bare(id));
    if (!story) { const o = Outings.spotFor(id); if (o) return o; } // walking with you, or out on a visit (systems/outings.js)
    if (!story) { const sc = Scenes.spotFor(id); if (sc) return sc; } // in one of today's town scenes (systems/scenes.js)
    const yours = livesWithYou(id), [out0, inn] = def.hours || this.hours(id), home = this.home(id);
    const out = yours ? Math.min(out0 + 1, 9) : out0; // breakfast at home before she goes out
    const off = (def.days && !def.days.includes(Time.weekday())) || (def.offHours && h >= def.offHours[0] && h < def.offHours[1]); // not one of their days in the square; or off while someone else holds their post
    if (off || h < out || h >= inn) { // the story can move someone by day, but at night they go home like everyone
      if (!home) return { away: true };
      return { inside: home.b || '@home', awake: (!off && h >= inn && h < (home.bed ?? 23)) || (yours && h >= 6 && h < out) }; // '@home': a district gate, the road out, or your gate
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

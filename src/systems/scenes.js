// Town scenes (WORLD_PLAN.md §6, "Scenes you cannot lose"; step 4e). The pool is data/scenes.js. Each morning (the
// first time anything asks on a new day) the unseen scenes possible today are rolled: a scene's chance starts at
// BASE and climbs by CLIMB for every day it was possible and not set, so nothing waits forever on bad luck. At most
// PER_DAY are set. On its day its people go to its spot for its hours (systems/whereabouts.js asks spotFor), and when
// you are near enough to hear, it plays over their heads (systems/voices.js asks start). Seen once you were in earshot
// for its middle line; otherwise it may start again later that day, and if the day ends unseen it goes back in the pool.
//
// Saved as save.scenes, made on first use: { day, today: [ids], seen: { id: day }, wait: { id: days } }.
import { G } from '../core/state.js';
import { Time } from './time.js';
import { Life } from './life.js';
import { passes } from './talk_schema.js';
import { SCENES } from '../data/scenes.js';
import { NPCS, VILLAGERS, villagerId } from '../data/npcs.js';

const BASE = 0.3, CLIMB = 0.2, PER_DAY = 2, RETRY = 40; // RETRY: real seconds before a scene you walked away from may start again
const BY_ID = Object.fromEntries(SCENES.map((s) => [s.id, s]));
const defOf = (id) => NPCS[id] || VILLAGERS.find((v) => villagerId(v) === id) || null;
const entityId = (id) => (NPCS[id] ? id : 'v_' + id);
const OUT = [6, 22];

function save() {
  const s = (G.save.scenes ||= {});
  s.seen ||= {}; s.wait ||= {}; s.today ||= [];
  return s;
}
// Where a scene is today: its spot, or the first of its { when, at } choices that holds.
function placeOf(sc, f) {
  if (typeof sc.where === 'string') return sc.where;
  for (const w of sc.where) if (!w.when || passes(w.when, f)) return w.at;
  return null;
}
const split = (wp) => { const k = wp.indexOf(':'); return k > 0 ? { map: wp.slice(0, k), wp: wp.slice(k + 1) } : { map: 'town', wp }; };

export const Scenes = {
  retryAt: {}, // scene id -> G.elapsed before which it won't start again

  // Can this scene happen today? Its day, season and conditions, and every one of its people in town for its hours.
  possible(sc, f = Life.routineFacts()) {
    const s = G.save, wd = Time.weekday(), [a, b] = sc.hours;
    if (sc.days && !sc.days.includes(wd)) return false;
    if (sc.season && !sc.season.includes(Time.season())) return false;
    if (sc.when && !passes(sc.when, f)) return false;
    if (!placeOf(sc, f)) return false;
    for (const id of sc.who) {
      const d = defOf(id); if (!d) return false;
      if (d.hideUntilFlag && !s.flags?.[d.hideUntilFlag]) return false;
      if (d.days && !d.days.includes(wd)) return false;
      if (G.story?.hidden?.(id)) return false;
      const [out, inn] = d.hours || (id === 'sable' ? [16, 23] : OUT);
      if (a < out || b > inn) return false;
    }
    return true;
  },

  // Roll the pool for today, once.
  roll() {
    const st = save(), day = G.save.time.day;
    if (st.day === day) return st.today;
    st.day = day; st.today = []; this.retryAt = {};
    const f = Life.routineFacts();
    const cands = SCENES.filter((sc) => !st.seen[sc.id] && this.possible(sc, f));
    const set = [];
    for (const sc of cands.sort((x, y) => (st.wait[y.id] || 0) - (st.wait[x.id] || 0) || Math.random() - 0.5)) {
      const busy = set.some((o) => o.who.some((w) => sc.who.includes(w))); // one scene a day per person
      if (set.length < PER_DAY && !busy && Math.random() < Math.min(1, BASE + CLIMB * (st.wait[sc.id] || 0))) set.push(sc);
      else st.wait[sc.id] = (st.wait[sc.id] || 0) + 1;
    }
    for (const sc of set) delete st.wait[sc.id];
    st.today = set.map((sc) => sc.id);
    return st.today;
  },

  // Today's scenes not yet seen, and the one (if any) this person is in right now.
  live() { const st = save(); return this.roll().filter((id) => !st.seen[id]).map((id) => BY_ID[id]).filter(Boolean); },
  now(sc) { const h = Time.hour(); return h >= sc.hours[0] && h < sc.hours[1] && (sc.rain || G.save.time.weather !== 'rain'); },
  // For systems/whereabouts.js: where someone in a scene on now should be, or null. Talk ids or entity ids.
  spotFor(id) {
    if (!G.save?.time) return null;
    const tid = id.replace(/^v_/, '');
    for (const sc of this.live()) if (sc.who.includes(tid) && this.now(sc)) { const wp = placeOf(sc, Life.routineFacts()); return wp ? split(wp) : null; }
    return null;
  },
  // For systems/voices.js: a scene ready to play here and now, with its cast (talk id -> entity), or null.
  ready(here, near) {
    for (const sc of this.live()) {
      if (!this.now(sc) || (this.retryAt[sc.id] ?? -1) > G.elapsed) continue;
      const p = split(placeOf(sc, Life.routineFacts()) || ''); if (p.map !== G.world.def.id) continue;
      const at = G.world.def.waypoints?.[p.wp]; if (!at || !near(at)) continue;
      if (!sc.who.every((id) => here[id] && here[id].wp === p.wp && Math.hypot(here[id].pos.x - at[0], here[id].pos.z - at[1]) < 2.4)) continue;
      return { sc, at, cast: Object.fromEntries(sc.who.map((id) => [id, here[id]])) };
    }
    return null;
  },
  mid(sc) { return sc.mid ?? Math.floor(sc.lines.length / 2); },
  seen(id) { const st = save(); if (!st.seen[id]) { st.seen[id] = G.save.time.day; delete st.wait[id]; } },
  ended(id) { if (!save().seen[id]) this.retryAt[id] = G.elapsed + RETRY; },
  // A line pointing at one of today's scenes, for the unnamed and the tavern rumour; null if none is still to come.
  pointer() {
    const h = Time.hour(), up = this.live().filter((sc) => h < sc.hours[1] && sc.pointer);
    return up.length ? up[Math.floor(Math.random() * up.length)].pointer : null;
  },
  entityId,
};

// Out in the land (WORLD_PLAN.md §6 layer 4 and §7; step 4d): visitors in held land, and a friend on the road.
//
// - Visitors. Once the Whisperwood's hearth is lit, people go out there on their day (data/outings.js VISITS) and
//   are found at their place: Garrick fishing at the ford, Hollis at the burners' camp (he sells you timber),
//   Wren measuring the day after a tremor, Tobin at Bram's cairn once you have started it, Sable in the Hollow at
//   dusk (talk to her too long and she goes). They walk out of town by the west road and back the same way.
// - Company. Ask a friend at 3 hearts or more, where they are, on a day and hour they are free; they walk with you
//   in the town and the land, wait outside gates, rifts and houses, say something about the places you pass, and go
//   home at their hour or when you send them. One at a time (two come with the Companion Lodge, step 4f).
//
// Saved (save.company): who is walking with you today, and which places they have spoken of.
import { G, Events } from '../core/state.js';
import { Time } from './time.js';
import { Land } from './land.js';
import { Inv } from './inventory.js';
import { heartsOf } from './stats.js';
import { Voices } from './voices.js';
import { Memory, talkSave } from './memory.js';
import { TALK } from '../data/talk/index.js';
import { NPCS, npcShortName } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { AREAS } from '../data/land.js';
import { VISITS, VISIT_LINES, SABLE_LEAVES, COMPANY, COMPANY_MIN_HEARTS, COMPANY_LINES, STORY_STAYS } from '../data/outings.js';
import { TEAM, REST_DAYS } from '../data/team.js';
// A friend on the team (data/team.js) who can fight: she comes with you anywhere out of doors, gates and rifts too.
const fights = (id) => !!TEAM[id]?.joins(G.save);

export const WILD = new Set(Object.keys(AREAS)); // the land maps people can be met on
const WALKS = new Set(['town', 'homestead', ...WILD]); // where a friend walks with you; anywhere else they wait outside
const pick = (a) => Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a;

// Seeing the lantern's memory tells the player. The town hears about Bram only after Tobin does.
function knowsBram(id) {
  if (!G.save.flags.tobin_told) return false;
  if (id === 'tobin') return true;
  const news = talkSave().log.find((e) => e.type === 'bram');
  if (!news) return !!G.save.flags.lantern_returned; // old save, or the news has aged out of the log
  return Memory.knows(id, news, { delay: TALK[id]?.gossipDelay, minSize: TALK[id]?.gossipMinSize });
}

export const Outings = {
  talks: {}, fightAt: -99, lastMap: null, homeSaid: null,

  init() {
    Events.on('kill', () => { // a word after a fight, now and then
      const c = this.near(), lines = COMPANY_LINES[c?.id]?.fight;
      if (!lines?.length || c.moonPick || G.elapsed - this.fightAt < 25 || Math.random() > 0.4) return;
      this.fightAt = G.elapsed; setTimeout(() => Voices.sayText(c, pick(lines)), 1200);
    });
  },

  // ---------------- Visitors
  // The visit this person is on right now, or null.
  visit(id) {
    const v = VISITS[id], s = G.save; if (!v || !s?.land) return null;
    const h = Time.hour();
    if ((!v.anyway && !Land.lit(v.map)) || h < v.from || h >= v.until || Time.t.weather === 'rain') return null;
    if (v.days && !v.days.includes(Time.weekday())) return null;
    if (v.afterTremor && s.notice?.tremor !== s.time.day - 1) return null;
    if (v.when && !v.when(s)) return null;
    if (v.leaveAfter && (this.talks[`${s.time.day}:${id}`] || 0) > v.leaveAfter) return null;
    if (this.companion() === id) return null;
    const t = s.team?.[id]; if (t?.fell != null && s.time.day < t.fell + REST_DAYS) return null; // carried home after a fall: resting, not out
    return v;
  },
  // Who might be met on this map today (game.js makes them when the map loads).
  peopleFor(map) {
    const ids = Object.keys(VISITS).filter((id) => VISITS[id].map === map);
    const c = this.companion(); if (c && !ids.includes(c)) ids.push(c);
    return ids.filter((id) => NPCS[id]);
  },
  // For Where.now: following you, waiting outside, or out on a visit.
  spotFor(id) {
    if (this.companion() === id) { const here = G.world?.def.id; return WALKS.has(here) || (fights(id) && G.world && !G.world.def.indoor) ? { map: here, wp: '@you', follow: true } : { map: '@outside', wp: 'wait' }; }
    const v = this.visit(id); return v ? { map: v.map, wp: v.at } : null;
  },
  // Talking to someone out on a visit: what they say first, once a visit, and whether they have had enough.
  noteTalk(id) {
    const v = this.visit(id); if (!v) return null;
    const k = `${G.save.time.day}:${id}`, n = (this.talks[k] = (this.talks[k] || 0) + 1);
    if (v.leaveAfter && n > v.leaveAfter) return SABLE_LEAVES;
    return n === 1 ? pick(VISIT_LINES[id] || []) : null;
  },
  sells(id) { const v = this.visit(id); return v?.sells && G.world?.def.id === v.map ? v.sells : null; },
  buy(id) {
    const o = this.sells(id); if (!o) return null;
    if (G.save.gold < o.gold) return "You're short. Come back when you've got it.";
    G.save.gold -= o.gold; Events.emit('gold', -o.gold); Inv.give(o.item, o.n);
    return `There. ${o.n} ${ITEMS[o.item]?.name || o.item}, good and dry.`;
  },

  // ---------------- Company
  companion() {
    const c = G.save?.company; if (!c?.id || c.day !== G.save.time.day) return null;
    return c.id;
  },
  canAsk(id) {
    const r = COMPANY[id]; if (!r || this.companion() || (heartsOf(id) < COMPANY_MIN_HEARTS && !fights(id))) return false; // a companion comes once she has joined, whatever her hearts
    const h = Time.hour(); if (h < r.from || h >= r.until - 1) return false;
    return !G.story?.spotFor?.(id) && !G.story?.hidden?.(id) && !(NPCS[id].hideUntilFlag && !G.save.flags[NPCS[id].hideUntilFlag]);
  },
  ask(id) {
    const r = COMPANY[id], L = COMPANY_LINES[id];
    const t = G.save.team?.[id]; // a companion resting after a fall, or tired for want of the shared meal (systems/team.js): said first
    if (t && t.fell != null && G.save.time.day < t.fell + REST_DAYS) return L.resting || L.no;
    if (t && t.tired === G.save.time.day) return L.tired || L.no;
    const busy = (r.days && !r.days.includes(Time.weekday())) || talkSave().mood?.[id] === 'busy' || this.visit(id);
    if (busy) return L.no;
    G.save.company = { id, day: G.save.time.day, said: {} }; this.homeSaid = null; this.lastMap = G.world.def.id;
    Events.emit('toast', { text: `${npcShortName(id) || id} walks with you.`, kind: 'bond' });
    return pick(L.yes);
  },
  // Someone you asked along can be sent home; someone the story walks beside you stays till the story is done
  // with them, and says so (data/outings.js STORY_STAYS).
  stays(id) { return this.companion() === id && G.save.company.story ? pick(STORY_STAYS[id] || STORY_STAYS.anyone) : null; },
  dismiss(line = 'done') {
    const id = this.companion(); if (!id || G.save.company.story) return null;
    G.save.company.id = null; Events.emit('toast', { text: `${npcShortName(id) || id} heads home.`, kind: 'bond' });
    return COMPANY_LINES[id][line];
  },
  // The companion entity, if it is on this map and near you.
  near(r = 9) {
    const id = this.companion(); if (!id) return null;
    const e = G.entities.find((x) => x.kind === 'npc' && x.id === id && x.visibleNow);
    return e && Math.hypot(e.pos.x - G.player.pos.x, e.pos.z - G.player.pos.z) < r ? e : null;
  },

  update() {
    const id = this.companion(); if (!id || G.save.company.story || !G.started || !G.world || G.cutscene || G.game.transitioning) return; // `story`: walked in by the story (systems/story1.js)
    const c = G.save.company, L = COMPANY_LINES[id], here = G.world.def.id;
    if (Time.hour() >= COMPANY[id].until) { // their hour: a word, and off home
      const e = this.near(20); if (e) Voices.sayText(e, L.home);
      this.dismiss('home'); return;
    }
    const e = this.near(); if (!e || G.paused || G.ui?.dialogue?.active) return;
    const say = (key) => { if (c.said[key] || !L[key]) return false; c.said[key] = true; Voices.sayText(e, pick(L[key])); return true; };
    if (this.lastMap !== here) { this.lastMap = here; this.enterT = G.elapsed; }
    if (G.elapsed - this.enterT > 2 && say(here)) return; // a word about where you have come to
    const marks = AREAS[here]?.marks, o = G.world.def.origin || [0, 0], p = G.player.pos;
    if (marks) for (const m of marks) {
      if (c.said[m.id] || (m.id === 'hollow' && c.said.hollowBram) || Math.hypot(m.x + o[0] - p.x, m.z + o[1] - p.z) >= 4.5) continue;
      if (say(m.id === 'hollow' && L.hollowBram && knowsBram(id) ? 'hollowBram' : m.id)) return;
    }
  },
};

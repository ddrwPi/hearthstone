// Life between conversations (TALK_SYSTEM.md §9): the morning mood (step 3), and the week (step 5): weekday
// routines, festival days and the pacing of big story beats. Gossip timing lives in memory.js.
//
// Each morning every person with a talk file wakes up `bright`, `fine`, `low` or `busy`. The roll is weighted by:
//   - their temper (`temper` in their talk file: a weight per mood, and an optional lean for the weather);
//   - the weather (`rain: 'bright'` adds weight to bright on a rainy morning);
//   - a story beat they told you in the last two days that has a `feel`;
//   - a gift they loved yesterday;
//   - what the story is doing to the town (story2.js `moodLean`: the cold in Chapter 2);
//   - festivals, once there are any (everyone is bright);
//   - chance, seeded by the day and the person, so reloading a save gives the same mood.
// A loved gift also lifts the mood at once; a disliked one takes the shine off a bright day.
// Mood is never shown. It picks greetings and lines with a `mood:` field, and a busy person says no to supper.
import { G, Events } from '../core/state.js';
import { TALK } from '../data/talk/index.js';
import { talkSave } from './memory.js';
import { MOODS, passes } from './talk_schema.js';
import { festivalOn } from '../data/calendar.js';
import { beatWindow, beatKey } from './talk.js';
import { Time } from './time.js';

const TOWN_TEMPER = { bright: 2, fine: 5, low: 1, busy: 1 }; // for anyone whose file has no temper
const WEATHER_LEAN = 3, BEAT_LEAN = 4, GIFT_LEAN = 3, FEEL_DAYS = 2, FESTIVAL_LEAN = 8;

// A number in [0, 1) from the day and the person: the same every time for the same morning.
function chance(day, id) {
  let h = 2166136261 ^ day;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export const Life = {
  init() {
    Events.on('newday', () => { if (G.save) { this.dropCache(); this.pace(); this.roll(); } });
    for (const ev of ['flag', 'quest_start', 'quest_done']) Events.on(ev, () => this.dropCache()); // a routine may wait on these
    Events.on('gift', (d) => {
      if (!G.save || !d?.npc) return;
      const t = talkSave(); this.ensure();
      if (d.pref === 'love') { t.mood[d.npc] = 'bright'; (t.lift ||= {})[d.npc] = G.save.time.day; }
      else if (d.pref === 'dislike' && t.mood[d.npc] === 'bright') t.mood[d.npc] = 'fine';
    });
  },

  // The weights one person wakes up with today, before chance. Also what the debug overlay shows.
  weights(id) {
    const s = G.save, t = talkSave(), day = s.time.day, file = TALK[id] || {};
    const temper = file.temper || TOWN_TEMPER, w = {};
    for (const m of MOODS) w[m] = temper[m] || 0;
    const lean = (m, n) => { if (m in w) w[m] += n; };
    const wx = s.time.weather; if (temper[wx]) lean(temper[wx], WEATHER_LEAN);
    for (const b of file.beats || []) if (b.feel && t.said[b.id] != null && day - t.said[b.id] <= FEEL_DAYS) lean(b.feel, BEAT_LEAN);
    if (t.lift?.[id] === day - 1) lean('bright', GIFT_LEAN);
    const story = G.story?.moodLean?.(id); if (story) for (const [m, n] of Object.entries(story)) lean(m, n);
    if (festivalOn(s)) lean('bright', FESTIVAL_LEAN); // everyone is bright on a festival
    return w;
  },

  // Everyone's mood for today.
  roll() {
    const t = talkSave(), day = G.save.time.day;
    for (const id of Object.keys(TALK)) {
      const w = this.weights(id), total = MOODS.reduce((a, m) => a + w[m], 0);
      let r = chance(day, id) * total, mood = 'fine';
      for (const m of MOODS) { if (w[m] <= 0) continue; if (r < w[m]) { mood = m; break; } r -= w[m]; }
      t.mood[id] = mood;
    }
    t.moodDay = day;
  },

  // Roll if today's moods haven't been rolled yet (an old save, or the first talk after loading).
  ensure() { if (G.save && talkSave().moodDay !== G.save.time.day) this.roll(); },

  // ---------------------------------------------------------------- the week (step 5)
  // Whether a town district is open (its works paid for, its rank held, not shut by the story). The town map knows;
  // from indoors, the last town map seen does, or failing that the save's own record.
  districtOpen(id) {
    if (G.world?.id === 'town') this.town = G.world;
    return this.town ? this.town.districtOpen(id) : !!G.save?.town?.[id];
  },
  // The few facts a routine's `when` may test: flags, quests, the chapter, the weather and open districts.
  routineFacts() {
    const s = G.save, f = { 'time.weather': s.time.weather, 'time.festival': festivalOn(s) };
    for (const [k, v] of Object.entries(s.flags || {})) f['flag.' + k] = v;
    for (const q of Object.keys(s.quests?.active || {})) f['quest.' + q] = 'active';
    for (const q of s.quests?.completed || []) f['quest.' + q] = 'done';
    let ch = 1; for (let n = 2; n <= 10; n++) if (s.flags?.[`ch${n}_started`]) ch = n; f['story.chapter'] = ch;
    return new Proxy(f, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' && k.startsWith('town.open.') ? this.districtOpen(k.slice(10)) : undefined) });
  },
  // Today's schedule for someone (npcs.js): a held festival's `fest` schedule; else that weekday's `week` entry, a
  // list of [hour, spot] or { when, at } (used only while `when` holds); else their everyday `schedule`. Worked out
  // once an hour per person: npc.js asks every frame.
  schedule(def, id) {
    const s = G.save, key = `${s.time.day}:${Math.floor(Time.hour())}:${s.time.weather}`; // hour() is fractional; flags and quests drop the cache
    const c = (this.cache ||= {}); if (c[id]?.key === key) return c[id].sch;
    const fest = festivalOn(s); let sch = null;
    if (fest && def.fest?.[fest]) sch = pickRoutine(def.fest[fest], this);
    if (!sch && def.week?.[Time.weekday()]) sch = pickRoutine(def.week[Time.weekday()], this);
    sch ||= def.schedule;
    c[id] = { key, sch }; return sch;
  },
  dropCache() { this.cache = {}; },

  // Pacing: at most one big beat (`size: 3`) a day across the town. Each morning, if more than one big clock beat
  // would open today, the first in file order keeps the day and the others slide to tomorrow (their window slides
  // with them; save.talk.slide). Gated big beats are held back at telling time instead (talk.js).
  pace() {
    const t = talkSave(), day = G.save.time.day; t.slide ||= {};
    const due = [];
    for (const [id, file] of Object.entries(TALK)) for (const b of file.beats || []) {
      if ((b.size || 1) < 3 || !b.opens || t.beats[id]?.[beatKey(b)]) continue;
      const w = beatWindow(b); if (w?.open === day) due.push(b);
    }
    for (const b of due.slice(1)) t.slide[beatKey(b)] = (t.slide[beatKey(b)] || 0) + 1;
  },
};

// A weekday or festival entry: a plain schedule, or { when, at } that applies only while `when` holds, or a list
// of such alternatives (the first that applies wins).
function pickRoutine(entry, life) {
  if (Array.isArray(entry) && Array.isArray(entry[0])) return entry;
  const alts = Array.isArray(entry) ? entry : [entry], f = life.routineFacts();
  for (const a of alts) if (!a.when || passes(a.when, f)) return a.at;
  return null;
}

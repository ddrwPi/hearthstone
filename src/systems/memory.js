// Memory: a capped log of what happened, so people can talk about it later (TALK_SYSTEM.md §4).
// Each entry records when, where, how big, and which townsfolk saw it. Everyone else hears later, by gossip.
import { G, Events } from '../core/state.js';

// The events worth remembering. Each game event maps to a kind of news and its size (1 small, 2 notable, 3 big),
// or to nothing. Kinds are what lines test with `npc.knows.<kind>`, so they're specific: a koi, not just a fish.
const NEWS = {
  kill: (d) => (d?.boss ? ['kill', 3] : null),                        // only the Warden is a boss today
  rank: (r) => ['rank', 3, { rank: r }],
  levelup: (lv) => ['levelup', 1, { level: lv }],
  build: (d) => (d?.id === 'house' ? ['home', 2] : ['build', 1]),     // the house, or a facility
  pass_out: () => ['collapse', 2],                                     // asleep in the lane at 2 AM
  faint: () => ['faint', 2],                                           // beaten in a fight and carried home
  catch: (d) => (d?.id === 'koi' ? ['koi', 2] : ['catch', 1]),
  gift: () => ['gift', 1],
  dice: (d) => (d?.won ? ['dice_win', d.stake >= 100 ? 2 : 1] : ['dice_loss', 1]),
  trial_clear: (d) => (d?.first ? ['trial', 2] : null),                // first clears only
  gate_clear: (d) => ['gate', d?.first ? 2 : 1],
  appraise: (d) => (['rare', 'legendary'].includes(d?.rarity) ? ['find', 2] : null),
  adopt: () => ['pet', 2],
  supper: (d) => (d?.guests?.length ? ['supper', 2] : null),             // supper at the house, with company; the guests saw it
  bram: () => ['bram', 3],                                             // you told Tobin what became of Bram (Chapter 2); the town has it within the week
  quest_done: () => ['quest_done', 1],
  festival: () => ['festival', 3],                                     // not emitted yet: no festivals
  story: () => ['story', 2],                                           // not emitted yet: no side stories
  recruit: () => ['recruit', 3],
  vow: (d) => (d?.kind === 'love' ? ['vow', 3, { who: d.id }] : null),        // a romantic Hearthbond sworn (systems/romance.js); the town has it within the week                                       // not emitted yet: no recruitment
};
// Every kind of news, for the lint script.
export const NEWS_TYPES = ['kill', 'rank', 'levelup', 'home', 'build', 'collapse', 'faint', 'koi', 'catch', 'gift',
  'dice_win', 'dice_loss', 'trial', 'gate', 'find', 'pet', 'supper', 'bram', 'quest_done', 'festival', 'story', 'recruit', 'vow'];
const CAP = 200, KEEP_BIG_DAYS = 30, SEEN_RANGE = 8;
export const FRESH_DAYS = 14; // older news is no longer something to bring up

export const talkId = (entityId) => String(entityId).replace(/^v_/, '');

// The talk save block, created the first time it's needed (old saves don't have it).
export function talkSave() {
  const t = (G.save.talk ||= {});
  t.log ||= []; t.reacted ||= {}; t.said ||= {}; t.beats ||= {}; t.mood ||= {}; t.lastTalk ||= {};
  t.exchanges ||= {}; t.more ||= {}; t.cur ||= {}; t.flagDay ||= {}; t.n ||= {};
  t.bigBeatDay ||= 0; t.seq ||= 0;
  return t;
}

export const Memory = {
  init() {
    for (const type of Object.keys(NEWS)) Events.on(type, (d) => this.add(type, d));
    // When each flag was set and each quest finished, so a beat can open "two days after ch2_started".
    Events.on('flag', (d) => { if (G.save && d?.id) talkSave().flagDay[d.id] ??= G.save.time.day; });
    Events.on('quest_done', (d) => { if (G.save && d?.id) talkSave().flagDay['q:' + d.id] ??= G.save.time.day; });
    Events.on('newday', () => { if (G.save) this.syncFlags(); });
  },

  add(event, data) {
    if (!G.save || !G.started) return null;
    const news = NEWS[event]?.(data); if (!news) return null;
    const [type, size, extra] = news, t = talkSave();
    const e = {
      id: 'm' + (++t.seq), type,
      data: extra || (data && typeof data === 'object' ? { ...data } : {}),
      day: G.save.time.day, min: Math.floor(G.save.time.min), place: G.world?.id || null, size, seenBy: this.witnesses(),
    };
    t.log.push(e); this.prune(t);
    return e;
  },

  // Townsfolk standing within about 8 tiles of the player right now.
  witnesses() {
    const p = G.player?.pos; if (!p) return [];
    const out = new Set();
    for (const e of G.entities) {
      if (e.kind !== 'npc' || e.visibleNow === false || e.group?.visible === false) continue;
      if (Math.hypot(e.pos.x - p.x, e.pos.z - p.z) <= SEEN_RANGE) out.add(talkId(e.id));
    }
    return [...out];
  },

  // Keep the newest 200, but never forget something big from the last 30 days.
  prune(t) {
    const today = G.save.time.day;
    while (t.log.length > CAP) {
      const i = t.log.findIndex((e) => !(e.size >= 3 && today - e.day < KEEP_BIG_DAYS));
      if (i < 0) break;
      t.log.splice(i, 1);
    }
  },

  // Flags set (and quests finished) before the talk system existed count from the day it first sees them.
  syncFlags() {
    const t = talkSave(), day = G.save.time.day;
    for (const [k, v] of Object.entries(G.save.flags || {})) if (v) t.flagDay[k] ??= day;
    for (const q of G.save.quests?.completed || []) t.flagDay['q:' + q] ??= day;
  },

  // Does this person know about this entry? 'saw' if they were there; 'heard' once gossip has reached them.
  // `delay` is days for news to reach them; big news is a day faster. `minSize`: smaller news never reaches them.
  knows(id, e, { delay = 2, minSize = 1 } = {}) {
    // Supper replies distinguish dining at the table from just being in the room.
    const witnesses = e.type === 'supper' && Array.isArray(e.data?.guests) ? e.data.guests : e.seenBy;
    if (witnesses?.includes(id)) return 'saw';
    if (e.size < minSize) return null;
    const wait = Math.max(0, delay - (e.size >= 3 ? 1 : 0));
    return G.save.time.day - e.day >= wait ? 'heard' : null;
  },

  // For each type of news: the newest fresh entry this person knows about, and how.
  known(id, gossip) {
    const t = talkSave(), today = G.save.time.day, out = {};
    for (let i = t.log.length - 1; i >= 0; i--) {
      const e = t.log[i];
      if (today - e.day > FRESH_DAYS) break;
      if (out[e.type]) continue;
      const how = this.knows(id, e, gossip);
      if (how) out[e.type] = { how, entry: e };
    }
    return out;
  },
};

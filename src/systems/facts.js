// Facts: one flat snapshot of everything a line can test, for one person at one moment (TALK_SYSTEM.md §5).
// The names are declared in talk_schema.js. Built only when someone is about to speak, never every frame.
import { G } from '../core/state.js';
import { Time } from './time.js';
import { derived, heartsOf } from './stats.js';
import { Memory, talkSave } from './memory.js';
import { arcOf } from './talk_schema.js';
import { Life } from './life.js';
import { festivalOn, festivalDay } from '../data/calendar.js';

// Highest chapter started. Chapter 1 starts with the game; later chapters set chN_started when they open.
export function chapter() {
  let ch = 1; const f = G.save.flags || {};
  for (let n = 2; n <= 10; n++) if (f[`ch${n}_started`]) ch = n;
  return ch;
}

function spotOf(id) {
  const e = G.entities.find((x) => x.kind === 'npc' && !x.forestSable && (x.id === id || x.id === 'v_' + id));
  return e ? { map: G.world?.id || null, spot: e.wp || null } : { map: null, spot: null };
}

export const Facts = {
  // `file` is the person's talk file (for gossip speed).
  build(id, file = {}) {
    const s = G.save, t = talkSave(), today = s.time.day, b = s.bonds[id];
    Memory.syncFlags(); Life.ensure(); // today's moods, if this save hasn't rolled them yet
    const ch = chapter(), where = spotOf(id);
    const f = {
      'time.hour': Math.floor(s.time.min / 60),
      'time.weekday': Time.weekday(),
      'time.season': Time.season(),
      'time.day': Time.dayOfSeason(),
      'time.dayCount': today,
      'time.year': Math.floor((today - 1) / 120) + 1,
      'time.weather': s.time.weather,
      'time.festival': festivalOn(s),
      'time.festivalDay': festivalDay(s),
      'place.map': where.map,
      'place.spot': where.spot,
      'story.chapter': ch,
      'story.arc': arcOf(ch),
      'you.rank': s.rank,
      'you.level': s.level,
      'you.hpPct': Math.max(0, Math.min(1, s.hp / derived().maxHp)),
      'you.gold': s.gold,
      'you.home': s.home?.level || 0,
      'you.weapon': s.equip?.weapon || null,
      'you.brought': (s.recruits || []).length,
      'you.pet': s.pets?.out || null,
      'you.company': (s.company?.day === today && s.company.id) || null, // the friend walking with you today (systems/outings.js)
      'you.newWeapon': !!(s.equip?.weapon && s.notice?.weapon?.id === s.equip.weapon && today - s.notice.weapon.day <= 1), // changed today or yesterday (systems/notice.js)
      'npc.hearts': b ? heartsOf(id) : 0,
      'npc.mood': t.mood[id] || 'fine',
      'npc.awayDays': t.lastTalk[id] != null ? today - t.lastTalk[id] : b?.talked ? today - b.talked : null,
      'npc.beat': null, // filled in by the selector
      'npc.met': b ? !!b.met : !!t.n[id],
      'npc.talks': t.n[id] || 0,
      'npc.saidToday': t.lastTalk[id] === today || b?.talked === today,
      'npc.giftToday': b?.gifted === today,
      'npc.turn': b?.turn || null, // the romance road (systems/romance.js)
      'npc.vow': b?.vow || null,
      'npc.courting': !!b && b.turn === 'more' && heartsOf(id) >= 6 && !s.romance?.partner,
      'npc.livesWithYou': s.romance?.partner === id && s.romance?.movedIn != null,
      'you.partner': s.romance?.partner || null,
      'town.festivalsRestored': Object.keys(s.festivals || {}).length,
    };
    // A friend can remember a courtship even after the player has changed their mind.
    if (!s.romance?.partner) for (const [who, bond] of Object.entries(s.bonds)) {
      if (bond.turn === 'more' && heartsOf(who) >= 6) f['you.courting.' + who] = true;
    }
    for (const [k, v] of Object.entries(s.flags || {})) f['flag.' + k] = v;
    for (const d of ['market', 'artisan', 'gatequarter', 'gardens', 'residential', 'leisure', 'coach', 'combat']) f['town.open.' + d] = Life.districtOpen(d);
    for (const [k, v] of Object.entries(s.ss || {})) f['ss.' + k] = v;
    for (const q of Object.keys(s.quests?.active || {})) f['quest.' + q] = 'active';
    for (const q of s.quests?.completed || []) f['quest.' + q] = 'done';
    const known = Memory.known(id, { delay: file.gossipDelay ?? 2, minSize: file.gossipMinSize ?? 1 });
    for (const [type, k] of Object.entries(known)) f['npc.knows.' + type] = k.how;
    Object.defineProperty(f, '_known', { value: known }); // the entries behind npc.knows.*, for reactions
    // A side story you haven't started reads as step 0, so `'ss.x': '<3'` holds before it begins.
    return new Proxy(f, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' && k.startsWith('ss.') ? 0 : undefined) });
  },
};

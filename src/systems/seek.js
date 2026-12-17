// Being sought out (WORLD_PLAN.md §6, "Being sought out"; step 4e). Decided 2026-12-15: people may come to you, but
// never as a major interruption.
//
// - At most once a day, across the whole town: each day one person who has a favour to offer you (data/favours.js) may
//   be chosen (CHANCE), never before HOURS[0] or after HOURS[1].
// - When you are on their map and within CALL_RANGE, they call your name in a line over their head, wave, and wait where
//   they stand, facing you, calling again every CALL_GAP seconds. The game never pauses and control is never taken.
// - Never while you are in a fight or anywhere but the town and its rooms, during a scene or a staged moment, in a
//   conversation or a menu, or after ten at night.
// - Walk over and talk, and their favour is the first thing they say. Walk on, and after WAIT game minutes from their
//   first call they go back to their day; the favour is left for you in the letterbox on Gale-day (systems/post.js).
//
// Saved as save.seek, made on first use: { day, id (talk id), quest, state: 'chosen' | 'calling' | 'done', since }.
import { G } from '../core/state.js';
import { Time } from './time.js';
import { Quests } from './quests.js';
import { Voices } from './voices.js';
import { Where } from './whereabouts.js';
import { QUESTS } from '../data/story.js';
import { NPCS } from '../data/npcs.js';
import { Post } from './post.js';

const CHANCE = 0.6, HOURS = [8, 21.5], CALL_RANGE = 16, CALL_GAP = 22, WAIT = 120, NEAR = 2.6;
const CALLS = ['{name}! Have you got a minute?', '{name}! Over here, if you can!', 'Oh, {name}! A word?', '{name}! Wait up!'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const minutes = () => G.save.time.min;

function seek() { return (G.save.seek ||= {}); }
const entityOf = (id) => G.entities.find((e) => e.kind === 'npc' && (e.id === id || e.id === 'v_' + id) && !e.unnamed);

export const Seek = {
  lastCall: -1e9,

  // Each new day: perhaps choose one giver with a favour ready, who is out of doors in town today.
  choose() {
    const s = seek(), day = G.save.time.day; if (s.day === day) return s;
    if (s.state === 'calling' || s.state === 'chosen') this.miss(s); // yesterday's went unanswered
    Object.assign(s, { day, id: null, quest: null, state: 'done', since: null });
    const offers = Object.keys(QUESTS).filter((q) => QUESTS[q].kind === 'favour' && Quests.offerable(q));
    if (!offers.length || Math.random() > CHANCE) return s;
    const q = pick(offers);
    Object.assign(s, { id: QUESTS[q].giver, quest: q, state: 'chosen' });
    return s;
  },
  // Walked on: they try another day, and the ask goes in the letterbox.
  miss(s) { if (s.quest && Quests.offerable(s.quest)) Post.leave({ kind: 'favour', id: s.quest }); s.state = 'done'; this.clear(); },
  // You talked to them: whatever they wanted is said, so they stop calling.
  met(id) { const s = G.save?.seek; if (s && s.id === id && s.state !== 'done') { s.state = 'done'; this.clear(); } },
  clear() { for (const e of G.entities) if (e.seeking) e.seeking = false; },

  // Is now a time anyone may come to you?
  calm() {
    const h = Time.hour(), w = G.world;
    if (!G.started || !w || G.paused || G.cutscene || G.stage?.active || G.game?.transitioning || G.game?.busyFlow) return false;
    if (h < HOURS[0] || h >= HOURS[1]) return false;
    if (w.def.id !== 'town' && !w.def.indoor) return false; // never out in the wood, a rift or a gate
    if (w.def.gate || G.game?.bossActive || G.entities.some((e) => e.kind === 'enemy' && !e.dead && e.type !== 'dummy')) return false;
    if (Voices.ex?.scene || G.ui?.dialogue?.active) return false;
    return true;
  },

  update() {
    if (!G.save?.time || !G.started) return;
    const s = this.choose(); if (s.state === 'done' || !s.id) return;
    if (s.state === 'calling' && minutes() - s.since > WAIT) { this.miss(s); return; } // they gave up and went back to their day
    if (!Quests.offerable(s.quest)) { s.state = 'done'; this.clear(); return; } // you took it on some other way
    const e = entityOf(s.id);
    if (!e || !e.visibleNow || e.talking || e.staged || e.leaving) { if (e) e.seeking = false; return; }
    const plan = Where.now(e); if (!plan.wp || plan.shelter || plan.inside) { e.seeking = false; return; } // indoors or sheltering: not today, not now
    if (!this.calm()) return;
    const p = G.player.pos, d = Math.hypot(p.x - e.pos.x, p.z - e.pos.z);
    if (d > CALL_RANGE && s.state === 'chosen') return; // they haven't seen you yet
    e.seeking = true;
    if (s.state === 'chosen') { s.state = 'calling'; s.since = minutes(); e.idleT = 0; } // out of any pose, to wait for you
    if (d > NEAR && G.elapsed - this.lastCall > CALL_GAP) { // call your name and wave
      this.lastCall = G.elapsed; e.waveT = 1.3; e.lookT = 2; e.lookAt = null; e.setBubble?.('wave');
      Voices.sayText(e, pick(CALLS).replace('{name}', G.save.name.split(' ')[0]));
    }
  },
  // For the dialogue box's name: who is looking for you today, if anyone (the Bonds tab, tests).
  who() { const s = G.save?.seek; return s && s.state !== 'done' ? (NPCS[s.id]?.name || s.id) : null; },
};

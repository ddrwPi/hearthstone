// Chapter 2 at run time (CHAPTER2_PLAN.md): what the quests in data/story.js cannot say by themselves. The cellar
// and Bram's last night, Tobin's day on his porch, the wagon and the pit as staged scenes, the town going cold, and
// where people stand on the days the story moves them. Everything it remembers is in save.ch2 and save.flags, so a
// reload finds the same day. Its words are in data/ch2.js.
import * as THREE from 'three';
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { SCENES } from '../data/story.js';
import { CH2_TEXT, coldLevel, COLD_MAX, DRILL } from '../data/ch2.js';
import { npcShortName } from '../data/npcs.js';
import { skillXP } from './stats.js';
import { Quests } from './quests.js';
import { Inv } from './inventory.js';
import { Stage } from './stage.js';
import { Time } from './time.js';
import { Base } from './base.js';
import { Story1 } from './story1.js';
import { Errands } from './errands.js';
import { sceneOf as sc } from './score.js';

const st = () => (G.save.ch2 ||= {});
const today = () => G.save.time.day;
const hour = () => Math.floor(G.save.time.min / 60) % 24;
const play = (lines, done) => G.ui.dialogue.play(lines, done);
const raise = (id) => Events.emit('flag', { id }); // after a flag is set: quests and the talk system hear of it

// Stage takes local marks. Keep each group of actors tied to its landmark as the roads move.
function marksAt(waypoint) {
  const { waypoints, origin } = G.world.def, [x, z] = waypoints[waypoint];
  return (dx = 0, dz = 0, dir = 'down') => [x - origin[0] + dx, z - origin[1] + dz, dir];
}

// Windows that go dark, a few more each night of the cold. The forge and the Bureau never do.
const DARK_ORDER = ['tavern', 'theatre', 'house_nw', 'cottage_a', 'bathhouse', 'tailor', 'jeweller', 'library', 'bakery', 'mira_house', 'appraisal', 'cottage_b', 'greenhouse', 'shelter', 'inn', 'hospital', 'gate_chamber', 'store'];

export const Story2 = {
  init() {
    G.story = this;
    Events.on('reach', (d) => this.onReach(d?.id));
    Events.on('quest_start', (d) => this.onQuestStart(d.id));
    Events.on('objective', (d) => this.onObjective(d.id, d.i));
    Events.on('quest_done', (d) => this.onQuestDone(d.id));
  },

  // ---------------------------------------------------------------- the quests' side of things
  onQuestStart(id) {
    const s = G.save, f = s.flags;
    if (id === 'q2_coach') { // the wagon trade: Rusk opens the tavern if the town has not, so Lisle's order has something to shut
      if (!s.town?.leisure) { (s.town ||= {}).leisure = true; G.save.flags.leisure_by_coach = true; raise('leisure_by_coach'); }
    }
    if (id === 'q2_lessons') { // the ring becomes the Academy's; the Council pays for the gate if the town has not
      if (!s.town?.combat) { (s.town ||= {}).combat = true; G.save.flags.combat_by_order = true; }
      G.save.flags.academy_open = true; raise('academy_open');
    }
    if (id === 'q2_price') { // Gaunt pays for the Market works himself, if nobody has
      if (!s.town?.market) { (s.town ||= {}).market = true; G.save.flags.market_by_gaunt = true; }
      G.save.flags.gaunt_arrived = true; raise('gaunt_arrived');
    }
    if (id === 'q2_cold') { st().cold = today(); G.save.flags.cold_began = true; raise('cold_began'); }
    if (id === 'q2_grate') { G.save.flags.ward_broken = true; raise('ward_broken'); }
  },
  onObjective(id, i) {
    const s = G.save, f = s.flags;
    if (id === 'q2_word' && i === 0) { G.save.flags.audit_told = true; raise('audit_told'); } // the town's lines about it wait for this
    if (id === 'q2_kept' && i === 3) { // Tobin has the lantern until the morning, and the town will know within the week
      Inv.remove('bram_lantern', 1); st().porch = today();
      G.save.flags.tobin_told = true; raise('tobin_told');
      Events.emit('bram', {});
    }
  },
  onQuestDone(id) {
    const s = G.save, f = s.flags;
    if (id === 'q2_kept') { G.save.flags.soot_named = true; raise('soot_named'); }
    if (id === 'q2_grate') { G.save.flags.lesson_offered = true; setTimeout(() => G.ui?.banner('CHAPTER 2 COMPLETE', 'Embers in the Wall'), 400); }
  },
  onReach(id) {
    if (Stage.active || !G.save) return;
    const f = G.save.flags;
    if (id === 'coach_stop' && Quests.active('q2_coach') && !f.coach_arrived) this.coachScene();
    if (id === 'festival_rope' && Quests.active('q2_cold') && f.grounds_sank && !f.pit_seen) this.pitScene();
  },

  // ---------------------------------------------------------------- where people are
  // A waypoint for this person now, or null to follow their schedule. Ids are talk ids (no v_).
  spotFor(id) {
    const one = Story1.spotFor(id) || Errands.spotFor(id); if (one) return one; // Chapter 1's beats (systems/story1.js), a request's meeting place (systems/errands.js)
    const s = G.save; if (!s?.ch2 && !s?.flags?.coach_arrived) return null;
    const c = st(), h = hour();
    if (c.porch === today() && h >= 6 && h < 22) { // Tobin's day on his porch, and who comes by
      if (id === 'tobin') return 'store_porch';
      if (id === 'garrick' && h === 12) return 'porch_a';
      if (id === 'lio' && h === 15) return 'porch_b';
      if (id === 'mira' && h === 18) return 'porch_a';
    }
    if (Quests.active('q2_coach') && s.flags.coach_arrived) { // the audit: Lisle at her desk, Percy beside it, until you come
      if (id === 'lisle') return 'lisle_desk';
      if (id === 'percy') return 'percy_bureau';
      if (id === 'mira' && h >= 8 && h < 20) return 'bureau_desk';
    }
    if (id === 'calloway' && Quests.active('q2_lessons') && h >= 7 && h < 20) return Quests.objectiveDone('q2_lessons', 0) ? 'ring_watch' : 'academy_yard';
    return null;
  },
  hidden(id) { return Story1.hidden(id); },
  // What somebody says instead of their usual talk, today. Quest business is still first (Bonds.talk).
  talkOver(id) {
    const s = G.save, er = Errands.talkOver(id); if (er) return er; // a delivery they are waiting on, or the bellows
    if (id === 'tobin' && s.ch2?.porch === today()) return sc('porch');
    if (id === 'thessaly' && Quests.active('q2_grate') && !(s.flags.lantern_returned && Inv.count('bram_lantern'))) return sc('thessaly_no');
    const friend = this.friend(); // her first lesson, the day you bring somebody (story/side_stories.md, "Thessaly's Lessons")
    if (id === 'thessaly' && s.flags.ch2_done && !s.flags.ward_wide && friend) return [...SCENES.ward_lesson(npcShortName(friend) || 'your friend'), { fx: () => this.wardLearned() }, ...CH2_TEXT.wardLearned];
    if (id === 'calloway' && this.drillOn()) return [...CH2_TEXT.drillOffer, { choice: [
      { label: 'Fall in', fx: () => setTimeout(() => this.drill(), 80) },
      { label: 'Not today', then: CH2_TEXT.drillNo, fx: () => { st().drillNo = today(); } },
    ] }];
    return null;
  },
  // Whoever is walking with you today (systems/outings.js), not somebody the story walked in.
  friend() { const c = G.save.company; return c?.id && c.day === today() && !c.story ? c.id : null; },
  wardLearned() { const f = G.save.flags; if (f.ward_wide) return; G.save.flags.ward_wide = true; raise('ward_wide'); G.game.bonds.addPts('thessaly', 40, true); Audio.sfx('heal'); Events.emit('stats'); },

  // ---------------------------------------------------------------- Ember-day drill at the Academy
  // Once the Academy is open: Ember-day mornings, from seven until her letter at noon, once a day. Two hours in the line.
  drillOn() { const h = hour(), c = G.save.ch2 || {}; return Quests.done('q2_lessons') && Time.weekday() === 'Ember' && h >= DRILL.from && h < DRILL.until && c.drill !== today() && c.drillNo !== today(); },
  drill() {
    if (Stage.active) return;
    const s = G.save, c = st(), n = c.drills || 0;
    Stage.run([
      { fade: 1, t: 0.7 }, { fx: () => { s.time.min += DRILL.minutes; Audio.sfx('weapon_' + (s.equip.weapon ?? 'unarmed')); } }, { wait: 0.9 }, { fade: 0, t: 0.9 },
      { say: [...CH2_TEXT.drillAfter(!!s.flags.coach_arrived), ['calloway', CH2_TEXT.drillWord[n % CH2_TEXT.drillWord.length]], CH2_TEXT.drillDone] },
    ], () => { c.drill = today(); c.drills = n + 1; for (const k of DRILL.skills) skillXP(k, DRILL.xp); G.game.bonds.addPts('calloway', DRILL.bond, true); Events.emit('stats'); });
  },
  storeShut() { return G.save.ch2?.porch === today(); },
  coachShown(s) { if (!s?.quests?.active || !s.flags) return false; return !!(Stage.flags.coach || (Quests.active('q2_coach') && !s.flags.coach_arrived) || (s.flags.coach_arrived && Time.weekday() === 'Gale' && hour() < 16)); },

  // ---------------------------------------------------------------- the cold (§7)
  coldLevel() { return coldLevel(G.save); },
  // The cold wears on people (life.js): from the third cold day until the grate is mended, everyone leans low.
  // After Chapter 2 the cold has not lifted, so neither has the mood, quite: people have got used to it, no more.
  moodLean() { const n = this.coldLevel(); return n < 3 ? null : G.save.flags.ch2_done ? { low: 1 } : { low: n >= 6 ? 3 : 2 }; },
  darkWindow(id) { const n = this.coldLevel(); if (!n) return false; const k = DARK_ORDER.indexOf(id); return k >= 0 && k < 2 + n * 2; },
  fountainDead() { const c = G.save.ch2?.cold; return c != null && today() === c + 1; },
  // The System's report on waking, once a morning: the grounds sinking the day after the first cold night, then the
  // readings for as long as they change. The cold stops deepening at COLD_MAX, and the last report says so; after
  // that the mornings are quiet. The first cold morning has its own (the quest's `wake` scene).
  // Nothing is marked as said here: `morningSaid` does that once the lines have been read (systems/chapters.js), so a
  // game shut in the middle of them says them again when it is opened.
  morning() {
    this.said = null;
    const one = Story1.morning(); if (one.length) { this.said = () => Story1.morningSaid(); return one; } // Chapter 1: brought home after a night you did not choose (systems/story1.js)
    const s = G.save; if (!s.ch2 || s.ch2.morn === today()) return [];
    const c = st(), day = today(), n = this.coldLevel();
    if (Quests.active('q2_cold') && c.cold != null && day > c.cold && !s.flags.grounds_sank) { this.said = () => { c.morn = day; G.save.flags.grounds_sank = true; raise('grounds_sank'); }; return sc('sank_wake'); }
    if (n >= 3 && c.read !== n) {
      this.said = () => { c.morn = day; c.read = n; }; const fires = Math.max(9, 26 - n * 3);
      return [['system', `Overnight readings. Fires burning at dawn: ${fires}.`],
        ['system', n < COLD_MAX ? `The plaza is colder than yesterday.${s.flags.bram_known ? ' This house: holding.' : ''}` : `Plaza temperature unchanged since yesterday. Still below freezing.${s.flags.bram_known ? ' This house: holding.' : ''}`]];
    }
    c.morn = day; return [];
  },
  morningSaid() { const f = this.said; this.said = null; f?.(); },
  // Standing in a cold spot: RP stops coming back (player.js), and the first time it counts for "Cold Spots".
  update() {
    const f = G.save?.flags; if (f && !f.audit_told && (Quests.done('q2_word') || Quests.objectiveDone('q2_word', 0))) { f.audit_told = true; raise('audit_told'); } // a save from before this flag
    const p = G.player?.pos, w = G.world; if (!p || !w?.coldSpots?.length) return;
    const inside = w.coldAt(p.x, p.z);
    if (inside && !this.inCold) Events.emit('reach', { id: 'coldspot' });
    this.inCold = inside;
  },

  // ---------------------------------------------------------------- the cellar (§6)
  hatch() {
    const s = G.save;
    if (!(Quests.done('q2_word') || s.flags.seen_cellar) || s.home.level < 2) return play(CH2_TEXT.hatchCottage.map((l) => ['narrator', l]));
    const go = () => G.game.transition('cellar', 'ladder');
    if (s.flags.seen_cellar) return go();
    play(sc('cellar_open'), go);
  },
  ladder() { G.game.transition(Base.homeMap(), 'from_cellar'); },
  takeChess() {
    const f = G.save.flags; if (f.chess_taken) return;
    play(CH2_TEXT.chessTake.map((l) => ['narrator', l]), () => { G.save.flags.chess_taken = true; raise('chess_taken'); Inv.add('bram_chess', 1); G.game.rebuild(); });
  },
  // Bram's last night: the lantern lights, the record plays in the house as it was, and he speaks through it.
  lantern() {
    if (Stage.active) return;
    const f = G.save.flags, at = [G.player.pos.x, G.player.pos.z, 'up'];
    play(sc('lantern_lift'), () => {
      G.save.flags.lantern_lifted = true;
      const snow = () => { const P = G.world.particles; G.world.anims.push(() => { if (Stage.flags.snow && Math.random() < 0.35) P.spawn({ x: 4.5 + (Math.random() - 0.5) * 1.6, y: 2.4, z: 7.0 + Math.random() * 0.5, vx: (Math.random() - 0.5) * 0.3, vy: -0.5, vz: -0.6 - Math.random() * 0.6, life: 3.2, size: 0.07, color: 0xf2f6ff, alpha: 0.85, wander: 0.3 }); }); };
      Stage.run([
        { fade: 1, t: 1.0 },
        { go: 'past_cottage', at: [4.8, 3.9, 'up'], hide: true }, { grade: 'past' }, { fx: snow },
        { put: 'bram', at: [3.4, 2.5, 'up'] },
        { fade: 0, t: 1.4 },
        { say: sc('night_1') },
        { wait: 0.6 }, { say: sc('night_2') },
        { walk: 'bram', to: [6.5, 3.75] }, { face: 'bram', dir: 'down' }, { wait: 0.8 }, { fx: () => Audio.sfx('ui_ok') },
        { say: sc('night_3') },
        { walk: 'bram', to: [5.5, 2.5] }, { face: 'bram', dir: 'up' }, { set: 'violet' }, { fx: () => Audio.sfx('rift') },
        { wait: 1.2 }, { say: sc('night_4') },
        { walk: 'bram', to: [5.6, 2.9] }, { face: 'bram', dir: 'up' }, { wait: 0.5 }, { fx: () => Audio.sfx('pickup') }, { set: 'chessGone' }, { say: sc('night_box') },
        { walk: 'bram', to: [1.6, 4.1] }, { leave: 'bram' },
        { say: sc('night_5') }, { wait: 1.6 },
        { put: 'bram', at: [1.6, 4.1, 'right'] }, { light: 'bram', color: 0xffb050 }, { wait: 0.6 },
        { walk: 'bram', to: [4.3, 3.0] }, { face: 'bram', dir: 'up' },
        { say: sc('night_6') },
        { walk: 'bram', to: [4.5, 6.8] }, { walk: 'bram', to: [4.5, 8.8] }, { leave: 'bram' }, { set: 'doorOpen' },
        { say: sc('night_7') }, { wait: 1.2 },
        { set: 'fireDown' }, { set: 'violet', to: false }, { wait: 0.8 }, { say: sc('night_8') },
        { set: 'snow' }, { wait: 1.4 }, { say: sc('night_9') },
        { fx: () => { G.shake = 0.7; Audio.sfx('slam'); } }, { set: 'catGone' }, { wait: 0.6 }, { say: sc('night_10') },
        { fade: 1, t: 1.4 }, { grade: null },
        { go: 'cellar', at, quiet: true },
        { fade: 0, t: 1.0 },
        { say: sc('night_end') },
      ], () => {
        G.save.flags.bram_known = true; raise('bram_known');
        Inv.add('bram_lantern', 1); G.ui?.banner("BRAM'S LANTERN", 'It lit in your hand, and it has not gone out');
      });
    });
  },

  // ---------------------------------------------------------------- the wagon (§4, step 5): the morning after "Word from the Capital"
  coachScene() {
    const stop = marksAt('coach_stop'), road = marksAt('east_road');
    Stage.run([
      { set: 'music', to: 'bureau' }, { set: 'coach' }, { player: stop(-1.8, -0.3, 'right') },
      { put: 'coachman', at: stop(3.6, -1.5) },
      { wait: 0.4 }, { say: sc('coach_arrive_1') },
      { put: 'percy', at: stop(1.6, -1.5) }, { walk: 'percy', to: stop(0.8, -0.5) },
      { say: sc('coach_arrive_2') },
      { put: 'calloway', at: stop(1.6, -1.5) }, { walk: 'calloway', to: stop(2.2, -0.2) },
      { say: sc('coach_arrive_3') },
      { put: 'lisle', at: stop(1.6, -1.5) }, { walk: 'lisle', to: stop(-0.4, -0.2) }, { face: 'lisle', dir: 'left' },
      { say: sc('coach_arrive_4') },
      { walk: 'lisle', to: road(2.5, -3.3) }, { walk: 'lisle', to: road(-3.5, -1.3), wait: false }, { wait: 0.3 },
      { walk: 'calloway', to: road(2.5, -3.8) }, { walk: 'calloway', to: road(-3.5, -1.8), wait: false }, { wait: 0.5 },
      { walk: 'percy', to: road(2.5, -3) }, { walk: 'percy', to: road(-2.5, -1) },
    ], () => { G.save.flags.coach_arrived = true; raise('coach_arrived'); });
  },

  // ---------------------------------------------------------------- the pit (§7, step 8)
  pitScene() {
    const rope = marksAt('festival_rope'), grounds = marksAt('festival_grounds');
    Stage.run([
      // Keep the conversation up the road, clear of the gate's stone arch.
      { set: 'music', to: 'rift' }, { player: rope(-0.85, -2.8, 'right') },
      { look: grounds() }, { wait: 1.2 },
      { say: sc('pit_1') },
      { put: 'lisle', at: grounds(5.2, -0.5, 'left') }, { put: 'percy', at: grounds(4, 0.3, 'left') },
      { say: sc('pit_2') },
      { look: null }, { put: 'gaunt', at: rope(0.9, -2.8, 'left') }, { wait: 0.6 },
      { set: 'music', to: 'bureau' }, { say: sc('pit_3') },
      { walk: 'gaunt', to: rope(0.1, -7.2) },
    ], () => {
      G.save.flags.pit_seen = true; G.save.flags.leisure_shut = true; raise('leisure_shut'); raise('pit_seen');
      G.game.rebuild(); // the gate shuts behind the order
    });
  },
};

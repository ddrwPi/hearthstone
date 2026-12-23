// Chapter 1 at run time (HOOK_PLAN.md §4, step 2): what the quests in data/story.js cannot say by themselves. The
// fight at the west gate as you arrive, who stands where for a beat, Garrick's post, the roof-raising, Wren in the
// wood and the walk home, and the terrace filling for your hearing. Its words are in data/ch1.js; the chapter's
// voiced scenes stay in data/story.js and are played whole.
//
// What it remembers is in save.ch1 and save.flags, so a reload finds the same day:
//   ch1.arrive  'fight' while the motes at the gate are alive, then 'done' (absent on a save from before this)
//   ch1.stacked the day your timber and stone were first stacked: the roof goes up the morning after
//   ch1.riftDay the day the rift was closed: the hearing is the morning after
//   ch1.missed  Wren was brought in without you (you dropped where you stood)
//   ch1.blows   clean finishing blows landed on Garrick's post
//   ch1.wren    'seen' once you have reached her; flags wren_found and wren_home carry the rest
//   ch1.east    { sent, n }: gold sent east on Gale-days
// Story2 (G.story) asks this first for where people are and who is out of sight.
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { SCENES } from '../data/story.js';
import { NPCS } from '../data/npcs.js';
import { CH1, CH1_VOUCH, TEST_BLOWS, DARK } from '../data/ch1.js';
import { Quests } from './quests.js';
import { Inv } from './inventory.js';
import { Stage } from './stage.js';
import { Time } from './time.js';
import { Base } from './base.js';
import { NPC } from '../entities/npc.js';

const st = () => (G.save.ch1 ||= {});
const today = () => G.save.time.day;
const hour = () => Math.floor(G.save.time.min / 60) % 24;
const play = (lines, done) => G.ui.dialogue.play(lines, done);
const raise = (id) => { G.save.flags[id] = true; Events.emit('flag', { id }); };
const objDone = (q, i) => !Quests.active(q) || !!Quests.objectiveDone(q, i);
// The nearest open ground to a point, in the map's own coordinates as they stand on screen.
function open(x, z) {
  const w = G.world; if (!w.blocked(x, z)) return [x, z];
  for (let r = 1; r <= 6; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
    const tx = Math.floor(x) + dx + 0.5, tz = Math.floor(z) + dz + 0.5; if (!w.blocked(tx, tz)) return [tx, tz];
  }
  return [x, z];
}
// A mark for the stage, which counts from the map's origin: near a waypoint, or near a point on screen.
function mark(at, dx = 0, dz = 0, dir = 'down') {
  const o = G.world.def.origin || [0, 0], p = typeof at === 'string' ? G.world.def.waypoints[at] : at, [x, z] = open(p[0] + dx, p[1] + dz);
  return [x - o[0], z - o[1], dir];
}
const alive = (list) => (list || []).filter((e) => e && !e.dead && G.entities.includes(e));

export const Story1 = {
  atWestGate: false, motes: null, post: null, wrenMotes: null, hide: new Set(),

  init() {
    Events.on('objective', (d) => this.onObjective(d.id, d.i));
    Events.on('landed', (d) => this.onLanded(d));
    Events.on('reach', (d) => this.onReach(d?.id));
    Events.on('flag', (d) => { if (d?.id === 'warden_defeated' && this.on()) st().riftDay = today(); });
    Events.on('pass_out', () => { if (this.urgent()) this.settleWithoutYou(); }); // heard before the game puts you to bed
    // You fell on the walk home: she is not walked in at your own door. She ran for help, and both of you are in (update()).
    Events.on('faint', () => { const s = G.save, f = s?.flags; if (f && this.on() && f.wren_found && !f.wren_home && s.company?.id === 'wren') { st().wrenFell = true; s.company = null; } });
  },
  // Chapter 1 is still being told on this save, by its new shape (a save from before has no save.ch1).
  on() { return !!G.save && !G.save.flags.ch1_done; },

  // ---------------------------------------------------------------- where people are
  // A waypoint for this person now, or null to follow their own day. Ids are talk ids (no v_).
  spotFor(id) {
    if (!this.on()) return null;
    // Keep the road open for Kit and the motes. The morning gate crowd
    // watches from the forge and the square until the encounter is over.
    if (this.atWestGate) {
      if (id === 'hale') return 'artisan_out';
      if (id === 'tf_warden') return 'tf_board';
      if (id === 'abe' || id === 'sunny' || id === 'tilly') return 'tf_bench_w';
    }
    const h = hour(), day = h >= 6 && h < 22;
    if (Quests.active('q_register')) { if (id === 'mira') return 'bureau_desk'; if (id === 'jessamy' && day) return 'percy_bureau'; }
    if (Quests.active('q_home') && !objDone('q_home', 0) && id === 'tobin' && day) return 'homestead_gate';
    if (Quests.active('q_faces') && day) {
      if (id === 'garrick' && !(objDone('q_faces', 0) && objDone('q_faces', 2))) return 'forge_front';
      if (!objDone('q_faces', 3)) { if (id === 'lio') return 'apoth_front'; if (id === 'hollis') return 'tf_flowers_w'; }
    }
    if (Quests.active('q_tremor') && !objDone('q_tremor', 0) && id === 'mira' && day) return 'bureau_desk';
    if (this.hearingOn() && day) return { mira: 'bureau_desk', garrick: 'hearing_a', lio: 'hearing_b', tobin: 'hearing_c', wren: 'hearing_d', pell: 'hearing_e', hollis: 'bureau_porter', jessamy: 'plaza_n' }[id] || null;
    return null;
  },
  // Out of sight: whoever a staged scene is standing in for, and Wren from the town once you know she is lost in the wood.
  hidden(id) {
    if (!G.save) return false;
    if (this.atWestGate && (id === 'kit' || id === 'hollis')) return true;
    if (this.hide.has(id)) return true;
    if (id === 'wren' && G.world?.id !== 'forest' && this.wrenLost()) return true;
    return false;
  },
  // The terrace fills once the rift is closed, the petition is whole and assay day has come.
  hearingOn() { return Quests.active('q_rift') && Quests.allDone('q_rift') && Quests.canReport('q_rift'); },
  hearingDay() { const d = G.save.ch1?.riftDay; return d == null ? null : d + 1; },

  // ---------------------------------------------------------------- an urgent beat, and sleep (HOOK_PLAN.md §11, choice B)
  // From the moment you are told Wren is missing until she is home, you cannot choose to sleep.
  urgent() { return this.on() && Quests.active('q_tremor') && objDone('q_tremor', 0) && !G.save.flags.wren_home; },
  noSleepLines() { return this.urgent() ? CH1.noSleep : null; },
  // You dropped where you stood at two in the morning: she is found without you, and the quest pays nothing.
  settleWithoutYou() {
    const s = G.save; st().missed = today() + 1; s.company = null; this.wrenMotes = null;
    Quests.forfeit = 'q_tremor';
    if (!Quests.objectiveDone('q_tremor', 1)) Events.emit('reach', { id: 'wren_stake' }); // the steps before, so the quest can close
    raise('wren_found'); raise('wren_home');
  },
  // What the morning says after that. Asked once, by the story's morning lines (systems/story2.js).
  // Marked as said only when the lines have been read (morningSaid): shut the game during them and they come again.
  morning() { const c = G.save.ch1; if (!c || c.missed !== today()) return []; return CH1.missedMorning; },
  morningSaid() { const c = G.save.ch1; if (c && c.missed === today()) c.missed = -1; },

  // ---------------------------------------------------------------- Sun 1: the west gate
  // Called once, as a new game opens. A tremor, a boy, a mote through the hedge, and a fight in the first two minutes.
  arrival() {
    const c = st(); c.arrive = 'scene';
    Stage.run([
      { wait: 0.6 }, { say: CH1.arriveA }, { set: 'music', to: 'search' }, { fx: () => Audio.sfx('rumble') },
      { put: 'kit', at: mark('gate_w', 3.6, -3.2, 'down') }, { walk: 'kit', to: mark('gate_w', 1.4, -0.2), speed: 4.2 },
      { face: 'kit', dir: 'right' }, { say: CH1.arriveB },
      { put: 'hollis', at: mark('gate_w', 7.5, 0.2, 'left') }, { walk: 'hollis', to: mark('gate_w', 3.0, -0.6), speed: 3.2 }, { face: 'hollis', dir: 'right' },
      { say: CH1.arriveC },
    ], () => {
      // The two of them stay where they stood while you fight (the stage lets its cast go when a scene ends).
      Stage.put('kit', null, mark('gate_w', 1.4, -0.2, 'right')); Stage.put('hollis', null, mark('gate_w', 3.0, -0.6, 'right'));
      const o = G.world.def.origin || [0, 0], at = (dx, dz) => { const m = mark('gate_w', dx, dz); return [m[0] + o[0], m[1] + o[1]]; };
      this.motes = [at(5.2, -2.6), at(6.4, 0.6)].map(([x, z]) => G.game.spawnEnemy('mote', x, z, 1)).filter(Boolean);
      c.arrive = 'fight'; G.game.updateMusic?.();
      Events.emit('system', G.touch ? CH1.arriveTipTouch : CH1.arriveTip);
    });
  },
  arrivalOver(quiet) {
    const c = st(); c.arrive = 'done'; this.motes = null;
    const done = () => { this.atWestGate = false; Quests.start('q_register'); Events.emit('toast', { text: CH1.arriveToast, kind: 'info' }); };
    if (quiet || G.world?.id !== 'town') { Stage.leave('kit'); Stage.leave('hollis'); return done(); }
    Stage.run([{ set: 'music', to: 'hearth' }, { wait: 0.5 }, { say: CH1.arriveAfter }], done);
  },

  // ---------------------------------------------------------------- Moon 2: Garrick's post
  testOn() { return Quests.active('q_faces') && !!G.save.flags.garrick_met && !G.save.flags.garrick_test; },
  placePost() {
    if (!this.testOn() || G.world?.id !== 'town' || alive([this.post]).length) return;
    const [x, z] = G.world.def.waypoints.training_post;
    this.post = G.game.spawnEnemy('dummy', x, z, 1);
  },
  onLanded({ e, finisher, training }) {
    if (!training || !finisher || !this.testOn() || e !== this.post) return;
    const c = st(); c.blows = (c.blows || 0) + 1;
    if (c.blows < TEST_BLOWS) { Events.emit('quests'); return Events.emit('toast', { text: CH1.testCount(c.blows, TEST_BLOWS), kind: 'obj' }); }
    raise('garrick_test'); Events.emit('system', CH1.testDone);
  },
  // Garrick hands the sword back with an edge on it.
  hone() {
    const s = G.save;
    if (s.equip.weapon === 'rusty_sword') s.equip.weapon = 'honed_sword';
    else if (Inv.count('rusty_sword')) { Inv.remove('rusty_sword', 1); Inv.give('honed_sword', 1, true); }
    else Inv.give('honed_sword', 1, true);
    Events.emit('equip', 'weapon'); Events.emit('stats');
  },

  // ---------------------------------------------------------------- Ember 3: the roof
  // What the Home Board says while the roof waits for its day, or null when it can go up (or is not the story's).
  roofWaits() {
    if (G.save.home.level > 0) return null;
    if (!Quests.active('q_home')) return this.on() && !Quests.done('q_home') ? CH1.roofNotYet : null; // not signed over yet: built now, the roof-raising would never come
    if (!Quests.objectiveDone('q_home', 0)) return CH1.roofTobin;
    const c = st(); if (c.stacked == null) return CH1.roofNeeds;
    return today() <= c.stacked ? CH1.roofTomorrow : null;
  },
  roofIsScene() { return Quests.active('q_home') && G.save.home.level === 0 && G.world?.id === 'homestead'; },
  raise() {
    if (Stage.active) return;
    const s = G.save, came = ['tobin', 'garrick', 'lio', 'hollis'];
    for (const id of [...came, 'kit']) this.hide.add(id);
    // Tobin meets you on the town side of the gate. The neighbours raise the roof in the cottage yard.
    const yard = 'house_front';
    Stage.run([
      { set: 'music', to: 'title' }, { fade: 1, t: 0.7 },
      { player: mark(yard, 0, 0.75, 'down') },
      { put: 'tobin', at: mark(yard, -1.25, 2.35, 'up') }, { put: 'garrick', at: mark(yard, 1.25, 2.35, 'up') }, { put: 'lio', at: mark(yard, 0, 2.8, 'up') },
      { put: 'hollis', at: mark(yard, -2.4, 1.6, 'right') }, { put: 'kit', at: mark(yard, 2.4, 1.6, 'left') },
      { fade: 0, t: 0.9 }, { say: CH1.roofBefore },
      { fade: 1, t: 0.9 }, { fx: () => { Base.upgradeHouse(); } }, { wait: 1.2 }, { fx: () => Audio.sfx('build') }, { wait: 0.9 },
      { set: 'music', to: 'home' }, { fade: 0, t: 1.2 },
      { say: [...CH1.roofAfterA, SCENES.assessment[11], ...SCENES.home_done.slice(0, 1), CH1.roofWard, ...SCENES.home_done.slice(1), ...CH1.roofAfterB] },
    ], () => {
      for (const id of [...came, 'kit']) this.hide.delete(id);
      if (!s.unlockedArts.includes('hearth_ward')) { s.unlockedArts.push('hearth_ward'); if (!s.arts[1]) s.arts[1] = 'hearth_ward'; Events.emit('art_unlocked', 'hearth_ward'); }
      for (const id of came) { s.bonds[id].met = true; G.game.bonds.addPts(id, CH1_VOUCH, true); }
      raise('roof_raised'); Events.emit('stats');
    });
  },

  // ---------------------------------------------------------------- Root 4: Wren
  wrenLost() { return Quests.active('q_tremor') && objDone('q_tremor', 0) && !G.save.flags.wren_found; },
  placeWren() {
    if (!this.wrenLost() || G.world?.id !== 'forest') return;
    const at = G.world.def.waypoints.wren_log; if (!at) return;
    if (G.entities.some((e) => e.lost)) return;
    let w = G.entities.find((e) => e.kind === 'npc' && e.id === 'wren'); // the wood already has her, out of sight, as someone who visits it (systems/outings.js)
    if (!w) { w = new NPC('wren', NPCS.wren); G.entities.push(w); }
    w.def = { ...NPCS.wren, at: 'wren_log' }; w.alwaysVisible = true; w.lost = true; w.setBubble(null); w.placeAtSchedule(true);
    this.wrenMotes = [[1.8, -1.2], [-1.6, 1.0], [0.6, 2.0]].map(([dx, dz]) => { const [x, z] = open(at[0] + dx, at[1] + dz); return G.game.spawnEnemy('mote', x, z, 2); }).filter(Boolean);
  },
  wrenFound() {
    const s = G.save, w = G.entities.find((e) => e.kind === 'npc' && e.lost);
    play(CH1.wrenFound, () => {
      raise('wren_found');
      s.company = { id: 'wren', day: today(), said: {}, story: true }; // she walks with you (systems/outings.js)
      if (w) { w.alwaysVisible = false; w.lost = false; w.def = NPCS.wren; w.placeAtSchedule(false); }
    });
  },
  wrenHome() {
    if (Stage.active) return;
    const s = G.save, light = hour() < DARK && hour() >= 5;
    this.hide.add('lio');
    Stage.run([
      { put: 'lio', at: mark('gate_w', 4.5, 0.4, 'left') }, { walk: 'lio', to: mark('gate_w', 1.6, 0.2), speed: 4 },
      { say: CH1.wrenHome(light) },
    ], () => {
      this.hide.delete('lio'); s.company = null;
      G.game.bonds.addPts('wren', 40, true); G.game.bonds.addPts('lio', 30, true);
      if (light) { s.gold += 60; Events.emit('gold', 60); st().beforeDark = true; }
      raise('wren_home');
    });
  },

  // ---------------------------------------------------------------- the quests' side of things
  onObjective(id, i) {
    if (id === 'q_faces' && i === 0) { raise('garrick_met'); this.placePost(); }
    if (id === 'q_faces' && i === 2) this.hone();
    if (id === 'q_faces' && i === 3) Inv.give('herb_tea', 2, true);
    if (id === 'q_home' && i === 0) Inv.give('bread', 2, true);
    if (id === 'q_tremor' && i === 0 && G.world?.id === 'forest') this.placeWren();
  },
  onReach(id) {
    if (id !== 'wren_log' || !this.wrenLost() || st().wren) return;
    st().wren = 'seen'; if (!Quests.objectiveDone('q_tremor', 1)) Events.emit('reach', { id: 'wren_stake' }); // found without the second stake: it counts
    Events.emit('quests'); play(CH1.wrenSeen);
  },
  // As a map is loaded (game.js): the post in Garrick's yard, Wren on her log, Lio at the gate as you bring her in.
  onMap(id) {
    if (!G.save) return;
    const c = G.save.ch1, f = G.save.flags;
    if (c?.arrive && c.arrive !== 'done' && !this.motes) this.arrivalOver(true); // a save made in the middle of the fight
    if (id === 'town') {
      this.placePost();
      if (f.wren_found && !f.wren_home && G.save.company?.id === 'wren' && G.save.company.day === today()) setTimeout(() => this.wrenHome(), 700);
    }
    if (id === 'forest') this.placeWren();
  },

  update() {
    const s = G.save; if (!s || !G.world || G.cutscene || Stage.active || G.ui?.dialogue?.active) return;
    const c = s.ch1, f = s.flags;
    if (f.warden_defeated && this.on() && st().riftDay == null) st().riftDay = today(); // shut during the scene after the Warden: the hearing still waits its night
    if (c?.arrive === 'fight' && this.motes && !alive(this.motes).length) this.arrivalOver(false);
    if (G.world.id === 'forest' && Quests.active('q_tremor') && !f.wren_found) { // her second stake, and the log she is standing on
      const p = G.player.pos, wp = G.world.def.waypoints, near = (k, r) => wp[k] && Math.hypot(wp[k][0] - p.x, wp[k][1] - p.z) < r;
      if (near('wren_stake', 3.5) && !Quests.objectiveDone('q_tremor', 1)) Events.emit('reach', { id: 'wren_stake' });
      if (near('wren_log', 5.5)) this.onReach('wren_log');
    }
    if (c?.wren === 'seen' && !f.wren_found && G.world.id === 'forest' && this.wrenMotes && !alive(this.wrenMotes).length) { this.wrenMotes = null; return this.wrenFound(); }
    if (c?.wren === 'seen' && !f.wren_found && G.world.id === 'forest' && !this.wrenMotes) return this.wrenFound(); // came back for her after the motes were gone
    // The stack is ready: Tobin has seen it, and the neighbours come in the morning.
    if (Quests.active('q_home') && s.home.level === 0 && st().stacked == null && Quests.objectiveDone('q_home', 0) && Quests.objectiveDone('q_home', 1) && Quests.objectiveDone('q_home', 2)) { st().stacked = today(); Events.emit('system', CH1.stacked); Events.emit('quests'); }
    if (c?.wrenFell && !f.wren_home) return play(CH1.wrenHomeFell, () => { c.wrenFell = false; G.game.bonds.addPts('wren', 40, true); G.game.bonds.addPts('lio', 30, true); raise('wren_home'); }); // a fall on the walk home
    // Found, but the day turned before she was walked in (a save from the old shape): she is home.
    if (f.wren_found && !f.wren_home && !(s.company?.id === 'wren' && s.company.day === today())) raise('wren_home');
  },

  // ---------------------------------------------------------------- Gale-day: something sent east
  // The choice the letterbox offers on Gale-day once the Bureau knows who you would write to, or null.
  eastChoice() {
    const s = G.save; if (!s.flags.east_known || Time.weekday() !== 'Gale' || st().eastDay === today()) return null;
    const send = (g) => () => {
      const c = st(), e = (c.east ||= { sent: 0, n: 0 });
      s.gold -= g; e.sent += g; e.n++; c.eastDay = today();
      Audio.sfx('coin'); Events.emit('stats'); Events.emit('toast', { text: CH1.eastToast(g), kind: 'quest' }); Events.emit('east', { gold: g });
      setTimeout(() => play(e.n === 1 ? CH1.eastFirst : CH1.eastAgain), 80);
    };
    const sums = [20, 50, 100].filter((g) => s.gold >= g); if (!sums.length) return null;
    return [CH1.eastOffer, { choice: [...sums.map((g) => ({ label: `Send ${g} gold east`, fx: send(g) })), { label: 'Not today' }] }];
  },
};

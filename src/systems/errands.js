// Requests and contracts at run time (HOOK_PLAN.md §6, step 3). The three requests each end in something done with
// their giver: Lio picks moonpetals at dusk while you keep the wood off her; Garrick has you work the bellows on
// the ore you dug; Tobin comes to supper on what you grew. The board's notices are contracts: a delivery goes to
// the person who wants it, a named foe waits in the wood, and some are lost if the sun sets or you take a draught.
//
// Saved: save.errands { moon: picks so far, bellows: best heat }, and the contract's own fields in save.bounty.list
// (taken, done, failed, claimed). A "beat" is a step of a request that only this file can mark (Quests hears it as
// an objective of type 'beat').
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { Quests } from './quests.js';
import { Inv } from './inventory.js';
import { Stage } from './stage.js';
import { Time } from './time.js';
import { gainXP, addPower } from './stats.js';
import { Voices } from './voices.js';
import { NPCS } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { ERRAND_TEXT as T, MOON_SPOTS, BELLOWS, CONTRACT_TEXT, UPSET_POWER } from '../data/errands.js';

const st = () => (G.save.errands ||= {});
const today = () => G.save.time.day;
const hour = () => Math.floor(G.save.time.min / 60) % 24;
const play = (lines, done) => G.ui.dialogue.play(lines, done);
const beat = (id) => Events.emit('beat', { id });
const dusk = () => hour() >= 18 && hour() < 23;
const alive = (list) => (list || []).filter((e) => e && !e.dead && G.entities.includes(e));
function open(x, z) {
  const w = G.world; if (!w.blocked(x, z)) return [x, z];
  for (let r = 1; r <= 6; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
    const tx = Math.floor(x) + dx + 0.5, tz = Math.floor(z) + dz + 0.5; if (!w.blocked(tx, tz)) return [tx, tz];
  }
  return [x, z];
}
const withLio = () => G.save.company?.id === 'lio' && G.save.company.story && G.save.company.day === today();
const fishCount = () => G.save.inv.filter((q) => ITEMS[q.id]?.type === 'fish').reduce((a, q) => a + q.n, 0);
const holds = (b) => (b.target.startsWith('#') ? fishCount() : Inv.count(b.target)) >= b.count;

export const Errands = {
  moonFoes: null, moonAt: null,

  init() {
    Events.on('objective', (d) => this.onObjective(d.id, d.i));
    Events.on('supper', (d) => { if (Quests.active('sq_turnip') && (d?.guests || []).includes('tobin')) beat('tobin_supper'); });
    Events.on('kill', (d) => this.onKill(d));
    Events.on('used', () => this.onDraught());
    Events.on('hour', () => this.onHour());
  },

  // ---------------------------------------------------------------- where people are, and what they say instead
  spotFor(id) {
    if (id === 'lio' && Quests.active('sq_moon') && !Quests.objectiveDone('sq_moon', 0) && dusk()) return 'gate_w';
    return null;
  },
  // Someone a delivery is for, when you have it; Garrick, with the bellows waiting.
  talkOver(id) {
    const b = this.deliveryFor(id);
    if (b) return [[id, b.thanks], { fx: () => this.deliver(b) }];
    if (id === 'garrick' && Quests.active('sq_ore') && Quests.objectiveDone('sq_ore', 1) && !Quests.objectiveDone('sq_ore', 2)) return [...T.oreAgain, { fx: () => setTimeout(() => this.bellows(), 60) }];
    return null;
  },

  // ---------------------------------------------------------------- the three requests
  onObjective(id, i) {
    if (id === 'sq_moon' && i === 0) { G.save.company = { id: 'lio', day: today(), said: {}, story: true }; G.entities.find((e) => e.id === 'lio')?.placeAtSchedule(false); }
    if (id === 'sq_ore' && i === 1) setTimeout(() => this.bellows(), 80);
    if (id === 'sq_turnip' && i === 1 && G.save.home.tobin !== 'due') G.save.home.tobin = 'due'; // he comes the first evening there is a seat (systems/supper.js)
  },
  // Lio at a moonpetal bed after sundown: things come out of the dark, and when they are dealt with she has her flower.
  moon() {
    const s = G.save, e = st();
    if (!Quests.active('sq_moon') || !Quests.objectiveDone('sq_moon', 0) || Quests.objectiveDone('sq_moon', 1)) return;
    if (!withLio()) { // the day turned on you: she went home, and will be at the gate again tomorrow
      const a = s.quests.active.sq_moon; a.done[0] = false; a.prog[0] = 0; Events.emit('system', T.moonLeft); Events.emit('quests'); return;
    }
    if (G.world.id !== 'forest') return;
    const lio = G.entities.find((x) => x.kind === 'npc' && x.id === 'lio' && x.visibleNow), p = G.player.pos, wps = G.world.def.waypoints;
    if (this.moonFoes) { // she is picking: when the last of them is down, she has it
      if (alive(this.moonFoes).length) return;
      this.moonFoes = null; (e.moonDone ||= []).push(this.moonAt); e.moon = e.moonDone.length; this.moonAt = null;
      if (lio) Voices.sayText(lio, T.moonPicked(e.moon)); Audio.sfx('trade_pickup', { volume: 0.55 });
      beat('moon_pick'); return;
    }
    for (const k of MOON_SPOTS) {
      const at = wps[k]; if (!at || (e.moonDone || []).includes(k) || Math.hypot(at[0] - p.x, at[1] - p.z) > 3.2) continue;
      if (!lio || Math.hypot(lio.pos.x - p.x, lio.pos.z - p.z) > 7) continue;
      if (!Time.isNight() && hour() < 19) { if ((this.earlyT ?? -99) < G.elapsed - 20) { this.earlyT = G.elapsed; Voices.sayText(lio, T.moonTooEarly); } continue; }
      this.moonAt = k; Voices.sayText(lio, T.moonKneel[(e.moonDone || []).length % T.moonKneel.length]);
      const lvl = Math.max(2, Math.min(5, Math.round(s.level / 2) + 1));
      this.moonFoes = [[2.6, -1.8], [-2.4, 1.6], [0.4, 3.0]].map(([dx, dz], n) => { const [x, z] = open(at[0] + dx, at[1] + dz); return G.game.spawnEnemy(n === 2 ? 'wisp' : 'mote', x, z, lvl); }).filter(Boolean);
      for (const f of this.moonFoes) f.state = 'chase';
      return;
    }
  },
  moonHome() {
    if (Stage.active) return;
    G.save.company = null; play(T.moonHome, () => beat('moon_home'));
  },
  // The bellows: a heat is clean if you blow when the iron is the right colour. Any result finishes the request.
  bellows(done) {
    G.ui.panels.startTiming({ title: 'The bellows', hint: 'when the iron is the right colour', rounds: BELLOWS.rounds, difficulty: BELLOWS.difficulty, sound: 'trade_bellows' }, (hits) => {
      const e = st(); e.bellows = Math.max(e.bellows || 0, hits);
      if (done) return done(hits);
      play(T.oreAfter(hits, BELLOWS.rounds), () => { if (hits >= BELLOWS.rounds) G.game.bonds.addPts('garrick', 20, true); beat('forge_worked'); });
    });
  },

  // ---------------------------------------------------------------- contracts
  taken() { return (G.save.bounty?.list || []).filter((b) => b.taken && !b.claimed && !b.failed); },
  deliveryFor(id) { return this.taken().find((b) => b.to === id && holds(b)) || null; },
  deliver(b) {
    if (b.target.startsWith('#')) { let n = b.count; for (const q of [...G.save.inv].sort((a, c) => (ITEMS[a.id]?.price || 0) - (ITEMS[c.id]?.price || 0))) { if (n <= 0) break; if (ITEMS[q.id]?.type === 'fish') { const k = Math.min(n, q.n); Inv.remove(q.id, k); n -= k; } } }
    else Inv.remove(b.target, b.count);
    b.done = true; this.pay(b); G.game.bonds.addPts(b.to, 12, true);
  },
  // What a cleared contract pays. One from the column above your own is an upset.
  pay(b) {
    b.claimed = true; G.save.gold += b.gold; gainXP(b.xp); addPower(2);
    Events.emit('gold', b.gold); Audio.sfx('coin'); Events.emit('toast', { text: `Contract cleared: +${b.gold}g`, kind: 'quest' });
    if (b.open && !Quests.inColumn(b)) { addPower(UPSET_POWER); const r = (G.save.rankbook ||= {}); (r.tally ||= {}).upset = (r.tally.upset || 0) + 1; G.save.bounty.openWeek = Math.floor((G.save.time.day - 1) / 7); for (const x of G.save.bounty.list) if (x !== b && x.open && !x.taken) x.open = false; Events.emit('system', CONTRACT_TEXT.upset); Events.emit('upset', { rank: b.rank }); }
    Events.emit('contract', { rank: b.rank, verb: b.verb }); Events.emit('quests'); // the tracker may be waiting on this (the next chapter)
  },
  fail(b, why) { b.failed = why; Audio.sfx('ui_back'); Events.emit('toast', { text: why === 'dry' ? CONTRACT_TEXT.failedDry : CONTRACT_TEXT.failedDark, kind: 'warn' }); },
  onDraught() { for (const b of this.taken()) if (b.dry && !b.done) this.fail(b, 'dry'); },
  onHour() { if (!G.save) return; for (const b of this.taken()) if (b.by && !b.done && hour() >= b.by) this.fail(b, 'dark'); },
  onKill(d) { if (!d?.tag) return; for (const b of this.taken()) if (b.type === 'named' && b.target === d.tag && !b.done) { b.done = true; b.prog = 1; Events.emit('toast', { text: `Contract ready: ${b.text}`, kind: 'obj' }); } },
  // A named foe, waiting where its notice says once the notice is taken.
  placeNamed() {
    for (const b of this.taken()) {
      const n = b.named; if (!n || b.done || n.map !== G.world.id || G.entities.some((e) => e.tag === b.target && !e.dead)) continue;
      const [x, z] = open(n.at[0], n.at[1]), e = G.game.spawnEnemy(n.kind, x, z, n.lvl);
      e.tag = b.target; e.named = n.name; e.group.scale.multiplyScalar(1.25); e.radius *= 1.15;
    }
  },
  accepted(b) { if (b.named) { Events.emit('system', CONTRACT_TEXT.named(b.named.name)); this.placeNamed(); } },

  onMap(id) {
    if (!G.save) return;
    this.moonFoes = null; this.moonAt = null; this.placeNamed();
    if (id === 'town' && Quests.active('sq_moon') && Quests.objectiveDone('sq_moon', 1) && !Quests.objectiveDone('sq_moon', 2) && withLio()) setTimeout(() => this.moonHome(), 700);
  },
  update() {
    if (!G.save || !G.world || G.cutscene || Stage.active || G.ui?.dialogue?.active) return;
    for (const e of G.entities) if (e.named && !e.dead && !e.met && Math.hypot(e.pos.x - G.player.pos.x, e.pos.z - G.player.pos.z) < 9) { e.met = true; G.ui.banner(e.named.toUpperCase(), `Rank ${e.rank} · a contract is out on it`, 'boss'); } // its name, the first time you come upon it
    this.moon();
  },
  names: (id) => NPCS[id]?.name.split(' ')[0] || id,
};

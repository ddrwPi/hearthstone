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
import { startMoonPick, endMoonPick } from '../entities/moonpick.js';
import { NPCS } from '../data/npcs.js';
import { ITEMS } from '../data/items.js';
import { ERRAND_TEXT as T, MOON_SPOTS, BELLOWS, CONTRACT_TEXT, UPSET_POWER } from '../data/errands.js';

const st = () => (G.save.errands ||= {});
const today = () => G.save.time.day;
const hour = () => Math.floor(G.save.time.min / 60) % 24;
const play = (lines, done) => G.ui.dialogue.play(lines, done);
const beat = (id) => Events.emit('beat', { id });
const dusk = () => hour() >= 18 && hour() < 22;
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
  moonPick: null,
  get moonFoes() { return this.moonPick?.foes; },
  lioLantern(lio) {
    return lio.visibleNow && (withLio() || (lio.wp === 'gate_w' && this.spotFor('lio') === 'gate_w'));
  },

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
    if (id === 'sq_moon' && i === 0) {
      if (Quests.objectiveDone(id, 1)) return beat('moon_home'); // reunited at the gate with both flowers
      G.save.company = { id: 'lio', day: today(), said: {}, story: true };
      G.entities.find((e) => e.id === 'lio')?.placeAtSchedule(false);
    }
    if (id === 'sq_ore' && i === 1) setTimeout(() => this.bellows(), 80);
    if (id === 'sq_turnip' && i === 1 && G.save.home.tobin !== 'due') G.save.home.tobin = 'due'; // he comes the first evening there is a seat (systems/supper.js)
  },
  // Lio walks to the bloom first. Both her pick and the fight must finish to count the bed.
  moon() {
    const s = G.save, pick = this.moonPick;
    const escort = Quests.active('sq_moon') && Quests.objectiveDone('sq_moon', 0) && !Quests.objectiveDone('sq_moon', 2);
    if (pick && (!escort || !withLio() || !pick.lio.visibleNow || !G.entities.includes(pick.lio))) {
      endMoonPick(pick, false); this.moonPick = null;
    }
    if (!escort) return;
    if (!withLio()) { // the day turned on you: she went home, and will be at the gate again tomorrow
      const a = s.quests.active.sq_moon; a.done[0] = false; a.prog[0] = 0; Events.emit('system', T.moonLeft); Events.emit('quests'); return;
    }
    if (Quests.objectiveDone('sq_moon', 1) || G.world.id !== 'forest') return;
    const e = st(), p = G.player.pos, wps = G.world.def.waypoints;
    if (this.moonPick) {
      if (pick.path.length) return;
      if (!pick.foes) {
        Voices.sayText(pick.lio, T.moonKneel[e.moonDone?.length || 0]);
        const lvl = Math.max(2, Math.min(5, Math.round(s.level / 2) + 1));
        pick.foes = [[2.6, -1.8], [-2.4, 1.6], [0.4, 3.0]].map(([dx, dz], n) => {
          const [x, z] = open(pick.flower.x + dx, pick.flower.z + dz);
          return G.game.spawnEnemy(n === 2 ? 'wisp' : 'mote', x, z, lvl);
        }).filter(Boolean);
        for (const f of pick.foes) f.state = 'chase';
      }
      if (pick.elapsed < pick.duration || alive(pick.foes).length) return;
      endMoonPick(pick, true); this.moonPick = null;
      (e.moonDone ||= []).push(pick.key); e.moon = e.moonDone.length;
      Voices.sayText(pick.lio, T.moonPicked(e.moon));
      beat('moon_pick'); return;
    }
    const lio = G.entities.find((x) => x.kind === 'npc' && x.id === 'lio' && x.visibleNow);
    if (!lio || Math.hypot(lio.pos.x - p.x, lio.pos.z - p.z) > 7) return;
    let nearest, distance = 3.2;
    for (const k of MOON_SPOTS) {
      const at = wps[k]; if (!at || e.moonDone?.includes(k)) continue;
      const d = Math.hypot(at[0] - p.x, at[1] - p.z);
      if (d <= distance) { nearest = k; distance = d; }
    }
    if (!nearest) return;
    if (!Time.isNight()) {
      if ((this.earlyT ?? -99) < G.elapsed - 20) { this.earlyT = G.elapsed; Voices.sayText(lio, T.moonTooEarly); }
      return;
    }
    this.moonPick = startMoonPick(lio, nearest, wps[nearest]);
  },
  moonHome() {
    if (Stage.active || !withLio() || G.world.id !== 'town' || !Quests.objectiveDone('sq_moon', 1)) return;
    G.save.company = null; play(T.moonHome, () => beat('moon_home'));
  },
  // The bellows: a heat is clean if you blow when the iron is the right colour. Any result finishes the request.
  bellows(done) {
    G.ui.panels.startTiming({ title: 'The bellows', hint: 'when the marker is in the band', rounds: BELLOWS.rounds, difficulty: BELLOWS.difficulty, sound: 'trade_bellows' }, (hits) => {
      const e = st(); e.bellows = Math.max(e.bellows || 0, hits);
      if (done) return done(hits);
      play(T.oreAfter(hits, BELLOWS.rounds), () => { if (hits >= BELLOWS.rounds) G.game.bonds.addPts('garrick', 20, true); beat('forge_worked'); });
    });
  },

  // ---------------------------------------------------------------- contracts
  // The board and Journal show the same progress, including mixed catches and items already in your bag.
  contract(b) {
    const { text, where, why } = CONTRACT_TEXT.notice(b), s = G.save;
    const have = b.type === 'deliver' ? (b.target.startsWith('#') ? fishCount() : Inv.count(b.target)) : b.prog || 0;
    const progress = `${Math.min(have, b.count)}/${b.count}${b.to ? ' in bag' : ''}`;
    const ready = b.to ? have >= b.count : !!b.done;
    let expired = '', terms = '', hint = where || '';
    if (b.failed) expired = b.failed === 'dry' ? CONTRACT_TEXT.failedDry : CONTRACT_TEXT.failedDark(b.by);
    else if (!b.done && !b.claimed) {
      if (b.by) terms = CONTRACT_TEXT.timed(b.by);
      if (b.dry) terms = CONTRACT_TEXT.dry;
      if (!b.taken && b.by && s.time.min >= b.by * 60) expired = CONTRACT_TEXT.tooLate;
      if (b.type === 'gate_clear' && s.gates?.day === s.time.day && s.gates?.cleared?.[b.target]) expired = 'Gate already cleared today';
    }
    if (expired || b.claimed) hint = '';
    else if (ready && b.to) hint = `${b.taken ? 'Talk' : 'Accept, then talk'} to ${this.names(b.to)} to deliver.`;
    else if (b.done) hint = CONTRACT_TEXT.claim;
    else if (b.type === 'gate_clear' && s.map === b.target) hint = 'Defeat every foe in the gate, including the guardian.';
    return { text, why, progress, ready, hint, terms, expired };
  },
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
  fail(b, why) { b.failed = why; Audio.sfx('ui_back'); Events.emit('toast', { text: this.contract(b).expired, kind: 'warn' }); },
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
  accepted(b) {
    const { text, hint, terms } = this.contract(b);
    if (b.named) { Events.emit('system', `${text}. ${hint}`); this.placeNamed(); }
    else if (terms) Events.emit('system', `${text}. ${terms}.`);
  },

  onMap(id) {
    if (!G.save) return;
    this.moonPick = null; this.placeNamed();
    if (id === 'millwater') Quests.start('sq_mill');
    if (id === 'town' && Quests.active('sq_moon') && Quests.objectiveDone('sq_moon', 1) && !Quests.objectiveDone('sq_moon', 2) && withLio()) setTimeout(() => this.moonHome(), 700);
  },
  update() {
    if (!G.save || !G.world || G.cutscene || Stage.active || G.ui?.dialogue?.active) return;
    for (const e of G.entities) if (e.named && !e.dead && !e.met && Math.hypot(e.pos.x - G.player.pos.x, e.pos.z - G.player.pos.z) < 9) { e.met = true; G.ui.banner(e.named.toUpperCase(), `Rank ${e.rank} · a contract is out on it`, 'boss'); } // its name, the first time you come upon it
    this.moon();
  },
  names: (id) => NPCS[id]?.name || id,
};

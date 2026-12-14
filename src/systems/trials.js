// Trials: waves of foes fought in the Combat District's ring. Strike the gong inside the ring to begin; the gap in
// the stakes closes until the last foe falls or you do. A first clear pays in full and unlocks the next trial; a
// repeat pays a quarter. Losing a trial costs nothing but the attempt (see Game.playerDown).
import { G, Events } from '../core/state.js';
import { Inv } from './inventory.js';
import { Audio } from '../core/audio.js';

// waves: each a list of [enemy kind, level]
export const TRIALS = [
  { id: 1, name: 'Trial of Motes', gold: 60, waves: [[['mote', 1], ['mote', 1], ['mote', 1]]] },
  { id: 2, name: 'Trial of the Hound', gold: 120, waves: [[['mote', 2], ['mote', 2], ['hound', 1]], [['hound', 2], ['hound', 2]]] },
  { id: 3, name: 'Trial of Thorns', gold: 200, waves: [[['thorn', 2], ['thorn', 2], ['mote', 3]], [['hound', 3], ['thorn', 3], ['thorn', 3]]] },
  { id: 4, name: 'Trial of Wisps', gold: 320, waves: [[['wisp', 3], ['wisp', 3], ['hound', 3]], [['wisp', 4], ['thorn', 4], ['hound', 4]], [['hound', 5], ['hound', 5]]] },
  { id: 5, name: 'Trial of the Pack', gold: 500, waves: [[['hound', 5], ['hound', 5], ['hound', 5]], [['wisp', 5], ['wisp', 5], ['thorn', 5], ['thorn', 5]], [['hound', 6], ['hound', 6], ['wisp', 6], ['wisp', 6]]] },
];

export const Trials = {
  active: null, // { trial, wave, foes, pause }
  record() { return (G.save.trials ||= { best: 0, clears: 0 }); },
  open() { return TRIALS.filter((t) => t.id <= this.record().best + 1); }, // every trial cleared, plus the next
  purse(t) { return t.id > this.record().best ? t.gold : Math.round(t.gold * 0.25); },

  start(id) {
    const arena = G.world.def.arena, trial = TRIALS.find((t) => t.id === id); if (!arena || !trial || this.active) return;
    for (const [x, z] of arena.door) G.world.block(x, z, true);
    this.active = { trial, wave: -1, foes: [], pause: 1.4 };
    Audio.sfx('rift'); G.ui?.banner(trial.name, `${trial.waves.length} ${trial.waves.length > 1 ? 'waves' : 'wave'}`);
  },

  spawnWave() {
    const a = this.active, arena = G.world.def.arena, list = a.trial.waves[a.wave], p = G.player.pos;
    const away = Math.atan2(arena.z - p.z, arena.x - p.x); // fan out across the side of the ring facing the player
    a.foes = list.map(([kind, lvl], i) => {
      const ang = away + (i - (list.length - 1) / 2) * 0.7, x = arena.x + Math.cos(ang) * arena.rx * 0.55, z = arena.z + Math.sin(ang) * arena.rz * 0.55;
      const e = G.game.spawnEnemy(kind, x, z, lvl); e.state = 'chase'; e.stateT = 0;
      G.world.particles.burst('hit', x, 0.5, z, 10, 0xff7060);
      return e;
    });
    if (a.wave > 0) Events.emit('toast', { text: `Wave ${a.wave + 1} of ${a.trial.waves.length}` });
  },

  update(dt) {
    const a = this.active; if (!a || G.cutscene) return;
    if (a.pause > 0) { a.pause -= dt; if (a.pause <= 0) { a.wave++; this.spawnWave(); } return; }
    if (a.foes.some((e) => !e.dead)) return;
    if (a.wave + 1 < a.trial.waves.length) a.pause = 1.6; else this.win();
  },

  win() {
    const t = this.active.trial, rec = this.record(), gold = this.purse(t), first = t.id > rec.best;
    rec.best = Math.max(rec.best, t.id); rec.clears++;
    Events.emit('trial_clear', { id: t.id, name: t.name, first });
    G.save.gold += gold; Events.emit('gold', gold); Events.emit('stats'); Audio.sfx('coin');
    if (first) Inv.add(t.id >= 3 ? 'relic_rift' : 'relic', 1); // something for the Appraisal Office
    G.ui?.banner(`${t.name} cleared`, first ? `${gold} gold and a relic. ${t.id < TRIALS.length ? 'The next trial is open.' : 'You have cleared every trial.'}` : `${gold} gold`);
    this.end();
  },

  // Stops a trial without a result: clears the ring and reopens it.
  end() {
    const a = this.active; if (!a) return;
    for (const e of a.foes) if (!e.dead) e.remove?.();
    G.entities = G.entities.filter((e) => !a.foes.includes(e) || e.dead);
    for (const [x, z] of G.world.def.arena?.door || []) G.world.block(x, z, false);
    this.active = null;
  },
  reset() { this.active = null; }, // the map was rebuilt under us
};

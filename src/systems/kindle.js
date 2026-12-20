// Kindle: a meter that fills when you fight cleanly and shows on the hero (HERO_PLAN.md §4). Half full, motes
// drift off you; full, you are Kindled: the Calling's light round you, and its signature to spend (K and L
// together, or the glowing circle on a phone). It drains when you are hit and, slowly, once the fight is over.
// The aura itself is entities/aura.js; the player calls update() each frame and reports dodges and hits taken.
import { G, Events, slowmo } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { Callings } from './callings.js';
import { Trials } from './trials.js';

const foesNear = (r) => {
  const p = G.player?.pos; if (!p) return false;
  return G.entities.some((e) => e.kind === 'enemy' && e.targetable && !e.cfg.training && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < r);
};

export const Kindle = {
  v: 0,       // 0..100
  quiet: 99,  // seconds since you last fought
  clean: 0,   // blows landed in a row without being hit (Unbroken)
  kills: 0,   // foes down in this fight
  reset() { this.v = 0; this.quiet = 99; this.clean = 0; this.kills = 0; },
  get full() { return this.v >= 100; },
  add(n) {
    if (!G.save?.calling) return;
    if (Callings.has('ember_heart')) n *= 1.25;
    const was = this.v; this.v = Math.min(100, this.v + n); this.quiet = 0;
    if (was < 100 && this.v >= 100) this.onFull();
  },
  lose(n) { this.v = Math.max(0, this.v - n); this.clean = 0; },
  onFull() {
    Audio.sfx('player_kindle'); G.player?.aura?.flare();
    const sig = Callings.cur().def.signature.name;
    if (!G.save.flags.kindle_told) { G.save.flags.kindle_told = true; Events.emit('system', `Kindled. ${G.touch ? 'Tap the glowing circle' : 'Press K and L together'} for ${sig}.`); }
  },
  // Spend a full Kindle on the signature. Mastered, a little is left over.
  spend() { if (!this.full) return false; this.v = Callings.mastered() ? 30 : 0; return true; },
  update(dt) {
    this.quiet += dt;
    if (this.quiet > 5 && this.v > 0 && !foesNear(9)) this.v = Math.max(0, this.v - dt * (Callings.has('ember_heart') ? 5 : 8));
    if (this.quiet > 6) this.kills = 0;
  },
};

Events.on('landed', ({ art, finisher, training }) => {
  Kindle.add(training ? 1.5 : finisher ? 6 : art ? 2.5 : 3.5);
  Kindle.clean++;
});
Events.on('kill', (d) => {
  if (d.kind === 'dummy') return;
  Kindle.add(8); Kindle.kills++;
  lastFoe(d);
});

// The last foe of a fight falls: a breath of slow motion, the camera leans in, the blade is flicked clean and the
// aura settles. Only after a real fight (two foes, or half a Kindle), never mid-Trial and never for the Warden,
// whose fall is a scene of its own.
function lastFoe(d) {
  if (d.boss || G.cutscene || !G.player) return;
  const a = Trials.active; if (a && (a.wave < a.trial.waves.length - 1 || a.foes.some((e) => !e.dead))) return;
  if (foesNear(16)) return;
  if (Kindle.kills < 2 && Kindle.v < 50) return;
  Kindle.kills = 0;
  slowmo(0.55, 0.3); G.engine.push(0.1, 1.0);
  G.player.flourish(); G.player.aura?.settle();
}

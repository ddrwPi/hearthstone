// Damage formulas and hit resolution (with hit-stop, shake, sparks and floating numbers).
import { G } from '../core/state.js';
import { derived, hasTrait, skillXP } from './stats.js';
import { Time } from './time.js';
import { Audio } from '../core/audio.js';

export function hitEnemy(e, mult, dx, dz, { knock = 4, magic = false, art = false } = {}) {
  if (!e.alive || e.dead || e.invuln > 0) return false;
  const d = derived();
  const base = magic ? d.matk : d.atk;
  const crit = Math.random() < d.crit;
  let dmg = Math.max(1, base * mult - e.def * 0.6) * (0.9 + Math.random() * 0.2);
  if (crit) dmg *= 1.6;
  if (hasTrait('night_owl') && Time.isNight()) dmg *= 1.15;
  if (hasTrait('rift_touched')) dmg *= 1.1;
  dmg = Math.round(dmg);
  e.hurt(dmg, dx, dz, knock * (crit ? 1.4 : 1));
  G.hitstop = Math.max(G.hitstop, crit ? 0.085 : 0.05);
  G.shake = Math.max(G.shake, crit ? 0.3 : 0.14);
  G.world.particles.burst('hit', e.pos.x, e.pos.y + e.height * 0.5, e.pos.z, crit ? 18 : 10, magic ? 0xffa050 : 0xfff2c0);
  G.ui?.damage(e.pos.x, e.pos.y + e.height, e.pos.z, dmg, crit ? 'crit' : 'hit');
  Audio.sfx(crit ? 'crit' : 'hit');
  if (e.kind !== 'enemy' || !e.cfg.training) { /* xp to weapon skill */ }
  skillXP(art ? 'arcana' : 'swordplay', art ? 2 : 1);
  return true;
}

export function damageToPlayer(atk, mult = 1) {
  const d = derived();
  let dmg = Math.max(1, atk * mult - d.def * 0.5) * (0.9 + Math.random() * 0.2);
  return Math.round(dmg);
}

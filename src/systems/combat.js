// Damage formulas and hit resolution (with hit-stop, shake, sparks and floating numbers).
import { G, Events } from '../core/state.js';
import { derived, hasTrait, skillXP } from './stats.js';
import { Time } from './time.js';
import { Audio } from '../core/audio.js';
import { fxImpact, PAL } from '../entities/skillfx.js';

// Set by the Calling (systems/callings.js): a multiplier on every blow you land (Unbroken, for one).
export const CombatHooks = { dmgMult: () => 1 };

// Only the player's blows and Arts come through here. finisher: the third hit of the combo. critAdd: a better chance to crit.
export function hitEnemy(e, mult, dx, dz, { knock = 4, magic = false, art = false, pal = magic ? PAL.ember : PAL.steel, finisher = false, critAdd = 0 } = {}) {
  if (!e.targetable || e.invuln > 0) return false;
  const d = derived();
  const base = magic ? d.matk : d.atk;
  const crit = Math.random() < d.crit + critAdd;
  let dmg = Math.max(1, base * mult - e.def * 0.6) * (0.9 + Math.random() * 0.2);
  if (crit) dmg *= 1.6;
  if (hasTrait('night_owl') && Time.isNight()) dmg *= 1.15;
  if (hasTrait('rift_touched')) dmg *= 1.1;
  dmg *= CombatHooks.dmgMult();
  if (e.markT > 0) dmg *= 1.3; // Hunter's Mark (systems/team.js)
  dmg = Math.round(dmg);
  dmg = e.hurt(dmg, dx, dz, knock * (crit ? 1.4 : 1));
  G.hitstop = Math.max(G.hitstop, crit ? 0.085 : 0.05);
  G.shake = Math.max(G.shake, crit ? 0.3 : 0.14);
  const hy = e.pos.y + (e.lift || 0) + e.h * 0.5;
  fxImpact(e.pos.x, hy, e.pos.z, dx, dz, { pal, crit });
  G.world.particles.burst('hit', e.pos.x, hy, e.pos.z, crit ? 8 : 4, magic ? 0xffa050 : 0xfff2c0);
  G.ui?.damage(e.pos.x, e.pos.y + e.height, e.pos.z, dmg, crit ? 'crit' : 'hit');
  if (crit) Audio.sfx('impact_crit');
  if (e.kind !== 'enemy' || !e.cfg.training) { /* xp to weapon skill */ }
  skillXP(art ? 'arcana' : 'swordplay', art ? 2 : 1);
  Events.emit('landed', { e, art, finisher, crit, training: !!e.cfg?.training }); // Kindle and the Calling listen
  return true;
}

// Fire that keeps burning (a burning foe, burning ground): damage from MATK with no hit-stop, shake or stagger,
// so it never stun-locks anything and never steals the moment from a real blow.
export function burnEnemy(e, mult) {
  if (!e.targetable) return false;
  const d = derived();
  const raw = Math.max(1, Math.round((d.matk * mult * CombatHooks.dmgMult() - e.def * 0.3) * (0.9 + Math.random() * 0.2)));
  const dmg = e.hurt(raw, 0, 0, 0, { flinch: false });
  G.ui?.damage(e.pos.x, e.pos.y + e.height, e.pos.z, dmg, 'burn');
  G.world.particles.burst('ember', e.pos.x, e.pos.y + (e.lift || 0) + e.h * 0.4, e.pos.z, 3, 0xff8a2a);
  return true;
}

export function damageToPlayer(atk, mult = 1) {
  const d = derived();
  let dmg = Math.max(1, atk * mult - d.def * 0.5) * (0.9 + Math.random() * 0.2);
  return Math.round(dmg);
}

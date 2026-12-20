// Fire that stays: burning ground (Searing Path, Brand, Watch-fire, Beacon's ring) and burning foes (Kindled
// Edge). Both burn through combat.js burnEnemy, which never staggers, so fire adds up without stun-locking.
import { G } from '../core/state.js';
import { burnEnemy } from '../systems/combat.js';
import { fxMesh, quadGeo } from '../world/vfx.js';

const EMBER = { core: 0xfff4cc, mid: 0xff8a2a, edge: 0xd4201a };

// A patch of burning ground. r: radius; dur: seconds; mult: MATK share per tick; every: seconds between ticks.
// guard: you take less damage standing in it. heal: share of max HP healed per second while you stand in it.
export function groundFire(x, z, { r = 1.5, dur = 4, mult = 0.3, every = 0.5, guard = false, heal = 0, pal = EMBER } = {}) {
  const y = G.world.heightAt(x, z) + 0.05;
  const m = fxMesh(quadGeo(), { pal, polar: 1, profile: [3, 0.7], fade: [0, 0, 0, 0.3], tile: [3, 1, 6, 2], scroll: [0.05, -0.5, -0.12, -0.9], bias: 0.42, noiseAmt: 1, coreAt: 0.5, gain: 1.15, occlude: 0.15, erode: 0.12, alpha: 0 });
  m.position.set(x, y, z); m.rotation.x = -Math.PI / 2; m.scale.set(r * 2, r * 2, 1);
  const f = {
    kind: 'fx', fire: true, x, z, r, guard, heal, t: 0, tick: 0, dur,
    update(dt) {
      this.t += dt; this.tick -= dt;
      const k = this.t / dur, a = Math.min(1, this.t / 0.15) * Math.min(1, (dur - this.t) / 0.5);
      m.u.uAlpha.value = Math.max(0, a); m.u.uTime.value = this.t; m.u.uErode.value = 0.12 + 0.25 * Math.max(0, k - 0.8) / 0.2;
      if (Math.random() < dt * 14 * r) { const ang = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * r * 0.85; G.world.particles.spawn({ x: x + Math.cos(ang) * rr, y: y + 0.05, z: z + Math.sin(ang) * rr, vy: 0.9 + Math.random(), life: 0.6, size: 0.14, color: Math.random() < 0.5 ? pal.mid : pal.core, drag: 0.97, alpha: 0.85 }); }
      if (this.tick <= 0) {
        this.tick = every;
        for (const e of G.entities) if (e.kind === 'enemy' && e.targetable && !e.cfg.training && Math.hypot(e.pos.x - x, e.pos.z - z) < r + e.radius * 0.5) burnEnemy(e, mult);
      }
      return this.t < dur;
    },
    remove() { m.parent?.remove(m); m.material.dispose(); },
  };
  G.entities.push(f); return f;
}

// Fires the player is standing in, for guard and heal.
export function firesAt(x, z) { return G.entities.filter((e) => e.fire && Math.hypot(e.x - x, e.z - z) < e.r); }

// A foe set alight: a few ticks of burning, refreshed rather than stacked.
const burning = new Map(); // enemy -> { t, tick, mult }
export function ignite(e, secs = 1.6, mult = 0.22) { if (e.targetable && !e.cfg.training) burning.set(e, { t: secs, tick: 0.4, mult }); }
export function fireTick(dt) {
  for (const [e, b] of burning) {
    if (e.dead || !e.alive) { burning.delete(e); continue; }
    b.t -= dt; b.tick -= dt;
    if (Math.random() < dt * 10) G.world.particles.spawn({ x: e.pos.x + (Math.random() - 0.5) * 0.5, y: e.pos.y + (e.lift || 0) + Math.random() * e.h * 0.6, z: e.pos.z, vy: 1.2, life: 0.45, size: 0.13, color: 0xff8a2a, drag: 0.96 });
    if (b.tick <= 0) { b.tick = 0.4; burnEnemy(e, b.mult); }
    if (b.t <= 0) burning.delete(e);
  }
}
export function clearBurns() { burning.clear(); }

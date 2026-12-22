// Monsters, their attack tells, and the Rift Warden fight.
import * as THREE from 'three';
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { Actor } from './actor.js';
import { monsterSheet } from '../art/sprites.js';
import { spawnProjectile, spawnTelegraph, spawnPickup } from './fx.js';
import { gainXP } from '../systems/stats.js';
import { ENEMIES, enemyStats } from '../data/enemies.js';
export { ENEMIES };

const liveMotes = () => G.entities.filter((e) => e.kind === 'enemy' && e.type === 'mote' && e.targetable).length;
const namedRates = { hedge_jumper: 1.09, greyback: 0.94, bellwether: 0.87, lamplighter: 1.07, ashjaw: 0.9, greymaw: 0.83 };

export class Enemy extends Actor {
  constructor(type, x, z, lvl = 1, guardian) {
    const cfg = ENEMIES[type], sheet = monsterSheet(guardian?.sprite || type);
    super({ canvas: sheet.canvas, cols: sheet.frames, rows: 1, fw: sheet.w, fh: sheet.h, scale: cfg.scale, shadow: cfg.radius * 2.2, fine: sheet.drawn });
    this.kind = 'enemy'; this.type = type; this.cfg = cfg; this.lvl = lvl;
    this.drawn = sheet.drawn; this.guardian = !!guardian; this.windup = cfg.windup;
    if (this.drawn) {
      // Keep the outlines dark but let the crystals and eyes show through the Rift's purple light.
      this.baseEmissive.set(cfg.boss || cfg.float ? 0x94869e : 0x655c70);
      this.resetEmissive();
    }
    const stats = enemyStats(type, lvl, guardian);
    this.maxHp = this.hp = stats.hp; this.atk = stats.atk; this.def = stats.def;
    this.home = new THREE.Vector2(x, z); this.pos.set(x, 0, z); this.sync(0, true);
    this.state = cfg.boss ? 'dormant' : 'idle'; this.stateT = Math.random() * 2; this.radius = cfg.radius; this.height = this.h;
    this.kv = new THREE.Vector2(); this.dir = new THREE.Vector2(); this.wander = null; this.invuln = 0; this.animT = Math.random() * 10;
    this.dead = false; this.facingRight = false;
    // HP bar
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.12), new THREE.MeshBasicMaterial({ color: 0x140a14, transparent: true, opacity: 0.8, depthWrite: false }));
    const fg = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.08), new THREE.MeshBasicMaterial({ color: 0xff4a5a, depthWrite: false }));
    fg.geometry.translate(0.48, 0, 0); fg.position.set(-0.48, 0, 0.001);
    this.bar = new THREE.Group(); this.bar.add(bg); this.bar.add(fg); this.barFg = fg; this.bar.visible = false;
    this.bar.position.y = this.h + 0.3; this.bar.rotation.x = -0.6; this.bar.renderOrder = 20; this.group.add(this.bar);
  }

  get targetable() { return this.alive && !this.dead && !this.veiled && this.state !== 'dormant'; }

  // Contracts and wild rifts tag their foes after spawning. Named attacks have
  // their own recordings, while reactions retain the voice of the species.
  sound(action) {
    const name = this.tag === 'wildrift' ? ({ forest: 'ashjaw', deepwood: 'greymaw' })[G.world.id] : this.tag;
    const variant = namedRates[name] ? name : this.guardian ? G.world.def.gate : this.role;
    const soundId = action === 'attack' && variant ? variant : this.type;
    const guardianRate = this.guardian ? (this.lvl >= 12 ? 0.88 : 0.94) : this.variant ? 0.92 : 1;
    const rate = soundId === this.type ? namedRates[name] ?? guardianRate : 1;
    const volume = action === 'hurt' ? 0.7 : 1;
    Audio.sfx('foe_' + soundId + '_' + action, { position: this.pos, rate, volume });
  }

  // Return damage after the Warder's protection so the number matches the bar.
  // Fire does not stagger, and a companion's hit cannot eat the player's combo.
  hurt(dmg, dx, dz, knock, { flinch = true, ally = false } = {}) {
    if (!this.targetable) return 0;
    if (this.pack) dmg = G.packs?.guard(this, dmg) ?? dmg; // its pack's Warder still stands (systems/packs.js)
    if (flinch) {
      this.flash(0xffffff, 0.1);
      if (!ally) this.invuln = 0.08;
      if (this.cfg.training) { this.squash = 0.8; this.sound('hurt'); return dmg; }
      // Heavy and named foes hold their ground through a combo. A companion can
      // still pin them. Ordinary enemies can be knocked out of a wind-up.
      const heavy = this.cfg.boss || this.guardian || this.tag || this.cfg.attack === 'stomp';
      if (!heavy && this.state !== 'attack') { this.state = 'hurt'; this.stateT = 0; }
      const push = heavy ? (this.state === 'windup' ? 0 : knock * 0.15) : knock;
      this.kv.set(dx * push, dz * push);
    } else {
      this.flash(0xff9a40, 0.06);
      if (this.cfg.training) return dmg;
    }
    this.hp -= dmg;
    this.bar.visible = !this.cfg.boss; this.barFg.scale.x = Math.max(0, this.hp / this.maxHp);
    if (this.state === 'idle') { this.state = 'chase'; this.stateT = 0; }
    if (this.hp <= 0) this.die();
    else if (flinch) this.sound('hurt');
    return dmg;
  }

  die() {
    this.dead = true; this.deathT = 0; this.bar.visible = false;
    this.sound('death');
    G.world.particles.burst('death', this.pos.x, this.pos.y + 0.3, this.pos.z, this.cfg.boss ? 80 : 22);
    const [g0, g1] = this.cfg.gold; const gold = Math.round(g0 + Math.random() * (g1 - g0)) * (1 + (this.lvl - 1) * 0.2);
    if (gold > 0) spawnPickup('gold', Math.round(gold), this.pos.x, this.pos.z);
    for (const [id, ch] of this.cfg.drops) if (Math.random() < ch) spawnPickup(id, 1, this.pos.x, this.pos.z);
    gainXP(Math.round(this.cfg.xp * (1 + (this.lvl - 1) * 0.25)));
    G.save.kills[this.type] = (G.save.kills[this.type] || 0) + 1;
    Events.emit('kill', { kind: this.type, boss: this.cfg.boss, tag: this.tag, rank: this.rank, lvl: this.lvl }); // `tag`: a foe someone is waiting on (a wild rift's guardian)
  }

  moveBy(dx, dz) {
    if (this.veilZ != null) dz = Math.max(dz, this.veilZ - this.pos.z);
    const [x, z] = G.world.move(this.pos.x, this.pos.z, dx, dz, Math.min(0.4, this.radius * 0.7));
    this.pos.x = x; this.pos.z = z;
  }

  update(dt) {
    if (this.veiled) return true;
    if (this.dead) {
      this.deathT += dt; this.squash = Math.max(0.05, 1 - this.deathT * 2.2); this.mat.emissive.set(0xc060ff).multiplyScalar(3); this.mat.emissiveIntensity = 2;
      this.sync(dt); if (this.deathT > (this.cfg.boss ? 1.2 : 0.45)) return false; return true;
    }
    this.invuln -= dt; this.animT += dt;
    if (this.kv.lengthSq() > 0.01) { this.moveBy(this.kv.x * dt, this.kv.y * dt); this.kv.multiplyScalar(Math.exp(-9 * dt)); }
    if (this.markT > 0) this.markT -= dt; // Hunter's Mark (systems/team.js)
    if (this.tauntT > 0) this.tauntT -= dt;
    if (this.pinT > 0) { this.pinT -= dt; this.moving = false; this.squash += (1 - this.squash) * dt * 8; this.sync(dt); return true; } // pinned where it stands
    this.stateT += dt;
    // Who it goes for: you, or a companion fighting beside you who is nearer, or who has called it onto her.
    const pl = this.cfg.boss ? G.player : this.pickTarget(), dx = pl.pos.x - this.pos.x, dz = pl.pos.z - this.pos.z, dist = Math.hypot(dx, dz);
    const plAlive = (pl === G.player ? pl.state !== 'dead' : !pl.down) && !G.cutscene;
    if (this.cfg.boss) this.bossUpdate(dt, dx, dz, dist, plAlive);
    else if (!this.cfg.training) this.mobUpdate(dt, dx, dz, dist, plAlive);
    else this.squash += (1 - this.squash) * dt * 10;
    // Separation
    for (const o of G.entities) {
      if (o === this || o.kind !== 'enemy' || !o.targetable) continue;
      const ox = this.pos.x - o.pos.x, oz = this.pos.z - o.pos.z, d = Math.hypot(ox, oz), min = this.radius + o.radius;
      if (d < min && d > 0.001) this.moveBy(ox / d * (min - d) * 0.5, oz / d * (min - d) * 0.5);
    }
    // Facing (sheets face left by default)
    if (Math.abs(this.dir.x) > 0.15) this.facingRight = this.dir.x > 0;
    this.mesh.scale.x = (this.facingRight ? -1 : 1) / Math.sqrt(this.squash);
    if (this.cols > 1) this.setFrame(this.frame(), 0);
    if (this.cfg.float) this.lift = 0.6 + Math.sin(this.animT * 3) * 0.15;
    this.bar.position.y = this.h + 0.24 + this.lift;
    if (this.state === 'windup') {
      // One continuous warning that peaks just before impact, even during a combo.
      const progress = Math.min(1, this.stateT / this.windup);
      this.mat.emissive.set(0xff6942).multiplyScalar(0.4 + 2.1 * progress * progress).add(this.baseEmissive);
    } else if (this.flashT <= 0) this.resetEmissive();
    const sx = this.mesh.scale.x; this.sync(dt); this.mesh.scale.x = sx;
    return true;
  }

  frame() {
    if (!this.drawn) return this.moving ? Math.floor(this.animT * 10) % this.cols : 0;
    if (this.state === 'windup') {
      if (!this.cfg.boss || this.next === 'sweep') return 2;
      return this.next === 'charge' ? 1 : 4;
    }
    if (this.state === 'slam') return 5;
    if (this.state === 'attack' && this.cfg.attack === 'lunge' && this.stateT > 0.22) return 1;
    if (this.state === 'attack' || this.state === 'sweep' || this.state === 'charge') return 3;
    if (this.state === 'summon') return 4;
    if (this.moving && this.cfg.attack === 'lunge') return 4 + Math.floor(this.animT * (this.state === 'idle' ? 6 : 12)) % 4;
    if (this.moving) return Math.floor(this.animT * 5) % 2;
    return this.cfg.float ? Math.floor(this.animT * 3) % 2 : 0;
  }

  // You, or a companion (systems/team.js): one who called it with Hold the Line, else whoever is clearly nearer.
  pickTarget() {
    if (this.tauntT > 0 && this.tauntBy && !this.tauntBy.down && this.tauntBy.visibleNow) return (this.tg = this.tauntBy);
    const allies = G.entities.filter((e) => e.kind === 'npc' && e.cd && !e.down && e.visibleNow && (e.ally || e.plan?.follow));
    const d = (e) => Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z), you = d(G.player);
    let best = G.player, bd = you;
    for (const a of allies) if (d(a) < bd - (this.tg === a ? -1 : 1.2)) { best = a; bd = d(a); } // a little loyalty to whoever it is already after
    if (this.tg && this.tg !== G.player && !allies.includes(this.tg)) this.tg = null;
    return (this.tg = best);
  }
  strikeTarget(dx, dz, mult) { const t = this.tg && this.tg !== G.player && !this.tg.down ? this.tg : G.player; t.takeHit(this.atk, dx, dz, mult); }

  // Mark the full footprint in advance. The stomp lands where the feet were
  // planted, with enough time to walk clear even without a roll.
  markStomp() {
    this.kv.set(0, 0);
    spawnTelegraph(this.pos.x, this.pos.z, this.cfg.blast, this.cfg.windup, (x, z, r) => {
      const strike = (t) => {
        const dx = t.pos.x - x, dz = t.pos.z - z;
        if (Math.hypot(dx, dz) < r) t.takeHit(this.atk, dx, dz);
      };
      strike(G.player);
      for (const e of G.entities) {
        if (e.kind === 'npc' && e.cd && e.visibleNow && !e.down && (e.ally || e.plan?.follow)) strike(e);
      }
      G.shake = Math.max(G.shake, 0.32); this.sound('attack');
      G.world.particles.burst('hit', x, this.pos.y + 0.15, z, 24, 0xffb049);
    }, 0xff892e, this);
  }

  shoot() {
    // Gate wisps cover a wider arc. The gaps open up at a distance.
    const spread = this.guardian ? 1 : 0, aim = Math.atan2(this.atkDir.y, this.atkDir.x);
    for (let i = -spread; i <= spread; i++) {
      const a = aim + i * 0.48;
      spawnProjectile({ x: this.pos.x, y: this.pos.y + this.h * 0.55 + this.lift, z: this.pos.z,
        dx: Math.cos(a), dz: Math.sin(a), speed: this.cfg.float ? 8 : 6.5,
        color: this.cfg.projColor, hostile: true, damage: this.atk, size: 0.8, life: 1.6 });
    }
  }

  mobUpdate(dt, dx, dz, dist, plAlive) {
    const c = this.cfg; this.moving = false;
    if (c.attack === 'hop' && this.state !== 'attack') this.squash = 1 + Math.sin(this.animT * 7) * 0.08;
    switch (this.state) {
      case 'idle': {
        if (plAlive && dist < c.aggro) { this.state = 'chase'; this.stateT = 0; G.world.particles.burst('hit', this.pos.x, this.pos.y + this.h + 0.2, this.pos.z, 5, 0xff5050); break; }
        if (!this.wander || this.stateT > 3) { const a = Math.random() * Math.PI * 2, r = Math.random() * 2.5; this.wander = new THREE.Vector2(this.home.x + Math.cos(a) * r, this.home.y + Math.sin(a) * r); this.stateT = Math.random(); }
        const wx = this.wander.x - this.pos.x, wz = this.wander.y - this.pos.z, wd = Math.hypot(wx, wz);
        if (wd > 0.2 && this.stateT > 1) { this.dir.set(wx / wd, wz / wd); this.moveBy(this.dir.x * c.speed * 0.4 * dt, this.dir.y * c.speed * 0.4 * dt); this.moving = true; }
        break;
      }
      case 'chase': {
        if (!plAlive || dist > c.aggro * 2) { this.state = 'idle'; break; }
        this.dir.set(dx / (dist || 1), dz / (dist || 1));
        const keep = c.attack === 'shoot' ? c.range * 0.6 : 0;
        if (dist < c.range && this.stateT > 0.3) {
          this.state = 'windup'; this.stateT = 0;
          if (c.attack === 'stomp') this.markStomp();
          break;
        }
        let mx = this.dir.x, mz = this.dir.y, sp = c.speed;
        if (this.role === 'flank' && dist > 3.4) { const s = this.flankSide || 1, px = -this.dir.y * s, pz = this.dir.x * s, l = Math.hypot(mx * 0.55 + px * 0.85, mz * 0.55 + pz * 0.85) || 1; mx = (mx * 0.55 + px * 0.85) / l; mz = (mz * 0.55 + pz * 0.85) / l; sp *= 1.15; } // a Flanker (systems/packs.js) comes round your side
        if (dist > keep) { this.moveBy(mx * sp * dt, mz * sp * dt); this.moving = true; }
        break;
      }
      case 'windup': {
        // A Thornling commits early. Wisps track longer, but still give a sidestep window.
        const lockAt = this.type === 'thorn' ? 0 : c.windup - 0.2;
        if (this.stateT < lockAt) this.dir.set(dx / (dist || 1), dz / (dist || 1));
        this.squash = this.drawn ? 1 : 1 - Math.min(0.25, this.stateT * 0.5);
        if (this.stateT >= c.windup) {
          this.state = 'attack'; this.stateT = 0; this.atkDir = this.dir.clone(); this.hitPlayer = false;
          if (this.role === 'root') { const t = this.tg && this.tg !== G.player ? this.tg : G.player, tx = t.pos.x, tz = t.pos.z; spawnTelegraph(tx, tz, 1.7, 0.9, (x, z, r) => { if (Math.hypot(G.player.pos.x - x, G.player.pos.z - z) < r) G.player.snare?.(2.6); }); } // a Rooter (systems/packs.js)
          if (c.attack === 'shoot') this.shoot();
          if (c.attack !== 'stomp') this.sound('attack');
        }
        break;
      }
      case 'attack': {
        const dur = c.attack === 'hop' ? 0.5 : c.attack === 'lunge' ? 0.32 : 0.2;
        if (c.attack === 'hop') { this.lift = Math.sin(Math.PI * this.stateT / dur) * 1.1; this.squash = 1.15; this.moveBy(this.atkDir.x * 5 * dt, this.atkDir.y * 5 * dt); }
        if (c.attack === 'lunge') { this.moveBy(this.atkDir.x * 11 * dt, this.atkDir.y * 11 * dt); this.moving = true; }
        if ((c.attack === 'hop' || c.attack === 'lunge') && !this.hitPlayer && dist < this.radius + 0.55) { this.hitPlayer = true; this.strikeTarget(this.atkDir.x, this.atkDir.y); }
        if (this.stateT >= dur) { this.state = 'recover'; this.stateT = 0; this.lift = 0; this.squash = 0.8; }
        break;
      }
      case 'recover': {
        this.squash += (1 - this.squash) * dt * 8;
        // Wisps drift away from a sword between shots. Thornlings stay rooted.
        if (c.float && dist < 3.6 && this.stateT < 0.65) {
          this.moveBy(-this.dir.x * c.speed * dt, -this.dir.y * c.speed * dt); this.moving = true;
        }
        if (this.stateT >= c.cooldown) { this.state = 'chase'; this.stateT = 0; }
        break;
      }
      case 'hurt': { this.lift = 0; if (this.stateT >= 0.3) { this.state = 'chase'; this.stateT = 0; } break; }
      default: break;
    }
  }

  bossUpdate(dt, dx, dz, dist, plAlive) {
    const c = this.cfg, phase2 = this.hp < this.maxHp * 0.5, haste = phase2 ? 0.75 : 1;
    this.moving = false; this.squash += (1 - this.squash) * dt * 6;
    if (phase2 && !this.enraged) { this.enraged = true; Events.emit('toast', { text: 'The Warden is enraged!', kind: 'boss' }); G.shake = 0.6; this.sound('enrage'); }
    if (this.state === 'dormant') return;
    if (!plAlive) { this.state = 'chase'; return; }
    if (this.state === 'chase') this.dir.set(dx / (dist || 1), dz / (dist || 1));
    switch (this.state) {
      case 'chase': {
        if (dist > 2.4) { this.moveBy(this.dir.x * c.speed * (phase2 ? 1.3 : 1) * dt, this.dir.y * c.speed * (phase2 ? 1.3 : 1) * dt); this.moving = true; }
        if (this.stateT > 1.4 * haste) {
          const motes = liveMotes();
          const opts = dist < 3.6 ? ['sweep', 'sweep', 'slam'] : ['slam', 'charge', 'charge', motes < 3 ? 'summon' : 'slam'];
          this.next = opts[Math.floor(Math.random() * opts.length)]; this.state = 'windup'; this.stateT = 0;
          // Crossing half health cannot shorten a move that has already been announced.
          this.windup = (this.next === 'slam' ? 1.1 : this.next === 'summon' ? 0.8 : 0.65) * haste;
          if (this.next === 'slam') {
            const n = phase2 ? 3 : 1;
            for (let i = 0; i < n; i++) {
              const ox = i ? (Math.random() - 0.5) * 5 : 0, oz = i ? (Math.random() - 0.5) * 5 : 0;
              spawnTelegraph(G.player.pos.x + ox, G.player.pos.z + oz, 2.4, this.windup, (x, z, r) => {
                if (Math.hypot(G.player.pos.x - x, G.player.pos.z - z) < r) G.player.takeHit(this.atk, G.player.pos.x - x, G.player.pos.z - z, 1.5);
                if (i === 0) this.sound('slam'); // All three phase-two circles strike together.
                G.shake = 0.5; G.world.particles.burst('death', x, G.world.heightAt(x, z), z, 26, 0xff60c0);
              }, 0xff3050, this);
            }
          }
        }
        break;
      }
      case 'windup': {
        if (!this.drawn) this.squash = 1 - Math.min(0.15, this.stateT * 0.3);
        if (this.stateT >= this.windup) { this.state = this.next; this.stateT = 0; this.hitPlayer = false; this.atkDir = this.dir.clone(); if (this.next !== 'slam') this.sound(this.next); }
        break;
      }
      case 'sweep': {
        if (!this.hitPlayer && this.stateT > 0.05) {
          this.hitPlayer = true; G.shake = 0.35;
          for (let i = 0; i < 20; i++) { const a = Math.atan2(this.atkDir.y, this.atkDir.x) + (i / 19 - 0.5) * 2.4; G.world.particles.spawn({ x: this.pos.x + Math.cos(a) * 3, y: this.pos.y + 1, z: this.pos.z + Math.sin(a) * 3, life: 0.35, size: 0.4, color: 0xff60d0 }); }
          if (dist < 3.6 && (dx * this.atkDir.x + dz * this.atkDir.y) / (dist || 1) > -0.2) G.player.takeHit(this.atk, this.atkDir.x, this.atkDir.y, 1.2);
        }
        if (this.stateT > 0.9 * haste) { this.state = 'chase'; this.stateT = 0; }
        break;
      }
      case 'slam': { if (!this.drawn) this.squash = 1.2; if (this.stateT > 0.6) { this.state = 'chase'; this.stateT = 0; } break; }
      case 'charge': {
        if (this.stateT < 0.65) { this.moveBy(this.atkDir.x * 11 * dt, this.atkDir.y * 11 * dt); this.moving = true; if (Math.random() < 0.6) G.world.particles.spawn({ x: this.pos.x, y: this.pos.y + 0.4, z: this.pos.z, life: 0.5, size: 0.4, color: 0xc050ff }); }
        if (!this.hitPlayer && dist < this.radius + 0.7 && this.stateT < 0.65) { this.hitPlayer = true; G.player.takeHit(this.atk, this.atkDir.x, this.atkDir.y, 1.3); }
        if (this.stateT > 1.2 * haste) { this.state = 'chase'; this.stateT = 0; }
        break;
      }
      case 'summon': {
        if (!this.hitPlayer) {
          this.hitPlayer = true;
          const count = Math.min(2, 3 - liveMotes()), angle = Math.random() * Math.PI * 2;
          for (let i = 0; i < count; i++) {
            const a = angle + Math.PI * i;
            const x = this.pos.x + Math.cos(a) * 2.5, z = this.pos.z + Math.sin(a) * 2.5;
            if (!G.world.blocked(x, z)) G.game.spawnEnemy('mote', x, z, 3);
          }
        }
        if (this.stateT > 0.8) { this.state = 'chase'; this.stateT = 0; }
        break;
      }
      case 'hurt': this.state = 'chase'; break;
      default: break;
    }
  }
}

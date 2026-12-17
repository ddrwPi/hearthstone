// Monsters with telegraphed attacks (hop, lunge, shoot) and the Rift Warden boss.
import * as THREE from 'three';
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { Actor } from './actor.js';
import { monsterSheet } from '../art/sprites.js';
import { spawnProjectile, spawnTelegraph, spawnPickup } from './fx.js';
import { gainXP } from '../systems/stats.js';

export const ENEMIES = {
  mote: { name: 'Chaos Mote', hp: 26, atk: 7, def: 1, xp: 9, gold: [2, 6], speed: 1.7, aggro: 6, range: 1.6, windup: 0.55, cooldown: 1.3, attack: 'hop', drops: [['slime_gel', 0.55], ['chaos_shard', 0.06], ['relic', 0.04]], scale: 0.85, radius: 0.45 },
  hound: { name: 'Rift Hound', hp: 48, atk: 11, def: 3, xp: 20, gold: [5, 12], speed: 3.3, aggro: 8, range: 2.6, windup: 0.5, cooldown: 1.5, attack: 'lunge', drops: [['hound_fang', 0.5], ['chaos_shard', 0.1], ['relic', 0.08]], scale: 0.85, radius: 0.55 },
  thorn: { name: 'Thornling', hp: 38, atk: 9, def: 2, xp: 15, gold: [4, 9], speed: 0.6, aggro: 7, range: 6.5, windup: 0.7, cooldown: 2.0, attack: 'shoot', projColor: '#a8e060', drops: [['thornbud', 0.6], ['herb_seed', 0.25], ['relic', 0.06]], scale: 0.85, radius: 0.5 },
  wisp: { name: 'Rift Wisp', hp: 24, atk: 10, def: 1, xp: 17, gold: [6, 12], speed: 2.4, aggro: 9, range: 5.5, windup: 0.5, cooldown: 1.7, attack: 'shoot', projColor: '#e070ff', float: true, drops: [['chaos_shard', 0.3], ['moonpetal', 0.1], ['relic_rift', 0.08]], scale: 0.85, radius: 0.45 },
  warden: { name: 'Rift Warden', hp: 760, atk: 17, def: 6, xp: 320, gold: [250, 250], speed: 1.9, aggro: 40, range: 3.3, windup: 0.7, cooldown: 1.0, attack: 'boss', drops: [['warden_core', 1], ['chaos_shard', 1], ['chaos_shard', 1], ['relic_rift', 1]], scale: 1.2, radius: 1.1, boss: true },
  // A remnant (WORLD_PLAN.md §5): a named foe that was something once. `remnant` is its line in the Hall of Records.
  brindle: { name: 'Old Brindle', hp: 150, atk: 15, def: 5, xp: 140, gold: [40, 60], speed: 3.0, aggro: 7, range: 2.8, windup: 0.6, cooldown: 1.6, attack: 'lunge', drops: [['hound_fang', 1], ['relic', 1]], scale: 1.15, radius: 0.7,
    remnant: "The Hearthwardens' patrol dog, from when they still walked the knight's road. The Grey kept the dog and lost the wardens. It was still walking the road." },
  dummy: { name: 'Training Dummy', hp: 9999, atk: 0, def: 0, xp: 0, gold: [0, 0], speed: 0, aggro: 0, range: 0, attack: 'none', drops: [], scale: 0.8, radius: 0.4, training: true },
};

export class Enemy extends Actor {
  constructor(type, x, z, lvl = 1) {
    const cfg = ENEMIES[type]; const sheet = monsterSheet(type);
    super({ canvas: sheet.canvas, cols: sheet.frames, rows: 1, fw: sheet.w, fh: sheet.h, scale: cfg.scale, shadow: cfg.radius * 2.2 });
    this.kind = 'enemy'; this.type = type; this.cfg = cfg; this.lvl = lvl;
    this.maxHp = Math.round(cfg.hp * (1 + (lvl - 1) * 0.3)); this.hp = this.maxHp;
    this.atk = cfg.atk * (1 + (lvl - 1) * 0.15); this.def = cfg.def + (lvl - 1);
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

  // flinch: false for fire that keeps burning (combat.js burnEnemy): it hurts without staggering or a moment of invulnerability.
  hurt(dmg, dx, dz, knock, { flinch = true } = {}) {
    if (this.dead) return;
    this.hp -= dmg;
    if (!flinch) {
      this.flash(0xff9a40, 0.06);
      if (this.cfg.training) { this.hp = this.maxHp; return; }
      this.bar.visible = !this.cfg.boss; this.barFg.scale.x = Math.max(0, this.hp / this.maxHp);
      if (this.state === 'idle') this.state = 'chase';
      if (this.hp <= 0) this.die();
      return;
    }
    this.flash(0xffffff, 0.1); this.invuln = 0.08;
    if (this.cfg.training) { this.hp = this.maxHp; this.squash = 0.8; return; }
    if (!this.cfg.boss) { this.kv.set(dx * knock, dz * knock); if (this.state !== 'attack') { this.state = 'hurt'; this.stateT = 0; } }
    else this.kv.set(dx * knock * 0.15, dz * knock * 0.15);
    this.bar.visible = !this.cfg.boss; this.barFg.scale.x = Math.max(0, this.hp / this.maxHp);
    if (this.state === 'idle' || this.state === 'dormant' && !this.cfg.boss) { this.state = 'chase'; }
    if (this.hp <= 0) this.die();
  }

  die() {
    this.dead = true; this.deathT = 0; this.bar.visible = false;
    Audio.sfx('death');
    G.world.particles.burst('death', this.pos.x, this.pos.y + 0.3, this.pos.z, this.cfg.boss ? 80 : 22);
    const [g0, g1] = this.cfg.gold; const gold = Math.round(g0 + Math.random() * (g1 - g0)) * (1 + (this.lvl - 1) * 0.2);
    if (gold > 0) spawnPickup('gold', Math.round(gold), this.pos.x, this.pos.z);
    for (const [id, ch] of this.cfg.drops) if (Math.random() < ch) spawnPickup(id, 1, this.pos.x, this.pos.z);
    gainXP(Math.round(this.cfg.xp * (1 + (this.lvl - 1) * 0.25)));
    G.save.kills[this.type] = (G.save.kills[this.type] || 0) + 1;
    Events.emit('kill', { kind: this.type, boss: this.cfg.boss, tag: this.tag }); // `tag`: a foe someone is waiting on (a wild rift's guardian)
  }

  moveBy(dx, dz) { const [x, z] = G.world.move(this.pos.x, this.pos.z, dx, dz, Math.min(0.4, this.radius * 0.7)); this.pos.x = x; this.pos.z = z; }

  update(dt) {
    if (this.dead) {
      this.deathT += dt; this.squash = Math.max(0.05, 1 - this.deathT * 2.2); this.mat.emissive.set(0xc060ff).multiplyScalar(3); this.mat.emissiveIntensity = 2;
      this.sync(dt); if (this.deathT > (this.cfg.boss ? 1.2 : 0.45)) return false; return true;
    }
    this.invuln -= dt; this.stateT += dt; this.animT += dt;
    if (this.kv.lengthSq() > 0.01) { this.moveBy(this.kv.x * dt, this.kv.y * dt); this.kv.multiplyScalar(Math.exp(-9 * dt)); }
    if (this.markT > 0) this.markT -= dt; // Hunter's Mark (systems/team.js)
    if (this.tauntT > 0) this.tauntT -= dt;
    if (this.pinT > 0) { this.pinT -= dt; this.moving = false; this.squash += (1 - this.squash) * dt * 8; this.sync(dt); return true; } // pinned where it stands
    // Who it goes for: you, or a companion fighting beside you who is nearer, or who has called it onto her.
    const pl = this.cfg.boss ? G.player : this.pickTarget(), dx = pl.pos.x - this.pos.x, dz = pl.pos.z - this.pos.z, dist = Math.hypot(dx, dz);
    const plAlive = (pl === G.player ? pl.state !== 'dead' : !pl.down) && !G.cutscene;
    if (this.cfg.boss) this.bossUpdate(dt, dx, dz, dist, plAlive);
    else if (!this.cfg.training) this.mobUpdate(dt, dx, dz, dist, plAlive);
    else this.squash += (1 - this.squash) * dt * 10;
    // Separation
    for (const o of G.entities) {
      if (o === this || o.kind !== 'enemy' || o.dead) continue;
      const ox = this.pos.x - o.pos.x, oz = this.pos.z - o.pos.z, d = Math.hypot(ox, oz), min = this.radius + o.radius;
      if (d < min && d > 0.001) this.moveBy(ox / d * (min - d) * 0.5, oz / d * (min - d) * 0.5);
    }
    // Facing (sheets face left by default)
    if (Math.abs(this.dir.x) > 0.15) this.facingRight = this.dir.x > 0;
    this.mesh.scale.x = (this.facingRight ? -1 : 1) / Math.sqrt(this.squash);
    if (this.cols > 1) this.setFrame(this.moving ? Math.floor(this.animT * 10) % this.cols : 0, 0);
    if (this.cfg.float) this.lift = 0.6 + Math.sin(this.animT * 3) * 0.15;
    if (this.state === 'windup') { if (Math.floor(this.stateT * 14) % 2) this.mat.emissive.set(0xff4040).multiplyScalar(2.5); else this.resetEmissive(); }
    else if (this.flashT <= 0) this.resetEmissive();
    const sx = this.mesh.scale.x; this.sync(dt); this.mesh.scale.x = sx;
    return true;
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
        if (dist < c.range && this.stateT > 0.3) { this.state = 'windup'; this.stateT = 0; break; }
        if (dist > keep) { this.moveBy(this.dir.x * c.speed * dt, this.dir.y * c.speed * dt); this.moving = true; }
        break;
      }
      case 'windup': {
        this.dir.set(dx / (dist || 1), dz / (dist || 1));
        this.squash = 1 - Math.min(0.25, this.stateT * 0.5);
        if (this.stateT >= c.windup) {
          this.state = 'attack'; this.stateT = 0; this.atkDir = this.dir.clone(); this.hitPlayer = false;
          if (c.attack === 'shoot') { spawnProjectile({ x: this.pos.x, y: this.pos.y + 0.6 + this.lift, z: this.pos.z, dx: this.atkDir.x, dz: this.atkDir.y, speed: 7, color: c.projColor, hostile: true, damage: this.atk, size: 0.8, life: 1.6 }); Audio.sfx('magic'); }
          else Audio.sfx('bite');
        }
        break;
      }
      case 'attack': {
        const dur = c.attack === 'hop' ? 0.5 : c.attack === 'lunge' ? 0.32 : 0.2;
        if (c.attack === 'hop') { this.lift = Math.sin(Math.PI * this.stateT / dur) * 1.1; this.squash = 1.15; this.moveBy(this.atkDir.x * 5 * dt, this.atkDir.y * 5 * dt); }
        if (c.attack === 'lunge') { this.moveBy(this.atkDir.x * 11 * dt, this.atkDir.y * 11 * dt); this.moving = true; }
        if (c.attack !== 'shoot' && !this.hitPlayer && dist < this.radius + 0.55) { this.hitPlayer = true; this.strikeTarget(this.atkDir.x, this.atkDir.y); }
        if (this.stateT >= dur) { this.state = 'recover'; this.stateT = 0; this.lift = 0; this.squash = 0.8; }
        break;
      }
      case 'recover': { this.squash += (1 - this.squash) * dt * 8; if (this.stateT >= c.cooldown) { this.state = 'chase'; this.stateT = 0; } break; }
      case 'hurt': { this.lift = 0; if (this.stateT >= 0.3) { this.state = 'chase'; this.stateT = 0; } break; }
      default: break;
    }
  }

  bossUpdate(dt, dx, dz, dist, plAlive) {
    const c = this.cfg, phase2 = this.hp < this.maxHp * 0.5, haste = phase2 ? 0.75 : 1;
    this.moving = false; this.squash += (1 - this.squash) * dt * 6;
    if (phase2 && !this.enraged) { this.enraged = true; Events.emit('toast', { text: 'The Warden is enraged!', kind: 'boss' }); G.shake = 0.6; Audio.sfx('rift'); }
    if (this.state === 'dormant') return;
    if (!plAlive) { this.state = 'chase'; return; }
    this.dir.set(dx / (dist || 1), dz / (dist || 1));
    switch (this.state) {
      case 'chase': {
        if (dist > 2.4) { this.moveBy(this.dir.x * c.speed * (phase2 ? 1.3 : 1) * dt, this.dir.y * c.speed * (phase2 ? 1.3 : 1) * dt); this.moving = true; }
        if (this.stateT > 1.4 * haste) {
          const motes = G.entities.filter((e) => e.kind === 'enemy' && e.type === 'mote' && !e.dead).length;
          const opts = dist < 3.6 ? ['sweep', 'sweep', 'slam'] : ['slam', 'charge', 'charge', motes < 3 ? 'summon' : 'slam'];
          this.next = opts[Math.floor(Math.random() * opts.length)]; this.state = 'windup'; this.stateT = 0;
          if (this.next === 'slam') {
            const n = phase2 ? 3 : 1;
            for (let i = 0; i < n; i++) { const ox = i ? (Math.random() - 0.5) * 5 : 0, oz = i ? (Math.random() - 0.5) * 5 : 0; spawnTelegraph(G.player.pos.x + ox, G.player.pos.z + oz, 2.4, 1.1 * haste, (x, z, r) => { if (Math.hypot(G.player.pos.x - x, G.player.pos.z - z) < r) G.player.takeHit(this.atk, G.player.pos.x - x, G.player.pos.z - z, 1.5); G.shake = 0.5; Audio.sfx('slam'); G.world.particles.burst('death', x, G.world.heightAt(x, z), z, 26, 0xff60c0); }); }
          }
        }
        break;
      }
      case 'windup': {
        const wt = (this.next === 'slam' ? 0.9 : this.next === 'summon' ? 0.8 : 0.65) * haste;
        this.squash = 1 - Math.min(0.15, this.stateT * 0.3);
        if (this.stateT >= wt) { this.state = this.next; this.stateT = 0; this.hitPlayer = false; this.atkDir = this.dir.clone(); if (this.next !== 'slam') Audio.sfx(this.next === 'summon' ? 'rift' : 'swing'); }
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
      case 'slam': { this.squash = 1.2; if (this.stateT > 0.6) { this.state = 'chase'; this.stateT = 0; } break; }
      case 'charge': {
        if (this.stateT < 0.65) { this.moveBy(this.atkDir.x * 11 * dt, this.atkDir.y * 11 * dt); this.moving = true; if (Math.random() < 0.6) G.world.particles.spawn({ x: this.pos.x, y: this.pos.y + 0.4, z: this.pos.z, life: 0.5, size: 0.4, color: 0xc050ff }); }
        if (!this.hitPlayer && dist < this.radius + 0.7 && this.stateT < 0.65) { this.hitPlayer = true; G.player.takeHit(this.atk, this.atkDir.x, this.atkDir.y, 1.3); }
        if (this.stateT > 1.2 * haste) { this.state = 'chase'; this.stateT = 0; }
        break;
      }
      case 'summon': {
        if (!this.hitPlayer) { this.hitPlayer = true; for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28; G.game.spawnEnemy('mote', this.pos.x + Math.cos(a) * 2.5, this.pos.z + Math.sin(a) * 2.5, 3); } }
        if (this.stateT > 0.8) { this.state = 'chase'; this.stateT = 0; }
        break;
      }
      case 'hurt': this.state = 'chase'; break;
      default: break;
    }
  }
}

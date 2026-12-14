// Player controller: 8-way movement, sprint, 3-hit combo, dodge roll with i-frames, Arts, gathering, hit reactions.
import * as THREE from 'three';
import { G, Events } from '../core/state.js';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { Actor } from './actor.js';
import { SPRITE_PPU } from '../world/geo.js';
import { buildCharacterSheet, FRAME_W, FRAME_H, COLS, ROWS, CHAR_PPU, WALK_FRAMES, IDLE_FRAMES, COMBO, ATTACK } from '../art/characters.js';
import { derived, hasTrait, skillXP, ARTS, wardPower } from '../systems/stats.js';
import { hitEnemy, damageToPlayer } from '../systems/combat.js';
import { spawnSlash, spawnProjectile } from './fx.js';
import { ITEMS } from '../data/items.js';

export function playerLook() {
  const s = G.save; const armor = ITEMS[s.equip.armor];
  return { ...s.look, outfit: armor?.look || s.look.outfit, cut: armor?.cut || s.look.cut };
}

export class Player extends Actor {
  constructor() {
    super({ canvas: buildCharacterSheet(playerLook()), cols: COLS, rows: ROWS, fw: FRAME_W, fh: FRAME_H, scale: SPRITE_PPU / CHAR_PPU, parent: G.engine.scene, shadow: 0.72, fine: true });
    this.kind = 'player'; this.state = 'move'; this.stateT = 0; this.combo = 0; this.comboT = 0;
    this.invuln = 0; this.dodgeCd = 0; this.artCd = [0, 0]; this.animT = 0; this.stepT = 0; this.ward = 0;
    this.hitSet = new Set(); this.knock = new THREE.Vector2(); this.dodgeDir = new THREE.Vector2(); this.distAcc = 0;
    this.radius = 0.28;
    Events.on('equip', () => this.refreshLook());
  }
  refreshLook() { this.tex.image = buildCharacterSheet(playerLook()); this.tex.needsUpdate = true; }

  moveBy(dx, dz) {
    const [x, z] = G.world.move(this.pos.x, this.pos.z, dx, dz, this.radius);
    this.pos.x = x; this.pos.z = z;
    for (const e of G.entities) {
      if (e.kind !== 'npc' || !e.visibleNow) continue;
      const ox = this.pos.x - e.pos.x, oz = this.pos.z - e.pos.z, d = Math.hypot(ox, oz);
      if (d < 0.6 && d > 0.001) { const [px, pz] = G.world.move(this.pos.x, this.pos.z, ox / d * (0.6 - d), oz / d * (0.6 - d), this.radius); this.pos.x = px; this.pos.z = pz; }
    }
  }

  nearestEnemy(range, frontOnly = false) {
    let best = null, bd = range;
    for (const e of G.entities) {
      if (e.kind !== 'enemy' || e.dead) continue;
      const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z, d = Math.hypot(dx, dz);
      if (d < bd && (!frontOnly || (dx * this.face.x + dz * this.face.y) / (d || 1) > 0.2)) { bd = d; best = e; }
    }
    return best;
  }

  update(dt) {
    const s = G.save, d = derived();
    this.invuln = Math.max(0, this.invuln - dt); this.dodgeCd -= dt; this.comboT -= dt; this.ward = Math.max(0, this.ward - dt);
    this.artCd[0] -= dt; this.artCd[1] -= dt;
    s.rp = Math.min(d.maxRp, s.rp + dt * 1.2 * (hasTrait('beloved') ? 1.3 : 1));
    if (G.world.def.kind === 'town' && this.state === 'move') s.hp = Math.min(d.maxHp, s.hp + dt * 0.4);
    if (G.paused || this.state === 'dead' || G.cutscene) { this.animate(G.paused || this.state === 'dead' ? 0 : dt, false); this.sync(dt); this.mesh.visible = true; return; }
    const ax = Input.axis();
    this.stateT += dt;
    switch (this.state) {
      case 'move': {
        if (Input.pressed('attack')) { this.startAttack(ax); break; }
        if (Input.pressed('dodge') && this.dodgeCd <= 0) { this.startDodge(ax); break; }
        if (Input.pressed('skill1')) this.castArt(0); else if (Input.pressed('skill2')) this.castArt(1);
        if (this.state !== 'move') break;
        if (Input.pressed('interact')) { G.game.interact(); if (this.state !== 'move') break; }
        if (Input.pressed('item')) G.game.quickItem();
        const sprint = Input.isDown('sprint');
        if (ax.active) {
          const sp = d.speed * (sprint ? 1.5 : 1);
          const ox = this.pos.x, oz = this.pos.z;
          this.moveBy(ax.x * sp * dt, ax.z * sp * dt); this.faceToward(ax.x, ax.z);
          const moved = Math.hypot(this.pos.x - ox, this.pos.z - oz); this.distAcc += moved;
          if (this.distAcc > (sprint ? 12 : 30)) { this.distAcc = 0; skillXP('athletics', 1); }
          this.stepT -= dt * (sprint ? 1.5 : 1);
          if (this.stepT <= 0 && moved > 0.001) { this.stepT = 0.3; Audio.sfx('step'); if (sprint) G.world.particles.spawn({ x: this.pos.x, y: this.pos.y + 0.1, z: this.pos.z, vy: 0.6, vx: -ax.x, vz: -ax.z, life: 0.5, size: 0.2, color: 0x8a7a60, alpha: 0.5 }); }
        }
        this.animate(dt, ax.active, sprint);
        break;
      }
      case 'attack': {
        const dur = this.atkDur;
        if (this.stateT < 0.1 && !this.noLunge) this.moveBy(this.face.x * 3.2 * dt, this.face.y * 3.2 * dt);
        // The slash arc appears when the wind-up ends, and the blow lands a beat after it.
        if (this.atkFx && this.stateT >= this.cutAt) { this.atkFx(); this.atkFx = null; }
        if (!this.hitDone && this.stateT >= this.cutAt + 0.02) { this.hitDone = true; if (this.atkHit) this.atkHit(); }
        if (this.stateT > 0.12 && Input.pressed('attack')) this.queued = true;
        if (Input.pressed('dodge') && this.dodgeCd <= 0 && this.stateT > 0.08) { this.startDodge(ax); this.squash = 1; break; }
        // Each combo hit steps through its own poses (wind-up, then the cut), with a quick snap of the sprite.
        let pose = ATTACK, at = this.stateT;
        for (const [frame, hold] of COMBO[this.combo] || []) { pose = frame; if (!hold || at < hold) break; at -= hold; }
        this.setFrame(pose, this.dirRow());
        this.squash = 1 - 0.1 * Math.max(0, 1 - this.stateT / 0.09);
        if (this.stateT >= dur) { this.squash = 1; this.combo = (this.combo + 1) % 3; this.comboT = 0.4; this.state = 'move'; if (this.queued) this.startAttack(ax); }
        break;
      }
      case 'dodge': {
        const k = this.stateT / 0.3, sp = 12 * (1 - k) + 2;
        this.moveBy(this.dodgeDir.x * sp * dt, this.dodgeDir.y * sp * dt);
        this.squash = 0.8 + k * 0.2; this.setFrame(1, this.dirRow());
        if (Math.random() < 0.5) G.world.particles.spawn({ x: this.pos.x, y: this.pos.y + 0.15, z: this.pos.z, vy: 0.5, life: 0.4, size: 0.22, color: 0xa89878, alpha: 0.5 });
        if (this.stateT >= 0.3) { this.state = 'move'; this.squash = 1; }
        break;
      }
      case 'slash': { // Rift Slash dash
        const sp = 24; this.invuln = Math.max(this.invuln, 0.05);
        const ox = this.pos.x, oz = this.pos.z;
        this.moveBy(this.face.x * sp * dt, this.face.y * sp * dt);
        G.world.particles.spawn({ x: this.pos.x, y: this.pos.y + 0.65, z: this.pos.z, life: 0.35, size: 0.5, color: 0x60d0ff, alpha: 0.6, drag: 0.9 });
        for (const e of G.entities) if (e.kind === 'enemy' && !e.dead && !this.hitSet.has(e) && Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z) < 1.3 + e.radius) { this.hitSet.add(e); hitEnemy(e, 1.7, this.face.x, this.face.y, { knock: 6, art: true }); }
        this.setFrame(4, this.dirRow());
        if (this.stateT >= 0.2 || (Math.hypot(this.pos.x - ox, this.pos.z - oz) < 0.01 && this.stateT > 0.04)) this.state = 'move';
        break;
      }
      case 'spin': {
        const rows = [0, 3, 1, 2]; this.setFrame(4, rows[Math.floor(this.stateT * 18) % 4]);
        if (!this.hitDone && this.stateT > 0.12) {
          this.hitDone = true;
          for (const e of G.entities) if (e.kind === 'enemy' && !e.dead && Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z) < 2.7 + e.radius) { const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z, l = Math.hypot(dx, dz) || 1; hitEnemy(e, 1.4, dx / l, dz / l, { knock: 7, art: true }); }
          for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; G.world.particles.spawn({ x: this.pos.x + Math.cos(a) * 2.2, y: this.pos.y + 0.6, z: this.pos.z + Math.sin(a) * 2.2, vx: Math.cos(a + 1.6) * 4, vz: Math.sin(a + 1.6) * 4, life: 0.4, size: 0.25, color: 0x80e0ff, drag: 0.9 }); }
        }
        if (this.stateT >= 0.45) this.state = 'move';
        break;
      }
      case 'busy': {
        this.setFrame(this.busyAnim === 'attack' && Math.floor(this.stateT * 6) % 2 === 0 ? 4 : 0, this.dirRow());
        if (this.stateT >= this.busyT) { this.state = 'move'; const f = this.busyDone; this.busyDone = null; f?.(); }
        break;
      }
      case 'hurt': {
        const k = Math.max(0, 1 - this.stateT / 0.25);
        this.moveBy(this.knock.x * k * dt, this.knock.y * k * dt);
        this.setFrame(0, this.dirRow());
        if (this.stateT >= 0.25) this.state = 'move';
        break;
      }
      default: break;
    }
    if (this.ward > 0 && Math.random() < 0.4) { const a = Math.random() * 6.28; G.world.particles.spawn({ x: this.pos.x + Math.cos(a) * 0.7, y: this.pos.y + 0.2, z: this.pos.z + Math.sin(a) * 0.5, vy: 1.2, life: 0.6, size: 0.12, color: 0xffd070 }); }
    this.sync(dt);
    this.mesh.visible = this.invuln <= 0 || ['dodge', 'slash', 'attack', 'spin'].includes(this.state) || Math.floor(this.invuln * 22) % 2 === 0;
  }

  animate(dt, moving, sprint = false) {
    if (moving) { this.idleT = 0; this.animT += dt * (sprint ? 12 : 8); this.setFrame(WALK_FRAMES[Math.floor(this.animT) % 4], this.dirRow()); }
    else { this.animT = 0; this.idleT = (this.idleT || 0) + dt; this.setFrame(IDLE_FRAMES[Math.floor(this.idleT * 2.5) % 4], this.dirRow()); } // slow breath
  }

  startAttack(ax) {
    this.state = 'attack'; this.stateT = 0; this.hitDone = false; this.queued = false; this.noLunge = false;
    if (this.comboT <= 0) this.combo = 0;
    const t = this.nearestEnemy(3.2);
    if (t) this.faceToward(t.pos.x - this.pos.x, t.pos.z - this.pos.z); else if (ax?.active) this.faceToward(ax.x, ax.z);
    const finisher = this.combo === 2;
    this.atkDur = finisher ? 0.42 : 0.28;
    const hit = this.combo;
    this.cutAt = COMBO[hit]?.[0]?.[1] || 0.04;
    this.atkFx = () => spawnSlash(this.pos, this.facing, finisher ? 1.35 : 1, finisher ? 0x9ae8ff : 0xffffff, hit === 1);
    Audio.sfx('swing');
    this.atkHit = () => {
      for (const e of G.entities) {
        if (e.kind !== 'enemy' || e.dead) continue;
        const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z, dist = Math.hypot(dx, dz);
        if (dist > 1.8 + e.radius) continue;
        if (dist > 0.5 && (dx * this.face.x + dz * this.face.y) / dist < 0.2) continue;
        hitEnemy(e, finisher ? 1.5 : 1, this.face.x, this.face.y, { knock: finisher ? 8 : 3 });
      }
    };
  }

  startDodge(ax) {
    this.state = 'dodge'; this.stateT = 0; this.invuln = 0.32;
    if (ax.active) { this.dodgeDir.set(ax.x, ax.z); this.faceToward(ax.x, ax.z); } else this.dodgeDir.copy(this.face);
    this.dodgeCd = hasTrait('swift') ? 0.4 : 0.6; Audio.sfx('dodge'); skillXP('athletics', 1);
  }

  castArt(slot) {
    const s = G.save, id = s.arts[slot]; if (!id) return;
    const a = ARTS[id]; if (this.artCd[slot] > 0) return;
    if (s.rp < a.rp) { Events.emit('toast', { text: 'Not enough RP', kind: 'warn' }); Audio.sfx('ui_back'); return; }
    s.rp -= a.rp; this.artCd[slot] = a.cd; skillXP('arcana', 2); Audio.sfx('magic');
    Events.emit('art_cast', { slot, id });
    const t = this.nearestEnemy(9, true);
    if (id === 'rift_slash') { if (t) this.faceToward(t.pos.x - this.pos.x, t.pos.z - this.pos.z); this.state = 'slash'; this.stateT = 0; this.hitSet.clear(); }
    else if (id === 'ember_bolt') {
      let dx = this.face.x, dz = this.face.y;
      if (t) { const l = Math.hypot(t.pos.x - this.pos.x, t.pos.z - this.pos.z) || 1; dx = (t.pos.x - this.pos.x) / l; dz = (t.pos.z - this.pos.z) / l; this.faceToward(dx, dz); }
      spawnProjectile({ x: this.pos.x + dx * 0.6, y: this.pos.y + 0.7, z: this.pos.z + dz * 0.6, dx, dz, speed: 13, color: '#ff8a3a', size: 1.0, onHit: (e, ddx, ddz) => hitEnemy(e, 1.9, ddx, ddz, { magic: true, art: true, knock: 5 }) });
      this.state = 'attack'; this.stateT = 0; this.atkDur = 0.22; this.hitDone = true; this.noLunge = true; this.queued = false;
    } else if (id === 'hearth_ward') {
      const d = derived(), w = wardPower(), heal = Math.round(d.maxHp * w.heal); s.hp = Math.min(d.maxHp, s.hp + heal); this.ward = w.secs; // both grow with the house
      G.world.particles.burst('heal', this.pos.x, this.pos.y, this.pos.z, 30, 0xffd070); Audio.sfx('heal');
      G.ui?.damage(this.pos.x, this.pos.y + 1.6, this.pos.z, heal, 'heal');
    } else if (id === 'cyclone') { this.state = 'spin'; this.stateT = 0; this.hitDone = false; Audio.sfx('swing'); }
  }

  busy(t, done, anim = 'attack') { this.state = 'busy'; this.stateT = 0; this.busyT = t; this.busyDone = done; this.busyAnim = anim; }

  takeHit(raw, dx = 0, dz = 0, mult = 1) {
    if (this.invuln > 0 || this.state === 'dead' || G.cutscene) return;
    let dmg = damageToPlayer(raw, mult); if (this.ward > 0) dmg = Math.max(1, Math.round(dmg * 0.5));
    const s = G.save; s.hp -= dmg;
    G.ui?.damage(this.pos.x, this.pos.y + 1.6, this.pos.z, dmg, 'player');
    this.flash(0xff3030, 0.15); Audio.sfx('hurt'); G.shake = Math.max(G.shake, 0.3); G.hitstop = Math.max(G.hitstop, 0.04);
    this.invuln = 0.9; this.state = 'hurt'; this.stateT = 0; const l = Math.hypot(dx, dz) || 1; this.knock.set(dx / l * 7, dz / l * 7);
    skillXP('endurance', 1);
    Events.emit('stats');
    if (s.hp <= 0) { s.hp = 0; this.state = 'dead'; G.game.playerDown(); }
  }
}

// Player controller: 8-way movement with weight, sprint, 3-hit combo, dodge roll with i-frames, Arts (with the
// Calling's forks), Kindle and its signature, gathering, hit reactions.
// Movement (HERO_PLAN.md §6): speed eases in and out; the walk advances by distance moved, so feet never slide;
// the sprite bobs on each stride, leans into a run and back on a hard stop, shows the side pose for a moment when
// it reverses, and crouches, stretches and lands on a roll. The lean is a shear of the sprite's quad, feet fixed.
// Diagonals: eight directions for travel, four for strikes. A diagonal keeps whichever of its two sides you already
// face (see faceToward), sliding along a wall faces the way you go, and letting go of a diagonal on the keys
// ends on the diagonal, not on whichever key came up last (see locomote).
import * as THREE from 'three';
import { G, Events, slowmo } from '../core/state.js';
import { Input } from '../core/input.js';
import { Audio } from '../core/audio.js';
import { Actor } from './actor.js';
import { SPRITE_PPU, SPRITE_TILT } from '../world/geo.js';
import { buildCharacterSheet, FRAME_W, FRAME_H, CHAR_PPU, WALK_FRAMES, WALK8, IDLE_FRAMES, ATTACK, WINDUP, SLASH_WIDE, FINISHER, DIAG_ROWS, ROW3Q } from '../art/characters.js';
import { spriteTexture } from '../art/pixel.js';
import { idleSheet, idleFrame } from '../art/heroIdle.js';
import { sprintSheet, SPRINT_COLS } from '../art/heroSprint.js';
import { dodgeSheet, dodgeFrame, DODGE_DURATION } from '../art/heroDodge.js';
import { carryColumn, carryGrip, carrySheet } from '../art/carrySheet.js';
import { carryItemOffset } from '../art/carryItem.js';
import { attackClip, attackPose, swingPose, HIT_LENGTHS, STRIKES, WATCH_FIRE, watchStart, watchTurn, watchPose } from '../art/weaponMotion.js';
import { combatPose, strikeSheet, strikeColumn, STRIKE_W, STRIKE_H, STRIKE_COLS } from '../art/weaponSheet.js';
import { startWork, updateWork, syncWork, stopWork, refreshWork } from './work.js';
import { derived, hasTrait, skillXP, ARTS, wardPower, hasPerk } from '../systems/stats.js';
import { hitEnemy, damageToPlayer } from '../systems/combat.js';
import { Callings } from '../systems/callings.js';
import { Kindle } from '../systems/kindle.js';
import { Land } from '../systems/land.js';
import { itemTexture, spawnProjectile } from './fx.js';
import { PAL, fxWeaponAttack, fxRiftDash, fxGhost, fxMuzzle, fxWard, fxCyclone, fxRing, fxFlare, fxBeacon, fxGuard, fxAnswer } from './skillfx.js';
import { groundFire, watchFire, firesAt, ignite, fireTick } from './fire.js';
import { Aura } from './aura.js';
import { dressedLook } from '../art/wardrobe.js';
import { VISIBLE_SLOTS } from '../data/equipment.js';

const ACCEL = 0.1;    // seconds from standing to full speed
const DECEL = 0.08;   // seconds from full speed to a stop
const STRIDE = 0.68;  // world units per walk frame: at walking speed (4.4 units/s) each frame holds about 150 ms, a JRPG walk's pace
const FOOTSTEPS = {
  wood: 'step_wood', floor_wood: 'step_wood', home_floor: 'step_wood', carpet: 'step_wood',
  grass: 'step_grass', dirt: 'step_dirt', path: 'step_dirt', sand: 'step_dirt', farmland: 'step_dirt',
};
const PX = 0.0139;    // one sprite pixel, in world units
const TURN = 0.08;    // seconds a reversal shows the in-between pose
const HOLD = 0.17;    // radians past 45 degrees a facing is kept, so a thumb near a stick's diagonal doesn't flicker it
const LETGO = 0.08;   // seconds two keys of a diagonal may come up apart and still count as letting go together
const OPP = { down: 'up', up: 'down', left: 'right', right: 'left' };
const ROW = { down: 0, up: 1, left: 2, right: 3 };
const FACE = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
// Eight facings (see walkRow). Eighths of a turn from +x toward +z: right, down-right, down, ... up-right.
const GIFT_SIZE = 0.66;
const HOLD8 = 0.1;    // radians past 22.5 degrees an eighth is kept, so a thumb near a stick's boundary doesn't flicker it
const OCT_ROW = [null, ROW3Q.downright, null, ROW3Q.downleft, null, ROW3Q.upleft, null, ROW3Q.upright];

export function playerLook() {
  return dressedLook(G.save.look, G.save.equip);
}

export class Player extends Actor {
  constructor() {
    const sheet = buildCharacterSheet(playerLook()); // 4 rows, or DIAG_ROWS for a hero drawn with three-quarter rows
    super({ canvas: sheet, cols: sheet.width / FRAME_W, rows: sheet.height / FRAME_H, fw: FRAME_W, fh: FRAME_H, scale: SPRITE_PPU / CHAR_PPU, parent: G.engine.scene, shadow: 0.72, fine: true });
    this.kind = 'player'; this.state = 'move'; this.stateT = 0; this.combo = 0; this.comboT = 0;
    this.invuln = 0; this.dodgeCd = 0; this.artCd = [0, 0]; this.animT = 0; this.idleT = 0; this.ward = 0;
    this.hitSet = new Set(); this.knock = new THREE.Vector2(); this.dodgeDir = new THREE.Vector2(); this.distAcc = 0;
    this.vel2 = new THREE.Vector2(); this.lean = 0; this.leanTo = 0; this.turnT = 0; this.turnRow = 0; this.side = 'left';
    this.settleT = 0; this.wasMoving = false; this.lastSpeed = 0; this.skidT = 0; this.pendingArt = null; this.freeDash = 0;
    this.sinceDiag = 1; this.lastDiag = new THREE.Vector2(); this.partKey = false;
    this.radius = 0.28;
    this.basePos = Float32Array.from(this.mesh.geometry.attributes.position.array); this.shear = 0;
    this.aura = new Aura(this);
    this.threeQ = this.rows >= DIAG_ROWS; this.oct = 2;
    this.motionTextures = new Map();
    this.offEquip = Events.on('equip', (slot) => { if (VISIBLE_SLOTS.includes(slot)) this.refreshLook(); });
  }
  refreshLook() {
    const look = playerLook(), sheet = buildCharacterSheet(look);
    if (this.work?.sheet) refreshWork(this, look);
    if (sheet === this.tex.image) return;
    this.clearMotions();
    if (sheet.height !== this.tex.image.height || sheet.width !== this.tex.image.width) { // another hero's sheet, with or without the three-quarter rows or eight-frame walks
      this.tex.dispose(); this.cols = sheet.width / FRAME_W; this.rows = sheet.height / FRAME_H; this.tex.repeat.set(1 / this.cols, 1 / this.rows); this.threeQ = this.rows >= DIAG_ROWS;
    }
    this.tex.image = sheet; this.tex.needsUpdate = true;
    if (this.state === 'attack' && !this.noLunge) {
      this.attack = attackClip(look.weapon, this.combo);
      this.showStrike(swingPose(this.attack, this.stateT, this.cutAt, this.atkDur));
    } else if (this.strikeKey) this.showStrike(this.strikeKey, this.strikeRow);
    else {
      this.strikeTex?.dispose(); this.strikeTex = null;
      if (this.state === 'dodge') this.showMotion(dodgeSheet, dodgeFrame(this.stateT), this.walkRow());
    }
  }
  remove() {
    this.offEquip();
    this.aura.dispose();
    this.gift?.geometry.dispose();
    this.gift?.material.dispose();
    this.carryTex?.dispose();
    this.clearMotions();
    this.strikeTex?.dispose();
    this.workTex?.dispose();
    super.remove();
  }

  // Arts call setFrame with the original pose numbers. Both Arts and basic
  // attacks use the same equipped weapon, depth map and foot position.
  setFrame(col, row) {
    if (combatPose[col]) return this.showStrike(combatPose[col], row);
    if (this.strikeKey || this.motion) {
      this.strikeKey = this.motion = null;
      this.mat.map = this.mat.emissiveMap = this.mesh.customDepthMaterial.map = this.tex;
    }
    this.frameCol = col; this.frameRow = row;
    super.setFrame(col, row);
  }
  // Keep the dressed base atlas for work, carried items and strikes. Each
  // extra clip owns its UVs, including the matching emissive and shadow maps.
  showMotion(build, col, row) {
    if (!this.threeQ || this.tex.image.combat?.id !== 'hero') return false;
    if (!this.motionTextures.has(build)) {
      const canvas = build(this.tex.image, playerLook());
      const tex = canvas && spriteTexture(canvas);
      if (tex) {
        tex.minFilter = this.tex.minFilter;
        tex.repeat.set(FRAME_W / canvas.width, FRAME_H / canvas.height);
      }
      this.motionTextures.set(build, tex);
    }
    const tex = this.motionTextures.get(build);
    if (!tex) return false;
    this.motion = build; this.strikeKey = null;
    this.frameCol = 0; this.frameRow = row;
    super.setFrame(0, row);
    tex.offset.set(col * tex.repeat.x, 1 - (row + 1) * tex.repeat.y);
    this.mat.map = this.mat.emissiveMap = this.mesh.customDepthMaterial.map = tex;
    return true;
  }
  clearMotions() {
    if (this.motion) this.setFrame(0, this.walkRow());
    for (const tex of this.motionTextures.values()) tex?.dispose();
    this.motionTextures.clear();
  }
  showStrike(key, row = this.dirRow()) {
    super.setFrame(STRIKES[key].col, row);
    const sheet = strikeSheet(this.tex.image);
    if (!sheet) return;
    if (this.strikeTex?.image !== sheet) {
      this.strikeTex?.dispose();
      this.strikeTex = spriteTexture(sheet);
      this.strikeTex.minFilter = this.tex.minFilter;
      this.strikeTex.repeat.set(1 / STRIKE_COLS, 1 / 4);
    }
    this.motion = null; this.strikeKey = key; this.strikeRow = row;
    this.strikeTex.offset.set(strikeColumn(key) / STRIKE_COLS, 1 - (row + 1) / 4);
    this.mat.map = this.mat.emissiveMap = this.mesh.customDepthMaterial.map = this.strikeTex;
  }

  // Lean: shift the top of the quad sideways by s per unit of height. The feet stay where they are.
  setShear(s) {
    if (Math.abs(s - this.shear) < 1e-4) return;
    this.shear = s;
    const pa = this.mesh.geometry.attributes.position, b = this.basePos;
    for (let i = 0; i < pa.count; i++) pa.array[i * 3] = b[i * 3] + b[i * 3 + 1] * s;
    pa.needsUpdate = true;
  }

  moveBy(dx, dz) {
    const [x, z] = G.world.move(this.pos.x, this.pos.z, dx, dz, this.radius);
    this.pos.x = x; this.pos.z = z;
    for (const e of G.entities) {
      if (e.kind !== 'npc' || !e.visibleNow) continue;
      const ox = this.pos.x - e.pos.x, oz = this.pos.z - e.pos.z, d = Math.hypot(ox, oz);
      if (d < 0.6 && d > 0.001 && !G.world.inDoorway(e.pos.x, e.pos.z)) {
        const [px, pz] = G.world.move(this.pos.x, this.pos.z, ox / d * (0.6 - d), oz / d * (0.6 - d), this.radius);
        this.pos.x = px; this.pos.z = pz;
      }
    }
  }

  nearestEnemy(range, frontOnly = false) {
    let best = null, bd = range;
    for (const e of G.entities) {
      if (e.kind !== 'enemy' || !e.targetable) continue;
      const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z, d = Math.hypot(dx, dz);
      if (d < bd && (!frontOnly || (dx * this.face.x + dz * this.face.y) / (d || 1) > 0.2)) { bd = d; best = e; }
    }
    return best;
  }
  foesWithin(r, front = false) {
    return G.entities.filter((e) => {
      if (e.kind !== 'enemy' || !e.targetable) return false;
      const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z, d = Math.hypot(dx, dz);
      return d < r + e.radius && (!front || d < 0.5 || (dx * this.face.x + dz * this.face.y) / d > 0.1);
    });
  }
  away(e) { const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z, l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; }

  update(dt) {
    const s = G.save, d = derived();
    this.invuln = Math.max(0, this.invuln - dt); this.dodgeCd -= dt; this.comboT -= dt; this.ward = Math.max(0, this.ward - dt);
    this.artCd[0] -= dt; this.artCd[1] -= dt; this.turnT -= dt; this.sinceDiag += dt; this.wantFlourish = Math.max(0, (this.wantFlourish || 0) - dt); this.skidT -= dt; this.settleT = Math.max(0, this.settleT - dt);
    if (!G.world.coldAt(this.pos.x, this.pos.z)) s.rp = Math.min(d.maxRp, s.rp + dt * 1.2 * (hasTrait('beloved') ? 1.3 : 1)); // nothing comes back in a cold spot (Chapter 2)
    if ((G.world.def.kind === 'town' || G.world.def.kind === 'homestead') && this.state === 'move') s.hp = Math.min(d.maxHp, s.hp + dt * 0.4);
    if (G.paused || this.state === 'dead' || G.cutscene) {
      this.vel2.set(0, 0); this.pendingArt = null; this.leanTo = 0;
      const holdPose = this.state !== 'move' && (this.strikeKey || this.state === 'dodge');
      if (this.state !== 'dead' && !this.work && (!holdPose || G.cutscene)) this.animate(G.paused ? 0 : dt, false);
      this.applyLean(G.paused || this.work ? 0 : dt); this.sync(dt); this.mesh.visible = true; this.aura.update(G.paused ? 0 : dt);
      return;
    }
    Kindle.update(dt); fireTick(dt);
    for (const f of firesAt(this.pos.x, this.pos.z)) if (f.heal) s.hp = Math.min(d.maxHp, s.hp + d.maxHp * f.heal * dt); // Warm Hearth
    const ax = Input.axis();
    this.stateT += dt; this.leanTo = 0;
    if (this.state === 'flourish' && (ax.active || Input.pressed('attack') || Input.pressed('dodge') || Input.pressed('skill1') || Input.pressed('skill2') || Input.pressed('signature'))) { this.state = 'move'; this.squash = 1; }
    if (this.state !== 'move') this.pendingArt = null;
    switch (this.state) {
      case 'move': {
        if (this.wantFlourish > 0 && !ax.active && Math.hypot(this.vel2.x, this.vel2.y) < 1.5) { this.wantFlourish = 0; this.state = 'flourish'; this.stateT = 0; this.flicked = false; this.setFrame(SLASH_WIDE, this.dirRow()); break; }
        if (Input.pressed('attack')) { this.startAttack(ax); break; }
        if (Input.pressed('dodge') && this.dodgeCd <= 0) { this.startDodge(ax); break; }
        this.artInput(dt);
        if (this.state !== 'move') break;
        if (Input.pressed('interact')) { G.game.interact(); if (this.state !== 'move' || G.cutscene) break; }
        if (Input.pressed('item')) G.game.quickItem();
        if (Input.pressed('lantern')) Land.toggleLantern(); // Bram's lantern, raised or lowered (systems/land.js)
        this.locomote(dt, ax, d);
        break;
      }
      case 'attack': {
        const dur = this.atkDur;
        if (!this.noLunge) {
          // Keep the step the same length, centered on this weapon's contact frame.
          const begin = Math.max(0, this.cutAt - 0.05);
          const step = Math.min(begin + 0.1, this.stateT) - Math.max(begin, this.stateT - dt);
          if (step > 0) this.moveBy(this.face.x * 3.2 * step, this.face.y * 3.2 * step);
        }
        // The sound and trail start on contact. Damage lands a beat later.
        if (this.atkFx && this.stateT >= this.cutAt) { this.atkFx(); this.atkFx = null; }
        if (!this.hitDone && this.stateT >= this.cutAt + 0.02) { this.hitDone = true; if (this.atkHit) this.atkHit(); }
        if (this.stateT > 0.12 && Input.pressed('attack')) this.queued = true;
        if (Input.pressed('dodge') && this.dodgeCd <= 0 && this.stateT > 0.08) { this.startDodge(ax); this.squash = 1; break; }
        if (this.noLunge) this.setFrame(ATTACK, this.dirRow());
        else this.showStrike(swingPose(this.attack, this.stateT, this.cutAt, dur));
        this.squash = 1 - 0.1 * Math.max(0, 1 - this.stateT / 0.09);
        this.leanTo = this.face.x * (this.stateT < this.cutAt ? -0.03 : 0.06); // back into the wind-up, through on the cut
        if (this.stateT >= dur) { this.squash = 1; this.combo = (this.combo + 1) % 3; this.comboT = 0.4; this.state = 'move'; if (this.queued) this.startAttack(ax); }
        break;
      }
      case 'dodge': {
        // A crouch, then the roll stretched low along its line, then a landing with dust (and a settle, below).
        const T = DODGE_DURATION, C = 0.04, t = this.stateT, dir = this.dodgeDir;
        const sp = t < C ? 4 : 14.5 * (1 - (t - C) / (T - C)) + 2.5;
        this.moveBy(dir.x * sp * dt, dir.y * sp * dt);
        const row = this.walkRow();
        if (this.showMotion(dodgeSheet, dodgeFrame(t), row)) this.squash = 1;
        else if (t < C) { this.squash = 0.86; this.leanTo = -dir.x * 0.04; this.setFrame(0, row); }
        else {
          const k = (t - C) / (T - C);
          this.squash = 0.8 + 0.12 * k; this.leanTo = dir.x * 0.16 * (1 - k); this.setFrame(1, row);
        }
        if (t >= C) {
          if (Math.random() < 0.5) G.world.particles.spawn({ x: this.pos.x, y: this.pos.y + 0.15, z: this.pos.z, vy: 0.5, life: 0.4, size: 0.22, color: 0xa89878, alpha: 0.5 });
          this.ghostT -= dt; if (this.ghostT <= 0 && dt > 0) { this.ghostT = 0.07; fxGhost(this, { color: 0xb8c8e0, alpha: 0.3, life: 0.18 }); }
        }
        if (t >= T) {
          this.state = 'move'; this.squash = 1; this.settleT = 0.14;
          this.vel2.set(dir.x * d.speed * 0.55, dir.y * d.speed * 0.55); // carry some of the roll into the run
          for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; G.world.particles.spawn({ x: this.pos.x, y: this.pos.y + 0.06, z: this.pos.z, vx: Math.cos(a) * 2.2, vy: 0.3, vz: Math.sin(a) * 2.2, life: 0.45, size: 0.2, color: 0xa89878, alpha: 0.45, drag: 0.9 }); }
          this.aura.step();
        }
        break;
      }
      case 'slash': { // Rift Slash dash
        const sp = 24; this.invuln = Math.max(this.invuln, 0.05);
        const ox = this.pos.x, oz = this.pos.z;
        this.moveBy(this.face.x * sp * dt, this.face.y * sp * dt);
        const step = Math.hypot(this.pos.x - ox, this.pos.z - oz);
        for (const e of G.entities) if (e.kind === 'enemy' && e.targetable && !this.hitSet.has(e) && Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z) < 1.3 + e.radius) { this.hitSet.add(e); hitEnemy(e, this.slashMult, this.face.x, this.face.y, { knock: 6, art: true, pal: PAL.rift, critAdd: this.slashCrit }); }
        if (this.slashSear) { this.searAcc += step; if (this.searAcc > 0.6) { this.searAcc = 0; groundFire(this.pos.x, this.pos.z, { r: 0.55, dur: 2, mult: 0.25, every: 0.4 }); } }
        this.setFrame(4, this.dirRow()); this.leanTo = this.face.x * 0.12;
        // Hit-stop freezes movement for a few frames. Only a live step can hit a wall.
        if (this.stateT >= this.slashDur || (dt > 0 && step < 0.01 && this.stateT > 0.04)) {
          this.state = 'move';
          if (Callings.hasFork('double_back') && !this.slashFree) this.freeDash = G.elapsed + 1.0; // Double Back: one more, free
        }
        break;
      }
      case 'spin': {
        const rows = [0, 3, 1, 2]; this.setFrame(4, rows[Math.floor(this.stateT * 18) % 4]);
        if (!this.hitDone && this.stateT > 0.12) {
          this.hitDone = true;
          for (const e of G.entities) if (e.kind === 'enemy' && e.targetable && Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z) < 2.7 + e.radius) { const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z, l = Math.hypot(dx, dz) || 1; hitEnemy(e, 1.4, dx / l, dz / l, { knock: 7, art: true, pal: PAL.wind }); }
        }
        if (this.stateT >= 0.45) this.state = 'move';
        break;
      }
      case 'watch_fire': {
        const t = this.stateT, row = this.dirRow(), turn = watchTurn(t);
        // Only the drawing turns. A dodge or buffered attack keeps the player's aim.
        this.showStrike(...watchPose(row, t));
        const weight = Math.sin(Math.PI * turn);
        this.squash = 1 - 0.08 * Math.max(0, 1 - Math.abs(t - WATCH_FIRE.contact) / 0.10)
          + 0.035 * weight - 0.07 * Math.max(0, 1 - Math.abs(t - WATCH_FIRE.close) / 0.06);
        this.leanTo = 0.09 * weight * Math.cos(watchStart(row) - 2 * Math.PI * turn);
        if (t > 0.12 && Input.pressed('attack')) this.queued = true;
        if (t > 0.08 && Input.pressed('dodge') && this.dodgeCd <= 0) { this.squash = 1; this.startDodge(ax); break; }
        if (t >= WATCH_FIRE.duration) { this.state = 'move'; this.squash = 1; if (this.queued) this.startAttack(ax); }
        break;
      }
      case 'guard': { // Ember Riposte: waiting for the blow (takeHit turns it into 'answer')
        this.setFrame(WINDUP, this.dirRow()); this.squash = 0.96; this.leanTo = -this.face.x * 0.04;
        if (this.stateT >= this.guardDur) { this.state = 'move'; this.squash = 1; this.guardFx?.end(); }
        break;
      }
      case 'answer': {
        this.setFrame(this.stateT < 0.06 ? WINDUP : FINISHER, this.dirRow()); this.leanTo = this.face.x * 0.08;
        this.squash = this.stateT < 0.06 ? 0.92 : 1;
        if (this.stateT >= 0.34) { this.state = 'move'; this.settleT = 0.12; }
        break;
      }
      case 'beacon': { // the Ember signature
        const t = this.stateT;
        this.setFrame(t < 0.1 ? WINDUP : FINISHER, this.dirRow()); this.squash = t < 0.1 ? 0.9 : 1;
        if (!this.hitDone && t >= 0.1) {
          this.hitDone = true;
          const r = this.beaconR, m = this.beaconM;
          for (const e of this.foesWithin(r)) { const [dx, dz] = this.away(e); hitEnemy(e, m ? 3.8 : 3.0, dx, dz, { magic: true, art: true, knock: 9, pal: PAL.ember }); ignite(e, 2.4, 0.25); }
          groundFire(this.pos.x, this.pos.z, { r: r * 0.8, dur: 4, mult: 0.3, every: 0.5 });
          if (m) { const heal = Math.round(d.maxHp * 0.15); s.hp = Math.min(d.maxHp, s.hp + heal); G.ui?.damage(this.pos.x, this.pos.y + 1.6, this.pos.z, heal, 'heal'); }
          this.settleT = 0.14;
        }
        if (t >= 0.5) this.state = 'move';
        break;
      }
      case 'flourish': { // the last foe is down: flick the blade clean
        const t = this.stateT;
        this.setFrame(t < 0.16 ? SLASH_WIDE : 0, t < 0.16 ? this.dirRow() : this.walkRow());
        if (!this.flicked && t >= 0.16) {
          this.flicked = true; this.settleT = 0.16; Audio.sfx('player_flourish');
          fxFlare(this.pos.x + this.face.x * 0.6, this.pos.y + 0.85, this.pos.z + this.face.y * 0.6, { pal: PAL.steel, size: 0.9, dur: 0.2 });
        }
        if (t >= 0.75) this.state = 'move';
        break;
      }
      case 'busy': updateWork(this); break;
      case 'hurt': {
        const k = Math.max(0, 1 - this.stateT / 0.25);
        this.moveBy(this.knock.x * k * dt, this.knock.y * k * dt);
        this.setFrame(0, this.walkRow()); this.leanTo = this.knock.x / 7 * 0.12 * k; // flinch away from the blow
        if (this.stateT >= 0.25) this.state = 'move';
        break;
      }
      default: break;
    }
    if (this.state !== 'move' && this.state !== 'flourish') { this.wasMoving = false; this.lift = 0; this.partKey = false; }
    if (this.settleT > 0 && (this.state === 'move' || this.state === 'flourish')) this.squash = 1 - 0.07 * Math.sin(Math.PI * this.settleT / 0.16);
    this.applyLean(dt);
    this.mesh.visible = this.invuln <= 0 || ['dodge', 'slash', 'attack', 'spin', 'watch_fire', 'answer', 'beacon'].includes(this.state) || Math.floor(this.invuln * 22) % 2 === 0;
    this.sync(dt);
    this.aura.update(dt);
  }

  applyLean(dt) { this.lean += (this.leanTo - this.lean) * Math.min(1, dt * 14); this.setShear(this.lean); }

  sync(dt, snap) {
    super.sync(dt, snap);
    this.syncCarry();
    if (this.work?.sheet) syncWork(this);
    else if (this.strikeKey) {
      this.mesh.scale.x *= STRIKE_W / FRAME_W;
      this.mesh.scale.y *= STRIKE_H / FRAME_H;
    }
  }

  // The overhead grip and the drawn pose use the same distance clock.
  syncCarry() {
    const held = G.game?.bonds?.held;
    if (!held || this.state !== 'move' || G.cutscene || G.paused || this.work || this.strikeKey || this.motion === dodgeSheet) {
      if (this.gift) this.gift.visible = false;
      if (this.carryTex && this.mat.map === this.carryTex) {
        this.mat.map = this.mat.emissiveMap = this.mesh.customDepthMaterial.map = this.tex;
      }
      return;
    }
    if (this.carryBase !== this.tex.image) {
      this.carryBase = this.tex.image;
      this.carryTex?.dispose();
      this.carryTex = spriteTexture(carrySheet(this.carryBase, playerLook()));
      this.carryTex.minFilter = this.tex.minFilter;
      this.carryTex.repeat.set(FRAME_W / this.carryTex.image.width, FRAME_H / this.carryTex.image.height);
    }
    const row = this.frameRow ?? 0;
    const col = carryColumn(this.carryTex.image, this.frameCol ?? 0, this.idleT, this.animT, this.carrySprint);
    this.carryTex.offset.set(col * this.carryTex.repeat.x, 1 - (row + 1) * this.carryTex.repeat.y);
    this.mat.map = this.mat.emissiveMap = this.mesh.customDepthMaterial.map = this.carryTex;
    if (!this.gift) {
      this.gift = new THREE.Mesh(new THREE.PlaneGeometry(GIFT_SIZE, GIFT_SIZE), new THREE.MeshBasicMaterial({ alphaTest: 0.5 }));
      this.gift.rotation.x = SPRITE_TILT;
      this.gift.userData.actorPart = true;
      this.group.add(this.gift);
    }
    this.gift.visible = this.mesh.visible;
    this.gift.material.map = itemTexture(held);
    // Follow the palms through the character's lean, squash and step lift.
    const grip = carryGrip(this.carryTex.image, col, row);
    const offset = carryItemOffset(this.gift.material.map.image);
    this.gift.position.set((grip.x + grip.y * this.shear) / CHAR_PPU * this.mesh.scale.x + offset.x * GIFT_SIZE,
      grip.y / CHAR_PPU * this.mesh.scale.y + offset.y * GIFT_SIZE, -0.01)
      .applyQuaternion(this.mesh.quaternion).add(this.mesh.position);
  }

  // Walking and running, with weight.
  locomote(dt, ax, d) {
    if (this.snareT > 0) this.snareT -= dt;
    const sprint = Input.isDown('sprint'), top = d.speed * (sprint ? 1.5 : 1) * (this.snareT > 0 ? 0.5 : 1), v = this.vel2; // snared by a Rooter's marked ground (systems/packs.js)
    // Letting go of a diagonal on the keys: the two rarely come up on the same frame. For LETGO after the first, the
    // key still down doesn't turn you, and if it comes up in that time the slide to a stop is put back on the
    // diagonal (the frames on one key had bent it toward that key).
    const keys = ax.active && !ax.stick, diag = keys && ax.x !== 0 && ax.z !== 0;
    if (diag) { this.sinceDiag = 0; this.lastDiag.set(ax.x, ax.z); }
    const part = keys && !diag && this.sinceDiag < LETGO && ax.x * this.lastDiag.x + ax.z * this.lastDiag.y > 0.5;
    if (!ax.active && this.partKey) { const l = Math.hypot(v.x, v.y); v.set(this.lastDiag.x * l, this.lastDiag.y * l); }
    this.partKey = part;
    const tx = ax.active ? ax.x * top : 0, tz = ax.active ? ax.z * top : 0;
    const dvx = tx - v.x, dvz = tz - v.y, dl = Math.hypot(dvx, dvz), was = Math.hypot(v.x, v.y);
    const reverse = ax.active && was > 0.5 && v.x * tx + v.y * tz < 0;
    const rate = (ax.active ? top / ACCEL * (reverse ? 1.7 : 1) : d.speed / DECEL) * dt;
    if (dl <= rate) v.set(tx, tz); else { v.x += dvx / dl * rate; v.y += dvz / dl * rate; }
    const speed = Math.hypot(v.x, v.y);
    if (reverse && sprint && was > 0.55 * top && this.skidT <= 0) { // a skid
      this.skidT = 0.3; Audio.sfx('skid');
      for (let i = 0; i < 6; i++) G.world.particles.spawn({ x: this.pos.x + (Math.random() - 0.5) * 0.3, y: this.pos.y + 0.08, z: this.pos.z + (Math.random() - 0.5) * 0.2, vx: v.x * 0.25 + (Math.random() - 0.5), vy: 0.4 + Math.random() * 0.4, vz: v.y * 0.25, life: 0.5, size: 0.22, color: 0x9a8a70, alpha: 0.5, drag: 0.92 });
    }
    const ox = this.pos.x, oz = this.pos.z;
    if (speed > 0.001) this.moveBy(v.x * dt, v.y * dt);
    const mx = this.pos.x - ox, mz = this.pos.z - oz, moved = Math.hypot(mx, mz); this.distAcc += moved;
    const slid = mx * v.x + mz * v.y < 0.97 * moved * speed; // a wall (or someone in the way) turned the step aside
    if (dt > 0 && moved < speed * dt * 0.7) v.set(mx / dt, mz / dt); // a wall took some of it: keep only the slide
    if (this.distAcc > (sprint ? 12 : 30)) { this.distAcc = 0; skillXP('athletics', 1); }
    const moving = dt > 0 && moved > dt * 0.4; // pressing into a wall is standing, not walking on the spot
    // Face the way you push; sliding along a wall that took part of the push, the way you actually go.
    if (ax.active && !part) { if (moving && slid) this.turnToward(mx, mz); else this.turnToward(ax.x, ax.z); }
    if (moving) {
      const before = Math.floor(this.animT / 2); this.animT += moved / STRIDE;
      if (Math.floor(this.animT / 2) !== before) { // a footfall
        Audio.sfx(FOOTSTEPS[G.world.tile(this.pos.x, this.pos.z)?.t] ?? 'step'); this.aura.step();
        if (sprint) G.world.particles.spawn({ x: this.pos.x, y: this.pos.y + 0.1, z: this.pos.z, vy: 0.6, vx: -v.x / top, vz: -v.y / top, life: 0.5, size: 0.2, color: 0x8a7a60, alpha: 0.5 });
      }
    }
    // Lean into the run, and into any change of speed: forward as you set off, back as you pull up.
    this.leanTo = (v.x / d.speed) * (sprint ? 0.06 : 0.03) + THREE.MathUtils.clamp(dvx / top, -1, 1) * 0.05;
    if (this.wasMoving && !moving && this.lastSpeed > 0.5 * d.speed) this.settleT = 0.16; // plant and settle
    this.wasMoving = moving; this.lastSpeed = speed;
    this.animate(dt, moving, sprint);
  }

  // Face the way you are pushing; a full reversal passes through the side pose (or the front, for left and right).
  turnToward(dx, dz) {
    if (Math.abs(dx) > 0.3) this.side = dx < 0 ? 'left' : 'right';
    const was = this.facing; this.faceToward(dx, dz, HOLD);
    if (this.facing === OPP[was]) { this.turnT = TURN; this.turnRow = (was === 'left' || was === 'right') ? ROW.down : ROW[this.side]; }
  }

  // Four drawn facings for eight ways of moving. The facing you have is kept while the way you face is within 45
  // degrees of it (plus `hold`), so a diagonal never flips the sprite between its two sides. Turning into a
  // diagonal from neither of its sides takes the side that is not a reversal, so it never plays the turn pose.
  faceToward(dx, dz, hold = 0) {
    if (!dx && !dz) return;
    const l = Math.hypot(dx, dz), nx = dx / l, nz = dz / l, [cx, cz] = FACE[this.facing] || FACE.down;
    this.face.set(nx, nz);
    if (cx * nx + cz * nz > Math.cos(Math.PI / 4 + hold) - 1e-6) return;
    const ex = Math.abs(nx), ez = Math.abs(nz), even = Math.abs(ex - ez) < 1e-6;
    this.facing = (even ? cz !== 0 : ex > ez) ? (nx < 0 ? 'left' : 'right') : (nz < 0 ? 'up' : 'down');
  }

  animate(dt, moving, sprint = false) {
    const row = this.walkRow(true);
    const held = G.game?.bonds?.held;
    this.carrySprint = moving && sprint && !!held && this.turnT <= 0 && this.tex.image.walk8?.[row];
    if (moving) {
      this.idleT = 0;
      // The two planted sprint frames coincide with the distance-based footfalls.
      if (sprint && this.turnT <= 0 && !held &&
          this.showMotion(sprintSheet, Math.floor(this.animT * SPRINT_COLS / 4) % SPRINT_COLS, row)) {
        this.lift = this.leanTo = 0; this.squash = 1;
        return;
      }
      // Four frames, JRPG fashion, each held the same time: a step, passing, the other step, passing. A row drawn
      // with the eight-frame art plays its frames 1, 3, 5 and 7, which carry the bob (passing a pixel higher than the
      // steps); any other row plays its three walk frames and the standing one, lifted a pixel on walk2 and standing.
      // The lift steps with the frames, never a smooth float; a sprint adds a pixel more.
      const w8 = this.tex.image.walk8?.[row], k = Math.floor(this.animT) % 4;
      this.setFrame(this.turnT > 0 ? 0 : w8 ? WALK8 + 2 * k : WALK_FRAMES[k], row);
      if (this.carrySprint) {
        this.lift = this.leanTo = 0; this.squash = 1;
        return;
      }
      this.lift = (k % 2) * PX * ((w8 ? 0 : 1) + (sprint ? 1 : 0));
      if (this.settleT <= 0) this.squash = 1;
    } else {
      this.animT = 0; this.lift = 0; this.idleT += dt;
      if (held && this.tex.image.walk8?.[row]) {
        this.setFrame(0, row);
        if (this.settleT <= 0) this.squash = 1;
        return;
      }
      if (!held && this.showMotion(idleSheet, idleFrame(this.idleT), row)) {
        if (this.settleT <= 0) this.squash = 1;
        return;
      }
      const breath = Math.sin(this.idleT * 2.1); // an even breath, about three seconds long
      this.setFrame(breath > -0.1 ? 0 : IDLE_FRAMES[1], row);
      if (this.settleT <= 0) this.squash = 1 + 0.006 * breath;
    }
  }

  // The row to stand, walk, roll and flinch on. A hero whose sheet has the three-quarter rows gets eight facings here:
  // the eighth of a turn they face is kept until the way they face (this.face) is more than 22.5 degrees + HOLD8 from
  // it, and on a diagonal eighth the three-quarter row is shown. Straight eighths, and every hero without the rows,
  // use the four-way facing as before. Attacks and Arts always use dirRow(): only the four straight rows have them drawn.
  // `turning` (walking and standing only) shows the in-between pose of a reversal.
  walkRow(turning = false) {
    if (this.threeQ) this.aim8(turning);
    if (turning && this.turnT > 0) return this.turnRow;
    return this.threeQ && this.oct % 2 ? OCT_ROW[this.oct] : this.dirRow();
  }
  aim8(turning) {
    const q = Math.PI / 4, a = Math.atan2(this.face.y, this.face.x), was = this.oct;
    let off = Math.abs(a - was * q) % (2 * Math.PI); if (off > Math.PI) off = 2 * Math.PI - off;
    if (off <= q / 2 + HOLD8) return;
    this.oct = (Math.round(a / q) + 8) % 8;
    // Turning right round on a diagonal passes through the front three-quarter pose between, as left and right pass through the front.
    if (turning && this.oct % 2 && (this.oct - was + 8) % 8 === 4) { this.turnT = TURN; this.turnRow = OCT_ROW[this.oct === 1 || this.oct === 5 ? 3 : 1]; }
  }

  startAttack(ax) {
    this.state = 'attack'; this.stateT = 0; this.hitDone = false; this.queued = false; this.noLunge = false; this.vel2.set(0, 0);
    if (this.comboT <= 0) this.combo = 0;
    const t = this.nearestEnemy(3.2);
    if (t) this.faceToward(t.pos.x - this.pos.x, t.pos.z - this.pos.z); else if (ax?.active) this.faceToward(ax.x, ax.z);
    const hit = this.combo, finisher = hit === 2;
    this.attack = attackClip(G.save.equip.weapon, hit);
    this.atkDur = HIT_LENGTHS[hit];
    this.cutAt = this.attack.contact;
    this.showStrike(attackPose(this.attack, 0));
    this.atkFx = () => {
      const weapon = G.save.equip.weapon;
      fxWeaponAttack(this.pos, this.face, {
        weapon, combo: hit, finisher, motion: this.attack.motion, hero: this.tex.image.combat?.id, row: this.dirRow(),
      });
      Audio.sfx('weapon_' + (weapon || 'unarmed'), { rate: finisher ? 0.89 : hit === 1 ? 1.07 : 1, volume: finisher ? 1 : 0.85 });
    };
    this.atkHit = () => {
      for (const e of G.entities) {
        if (e.kind !== 'enemy' || !e.targetable) continue;
        const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z, dist = Math.hypot(dx, dz);
        if (dist > 1.8 + e.radius) continue;
        if (dist > 0.5 && (dx * this.face.x + dz * this.face.y) / dist < 0.2) continue;
        if (hitEnemy(e, finisher ? (hasPerk('follow_through') ? 1.72 : 1.5) : 1, this.face.x, this.face.y, { knock: finisher ? 8 : 3, finisher }) && finisher && Callings.has('kindled_edge')) ignite(e); // Kindled Edge
      }
    };
  }

  startDodge(ax) {
    this.state = 'dodge'; this.stateT = 0; this.invuln = 0.34; this.closeDone = false;
    if (ax.active) { this.dodgeDir.set(ax.x, ax.z); this.faceToward(ax.x, ax.z, HOLD); } else this.dodgeDir.copy(this.face);
    const l = this.dodgeDir.length() || 1; this.dodgeDir.divideScalar(l);
    const row = this.walkRow();
    if (this.showMotion(dodgeSheet, 0, row)) {
      this.squash = 1; this.lift = this.lean = this.leanTo = 0; this.setShear(0);
    } else this.setFrame(0, row);
    this.ghostT = 0.04; this.dodgeCd = hasTrait('swift') ? 0.4 : 0.6; Audio.sfx('player_dodge'); skillXP('athletics', 1);
  }

  // A blow passed through the roll: nothing to spare. Time slows a breath and the Kindle jumps.
  closeDodge() {
    this.closeDone = true; this.invuln = Math.max(this.invuln, 0.35);
    Kindle.add(15); Callings.gain(2);
    slowmo(0.45, 0.3);
    G.engine.gradePass.material.uniforms.flash.value.set(0.85, 0.92, 1, 0.22);
    fxRing(this.pos.x, this.pos.y + 0.8, this.pos.z, { pal: PAL.wind, r0: 0.3, r1: 1.5, dur: 0.32, face: true, gain: 1.2, power: 6 });
    fxGhost(this, { color: 0xffffff, alpha: 0.5, life: 0.35 });
    Audio.sfx('player_close');
  }

  // K and L. With a full Kindle, a keyboard waits a tenth of a second after one of them, in case the other
  // follows: both together spend the Kindle on the Calling's signature. A phone has its own circle for that.
  artInput(dt) {
    const k1 = Input.pressed('skill1'), k2 = Input.pressed('skill2'), p = this.pendingArt;
    const chord = (k1 && (k2 || Input.isDown('skill2'))) || (k2 && Input.isDown('skill1')) || (p && ((k1 && p.slot === 1) || (k2 && p.slot === 0)));
    if (Input.pressed('signature') || (Kindle.full && chord)) { this.pendingArt = null; this.signature(); return; }
    if (k1 || k2) {
      const slot = k1 ? 0 : 1;
      if (Kindle.full && !G.touch) { this.pendingArt = { slot, t: 0.1 }; return; }
      this.castArt(slot); return;
    }
    if (p) { p.t -= dt; if (p.t <= 0) { this.pendingArt = null; this.castArt(p.slot); } }
  }

  castArt(slot) {
    const s = G.save, id = s.arts[slot]; if (!id || !Callings.usable(id)) return;
    const a = ARTS[id], fk = (f) => Callings.hasFork(f);
    const free = id === 'rift_slash' && this.freeDash > G.elapsed;
    if (this.artCd[slot] > 0 && !free) return;
    const rp = free ? 0 : Callings.rp(id);
    if (s.rp < rp) { Events.emit('toast', { text: 'Not enough RP', kind: 'warn' }); Audio.sfx('ui_error'); return; }
    s.rp -= rp; this.artCd[slot] = free ? Math.max(this.artCd[slot], 0) : Callings.cd(id); if (free) this.freeDash = 0;
    skillXP('arcana', 2);
    if (id !== 'rift_slash') Audio.sfx('art_' + id);
    Events.emit('art_cast', { slot, id });
    const t = this.nearestEnemy(9, true);
    if (id === 'rift_slash') {
      if (t) this.faceToward(t.pos.x - this.pos.x, t.pos.z - this.pos.z);
      this.state = 'slash'; this.stateT = 0; this.hitSet.clear(); this.slashFree = free;
      this.slashDur = fk('long_cut') ? 0.28 : 0.2; this.slashMult = fk('rending') ? 1.7 * 1.45 : 1.7; this.slashCrit = fk('rending') ? 0.2 : 0;
      this.slashSear = fk('searing_path'); this.searAcc = 0;
      fxRiftDash(this);
    } else if (id === 'ember_bolt') {
      let dx = this.face.x, dz = this.face.y;
      if (t) { const l = Math.hypot(t.pos.x - this.pos.x, t.pos.z - this.pos.z) || 1; dx = (t.pos.x - this.pos.x) / l; dz = (t.pos.z - this.pos.z) / l; this.faceToward(dx, dz); }
      const split = fk('split'), heavy = fk('heavy_coal'), brand = fk('brand');
      const mult = 1.9 * (split ? 0.55 : 1) * (heavy ? 1.6 : 1);
      for (const da of split ? [-0.26, 0, 0.26] : [0]) {
        const c = Math.cos(da), sn = Math.sin(da), bx = dx * c - dz * sn, bz = dx * sn + dz * c;
        spawnProjectile({ x: this.pos.x + bx * 0.6, y: this.pos.y + 0.7, z: this.pos.z + bz * 0.6, dx: bx, dz: bz, speed: heavy ? 10 : 13, pal: PAL.ember, size: heavy ? 1.45 : split ? 0.75 : 1.0,
          onHit: (e, ddx, ddz) => { hitEnemy(e, mult, ddx, ddz, { magic: true, art: true, knock: heavy ? 9 : 5 }); if (brand) groundFire(e.pos.x, e.pos.z, { r: 0.95, dur: 2.5, mult: 0.28, every: 0.45 }); } });
      }
      fxMuzzle(this.pos.x + dx * 0.6, this.pos.y + 0.7, this.pos.z + dz * 0.6);
      this.pose(0.22);
    } else if (id === 'watch_fire') {
      this.state = 'watch_fire'; this.stateT = 0; this.queued = false; this.settleT = 0; this.vel2.set(0, 0);
      this.showStrike(...watchPose(this.dirRow(), 0));
      watchFire(this.pos.x, this.pos.z, {
        r: 1.7 * (fk('wide_fire') ? 1.4 : 1), dur: fk('long_watch') ? 8 : 5,
        heal: fk('warm_hearth') ? 0.02 : 0, flare: fk('flare'),
      });
    } else if (id === 'ember_riposte') {
      this.state = 'guard'; this.stateT = 0; this.guardDur = fk('long_guard') ? 1.0 : 0.6;
      this.guardFx = fxGuard(this);
    } else if (id === 'hearth_ward') {
      const d = derived(), w = wardPower(), heal = Math.round(d.maxHp * w.heal); s.hp = Math.min(d.maxHp, s.hp + heal); this.ward = w.secs; // both grow with the house
      fxWard(this, w.secs); G.world.particles.burst('heal', this.pos.x, this.pos.y, this.pos.z, 12, 0xffd070);
      G.ui?.damage(this.pos.x, this.pos.y + 1.6, this.pos.z, heal, 'heal');
      if (s.flags.ward_wide) Events.emit('ward', { heal: w.heal, secs: w.secs }); // Thessaly's first lesson: it covers a companion too (systems/team.js)
    } else if (id === 'cyclone') { this.state = 'spin'; this.stateT = 0; this.hitDone = false; fxCyclone(this); }
  }
  // A short casting pose (the attack frame, no lunge) for Arts that leave the hand.
  pose(dur) { this.state = 'attack'; this.stateT = 0; this.atkDur = dur; this.hitDone = true; this.noLunge = true; this.queued = false; this.atkFx = null; }

  // Ember Riposte: the blow that met the guard is answered.
  answer(dx, dz) {
    this.guardFx?.end(); this.state = 'answer'; this.stateT = 0; this.invuln = Math.max(this.invuln, 0.5);
    if (dx || dz) this.faceToward(-dx, -dz);
    const wide = Callings.hasFork('wide_answer');
    for (const e of this.foesWithin(wide ? 2.6 : 2.4, !wide)) { const [ex, ez] = this.away(e); hitEnemy(e, 2.4, ex, ez, { knock: 9, art: true, pal: PAL.ember }); ignite(e); }
    fxAnswer(this, wide); Audio.sfx('art_answer');
    slowmo(0.35, 0.25); G.hitstop = Math.max(G.hitstop, 0.08); G.shake = Math.max(G.shake, 0.35);
    Kindle.add(Callings.hasFork('full_kindle') ? 100 : 25); Callings.gain(3);
  }

  // Spend a full Kindle on the Calling's signature (Ember: Beacon).
  signature() {
    if (!Kindle.full || this.state !== 'move') return false;
    Kindle.spend();
    const m = Callings.mastered(), r = m ? 4.0 : 3.2;
    this.state = 'beacon'; this.stateT = 0; this.hitDone = false; this.invuln = Math.max(this.invuln, 0.6); this.beaconR = r; this.beaconM = m; this.vel2.set(0, 0);
    Audio.sfx(m ? 'art_beacon_mastered' : 'art_beacon'); fxBeacon(this, r, PAL.ember);
    G.shake = Math.max(G.shake, 0.5); slowmo(0.3, 0.4); G.engine.push(0.06, 0.5);
    G.engine.gradePass.material.uniforms.flash.value.set(1, 0.7, 0.4, 0.3);
    this.aura.flare(); Events.emit('signature', { id: Callings.cur().id });
    return true;
  }

  // The last foe fell (systems/kindle.js). It usually falls mid-swing, so the flick waits for the swing to end:
  // within the next 0.7 s of game time, the first moment you are back on your feet and not moving.
  flourish() {
    const weapon = G.save.equip.weapon;
    if (weapon && weapon !== 'oak_staff') this.wantFlourish = 0.7;
  }

  busy(kind, target, done) {
    if (this.state !== 'move') return;
    this.state = 'busy'; this.stateT = 0; this.turnT = 0; this.settleT = 0; this.lift = 0;
    this.vel2.set(0, 0);
    if (this.strikeKey || this.motion) this.setFrame(0, this.walkRow());
    startWork(this, kind, target, done);
  }
  cancelWork() { stopWork(this); }

  snare(secs) { if (this.state === 'dead' || this.invuln > 0) return; if (!(this.snareT > 0)) { Events.emit('toast', { text: 'Rooted! You are slowed.', kind: 'warn' }); Audio.sfx('player_snare'); } this.snareT = Math.max(this.snareT || 0, secs); this.flash(0x60c060, 0.2); }
  takeHit(raw, dx = 0, dz = 0, mult = 1) {
    if (this.state === 'dead' || G.cutscene) return;
    if (this.state === 'guard') { this.answer(dx, dz); return; } // Ember Riposte
    if (this.invuln > 0) { if (this.state === 'dodge' && !this.closeDone) this.closeDodge(); return; }
    this.cancelWork();
    if (this.state === 'watch_fire') this.squash = 1;
    let dmg = damageToPlayer(raw, mult); if (this.ward > 0) { dmg = Math.max(1, Math.round(dmg * 0.5)); this.wardFx?.hit(); }
    const watch = firesAt(this.pos.x, this.pos.z).find((f) => f.guard);
    if (watch) { dmg = Math.max(1, Math.round(dmg * 0.75)); watch.hit(); }
    const help = G.runs?.help() || 0; if (help) dmg = Math.max(1, Math.round(dmg * (1 - help))); // the Hearth's help, if it is switched on (systems/runs.js)
    const s = G.save; s.hp -= dmg; Events.emit('hit_taken', { dmg });
    G.ui?.damage(this.pos.x, this.pos.y + 1.6, this.pos.z, dmg, 'player');
    this.flash(0xff3030, 0.15); Audio.sfx('player_hurt'); G.shake = Math.max(G.shake, 0.3); G.hitstop = Math.max(G.hitstop, 0.04);
    this.invuln = 0.9; this.state = 'hurt'; this.stateT = 0; const l = Math.hypot(dx, dz) || 1; this.knock.set(dx / l * 7, dz / l * 7);
    this.vel2.set(0, 0); Kindle.lose(35);
    skillXP('endurance', 1);
    Events.emit('stats');
    if (s.hp <= 0) { s.hp = 0; this.state = 'dead'; Kindle.reset(); G.game.playerDown(); }
  }
}

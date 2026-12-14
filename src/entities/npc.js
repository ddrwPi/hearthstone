// Villagers with daily schedules, idle wandering and status bubbles (quest ! / turn-in ? / talk ...).
import * as THREE from 'three';
import { G } from '../core/state.js';
import { Actor } from './actor.js';
import { buildCharacterSheet, FRAME_W, FRAME_H, COLS, ROWS, CHAR_PPU, WALK_FRAMES, IDLE_FRAMES } from '../art/characters.js';
import { bubbleSprite } from '../art/sprites.js';
import { spriteTexture } from '../art/pixel.js';
import { SPRITE_TILT, SPRITE_PPU } from '../world/geo.js';
import { Time } from '../systems/time.js';
import { Supper } from '../systems/supper.js';

const bubbleTex = {};
function bubbleMat(kind) {
  if (!bubbleTex[kind]) bubbleTex[kind] = spriteTexture(bubbleSprite(kind));
  return new THREE.MeshBasicMaterial({ map: bubbleTex[kind], alphaTest: 0.5, side: THREE.DoubleSide, fog: false });
}

export class NPC extends Actor {
  constructor(id, def, { villager = false } = {}) {
    super({ canvas: buildCharacterSheet(def.look), cols: COLS, rows: ROWS, fw: FRAME_W, fh: FRAME_H, scale: SPRITE_PPU / CHAR_PPU, shadow: 0.7, fine: true });
    this.kind = 'npc'; this.id = id; this.def = def; this.villager = villager; this.radius = 0.3;
    this.target = null; this.animT = 0; this.idleT = 0; this.breathT = Math.random() * 4; this.stuckT = 0; this.talking = false; this.visibleNow = true;
    this.bubble = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.7), bubbleMat('talk'));
    this.bubble.position.y = 1.9; this.bubble.rotation.x = SPRITE_TILT; this.bubble.renderOrder = 15; this.group.add(this.bubble);
    this.bubbleKind = 'talk'; this.wp = null;
    this.placeAtSchedule(true);
  }
  // Standing still: a slow breath, out of phase with everyone else.
  breathe(dt) { this.breathT += dt * 2.3; this.setFrame(IDLE_FRAMES[Math.floor(this.breathT) % 4], this.dirRow()); }
  setBubble(kind) {
    if (kind === this.bubbleKind) return; this.bubbleKind = kind;
    if (!kind) { this.bubble.visible = false; return; }
    this.bubble.visible = true; this.bubble.material = bubbleMat(kind);
  }
  scheduleWaypoint() {
    if (this.villager) return this.def.at;
    if (Supper.waiting(this.id)) return 'homestead_gate'; // asked to supper: at your gate from six
    const h = Time.hour(); let wp = this.def.schedule[0][1];
    for (const [hr, w] of this.def.schedule) if (h >= hr) wp = w;
    return wp;
  }
  placeAtSchedule(snap) {
    const wp = this.scheduleWaypoint(); const p = G.world.def.waypoints[wp];
    if (!p) return;
    const o = wp === 'homestead_gate' && Supper.waiting(this.id) ? Supper.gateOffset(this.id) : [0, 0]; // guests stand apart
    this.wp = wp; this.spot = [p[0] + o[0], p[1] + o[1]]; this.target = new THREE.Vector2(...this.spot);
    if (snap) { this.pos.set(p[0] + o[0], 0, p[1] + o[1]); this.sync(0, true); }
  }
  shouldBeVisible() {
    const h = Time.hour();
    if (this.alwaysVisible) return true;
    if (this.def.hideUntilFlag && !G.save.flags[this.def.hideUntilFlag]) return false;
    if (this.id === 'sable') return h >= 16 && h < 23;
    return h >= 6 && h < 22 && !(Time.t.weather === 'rain' && this.villager);
  }
  update(dt) {
    if (this.seat) { if (!G.paused) this.breathe(dt); this.sync(dt); return true; } // a guest at your table stays in their seat
    const vis = this.shouldBeVisible();
    if (vis !== this.visibleNow) { this.visibleNow = vis; this.group.visible = vis; if (vis) this.placeAtSchedule(true); }
    if (!vis) return true;
    if (this.talking || G.paused) { if (!G.paused) this.breathe(dt); this.sync(dt); return true; }
    const wp = this.scheduleWaypoint();
    if (wp !== this.wp) this.placeAtSchedule(false);
    let moving = false;
    if (this.target) {
      const dx = this.target.x - this.pos.x, dz = this.target.y - this.pos.z, d = Math.hypot(dx, dz);
      if (d > 0.15) {
        const sp = 2.2 * dt, ox = this.pos.x, oz = this.pos.z;
        const [x, z] = G.world.move(this.pos.x, this.pos.z, dx / d * Math.min(sp, d), dz / d * Math.min(sp, d), 0.25);
        this.pos.x = x; this.pos.z = z; this.faceToward(dx, dz); moving = true;
        if (Math.hypot(x - ox, z - oz) < sp * 0.2) { this.stuckT += dt; if (this.stuckT > 1.5) { this.pos.x = this.target.x; this.pos.z = this.target.y; this.stuckT = 0; } } else this.stuckT = 0;
      } else {
        this.idleT -= dt;
        if (this.idleT <= 0) {
          this.idleT = 3 + Math.random() * 5;
          const base = this.spot, still = Supper.waiting(this.id); // someone waiting at your gate stands where they are
          if (base && !still && Math.random() < 0.5) { const a = Math.random() * 6.28; this.target.set(base[0] + Math.cos(a) * 1.2, base[1] + Math.sin(a) * 0.8); }
          else this.facing = ['down', 'down', 'left', 'right'][Math.floor(Math.random() * 4)];
        }
      }
    }
    if (moving) { this.animT += dt * 7; this.setFrame(WALK_FRAMES[Math.floor(this.animT) % 4], this.dirRow()); } else this.breathe(dt);
    this.bubble.position.y = 1.9 + Math.sin(G.elapsed * 3 + this.pos.x) * 0.06;
    this.sync(dt);
    return true;
  }
}

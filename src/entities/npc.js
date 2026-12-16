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
import { Life } from '../systems/life.js';

const bubbleTex = {};
const SLOTS = [[0, 0], [0.95, 0.3], [-0.95, 0.3], [0, 0.95], [0.85, -0.7], [-0.85, -0.7], [1.6, 0.9], [-1.6, 0.9]];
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
    const over = G.story?.spotFor?.(this.id.replace(/^v_/, '')); if (over) return over; // the story has them somewhere today (systems/story2.js)
    if (this.villager && !this.def.schedule) return this.def.at;
    if (Supper.waiting(this.id)) return 'homestead_gate'; // asked to supper: at your gate from six
    const sch = Life.schedule(this.def, this.id), h = Time.hour(); let wp = sch[0][1]; // today's: a festival's, the weekday's or the everyday one (systems/life.js)
    for (const [hr, w] of sch) if (h >= hr) wp = w;
    return wp;
  }
  // In a staged scene (systems/stage.js): walk straight to the mark, through anything, then stand.
  stagedUpdate(dt) {
    let moving = false;
    if (this.target) {
      const dx = this.target.x - this.pos.x, dz = this.target.y - this.pos.z, d = Math.hypot(dx, dz), sp = (this.stageSpeed || 1.7) * dt;
      if (d > 0.05) { this.pos.x += dx / d * Math.min(sp, d); this.pos.z += dz / d * Math.min(sp, d); this.faceToward(dx, dz); moving = true; }
      else { this.target = null; const r = this.arrived; this.arrived = null; r?.(); }
    }
    if (moving) { this.animT += dt * 6; this.setFrame(WALK_FRAMES[Math.floor(this.animT) % 4], this.dirRow()); } else this.breathe(dt);
    this.sync(dt); return true;
  }
  placeAtSchedule(snap) {
    const wp = this.scheduleWaypoint(); const p = G.world.def.waypoints[wp];
    if (!p) return;
    const o = wp === 'homestead_gate' && Supper.waiting(this.id) ? Supper.gateOffset(this.id) : this.slotAt(wp, p); // guests stand apart
    this.wp = wp; this.spot = [p[0] + o[0], p[1] + o[1]]; this.target = new THREE.Vector2(...this.spot);
    if (snap) { this.pos.set(p[0] + o[0], 0, p[1] + o[1]); this.sync(0, true); }
  }
  // People who share a spot stand around it, not on top of each other: the first there takes the middle, the rest
  // the free places around it (not inside a wall or the fountain). Kept until they move on.
  slotAt(wp, p) {
    if (this.wp === wp && this.slot != null) return SLOTS[this.slot];
    const taken = new Set(G.entities.filter((e) => e !== this && e.kind === 'npc' && e.wp === wp && e.slot != null).map((e) => e.slot));
    let k = 0; while (k < SLOTS.length - 1 && (taken.has(k) || (k && G.world.blocked?.(p[0] + SLOTS[k][0], p[1] + SLOTS[k][1])))) k++;
    this.slot = k; return SLOTS[k];
  }
  shouldBeVisible() {
    const h = Time.hour();
    if (this.alwaysVisible) return true;
    if (this.def.hideUntilFlag && !G.save.flags[this.def.hideUntilFlag]) return false;
    if (G.story?.hidden?.(this.id.replace(/^v_/, ''))) return false; // somewhere the story has put them out of sight
    if (this.id === 'sable') return h >= 16 && h < 23;
    return h >= 6 && h < 22 && !(Time.t.weather === 'rain' && (this.villager || this.def.rainIndoors) && !this.def.allWeather);
  }
  update(dt) {
    if (this.staged) return this.stagedUpdate(dt);
    if (this.seat) { if (!G.paused) this.breathe(dt); this.sync(dt); return true; } // a guest at your table stays in their seat
    const vis = this.shouldBeVisible();
    if (vis !== this.visibleNow) { this.visibleNow = vis; this.group.visible = vis; if (vis) this.placeAtSchedule(true); }
    if (!vis) return true;
    if (this.talking || this.chatting || G.paused) { if (!G.paused) this.breathe(dt); this.sync(dt); return true; } // chatting: in an exchange (systems/voices.js)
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

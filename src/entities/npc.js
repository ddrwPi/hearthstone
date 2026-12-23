// Villagers with daily schedules, idle wandering and status bubbles (quest ! / turn-in ? / talk ...).
import * as THREE from 'three';
import { G } from '../core/state.js';
import { Actor } from './actor.js';
import { lioSheet } from '../art/lioPoses.js';
import { updateMoonPick } from './moonpick.js';
import { syncLantern, removeLantern } from './lioLantern.js';
import { buildCharacterSheet, FRAME_W, FRAME_H, CHAR_PPU, WALK_FRAMES, IDLE_FRAMES, SIT, WORK } from '../art/characters.js';
import { WORK as WORK_SPOTS, SIT as SITTING } from '../data/spots.js';
import { VISITS } from '../data/outings.js';
import { bubbleSprite } from '../art/sprites.js';
import { spriteTexture } from '../art/pixel.js';
import { SPRITE_TILT, SPRITE_PPU } from '../world/geo.js';
import { Time } from '../systems/time.js';
import { Supper } from '../systems/supper.js';
import { Life } from '../systems/life.js';
import { ROOMS, Where } from '../systems/whereabouts.js';
import { route } from '../world/routes.js';
import { BODY, fits, roomNear, clearWalk } from '../world/room.js';

// Personal room: how far apart two people keep their centres. Wider side by side than one behind the other: the
// camera looks down the z axis, so two people side by side at one depth draw over each other, while one behind the
// other simply stands in front. From you they keep a plain ring a little inside the one you keep from them
// (entities/player.js), so it is only their own walking into you that moves them, never yours into them.
const GAP_X = 0.72, GAP_Z = 0.46, GAP_YOU = 0.55, NEAR = 2.6; // NEAR: how close (in gaps) someone ahead makes a walker bear off
const _v = new THREE.Vector3();
// All four overhead icons use the same 26 x 22 canvas and camera tilt.
const bubblePlane = new THREE.PlaneGeometry(0.7, 0.66), bubbleMaterials = new Map();
// One 650 ms sweep out and back. Aseprite holds both turns for two beats.
const WAVE_FRAMES = [0, 0, 1, 2, 3, 4, 4, 3, 2, 1], WAVE_BEAT = 0.065;
const WAVE_TIME = 2 * WAVE_FRAMES.length * WAVE_BEAT;
const planKey = (p) => `${p.map}|${p.wp}|${p.inside}|${p.away}|${p.shelter}`;
// The district each building that people go into stands in (maps.js town; closed districts are walled off).
const DISTRICT_OF = { tavern: 'leisure', theatre: 'leisure', library: 'gardens', greenhouse: 'gardens', inn: 'residential', bathhouse: 'residential', cottage_b: 'residential', shelter: 'residential',
  academy: 'combat', enchanter: 'artisan', appraisal: 'artisan', jeweller: 'artisan', bakery: 'market', tailor: 'market', auction: 'market', gate_chamber: 'gatequarter', hospital: 'gatequarter' };
const districtOf = (building) => building.district || DISTRICT_OF[building.id];
const SLOTS = [[0, 0], [0.95, 0.3], [-0.95, 0.3], [0, 0.95], [0.85, -0.7], [-0.85, -0.7], [1.6, 0.9], [-1.6, 0.9]];
// ---- Work spots and seats (data/spots.js; step 4d)
const workOf = (n) => WORK_SPOTS[n.id] || WORK_SPOTS[n.def.look?.sheet?.replace(/_b$/, '')] || WORK_SPOTS[n.def.sheet?.replace(/_b$/, '')] || null;
const workHere = (n, w) => w && n.posed && (w.at === '*' || [].concat(w.at).includes(n.wp)) && (!w.days || w.days.includes(Time.weekday())) && (!w.from || Time.hour() >= w.from);
const seated = new Map(); // seat key -> who is sitting there (or on the way to it)
// The benches on this map, two places each: in front of the seat, facing the way it faces.
function seatsNear(x, z, r) {
  const out = [];
  for (const p of G.world?.def.props || []) if (p.kind === 'bench' && Math.hypot(p.x - x, p.z - z) < r) {
    const k = p.flip ? -1 : 1;
    for (const dx of [-0.42, 0.42]) out.push({ key: `${G.world.def.id}:${p.x.toFixed(1)},${p.z.toFixed(1)}:${dx}`, x: p.x + dx, z: p.z + 0.5 * k, face: p.flip ? 'up' : 'down' });
  }
  return out;
}
function bubbleMat(kind, frame = 0) {
  const image = bubbleSprite(kind, frame);
  if (!bubbleMaterials.has(image)) bubbleMaterials.set(image, new THREE.MeshBasicMaterial({ map: spriteTexture(image), alphaTest: 0.5, side: THREE.DoubleSide, fog: false }));
  return bubbleMaterials.get(image);
}

export class NPC extends Actor {
  constructor(id, def, { villager = false } = {}) {
    const base = buildCharacterSheet(def.look); // 4 rows (a hero's drawn sheet may be taller; people use its first four)
    const sheet = id === 'lio' ? lioSheet(base) : base;
    super({ canvas: sheet, cols: sheet.width / FRAME_W, rows: sheet.height / FRAME_H, fw: FRAME_W, fh: FRAME_H, scale: SPRITE_PPU / CHAR_PPU, shadow: 0.7, fine: true });
    this.posed = !!this.tex.image?.posed; // drawn with sitting and working poses (step 4d)
    this.kind = 'npc'; this.id = id; this.def = def; this.villager = villager; this.radius = 0.3;
    this.target = null; this.animT = 0; this.idleT = 0; this.breathT = Math.random() * 4; this.stuckT = 0; this.talking = false; this.visibleNow = true;
    this.bubble = new THREE.Mesh(bubblePlane, bubbleMat('talk'));
    this.statusBubble = this.bubbleKind = 'talk'; this.waveT = 0; this.wp = null;
    this.bubble.position.y = 1.9 + this.bubbleLift; this.bubble.rotation.x = SPRITE_TILT; this.bubble.renderOrder = 15; this.group.add(this.bubble);
    this.placeAtSchedule(true);
  }
  // Standing still: a slow breath, out of phase with everyone else.
  breathe(dt) { this.breathT += dt * 2.3; this.setFrame(IDLE_FRAMES[Math.floor(this.breathT) % 4], this.dirRow()); }
  // A greeting temporarily covers the current quest or talk marker.
  setBubble(kind) { this.statusBubble = kind; this.syncBubble(); }
  wave() {
    if (this.moonPick || this.staged) return;
    this.waveT = WAVE_TIME;
    this.syncBubble();
  }
  get bubbleLift() { return this.bubbleKind === 'wave' ? 0.38 : this.bubbleKind ? 0.28 : 0; }
  syncBubble() {
    const kind = this.moonPick || this.staged ? null : (this.waveT > 0 ? 'wave' : this.statusBubble);
    if (kind !== this.bubbleKind) {
      this.bubbleKind = kind;
      this.bubble.visible = !!kind;
      this.bubble.position.y = 1.9 + this.bubbleLift;
      if (kind && kind !== 'wave') this.bubble.material = bubbleMat(kind);
    }
    if (kind === 'wave') {
      const beat = Math.floor((WAVE_TIME - this.waveT) / WAVE_BEAT);
      this.bubble.material = bubbleMat('wave', WAVE_FRAMES[beat % WAVE_FRAMES.length]);
    }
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
  // Where this person stands for spot `wp` on this map (a guest at your gate stands apart), or null if the map has
  // no such spot.
  spotPos(wp) {
    const p = G.world.def.waypoints?.[wp]; if (!p) return null;
    const o = wp === 'homestead_gate' && Supper.waiting(this.id) ? Supper.gateOffset(this.id) : this.slotAt(wp, p);
    return roomNear(p[0] + o[0], p[1] + o[1]) || [p[0] + o[0], p[1] + o[1]]; // a spot hard by a wall: the nearest place they fit
  }
  // Puts them straight where they should be now, as when you arrive on a map: out at their spot, or out of sight.
  placeAtSchedule(snap) {
    const plan = Where.now(this), here = G.world.def.id;
    this.plan = plan; this.planKey = planKey(plan); this.route = null; this.leaving = null; this.shelterAt = null;
    if (plan.follow) return this.joinYou(); // walking with you (systems/outings.js)
    if (plan.map === here && !plan.inside && !plan.away) {
      const at = plan.shelter ? this.shelterPos(plan) : this.spotPos(plan.wp);
      if (!at) { this.hide(this.doorOf(plan)); return; }
      this.wp = plan.shelter ? null : plan.wp; this.spot = at; this.target = new THREE.Vector2(...at); this.in = null;
      if (snap) { this.pos.set(at[0], 0, at[1]); this.sync(0, true); }
      this.show(true);
    } else this.hide(this.doorOf(plan));
  }
  show(on) { this.visibleNow = on; this.group.visible = on; }
  // Someone else at the same spot, standing about: a meeting (WORLD_PLAN.md §6, layer 3; step 4d).
  meetingWith() {
    if (!this.wp || this.def.post || this.def.lively) return null;
    let best = null, bd = 3;
    for (const e of G.entities) if (e !== this && e.kind === 'npc' && e.wp === this.wp && e.visibleNow && !e.route && !e.leaving && !e.unnamed === !this.unnamed) {
      const d = Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z); if (d < bd) { bd = d; best = e; }
    }
    return best;
  }
  // Off the bench or out of the working pose (data/spots.js).
  endPose() { if (this.seatGoal && seated.get(this.seatGoal.key) === this) seated.delete(this.seatGoal.key); this.seatGoal = null; this.pose = null; this.poseFace = null; }
  // Leaving the map (every entity goes when a map loads): give the bench back, or it stays taken for good.
  remove() { this.endPose(); removeLantern(this); super.remove(); }
  // A free place on a bench near here: claim it and walk to it.
  trySit() {
    const free = seatsNear(this.pos.x, this.pos.z, SITTING.near).filter((s) => (!seated.has(s.key) || !seated.get(s.key).alive) && fits(s.x, s.z) && !this.crowdAt(s.x, s.z));
    if (!free.length) return false;
    const s = free.sort((a, b) => Math.hypot(a.x - this.pos.x, a.z - this.pos.z) - Math.hypot(b.x - this.pos.x, b.z - this.pos.z))[0];
    this.endPose(); seated.set(s.key, this); this.seatGoal = s; this.target.set(s.x, s.z); this.idleT = SITTING.min + Math.random() * (SITTING.max - SITTING.min);
    return true;
  }
  hide(building) { this.endPose(); this.in = building || 'away'; this.wp = null; this.spot = null; this.target = null; this.route = null; this.leaving = null; this.shelterAt = null; this.gatePass = null; this.passT = 0; this.show(false); }
  // People who share a spot stand around it, not on top of each other: the first there takes the middle, the rest
  // the free places around it (not inside a wall or the fountain). Kept until they move on.
  slotAt(wp, p) {
    if (this.wp === wp && this.slot != null) return SLOTS[this.slot];
    const taken = new Set(G.entities.filter((e) => e !== this && e.kind === 'npc' && e.wp === wp && e.slot != null).map((e) => e.slot));
    let k = 0; while (k < SLOTS.length - 1 && (taken.has(k) || (k && !fits(p[0] + SLOTS[k][0], p[1] + SLOTS[k][1])))) k++;
    this.slot = k; return SLOTS[k];
  }
  // ---------------------------------------------------------------- whereabouts (WORLD_PLAN.md §6, step 4a)
  // Every few tenths of a second: where should they be now? If that has changed, walk there: out of a door and to
  // a spot, from one spot to another, or to a door and in.
  followPlan(dt) {
    this.planT = (this.planT ?? Math.random() * 0.3) - dt; if (this.planT > 0) return; this.planT = 0.3;
    const plan = Where.now(this), key = planKey(plan); if (key === this.planKey) { if (this.plan) this.plan.awake = plan.awake; return; } // bedtime changes nothing but the lights
    const old = this.plan; this.planKey = key; this.plan = plan; this.sheltered = false; this.shelterAt = null; this.reroutes = 0; this.waitT = 0; this.crowdT = 0; this.endPose();
    const here = G.world.def.id;
    if (plan.away) return this.hide('away'); // the story takes them: gone at once, as before
    if (plan.follow) return this.joinYou();
    if (plan.map === here && !plan.inside) {
      const at = plan.shelter ? this.shelterPos(plan) : this.spotPos(plan.wp);
      if (!at) return this.hide(this.doorOf(plan));
      this.wp = plan.shelter ? null : plan.wp; this.spot = at; this.target = new THREE.Vector2(...at); this.leaving = null;
      if (!this.visibleNow) { // coming out: by the door they went in at, or the one that leads from where they were
        const from = this.doorPos(this.in && this.in !== 'away' ? this.in : this.doorOf(old || {}));
        if (from) this.pos.set(from[0], 0, from[1]); else this.pos.set(at[0], 0, at[1]);
        this.in = null; this.sync(0, true); this.show(true);
      }
      this.walkTo(at);
      return;
    }
    const b = this.doorOf(plan);
    // A late shift or a night at the tavern ends with a walk home, even if both ends are indoors.
    if (!this.visibleNow && here === 'town' && plan.inside && ROOMS.has(old?.map) && this.in !== b) {
      const from = this.doorPos(this.in);
      if (from) { this.pos.set(from[0], 0, from[1]); this.in = null; this.sync(0, true); this.show(true); }
    }
    if (!this.visibleNow) { this.in = b || 'away'; return; } // already out of sight: nothing to walk
    const door = this.doorPos(b);
    if (!door) return this.hide(b);
    this.leaving = b || 'away'; this.wp = null; this.spot = null; this.target = new THREE.Vector2(...door);
    if (!this.walkTo(door)) this.route = null;
  }
  walkTo(at) { this.gatePass = null; this.route = route(G.world, this.pos.x, this.pos.z, at[0], at[1]) || this.viaGate(at); return !!this.route; }
  // No way there on foot: is it behind a district gate that is shut to you? They have a key (doorPos). The way to
  // the near side of the gate, and the far side noted, to go through it there (passGate) and walk on. A search that
  // finds nothing costs a few town-wide routes (~12 ms), so a miss is remembered for a while rather than redone.
  viaGate(at) {
    const key = `${G.world.def.id}:${at[0].toFixed(1)},${at[1].toFixed(1)}`;
    if (this.gateMiss?.key === key && G.elapsed - this.gateMiss.t < 20) return null;
    const r = this.gateRoute(at); if (!r) this.gateMiss = { key, t: G.elapsed };
    return r;
  }
  gateRoute(at) {
    const w = G.world, gates = (w.def.props || []).filter((p) => p.kind === 'gate' && p.district && !w.districtOpen(p.district))
      .sort((a, b) => Math.hypot(a.x - this.pos.x, a.z - this.pos.z) - Math.hypot(b.x - this.pos.x, b.z - this.pos.z));
    for (const g of gates.slice(0, 3)) {
      const s = g.side || 1, [out, inn] = [[g.x, g.z + 1.4 * s], [g.x, g.z - 1.4 * s]].map((p) => roomNear(p[0], p[1]) || p);
      for (const [near, far] of [[out, inn], [inn, out]]) {
        const r = route(w, this.pos.x, this.pos.z, near[0], near[1]);
        if (r && route(w, far[0], far[1], at[0], at[1])) { this.gatePass = { near, far }; return r; }
      }
    }
    return null;
  }
  // Through the gate: out of sight a moment, as at a door, then on from the far side to where they were going.
  // Only from the gate itself; anywhere else the plan is dropped (false).
  passGate() {
    const { near, far } = this.gatePass; this.gatePass = null;
    if (Math.hypot(near[0] - this.pos.x, near[1] - this.pos.z) > 1.4) return false;
    this.route = null; this.stuckT = 0; this.crowdT = 0;
    this.passT = 0.8; this.group.visible = false; this.pos.set(far[0], 0, far[1]); this.sync(0, true);
    return true;
  }
  arriveDoor() { this.hide(this.leaving); return true; }
  // The way off this map toward where they are going: a building on the town map (their home, or the one whose
  // door leads to the map they are bound for), or the way out of a room.
  // Walking with you: appear beside you if not here yet (systems/outings.js).
  joinYou() {
    this.wp = null; this.spot = null; this.route = null; this.leaving = null; this.in = null;
    if (!this.visibleNow) { const p = G.player.pos; this.pos.set(p.x - 1.1, 0, p.z + 0.6); this.target = new THREE.Vector2(this.pos.x, this.pos.z); this.sync(0, true); this.show(true); }
  }
  followYou(dt) {
    const p = G.player.pos, dx = p.x - this.pos.x, dz = p.z - this.pos.z, d = Math.hypot(dx, dz);
    if (d > 14) { this.pos.set(p.x - 1.1, 0, p.z + 0.6); this.sync(0, true); return; } // left far behind (a door, a jump): catch up
    if (d > 1.9) {
      const sp = (d > 4 ? 5.6 : 3.4) * dt, k = Math.min(sp, d - 1.4) / d;
      const [x, z] = G.world.move(this.pos.x, this.pos.z, dx * k, dz * k, 0.25);
      this.pos.x = x; this.pos.z = z; this.faceToward(dx, dz);
      this.animT += dt * 7; this.setFrame(WALK_FRAMES[Math.floor(this.animT) % 4], this.dirRow());
    } else { if (Math.random() < dt * 0.3) this.faceToward(dx, dz); this.breathe(dt); }
  }
  doorOf(plan) {
    if (plan?.inside && !plan.awake && G.world.def.bedsides?.[this.id]) return '@bed';
    if (G.world.def.indoor) return plan && plan.map === G.world.def.id && !plan.inside && !plan.away ? null : '@door';
    const here = G.world.def.id, exitTo = (m) => (G.world.def.exits || []).some((e) => e.to === m) ? '@exit:' + m : null;
    if (here !== 'town' && (plan.inside || plan.map === 'town' || plan.map === '@outside')) return exitTo('town'); // out in the land: home by the road
    if (plan.map && plan.map !== here && exitTo(plan.map)) return exitTo(plan.map); // off out of town by the road (systems/outings.js)
    if (plan.inside) return plan.inside;
    if (plan.map && plan.map !== 'town') return G.world.def.buildings.find((b) => b.enter?.map === plan.map)?.id || null;
    return null;
  }
  // Where on this map that way is: in front of the building's door, or, if the building is behind a district gate
  // that is shut, at the gate (they have a key; you do not yet). Always somewhere a body fits, so they can walk
  // right up to it and come out of it without starting inside a wall.
  doorPos(b) { const d = this.doorAt(b); return d && (roomNear(d[0], d[1]) || d); }
  doorAt(b) {
    const w = G.world, def = w.def;
    if (!b || b === 'away') return null;
    if (b.startsWith('@exit:')) { // the edge of the map a road leaves by, a step inside it
      const e = (def.exits || []).find((x) => x.to === b.slice(6)); if (!e) return null;
      const o = def.origin || [0, 0], cx = o[0] + (def.w || 0) / 2, cz = o[1] + (def.d || 0) / 2, x = (e.x0 + e.x1) / 2, z = (e.z0 + e.z1) / 2;
      return [x + Math.sign(cx - x) * (Math.abs(e.x1 - e.x0) < 2 ? 1.5 : 0), z + Math.sign(cz - z) * (Math.abs(e.z1 - e.z0) < 2 ? 1.5 : 0)];
    }
    if (b === '@door') { const e = def.entries.door; return e ? [e[0], e[1] + 1.2] : null; }
    if (b === '@bed') return def.bedsides[this.id];
    if (b === '@home') { // the unnamed: off along the road, or through the gate of the district they live in
      const h = Where.home(this.id); if (!h || def.id !== 'town') return null;
      if (h.edge) return def.waypoints?.[h.edge] || null;
      const g = def.props.find((p) => p.kind === 'gate' && p.district === h.gate);
      return g ? [g.x, g.z + 1.4 * (g.side || 1)] : null;
    }
    const bd = def.buildings.find((x) => x.id === b); if (!bd) return null;
    const dist = districtOf(bd);
    if (dist && def.districts?.[dist] && !w.districtOpen(dist)) {
      const g = def.props.find((p) => p.kind === 'gate' && p.district === dist);
      return g ? [g.x, g.z + 1.4 * (g.side || 1)] : null;
    }
    return [bd.door ?? bd.x + bd.w / 2, bd.z + bd.d + 0.7];
  }
  // In the rain: under the awning of a door near where they were meant to be, two to a door at most, one each side.
  // A side is free when nobody else sheltering stands there (counting heads gave someone who moved on to another
  // door the side already taken, and two stood in one place).
  shelterPos(plan) {
    const w = G.world, def = w.def, near = def.waypoints?.[plan.wp] || [this.pos.x, this.pos.z];
    const others = G.entities.filter((e) => e !== this && e.kind === 'npc' && e.shelterAt && e.spot);
    const doors = def.buildings.filter((b) => { const d = districtOf(b); return !d || !def.districts?.[d] || w.districtOpen(d); })
      .map((b) => ({ b, x: b.door ?? b.x + b.w / 2, z: b.z + b.d + 0.55 })).sort((a, c) => Math.hypot(a.x - near[0], a.z - near[1]) - Math.hypot(c.x - near[0], c.z - near[1]));
    for (const d of doors) for (const dx of [-0.45, 0.45]) {
      const x = d.x + dx; if (!fits(x, d.z) || others.some((e) => Math.hypot(e.spot[0] - x, e.spot[1] - d.z) < 0.3)) continue;
      this.shelterAt = d.b.id; return [x, d.z];
    }
    return null;
  }
  // ---------------------------------------------------------------- room to stand (NPC spacing)
  // Kept where they are, whoever bumps them: in a scene, at your table, talking, sitting or at work, a warden at
  // their post, out of the rain under an awning.
  planted() { return !!(this.staged || this.seat || this.talking || this.chatting || this.pose || this.def.post || this.sheltered || this.alwaysVisible || this.forestSable); }
  // Someone stands at (x, z), or is on their way there.
  crowdAt(x, z) {
    for (const e of G.entities) if (e !== this && e.kind === 'npc' && e.visibleNow) {
      if (((x - e.pos.x) / GAP_X) ** 2 + ((z - e.pos.z) / GAP_Z) ** 2 < 1.4) return true;
      if (e.target && !e.leaving && ((x - e.target.x) / GAP_X) ** 2 + ((z - e.target.y) / GAP_Z) ** 2 < 1.4) return true;
    }
    const p = G.player?.pos; return !!p && Math.hypot(x - p.x, z - p.z) < GAP_YOU * 1.3;
  }
  // Somewhere to wander to: room to stand, a straight walk from here with nothing in the way, and nobody there.
  freeAt(x, z) { return fits(x, z) && clearWalk(this.pos.x, this.pos.z, x, z) && !this.crowdAt(x, z); }
  // On screen (with a margin), at (x, z) or where they stand.
  inView(x = this.pos.x, z = this.pos.z) {
    const cam = G.engine?.camera; if (!cam) return true; // cannot tell: take it that you can see them
    _v.set(x, (G.world?.heightAt(x, z) || 0) + 0.7, z).project(cam);
    return _v.z < 1 && Math.abs(_v.x) < 1.15 && Math.abs(_v.y) < 1.25;
  }
  // A walk to a place they do not have to be: a wander about their spot, or out of your way.
  strolling() { return !this.leaving && !this.seatGoal && !!this.spot && !!this.target && Math.hypot(this.target.x - this.spot[0], this.target.y - this.spot[1]) > 0.05; }
  // Give up where they were going and stand here (off a bench they were making for, too).
  stopHere() { this.route = null; this.gatePass = null; this.reroutes = 0; this.stuckT = 0; this.crowdT = 0; if (this.seatGoal && !this.pose) this.endPose(); this.target?.set(this.pos.x, this.pos.z); }
  // Walked into something and got nowhere for a while. Look for another way round. Failing that: if nobody can see
  // them, or the place they are bound for, they may simply be there; in front of you they never jump, but stop
  // (from a stroll, or close enough) or stand a moment and try again (somewhere they have to be).
  unstick(goal) {
    this.stuckT = 0; this.reroutes = (this.reroutes || 0) + 1;
    const end = this.route?.at(-1) || [goal.x, goal.y], pass = this.gatePass;
    if (pass && !this.leaving && this.passGate()) return; // stuck at a gate they were going through: through it
    if (this.reroutes <= 2 && this.walkTo(end)) { this.gatePass ||= pass; return; }
    this.gatePass = pass; this.reroutes = 0;
    if (!this.inView() && !this.inView(goal.x, goal.y)) { this.pos.x = goal.x; this.pos.z = goal.y; this.route?.shift(); return; }
    if (this.strolling() || this.seatGoal || Math.hypot(end[0] - this.pos.x, end[1] - this.pos.z) < 0.9) return this.stopHere();
    this.route = null; this.waitT = 2 + Math.random() * 2; this.retryTo = end;
  }
  // Nobody stands inside anybody else. Overlapping someone: step out to the edge of their room, all the way if they
  // are planted, half if they give way too. Walking with someone just ahead: bear off to one side of them, keeping
  // right when they are dead ahead, so two coming face to face pass each other. Held up by people close to where
  // they are going: stop there. Held up long on the way: slip past. Every step goes through World.move, so nobody
  // is pushed into a wall.
  keepApart(dt, mx, mz) {
    if (this.slipT > 0) { this.slipT -= dt; return; }
    const moved = Math.hypot(mx, mz), walking = moved > 1e-3 && moved < 0.5, hx = walking ? mx / moved : 0, hz = walking ? mz / moved : 0;
    const rest = !walking && !this.route && !this.leaving && !!this.target && Math.hypot(this.target.x - this.pos.x, this.target.y - this.pos.z) < 0.25;
    let px = 0, pz = 0, side = 0, firm = false; // firm: up against someone who will not give way (planted, or you)
    const room = (ox, oz, gx, gz, share, tie) => { // (ox, oz): from them to me
      let q = (ox / gx) ** 2 + (oz / gz) ** 2;
      if (walking && q < NEAR && ox * hx + oz * hz < 0) { const lat = ox * hz - oz * hx; side += (Math.abs(lat) > 0.04 ? -Math.sign(lat) : 1) * (1 - q / NEAR); } // ahead of me: to my right (lat > 0) or left
      if (q >= 1) return;
      if (q < 1e-6) { ox = tie * 0.01; oz = 0; q = (ox / gx) ** 2; } // right on top of each other: part sideways
      const k = (1 / Math.sqrt(q) - 1) * share; px += ox * k; pz += oz * k; if (share === 1) firm = true;
    };
    for (const e of G.entities) if (e !== this && e.kind === 'npc' && e.visibleNow && !(e.passT > 0)) room(this.pos.x - e.pos.x, this.pos.z - e.pos.z, GAP_X, GAP_Z, e.planted() ? 1 : 0.5, this.id < e.id ? -1 : 1);
    const p = G.player?.pos; if (p) room(this.pos.x - p.x, this.pos.z - p.z, GAP_YOU, GAP_YOU, 1, 1);
    if (side) { const s = Math.sign(side) * Math.min(1, Math.abs(side)) * moved * 0.8; px += -hz * s; pz += hx * s; }
    const m = Math.hypot(px, pz); if (m < 1e-4) { this.crowdT = 0; return; }
    // Held up: pushed back against the way they are walking.
    if (walking && px * hx + pz * hz < -0.3 * moved) this.crowdT = (this.crowdT || 0) + dt; else this.crowdT = Math.max(0, (this.crowdT || 0) - dt);
    if (this.crowdT > 0.8 && !this.plan?.follow && !this.ally) {
      const last = !this.route || this.route.length <= 1, end = this.route?.at(-1) || (this.target && [this.target.x, this.target.y]);
      const left = end ? Math.hypot(end[0] - this.pos.x, end[1] - this.pos.z) : 0;
      if (last && left < 1.3 && !this.leaving) { if (!(this.gatePass && this.passGate())) this.stopHere(); return; } // as near as they will get (or at the gate: through)
      if (this.crowdT > (this.leaving || firm ? 1.2 : 4)) { this.crowdT = 0; if (this.strolling()) this.stopHere(); else this.slipT = 1.2; return; } // someone in a doorway or a narrow lane who is not moving: squeeze past
    }
    const cap = 2.4 * dt + moved, c = m > cap ? cap / m : 1; // a step aside, not a shove (but enough that someone running for cover cannot walk through you)
    const [x, z] = G.world.move(this.pos.x, this.pos.z, px * c, pz * c, BODY);
    this.pos.x = x; this.pos.z = z; this.group.position.x = x; this.group.position.z = z;
    if (rest) this.target.set(x, z); // bumped while standing: this is where they stand now
  }
  get moonPick() { const pick = G.errands?.moonPick; return pick?.lio === this ? pick : null; }
  update(dt) {
    // Followers and chatting NPCs skip the ordinary walk and idle update.
    if (this.waveT > 0 && !G.paused && !G.game?.transitioning) {
      this.waveT = Math.max(0, this.waveT - dt);
      this.lift = this.plan?.follow || this.moonPick ? 0 : Math.abs(Math.sin(this.waveT * 9.5)) * 0.14;
      this.syncBubble();
    }
    const pick = this.moonPick;
    if (pick) {
      if (!G.paused && !G.cutscene && !G.stage?.active && !G.game.busyFlow) updateMoonPick(pick, dt);
      this.sync(dt); syncLantern(this, G.errands.lioLantern(this), pick.ground);
      return true;
    }
    const ox = this.pos.x, oz = this.pos.z, r = this.step(dt);
    if (!G.paused && this.visibleNow && this.alive && !this.planted() && !(this.passT > 0)) this.keepApart(dt, this.pos.x - ox, this.pos.z - oz);
    if (this.id === 'lio') syncLantern(this, G.errands?.lioLantern(this));
    return r;
  }
  step(dt) {
    if (this.staged) return this.stagedUpdate(dt);
    if (this.seat) { if (!G.paused) this.breathe(dt); this.sync(dt); return true; } // a guest at your table stays in their seat
    if (this.alwaysVisible) { if (!this.visibleNow) this.show(true); } // Sable at the rift, before the town is hers
    else if (!this.talking && !this.chatting && !G.paused) this.followPlan(dt);
    if (!this.visibleNow) return true;
    if (this.passT > 0) { // going through a district gate (passGate): out of sight, then on
      if ((this.passT -= dt) > 0) return true;
      this.group.visible = true; if (this.target) this.walkTo([this.target.x, this.target.y]);
    }
    if (this.talking || this.chatting || G.paused) { if (!G.paused) this.breathe(dt); this.sync(dt); return true; } // chatting: in an exchange (systems/voices.js)
    if ((this.plan?.follow || this.ally) && G.teamDrive?.(this, dt)) return true; // a companion in a fight (systems/team.js)
    if (this.plan?.follow) { this.followYou(dt); this.lift = 0; this.sync(dt); return true; } // walking with you
    let moving = false;
    if (this.waitT > 0 && (this.waitT -= dt) <= 0) this.walkTo(this.retryTo); // stood a moment after getting stuck: try again
    const goal = this.waitT > 0 ? null : this.route?.[0] ? new THREE.Vector2(this.route[0][0], this.route[0][1]) : this.target;
    if (goal) {
      const dx = goal.x - this.pos.x, dz = goal.y - this.pos.z, d = Math.hypot(dx, dz);
      if (d > (this.route?.length > 1 ? 0.35 : 0.15)) {
        const sp = (this.plan?.shelter && !this.sheltered ? 3.6 : this.def.lively ? 3.1 : 2.2) * dt, ox = this.pos.x, oz = this.pos.z; // in the rain they run for cover
        const [x, z] = G.world.move(this.pos.x, this.pos.z, dx / d * Math.min(sp, d), dz / d * Math.min(sp, d), BODY);
        this.pos.x = x; this.pos.z = z; this.faceToward(dx, dz); moving = true;
        if (Math.hypot(x - ox, z - oz) < sp * 0.2) { this.stuckT += dt; if (this.stuckT > 1.5) this.unstick(goal); }
        else this.stuckT = 0;
      } else if (this.route?.length > 1) this.route.shift();
      else if (this.gatePass && !this.leaving && this.passGate()) { /* at a district gate shut to you: through it */ }
      else if (this.leaving) return this.arriveDoor();
      else if (this.route) { this.route = null; this.reroutes = 0; }
      else if (this.plan?.shelter) { this.sheltered = true; this.facing = 'down'; } // under the awning, looking out at the rain
      else {
        this.idleT -= dt;
        if (this.seatGoal && !this.pose) { this.pose = 'sit'; this.poseFace = this.facing = this.seatGoal.face; } // reached the bench: sit
        if (this.def.post && !(this.lookT > 0)) this.facing = 'down'; // a warden at the arch keeps their post, facing out
        else if (this.pose && this.idleT > 0) { if (!(this.lookT > 0)) this.facing = this.poseFace; } // sitting, or at work
        else if (this.idleT <= 0) {
          this.endPose();
          const kid = this.def.lively; // children dart about further and more often
          this.idleT = kid ? 1.2 + Math.random() * 2.5 : 3 + Math.random() * 5;
          const base = this.spot, still = Supper.waiting(this.id) || this.seeking, r = kid ? 2.6 : G.world.def.wanderRadius ?? 1.2; // someone waiting at your gate stands where they are
          const pl = G.player.pos, tag = kid && base && Math.hypot(pl.x - base[0], pl.z - base[1]) < 6 && Math.random() < 0.45; // a child tags along after you, not far from their spot
          const w = workOf(this), mate = this.meetingWith(), vis = VISITS[this.id];
          if (this.seeking) { this.faceToward(pl.x - this.pos.x, pl.z - this.pos.z); this.poseFace = null; this.idleT = 0.6; } // they came looking for you: waiting, watching you (systems/seek.js)
          else if (vis && vis.map === G.world.def.id && this.wp === vis.at) { // out on a visit (systems/outings.js): looking at what they came for
            this.poseFace = this.facing = vis.face || this.facing; this.pose = vis.pose === 'work' && this.posed ? 'work' : null; this.idleT = 6 + Math.random() * 6;
          }
          else if (mate && !workHere(this, w) && Math.random() < 0.85) { // with a friend at the same spot: stand together, facing them, and talk
            this.faceToward(mate.pos.x - this.pos.x, mate.pos.z - this.pos.z); this.poseFace = null;
          }
          else if (!tag && workHere(this, w) && Math.random() < (w.chance ?? (w.short ? 0.3 : 0.7))) { // at their own work: hold the working pose a while
            const [lo, hi] = w.hold || (w.short ? [2.5, 4.5] : [8, 18]);
            this.pose = 'work'; this.poseFace = this.facing = w.face; this.idleT = lo + Math.random() * (hi - lo);
          }
          else if (!tag && !still && this.posed && base && !this.plan?.shelter && Math.random() < SITTING.chance && this.trySit()) { /* off to a bench */ }
          else if (tag) { const x = pl.x + (Math.random() - 0.5) * 2, z = pl.z + 0.8 + Math.random() * 0.6; if (this.freeAt(x, z)) this.target.set(x, z); }
          else if (base && !still && Math.random() < (kid ? 0.8 : 0.5)) {
            for (let i = 0; i < 4; i++) { // a few tries at somewhere open they can walk straight to; none, and they stay put
              const a = Math.random() * 6.28, x = base[0] + Math.cos(a) * r, z = base[1] + Math.sin(a) * r * 0.7;
              if (this.freeAt(x, z)) { this.target.set(x, z); break; }
            }
          }
          else this.facing = ['down', 'down', 'left', 'right'][Math.floor(Math.random() * 4)];
        }
      }
    }
    if (!moving && this.lookT > 0) { // looking at you as you pass, or where the whole town is looking (systems/notice.js)
      this.lookT -= dt; const p = G.player.pos;
      if (this.lookAt) this.faceToward(...this.lookAt); else this.faceToward(p.x - this.pos.x, p.z - this.pos.z);
    }
    if (moving) { this.animT += dt * 7; this.setFrame(WALK_FRAMES[Math.floor(this.animT) % 4], this.dirRow()); }
    else if (this.pose === 'sit') this.setFrame(SIT, this.dirRow());
    else if (this.pose === 'work') { // a beat swaps the working pose with standing: a hammer coming down (systems/townlife.js rings it)
      const w = workOf(this), up = w?.beat ? Math.floor(G.elapsed / w.beat) % 2 === 0 : true;
      if (this.wasUp && !up) this.struck = true; this.wasUp = up;
      this.setFrame(up ? WORK : 0, this.dirRow());
    }
    else this.breathe(dt);
    if (!this.waveT) this.bubble.position.y = 1.9 + this.bubbleLift + Math.sin(G.elapsed * 3 + this.pos.x) * 0.045;
    this.sync(dt);
    return true;
  }
}

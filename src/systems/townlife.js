// Small life (WORLD_PLAN.md §6, layer 5; step 4b): the things between the people you know.
//
// Animals: sparrows that peck about and lift off when you run at them, pigeons, hens with a rooster and chicks, a
// duck on the pond, crows in the wood, butterflies over the flowers on fine days. Drawn (art-src/animals_grid.png,
// tools/process_flora.py); a creature whose art is missing is simply not there.
// Rings on the pond where fish rise.
// Sounds: Garrick's hammer while he is at the forge, the hour bell, the tavern through its door at night, the
// wagon horn on Gale-day. All softer with distance.
//
// Nothing here is saved; it is all rebuilt from the map, the hour and the weather.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { Time } from './time.js';
import { drawnFlora } from '../art/sprites.js';
import { spriteTexture } from '../art/pixel.js';
import { SPRITE_PPU, SPRITE_TILT } from '../world/geo.js';

// Where they live, by map: [kind, waypoint, count, spread]. Swimmers use the
// pond's open water, leaving the waypoint on the bank for people.
const HAUNTS = {
  town: [['sparrow', 'fountain_side', 4, 1.6], ['sparrow', 'store_front', 3, 1.2], ['pigeon', 'tf_board', 3, 1.4], ['pigeon', 'plaza_s', 2, 1.4],
    ['hen', 'tf_coop', 3, 1.2], ['rooster', 'tf_coop', 1, 0.8], ['chick', 'tf_coop', 3, 0.8], ['duck', 'pond', 1, 0],
    ['butterfly', 'tf_flowers_w', 2, 1.4], ['butterfly', 'tf_flowers_e', 2, 1.4]],
  homestead: [['sparrow', 'garden', 3, 2.1], ['butterfly', 'garden', 2, 1.7],
    ['butterfly', 'orchard', 3, 2.5], ['duck', 'pond', 1, 0]],
  forest: [['crow', 'camp_fire', 2, 3.0], ['sparrow', 'camp_fire', 3, 2.5]],
};
// The drawn frames of each creature (flora kinds), its size and how it gets away from you.
const KINDS = {
  sparrow: { frames: ['sparrow', 'sparrowup', 'sparrowdown'], fly: true, sound: 'chirp' },
  pigeon: { frames: ['pigeon'], scurry: 2.2, sound: 'pigeon' },
  hen: { frames: ['hen', 'henpeck'], scurry: 1.6, sound: 'cluck' },
  rooster: { frames: ['rooster'], scurry: 1.4, sound: 'rooster' },
  chick: { frames: ['chick'], scurry: 1.2, sound: 'chick' },
  duck: { frames: ['duck'], swim: true, sound: 'quack' },
  crow: { frames: ['crow'], scurry: 2.4, sound: 'crow' },
  butterfly: { frames: ['butterfly', 'butterflyshut'], flutter: true },
};

const hearing = (x, z, r) => { const p = G.player.pos; return Math.max(0, 1 - Math.hypot(p.x - x, p.z - z) / r); };

const tavernOpen = (h) => (h >= 18 || h < 1) && G.world.districtOpen?.('leisure');

// One creature: a picture per frame, only one shown at a time.
class Critter {
  constructor(kind, home, spread) {
    const k = KINDS[kind]; this.kind = kind; this.k = k; this.home = home; this.spread = spread;
    this.group = new THREE.Group(); this.meshes = [];
    for (const f of k.frames) {
      const c = drawnFlora(f); if (!c) { this.meshes.push(null); continue; }
      const s = SPRITE_PPU / (c.ppu || 48) / SPRITE_PPU, w = c.width * s, h = c.height * s, tex = spriteTexture(c);
      const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
      const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0x2e2a30, emissiveMap: tex }));
      m.rotation.x = SPRITE_TILT; m.visible = false; this.group.add(m); this.meshes.push(m);
    }
    this.ok = !!this.meshes[0];
    this.pos = new THREE.Vector3(); this.t = Math.random() * 9; this.state = 'ground'; this.wait = Math.random() * 3; this.right = Math.random() < 0.5; this.frame = 0;
    this.place(); G.world.group.add(this.group);
  }
  place() {
    const w = G.world;
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * 6.28, r = Math.random() * this.spread, x = this.home[0] + Math.cos(a) * r, z = this.home[1] + Math.sin(a) * r * 0.7;
      if (this.k.swim ? w.isWater(x, z) : !w.blocked(x, z)) { this.pos.set(x, 0, z); return; }
    }
    this.pos.set(this.home[0], 0, this.home[1]);
  }
  show(i) { this.frame = i; this.meshes.forEach((m, j) => { if (m) m.visible = j === i; }); }
  dispose() { G.world?.group.remove(this.group); for (const m of this.meshes) if (m) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); } }
  update(dt, threat) {
    const k = this.k, w = G.world; this.t += dt;
    let lift = 0;
    if (k.flutter) { // a butterfly: drifts about its flowers, wings opening and shutting
      const x = this.home[0] + Math.sin(this.t * 0.37 + this.spread) * this.spread + Math.sin(this.t * 1.3) * 0.3;
      const z = this.home[1] + Math.sin(this.t * 0.29 + 1.7) * this.spread * 0.6;
      this.right = x > this.pos.x; this.pos.set(x, 0, z); lift = 0.55 + Math.sin(this.t * 2.6) * 0.18;
      this.show(Math.floor(this.t * 9) % 2);
    } else if (k.swim) { // the duck goes round its pond
      const r = 1.1 + Math.sin(this.t * 0.11) * 0.3, a = this.t * 0.16, x = this.home[0] + Math.cos(a) * r, z = this.home[1] + Math.sin(a) * r * 0.6;
      if (w.isWater(x, z)) { this.right = x > this.pos.x; this.pos.set(x, 0, z); }
      this.show(0); if (Math.random() < dt / 25) Audio.sfxAt(k.sound, hearing(this.pos.x, this.pos.z, 10));
    } else if (this.state === 'fly') { // off and up, away from you, wings beating
      this.vy += dt * 1.5; this.pos.x += this.vx * dt; this.pos.z += this.vz * dt; this.y += this.vy * dt; lift = this.y;
      this.show(1 + (Math.floor(this.t * 14) % 2));
      if (this.y > 9) { this.state = 'away'; this.wait = 25 + Math.random() * 30; this.group.visible = false; }
    } else if (this.state === 'away') {
      if ((this.wait -= dt) <= 0) { this.place(); this.state = 'land'; this.y = 7; this.group.visible = true; }
    } else if (this.state === 'land') { // back down where they were
      this.y = Math.max(0, this.y - dt * 4); lift = this.y; this.show(1 + (Math.floor(this.t * 14) % 2));
      if (this.y <= 0) this.state = 'ground';
    } else if (this.state === 'scurry') { // too heavy to fly off: hurry away a few steps, with a hop
      const d = dt * 3.2, nx = this.pos.x + this.vx * d, nz = this.pos.z + this.vz * d;
      if (!w.blocked(nx, nz)) { this.pos.x = nx; this.pos.z = nz; }
      lift = Math.abs(Math.sin(this.t * 16)) * 0.08; this.show(0);
      if ((this.wait -= dt) <= 0) { this.state = 'ground'; this.wait = 1 + Math.random() * 2; }
    } else { // pecking about
      if (threat(this)) {
        const p = G.player.pos, dx = this.pos.x - p.x, dz = this.pos.z - p.z, l = Math.hypot(dx, dz) || 1;
        this.vx = dx / l; this.vz = dz / l; this.right = dx > 0;
        if (k.fly) { this.state = 'fly'; this.vx *= 3.5; this.vz *= 2.5; this.vy = 2.4; this.y = 0; Audio.sfxAt('flutter', hearing(this.pos.x, this.pos.z, 12)); }
        else { this.state = 'scurry'; this.wait = 0.5 + Math.random() * 0.3; if (k.sound) Audio.sfxAt(k.sound, hearing(this.pos.x, this.pos.z, 12)); }
      } else if ((this.wait -= dt) <= 0) {
        this.wait = 0.6 + Math.random() * 2.2;
        const r = Math.random();
        if (r < 0.45) { // a hop or a step
          const a = Math.random() * 6.28, s = k.fly ? 0.25 : 0.4, nx = this.pos.x + Math.cos(a) * s, nz = this.pos.z + Math.sin(a) * s * 0.7;
          if (!w.blocked(nx, nz) && Math.hypot(nx - this.home[0], nz - this.home[1]) < this.spread + 0.6) { this.right = nx > this.pos.x; this.pos.x = nx; this.pos.z = nz; this.hop = 0.18; }
        } else if (r < 0.6) this.right = !this.right;
        else if (k.sound && Math.random() < 0.3) Audio.sfxAt(k.sound, hearing(this.pos.x, this.pos.z, 9));
      }
      if (this.hop > 0) { this.hop -= dt; lift = Math.sin(Math.max(0, this.hop) / 0.18 * Math.PI) * 0.07; }
      this.show(this.meshes[1] && !k.fly && Math.sin(this.t * 1.7 + this.spread * 3) > 0.55 ? 1 : 0); // a hen bends to peck
    }
    const gy = w.heightAt(this.pos.x, this.pos.z);
    this.group.position.set(this.pos.x, gy + lift, this.pos.z);
    this.group.scale.x = this.right ? 1 : -1; // drawn facing right
  }
}

// A ring spreading on still water where a fish rose.
class Ring {
  constructor(x, z, y) {
    this.mesh = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.085, 28), new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.7, depthWrite: false, fog: false }));
    this.mesh.rotation.x = -Math.PI / 2; this.mesh.position.set(x, y + 0.04, z); this.mesh.scale.set(1, 0.7, 1); this.t = 0;
    G.world.group.add(this.mesh);
  }
  update(dt) {
    this.t += dt; const k = this.t / 1.8, s = 1 + k * 7;
    this.mesh.scale.set(s, s * 0.7, s); this.mesh.material.opacity = 0.7 * Math.max(0, 1 - k);
    return k < 1;
  }
  dispose() { G.world?.group.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

export const TownLife = {
  map: null, critters: [], rings: [], hammerT: 0, strikes: 0, lastHour: null, clinkT: 0, last: new THREE.Vector2(), speed: 0, hornDay: null,

  reset() { for (const c of this.critters) c.dispose(); for (const r of this.rings) r.dispose(); this.critters = []; this.rings = []; this.map = null; },

  build() {
    const def = G.world.def, wps = def.waypoints || {};
    this.fountain = def.props?.find((p) => p.kind === 'fountain');
    this.map = G.world; this.lastHour = Math.floor(Time.hour()); this.last.set(G.player.pos.x, G.player.pos.z);
    for (const [kind, spot, n, spread] of HAUNTS[def.id] || []) {
      const home = KINDS[kind].swim ? def.pond : wps[spot]; if (!home) continue;
      for (let i = 0; i < n; i++) { const c = new Critter(kind, home, spread); if (c.ok) this.critters.push(c); else { c.dispose(); break; } }
    }
  },

  // Follow the live map even during dialogue and scripted walks. The plaza
  // fountain and the inn fade independently of the weather and the score.
  ambience(cue, level) {
    const { id, def } = G.world;
    let bed = null, inn = 0, water = 0;
    if (G.started && cue) {
      if (id === 'tavern') inn = 0.32;
      if (id === 'mill_cave') water = 0.12 + 0.3 * hearing(12.5, 5.3, 14);
      if (Time.t.weather === 'rain' && !def.indoor && def.kind !== 'rift') bed = 'town_rain';
      else if (id === 'town') bed = Time.isNight() ? 'town_night' : 'town_day';
      else if (id === 'homestead' && Time.isNight()) bed = 'town_night'; // keep the daytime market crowd in town
      if (id === 'town') {
        const tav = def.waypoints?.tavern_front, f = this.map === G.world && this.fountain;
        if (tav && tavernOpen(Time.hour())) inn = 0.22 * hearing(tav[0], tav[1], 16);
        if (f) water = 0.42 * hearing(f.x, f.z, 12);
      }
    }
    // Quantize distance gains to avoid scheduling a new fade on every frame.
    const quiet = cue === 'frost' || cue === 'battle' || cue === 'boss';
    Audio.ambience(bed, Math.round(inn * 100) / 100, Math.round(water * 100) / 100, level * (quiet ? 0.5 : 1));
  },

  update(dt) {
    if (!G.started || !G.world || !G.player) return;
    if (this.map !== G.world) { this.reset(); this.build(); }
    if (G.paused || G.cutscene) return;
    const p = G.player.pos, id = G.world.def.id, h = Time.hour(), wet = Time.t.weather === 'rain';
    this.speed = this.speed * 0.8 + (Math.hypot(p.x - this.last.x, p.z - this.last.y) / Math.max(dt, 1e-3)) * 0.2; this.last.set(p.x, p.z);
    const running = this.speed > 4.2;
    const threat = (c) => { const d = Math.hypot(p.x - c.pos.x, p.z - c.pos.z); return d < 1.1 || (running && d < 2.8); };
    const day = h >= 6 && h < 20, fine = day && !wet && h >= 9 && h < 18;
    for (const c of this.critters) {
      const out = c.k.flutter ? fine : c.k.swim ? day : (day || c.state !== 'ground') && !(wet && c.kind !== 'duck' && c.state === 'ground'); // birds and hens are in out of the rain and the dark
      if (!out) { c.group.visible = false; continue; }
      if (c.state !== 'away') c.group.visible = true;
      c.update(dt, threat);
    }
    // Rings where fish rise
    const pond = G.world.def.pond;
    if (pond && day && Math.random() < dt / 2.6) {
      for (let i = 0; i < 6; i++) {
        const x = pond[0] + (Math.random() - 0.5) * 3, z = pond[1] + (Math.random() - 0.5) * 2;
        if (!G.world.isWater(x, z)) continue;
        this.rings.push(new Ring(x, z, G.world.heightAt(x, z)));
        if (Math.random() < 0.35) Audio.sfxAt('pond', hearing(x, z, 10));
        break;
      }
    }
    for (let i = this.rings.length - 1; i >= 0; i--) if (!this.rings[i].update(dt)) { this.rings[i].dispose(); this.rings.splice(i, 1); }
    if (id === 'town') this.sounds(dt, h);
  },

  sounds(dt, h) {
    const wps = G.world.def.waypoints || {};
    // The hammer: Garrick at his anvil, in runs of a few blows
    const garrick = G.entities.find((e) => e.id === 'garrick' && e.visibleNow && e.wp === 'forge_front' && !e.route && !e.leaving);
    if (garrick?.pose === 'work') { if (garrick.struck) { garrick.struck = false; Audio.sfxAt('clang', hearing(garrick.pos.x, garrick.pos.z, 26) * 0.9); } } // drawn at it: each blow rings (entities/npc.js)
    else if (garrick && !garrick.posed && (this.hammerT -= dt) <= 0) { // only when his sheet has no working pose to strike with: a short run, then a long rest
      if (this.strikes <= 0) { this.strikes = 2 + Math.floor(Math.random() * 3); this.hammerT = 20 + Math.random() * 20; }
      else { this.strikes--; this.hammerT = 0.55 + Math.random() * 0.12; Audio.sfxAt('clang', hearing(garrick.pos.x, garrick.pos.z, 26) * 0.9); }
    }
    // The hour bell, from the Bureau: once each hour by day, three at noon and at six
    const hr = Math.floor(h); // Time.hour() runs on in fractions: ring on the turn of the whole hour, not every frame
    if (hr !== this.lastHour) {
      this.lastHour = hr;
      if (hr >= 7 && hr <= 20) {
        const n = hr === 12 || hr === 18 ? 3 : 1, { world, save } = G;
        for (let i = 0; i < n; i++) setTimeout(() => {
          if (G.started && G.world === world && G.save === save) Audio.sfx('bell');
        }, i * 1500);
      }
    }
    // The tavern at night, heard through its door
    const tav = wps.tavern_front;
    if (tav && tavernOpen(h) && (this.clinkT -= dt) <= 0) {
      this.clinkT = 1.4 + Math.random() * 1.2;
      if (Math.random() < 0.35) Audio.sfxAt('clink', hearing(tav[0], tav[1], 16));
    }
    // The wagon horn: the first moment of a Gale-day that the wagon is in
    const day = G.save.time.day;
    if (this.hornDay !== day && G.story?.coachShown?.(G.save)) { this.hornDay = day; const c = wps.coach_stop; Audio.sfxAt('horn', c ? 0.25 + hearing(c[0], c[1], 40) * 0.75 : 0.6); }
  },
};

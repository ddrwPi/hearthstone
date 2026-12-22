// What Kindle looks like on the hero (HERO_PLAN.md §4). A copy of his own silhouette, a little larger and
// behind him, burns in the Calling's colour, so the light sits round his outline like a rim; motes drift off
// him; the ground under him glows; at full, his footprints leave embers. Below half a Kindle the only sign is a
// few motes, more of them the higher your rank. Rebuilt whenever the map (and so the scene group) changes.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { SPRITE_TILT } from '../world/geo.js';
import { fxMesh, quadGeo } from '../world/vfx.js';
import { fxRing } from './skillfx.js';
import { Kindle } from '../systems/kindle.js';
import { Callings } from '../systems/callings.js';
import { RANKS } from '../systems/stats.js';

const back = new THREE.Vector3();

export class Aura {
  constructor(pl) { this.pl = pl; this.world = null; this.t = 0; this.a = 0; this.flareK = 0; this.moteT = 0; }

  build() {
    this.dispose();
    const pl = this.pl, pal = Callings.cur().def.pal;
    this.sil = fxMesh(pl.mesh.geometry, { pal, map: pl.tex, mapMode: 2, noiseAmt: 1, bias: 0.28, erode: 0.3, soft: 0.2, coreAt: 0.85, tile: [3, 2, 6, 4], scroll: [0, -0.8, 0.06, -1.7], gain: 1.05, hot: 1.1, alpha: 0, occlude: 0 });
    this.disc = fxMesh(quadGeo(), { pal, polar: 1, profile: [3, 1.8], noiseAmt: 0.7, bias: 0.45, tile: [2, 1, 4, 2], scroll: [0.1, -0.2, -0.12, -0.4], gain: 1.0, alpha: 0, occlude: 0, erode: 0.08 });
    this.disc.rotation.x = -Math.PI / 2;
    this.world = G.world; this.cid = Callings.cur().id; this.pal = pal;
  }
  dispose() { for (const m of [this.sil, this.disc]) if (m) { m.parent?.remove(m); m.material.dispose(); } this.sil = this.disc = null; }

  update(dt) {
    if (!G.world || !G.save?.calling) return;
    if (this.world !== G.world || !this.sil || this.cid !== Callings.cur().id) this.build();
    const pl = this.pl, v = Kindle.v / 100, full = Kindle.full, pal = this.pal;
    this.t += dt; this.flareK = Math.max(0, this.flareK - dt * 1.6);
    // The outline: a hint from half a Kindle, a blaze when full, a flash on a flare.
    const want = (full ? 0.8 + 0.2 * Math.sin(this.t * 7) : v > 0.5 ? (v - 0.5) * 0.7 : 0) + this.flareK;
    this.a += (want - this.a) * Math.min(1, dt * 8);
    const sil = this.sil, tex = pl.mat.map;
    sil.visible = this.a > 0.01 && pl.mesh.visible;
    if (sil.visible) {
      sil.u.uAlpha.value = Math.min(1.2, this.a); sil.u.uTime.value = this.t;
      sil.u.uMap.value = tex;
      sil.u.uMapXf.value.set(tex.offset.x, tex.offset.y, tex.repeat.x, tex.repeat.y);
      sil.position.copy(pl.group.position); sil.position.y += pl.mesh.position.y;
      back.copy(G.engine.camera.position).sub(sil.position).normalize(); sil.position.addScaledVector(back, -0.08);
      sil.rotation.x = SPRITE_TILT;
      const s = 1.1 + 0.025 * Math.sin(this.t * 5) + this.flareK * 0.1;
      sil.scale.set(pl.mesh.scale.x * s, pl.mesh.scale.y * s, 1);
    }
    // The ground under him.
    const da = full ? 0.5 + 0.12 * Math.sin(this.t * 4) : v > 0.5 ? (v - 0.5) * 0.5 : 0;
    this.disc.visible = da + this.flareK > 0.01;
    if (this.disc.visible) {
      this.disc.position.set(pl.pos.x, pl.pos.y + 0.045, pl.pos.z);
      const r = (full ? 2.3 : 1.8) + this.flareK; this.disc.scale.set(r, r, 1);
      this.disc.u.uAlpha.value = Math.min(1, da + this.flareK * 0.8); this.disc.u.uTime.value = this.t;
    }
    // Motes: many when Kindled, some from half, and a few at rest that grow with your rank.
    const rest = Math.max(0, RANKS.indexOf(G.save.rank)) * 0.3;
    const rate = full ? 14 : v > 0.5 ? 8 * (v - 0.5) * 2 : rest;
    if (dt > 0 && pl.mesh.visible) {
      this.moteT += dt * rate;
      while (this.moteT >= 1) {
        this.moteT--;
        // round his edges and behind him, never across his face
        const sx = (Math.random() < 0.5 ? -1 : 1) * (0.22 + Math.random() * 0.25);
        G.world.particles.spawn({ x: pl.pos.x + sx, y: pl.pos.y + 0.15 + Math.random() * 1.1, z: pl.pos.z - 0.12 - Math.random() * 0.2, vx: (Math.random() - 0.5) * 0.3, vy: 0.5 + Math.random() * 0.8, vz: (Math.random() - 0.5) * 0.3, life: 0.7 + Math.random() * 0.5, size: 0.08 + Math.random() * 0.08, color: Math.random() < 0.35 ? pal.core : pal.mid, drag: 0.985, alpha: full ? 0.75 : 0.5 });
      }
    }
  }

  // Kindled: the light jumps up and rings out.
  flare() {
    const p = this.pl.pos; this.flareK = 1;
    fxRing(p.x, p.y + 0.07, p.z, { pal: this.pal || Callings.cur().def.pal, r0: 0.3, r1: 2.2, dur: 0.5, gain: 1.4, power: 5 });
    G.world.vfx.lights.flash(p.x, p.y + 1, p.z, (this.pal || Callings.cur().def.pal).mid, 8, 0.5);
  }
  // The fight is over: a last rush of motes upward, then the aura goes back to what the Kindle says.
  settle() {
    const p = this.pl.pos, pal = this.pal || Callings.cur().def.pal; this.flareK = Math.max(this.flareK, 0.6);
    for (let i = 0; i < 18; i++) { const a = Math.random() * Math.PI * 2, r = 0.2 + Math.random() * 0.5; G.world.particles.spawn({ x: p.x + Math.cos(a) * r, y: p.y + 0.2 + Math.random() * 0.8, z: p.z + Math.sin(a) * r, vy: 1.6 + Math.random() * 1.6, life: 1.1, size: 0.12, color: i % 3 ? pal.mid : pal.core, drag: 0.985 }); }
  }
  // A footstep while Kindled leaves a little fire where it fell.
  step() {
    if (!Kindle.full) return;
    const p = this.pl.pos, pal = this.pal;
    fxRing(p.x, p.y + 0.06, p.z, { pal, r0: 0.05, r1: 0.42, dur: 0.5, gain: 0.8, power: 4 });
    G.world.particles.burst('ember', p.x, p.y + 0.05, p.z, 3, pal.mid);
  }
}

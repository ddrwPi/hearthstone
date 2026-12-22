// Billboarded pixel-sprite actor: lit by scene lights, casts real shadows, has a soft contact shadow.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { spriteTexture } from '../art/pixel.js';
import { shadowBlob } from '../art/sprites.js';
import { SPRITE_PPU, SPRITE_TILT } from '../world/geo.js';

let blobTex = null;
const DIRS = { down: 0, up: 1, left: 2, right: 3 };

export class Actor {
  constructor({ canvas, cols = 1, rows = 1, fw, fh, scale = 1, shadow = 0.9, parent = null, castShadow = true, fine = false }) {
    this.cols = cols; this.rows = rows; this.scale = scale;
    this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3();
    this.facing = 'down'; this.face = new THREE.Vector2(0, 1);
    this.tex = spriteTexture(canvas); this.tex.repeat.set(1 / cols, 1 / rows);
    // Fine-grain sheets (characters) are often drawn smaller than 1:1; blend when minified so thin outlines don't flicker.
    if (fine) this.tex.minFilter = THREE.LinearFilter;
    this.w = (fw || canvas.width / cols) / SPRITE_PPU * scale; this.h = (fh || canvas.height / rows) / SPRITE_PPU * scale;
    const geo = new THREE.PlaneGeometry(this.w, this.h); geo.translate(0, this.h / 2, 0);
    // Small self-illumination (sprite colours via emissiveMap) keeps characters readable in dark scenes.
    this.baseEmissive = new THREE.Color(0x2e2a30);
    this.mat = new THREE.MeshLambertMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide, emissive: this.baseEmissive.clone(), emissiveMap: this.tex });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.userData.actorPart = true;
    this.mesh.rotation.x = SPRITE_TILT; this.mesh.castShadow = castShadow;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5 });
    if (!blobTex) blobTex = new THREE.CanvasTexture(shadowBlob());
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(shadow, shadow * 0.6), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0.8 }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = 0.03; this.blob.renderOrder = 1;
    this.group = new THREE.Group(); this.group.add(this.mesh); this.group.add(this.blob);
    this.parent = parent || G.world.group; this.parent.add(this.group);
    this.flashT = 0; this.alive = true; this.lift = 0; this.squash = 1;
  }
  setFrame(col, row) { this.tex.offset.set(col / this.cols, 1 - (row + 1) / this.rows); }
  dirRow() { return DIRS[this.facing] ?? 0; }
  faceToward(dx, dz) {
    if (Math.abs(dx) > Math.abs(dz)) this.facing = dx < 0 ? 'left' : 'right'; else this.facing = dz < 0 ? 'up' : 'down';
    const l = Math.hypot(dx, dz) || 1; this.face.set(dx / l, dz / l);
  }
  flash(color = 0xffffff, t = 0.12) { this.flashT = t; this.mat.emissive.set(color).multiplyScalar(3); this.mat.emissiveIntensity = 1; }
  resetEmissive() { this.mat.emissive.copy(this.baseEmissive); this.mat.emissiveIntensity = 1; }
  setParent(p) { this.parent.remove(this.group); this.parent = p; p.add(this.group); }
  sync(dt, snap = false) {
    const w = G.world; const gy = w ? w.heightAt(this.pos.x, this.pos.z) : 0;
    this.pos.y = snap ? gy : this.pos.y + (gy - this.pos.y) * Math.min(1, dt * 14);
    this.group.position.set(this.pos.x, this.pos.y, this.pos.z);
    this.mesh.position.y = this.lift;
    this.mesh.scale.set(1 / Math.sqrt(this.squash), this.squash, 1);
    this.blob.scale.setScalar(1 / (1 + this.lift * 0.4));
    if (this.flashT > 0) { this.flashT -= dt; if (this.flashT <= 0) this.resetEmissive(); }
  }
  remove() {
    this.alive = false; this.parent.remove(this.group);
    this.mesh.geometry.dispose(); this.mat.dispose(); this.tex.dispose(); this.blob.geometry.dispose(); this.blob.material.dispose();
  }
}

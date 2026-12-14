// Transient effect entities: slash arcs, ground telegraphs, projectiles, item pickups.
import * as THREE from 'three';
import { G, Events } from '../core/state.js';
import { spriteTexture } from '../art/pixel.js';
import { slashSprite, glowSprite } from '../art/sprites.js';
import { iconURL } from '../art/sprites.js';
import { ITEMS } from '../data/items.js';
import { SPRITE_TILT } from '../world/geo.js';
import { Inv } from '../systems/inventory.js';
import { Audio } from '../core/audio.js';

let slashTex = null;
export function spawnSlash(pos, facing, scale = 1, color = 0xffffff, flip = false) {
  if (!slashTex) slashTex = spriteTexture(slashSprite());
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4 * scale, 2.4 * scale), new THREE.MeshBasicMaterial({ map: slashTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color, side: THREE.DoubleSide }));
  const off = { down: [0, 0.6, 0.6, Math.PI * 0.5], up: [0, 1.0, -0.6, -Math.PI * 0.5], left: [-0.8, 0.7, 0, Math.PI], right: [0.8, 0.7, 0, 0] }[facing];
  m.position.set(pos.x + off[0], pos.y + off[1], pos.z + off[2]); m.rotation.set(SPRITE_TILT, 0, off[3] + (facing === 'left' ? 0 : 0));
  if (facing === 'left') m.scale.x = -1, m.rotation.z = 0;
  const sy = flip ? -1 : 1; m.scale.y = sy; // a flipped arc sweeps the other way, for the second combo hit
  m.renderOrder = 10;
  G.world.group.add(m);
  G.entities.push({ kind: 'fx', t: 0, update(dt) { this.t += dt; m.material.opacity = Math.max(0, 1 - this.t / 0.16); m.scale.y = sy * (1 + this.t * 2); return this.t < 0.16; }, remove() { G.world.group.remove(m); m.geometry.dispose(); m.material.dispose(); } });
}

let ringTex = null;
function ringTexture() {
  if (ringTex) return ringTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 20, 64, 64, 63); gr.addColorStop(0, 'rgba(255,255,255,0.05)'); gr.addColorStop(0.85, 'rgba(255,255,255,0.35)'); gr.addColorStop(0.92, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 63, 0, Math.PI * 2); g.fill();
  ringTex = new THREE.CanvasTexture(c); return ringTex;
}
// Ground telegraph that fills over `time` seconds then calls onFire.
export function spawnTelegraph(x, z, radius, time, onFire, color = 0xff3050) {
  const y = G.world.heightAt(x, z) + 0.05;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), new THREE.MeshBasicMaterial({ map: ringTexture(), transparent: true, depthWrite: false, color, blending: THREE.AdditiveBlending }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 2;
  G.world.group.add(m);
  G.entities.push({ kind: 'fx', t: 0, update(dt) {
    this.t += dt; const k = Math.min(1, this.t / time); m.scale.setScalar(0.2 + 0.8 * k); m.material.opacity = 0.4 + 0.6 * Math.abs(Math.sin(this.t * 12)) * k;
    if (this.t >= time) { onFire(x, z, radius); return false; } return true;
  }, remove() { G.world.group.remove(m); m.geometry.dispose(); m.material.dispose(); } });
}

const glowTex = {};
export function spawnProjectile({ x, y, z, dx, dz, speed = 10, color = '#ff8040', size = 0.9, hostile = false, damage, life = 1.6, onHit }) {
  if (!glowTex[color]) glowTex[color] = new THREE.CanvasTexture(glowSprite(color));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTex[color], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(color).multiplyScalar(2.5) }));
  m.rotation.x = SPRITE_TILT; m.renderOrder = 9; G.world.group.add(m);
  const p = { kind: 'proj', x, y, z, dx, dz, t: 0, hostile };
  p.update = (dt) => {
    p.t += dt; p.x += dx * speed * dt; p.z += dz * speed * dt;
    m.position.set(p.x, p.y, p.z);
    if (Math.random() < 0.6) G.world.particles.spawn({ x: p.x, y: p.y, z: p.z, life: 0.3, size: 0.12, color, drag: 0.9 });
    if (p.t > life || G.world.blocked(p.x, p.z) && G.world.tile(p.x, p.z)?.t !== 'water' && G.world.tile(p.x, p.z)?.t !== 'void') { G.world.particles.burst('ember', p.x, p.y, p.z, 8, color); return false; }
    if (hostile) {
      const pl = G.player; if (Math.hypot(pl.pos.x - p.x, pl.pos.z - p.z) < 0.6) { pl.takeHit(damage, dx, dz); G.world.particles.burst('ember', p.x, p.y, p.z, 10, color); return false; }
    } else {
      for (const e of G.entities) if (e.kind === 'enemy' && e.alive && !e.dead && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < 0.8 + e.radius) { onHit(e, dx, dz); G.world.particles.burst('ember', p.x, p.y, p.z, 14, color); return false; }
    }
    return true;
  };
  p.remove = () => { G.world.group.remove(m); m.geometry.dispose(); m.material.dispose(); };
  G.entities.push(p);
  return p;
}

const iconTex = {};
export function spawnPickup(id, n, x, z) {
  const key = id;
  if (!iconTex[key]) {
    const img = new Image(); img.src = id === 'gold' ? iconURL('gold') : iconURL(ITEMS[id].icon, ITEMS[id].color);
    const t = new THREE.Texture(img); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
    img.onload = () => { t.needsUpdate = true; }; iconTex[key] = t;
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshLambertMaterial({ map: iconTex[key], alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0x332211 }));
  m.rotation.x = SPRITE_TILT; m.castShadow = true; G.world.group.add(m);
  const a = Math.random() * Math.PI * 2;
  const p = { kind: 'pickup', x, z, vx: Math.cos(a) * 2, vz: Math.sin(a) * 2, vy: 4, y: G.world.heightAt(x, z) + 0.5, t: 0 };
  p.update = (dt) => {
    p.t += dt; const pl = G.player; const gy = G.world.heightAt(p.x, p.z);
    if (p.t < 0.6) { p.vy -= 14 * dt; p.y = Math.max(gy + 0.35, p.y + p.vy * dt); const [nx, nz] = G.world.move(p.x, p.z, p.vx * dt, p.vz * dt, 0.1); p.x = nx; p.z = nz; }
    else {
      p.y = gy + 0.45 + Math.sin(p.t * 4) * 0.08;
      const d = Math.hypot(pl.pos.x - p.x, pl.pos.z - p.z);
      if (d < 2.8) { const k = Math.min(1, dt * (10 / Math.max(d, 0.3))); p.x += (pl.pos.x - p.x) * k; p.z += (pl.pos.z - p.z) * k; }
      if (d < 0.5) {
        if (id === 'gold') { G.save.gold += n; Audio.sfx('coin'); Events.emit('gold', n); }
        else { Inv.add(id, n); Audio.sfx('pickup'); Events.emit('gather', { item: id, n }); }
        return false;
      }
    }
    m.position.set(p.x, p.y, p.z);
    return p.t < 60;
  };
  p.remove = () => { G.world.group.remove(m); m.geometry.dispose(); m.material.dispose(); };
  G.entities.push(p);
}

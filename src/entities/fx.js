// Transient effect entities: ground telegraphs, projectiles, item pickups. Blows and Arts are in skillfx.js.
import * as THREE from 'three';
import { G, Events } from '../core/state.js';
import { itemIcon, fallbackItemIcon } from '../art/sprites.js';
import { SPRITE_TILT } from '../world/geo.js';
import { Inv } from '../systems/inventory.js';
import { Audio } from '../core/audio.js';
import { fxBolt, fxExplosion, palFrom } from './skillfx.js';

let ringTex = null;
function ringTexture() {
  if (ringTex) return ringTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 20, 64, 64, 63); gr.addColorStop(0, 'rgba(255,255,255,0.05)'); gr.addColorStop(0.85, 'rgba(255,255,255,0.35)'); gr.addColorStop(0.92, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 63, 0, Math.PI * 2); g.fill();
  ringTex = new THREE.CanvasTexture(c); return ringTex;
}
// Ground telegraph that fills over `time` seconds then calls onFire.
export function spawnTelegraph(x, z, radius, time, onFire, color = 0xff3050, owner = null) {
  const y = G.world.heightAt(x, z) + 0.05;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), new THREE.MeshBasicMaterial({ map: ringTexture(), transparent: true, depthWrite: false, color, blending: THREE.AdditiveBlending }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 2;
  G.world.group.add(m);
  G.entities.push({ kind: 'fx', t: 0, update(dt) {
    if (owner && !owner.targetable) return false;
    if (owner?.pinT > 0) return true;
    this.t += dt; const k = Math.min(1, this.t / time);
    // A stomp needs a visible safe edge from the first beat of the wind-up.
    m.scale.setScalar(owner?.cfg.attack === 'stomp' ? 1 : 0.2 + 0.8 * k);
    m.material.opacity = 0.4 + 0.6 * Math.abs(Math.sin(this.t * 12)) * k;
    if (this.t >= time) { onFire(x, z, radius); return false; } return true;
  }, remove() { G.world.group.remove(m); m.geometry.dispose(); m.material.dispose(); } });
}

// A shot in flight. `pal` is its colour ramp (a player's Art passes its own; otherwise one is made from `color`).
export function spawnProjectile({ x, y, z, dx, dz, speed = 10, color = '#ff8040', pal = palFrom(color), size = 0.9, hostile = false, damage, life = 1.6, onHit }) {
  const bolt = fxBolt(dx, dz, { pal, size });
  const p = { kind: 'proj', x, y, z, dx, dz, t: 0, hostile };
  const burst = (k = 1) => fxExplosion(p.x, p.y, p.z, { pal, size: size * k });
  p.update = (dt) => {
    p.t += dt; p.x += dx * speed * dt; p.z += dz * speed * dt;
    if (dt > 0) bolt.set(p.x, p.y, p.z, p.t);
    if (p.t > life || G.world.wall(p.x, p.z) && G.world.tile(p.x, p.z)?.t !== 'water' && G.world.tile(p.x, p.z)?.t !== 'void') { burst(0.6); return false; }
    if (hostile) {
      const pl = G.player; if (Math.hypot(pl.pos.x - p.x, pl.pos.z - p.z) < 0.6) { pl.takeHit(damage, dx, dz); burst(0.75); return false; }
      for (const n of G.entities) if (n.kind === 'npc' && n.cd && !n.down && n.visibleNow && (n.ally || n.plan?.follow) && n.takeHit && Math.hypot(n.pos.x - p.x, n.pos.z - p.z) < 0.6) { n.takeHit(damage, dx, dz); burst(0.75); return false; } // a companion in the fight (systems/team.js)
    } else {
      for (const e of G.entities) if (e.kind === 'enemy' && e.targetable && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < 0.8 + e.radius) { onHit(e, dx, dz); burst(1.1); return false; }
    }
    return true;
  };
  p.remove = () => bolt.remove();
  bolt.set(x, y, z, 0); G.entities.push(p);
  return p;
}

const iconTex = {};
export function itemTexture(id) {
  if (!iconTex[id]) {
    const img = new Image();
    const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace;
    img.onload = () => { t.needsUpdate = true; };
    img.addEventListener('error', () => { img.src = fallbackItemIcon(id); }, { once: true });
    img.src = itemIcon(id); iconTex[id] = t;
  }
  return iconTex[id];
}
export function spawnPickup(id, n, x, z) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshLambertMaterial({ map: itemTexture(id), alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0x332211 }));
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
        else if (!Inv.fits(id, n)) { if (!p.full) { p.full = true; Events.emit('toast', { text: 'Bag is full!', kind: 'warn' }); } m.position.set(p.x, p.y, p.z); return p.t < 60; } // it lies there until there is room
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

// Lio's spare lantern shares the outdoor light pool. Only Bram's lantern reveals secrets.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { CHAR_PPU, FRAME_W, FRAME_H } from '../art/characters.js';
import { PixelBuffer, spriteTexture } from '../art/pixel.js';
import { SPRITE_TILT } from '../world/geo.js';

// Hands in lio.png, in sheet pixels. Standing and the three strides, in each facing.
const GRIPS = [
  [[19, 85], [15, 75], [18, 76], [23, 76]],
  [[59, 81], [60, 79], [62, 79], [57, 78]],
  [[35, 83], [45, 79], [40, 79], [16, 71]],
  [[45, 83], [35, 79], [40, 79], [64, 71]],
];
const PX = 2 / CHAR_PPU;
const rest = new THREE.Vector3();

function makeLantern(npc) {
  const b = new PixelBuffer(13, 17);
  b.template([
    '....GGG....', '...Y...b...', '..G.....b..', '..g..G..b..',
    '...gYGGg...', '.gYGGggggb.', 'bggbbbbbbbb',
    '.gYooooogb.', '.gYYYWYYob.', '.gYYWWWYob.', '.gYYWWWYob.',
    '.gYoYYYogb.', '.bggooogbb.', 'gYGGggggggb', '.bbbrrrbbb.',
  ], { W: '#ffffeb', Y: '#ffe68b', o: '#ff9b36', G: '#f3bc62', g: '#b96835', b: '#66362a', r: '#372032' }, 1, 1);
  b.outline(0.3, '#261d30');
  const geo = new THREE.PlaneGeometry(b.w * PX, b.h * PX).translate(0, -7 * PX, 0); // pivot at the handle
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: spriteTexture(b.toCanvas()), alphaTest: 0.5 }));
  mesh.userData.actorPart = true; mesh.rotation.x = SPRITE_TILT; npc.group.add(mesh);

  const c = document.createElement('canvas'); c.width = c.height = 64;
  const ctx = c.getContext('2d'), g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, '#ffda88'); g.addColorStop(0.35, '#ffad5566'); g.addColorStop(1, '#ff9a4000');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.position.set(0, -9 * PX, 0.04); glow.scale.setScalar(1.05); mesh.add(glow);

  // World has already collected the fixed lamps by the time a companion joins you.
  const spot = { id: mesh.id, v: new THREE.Vector3(), color: 0xffb557, power: 0.13, reach: 4, decay: 1.6, on: () => npc.group.visible };
  const pool = G.world.lampSpots;
  pool?.push(spot);
  return { mesh, glow, pool, spot };
}

export function syncLantern(npc, on, ground = 0) {
  if (!on) return removeLantern(npc);
  const { mesh, glow, spot } = npc.lantern ||= makeLantern(npc);
  const row = npc.dirRow(), col = Math.round(npc.tex.offset.x * npc.cols);
  const [x, y] = GRIPS[row][col] || GRIPS[row][0];
  npc.mesh.updateMatrix();
  mesh.position.set((x - FRAME_W / 2) / CHAR_PPU, (FRAME_H - y) / CHAR_PPU, 0.025).applyMatrix4(npc.mesh.matrix);
  mesh.position.lerp(rest.set(row === 2 ? 0.5 : -0.5, 15.5 * PX, 0.04), ground);
  mesh.rotation.z = (1 - ground) * (col >= 1 && col <= 3 ? 0.19 * Math.sin(npc.animT * Math.PI / 2) : 0.04 * Math.sin(npc.breathT));
  glow.material.opacity = 0.54 + 0.045 * Math.sin(G.elapsed * 9);
  // Cast light back onto the sprite from just in front of its plane.
  glow.getWorldPosition(spot.v); spot.v.z += 0.45; spot.v.y += 0.18;
}

export function removeLantern(npc) {
  if (!npc.lantern) return;
  const { mesh, glow, pool, spot } = npc.lantern;
  const index = pool?.indexOf(spot);
  if (index >= 0) pool.splice(index, 1);
  mesh.removeFromParent(); mesh.geometry.dispose();
  for (const m of [mesh, glow]) { m.material.map.dispose(); m.material.dispose(); }
  npc.lantern = null;
}

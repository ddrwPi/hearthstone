// The worn bronze and its replacement share the same inset on the plinth.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { carvingMaterial, patchMaterial } from './geo.js';
import { loadParts } from './paintedParts.js';
import { contactShadow } from './relief.js';

let parts, stone, bronze, brass;

export async function preloadEmberKnight() {
  parts = await loadParts('ember-knight.glb', ['EmberKnight', 'Inscription']);
}

function plaque(restored) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 180;
  const c = canvas.getContext('2d');
  const finish = c.createLinearGradient(0, 0, 60, 180);
  const colors = restored ? ['#ffd274', '#ffe7a1', '#d39138'] : ['#644225', '#b78a51', '#755433'];
  colors.forEach((color, i) => finish.addColorStop(i / 2, color));
  c.fillStyle = finish;
  c.fillRect(0, 0, 512, 180);
  // The old plaque has been rubbed smooth in the middle. Garrick's new
  // brass has just one thumbprint, beside the dedication.
  if (restored) {
    c.strokeStyle = 'rgba(94, 55, 17, .23)';
    c.lineWidth = 1.5;
    for (let i = 1; i <= 7; i++) {
      c.beginPath();
      c.ellipse(455, 119 + i, i * 3.8, i * 4.9, -.52, 1.4, 7.1);
      c.stroke();
    }
  } else {
    const wear = c.createRadialGradient(268, 90, 8, 268, 90, 210);
    wear.addColorStop(0, 'rgba(255, 217, 139, .42)');
    wear.addColorStop(1, 'rgba(255, 217, 139, 0)');
    c.fillStyle = wear;
    c.fillRect(0, 0, 512, 180);
  }
  c.lineWidth = 6;
  c.strokeStyle = '#6c441b';
  c.strokeRect(6, 6, 500, 168);
  if (restored) {
    c.fillStyle = '#46280f';
    c.textAlign = 'center';
    c.font = 'bold 44px Georgia, serif';
    c.fillText('DAME ELSWYTH HOLLIS', 256, 82, 452);
    c.font = 'bold 32px Georgia, serif';
    c.fillText('WHO KEPT THE FIRE', 256, 132);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return patchMaterial(new THREE.MeshLambertMaterial({ map }));
}

export function addEmberKnight(group, ctx) {
  if (!parts) return false;
  stone ||= carvingMaterial();
  bronze ||= plaque(false);
  brass ||= plaque(true);
  const knight = new THREE.Mesh(parts.EmberKnight, stone);
  knight.name = 'EmberKnight';
  knight.castShadow = knight.receiveShadow = true;
  const inscription = new THREE.Mesh(parts.Inscription, bronze);
  inscription.name = 'Inscription';
  inscription.receiveShadow = true;
  group.add(knight, inscription, contactShadow(1.94, 1.56, .54));

  // The quest can finish in town while the monument is already on screen.
  const update = () => {
    inscription.material = G.save?.flags?.plaque_restored ? brass : bronze;
    const wet = G.save?.time?.weather === 'rain';
    stone.color.setRGB(wet ? 1.13 : 1.45, wet ? 1.49 : 1.82, wet ? 2.02 : 2.25);
  };
  update();
  ctx.anim(update);
  return true;
}

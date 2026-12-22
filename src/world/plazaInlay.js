// Flush stonework around the fountain. The brass points line up with the four streets.
import * as THREE from 'three';
import { patchMaterial } from './geo.js';

let material;
export function plazaInlay() {
  const positions = [], colors = [], up = [];
  const ink = 0x62504a, bronze = 0xaf7744, brass = 0xd69a50, light = 0xffdb8e;
  const slate = 0x576476, blue = 0x394e62, jade = 0x438080, stone = 0xc09572;
  const tau = Math.PI * 2;
  const polar = (a, r) => [Math.cos(a) * r, -Math.sin(a) * r];
  function triangle(a, b, c, tint, layer) {
    const color = new THREE.Color(tint);
    // Facets on opposite sides of a ray face the same way.
    if ((b[0] - a[0]) * (c[1] - a[1]) > (b[1] - a[1]) * (c[0] - a[0])) [b, c] = [c, b];
    for (const [x, z] of [a, b, c]) {
      positions.push(x, 0.004 + layer * 0.002, z);
      colors.push(color.r, color.g, color.b);
      up.push(0, 1, 0);
    }
  }
  function quad(a, b, c, d, color, layer) {
    triangle(a, b, c, color, layer);
    triangle(a, c, d, color, layer);
  }
  function course(r, width, palette, layer = 0, gap = 0) {
    const n = r < 6 ? 64 : 96;
    for (let i = 0; i < n; i++) {
      const a = tau * i / n + gap, b = tau * (i + 1) / n - gap;
      quad(polar(a, r), polar(b, r), polar(b, r + width), polar(a, r + width), palette[i % palette.length], layer);
    }
  }
  course(3.55, 0.52, [ink]);
  course(3.6, 0.42, [slate, blue, slate, jade], 1, 0.004);
  course(3.68, 0.055, [brass], 2);
  course(3.91, 0.05, [light], 2);
  course(4.19, 0.08, [bronze, stone]);
  course(7.14, 0.36, [ink]);
  course(7.18, 0.28, [slate, blue, slate, blue, slate, jade], 1, 0.003);
  course(7.26, 0.06, [brass], 2);
  course(7.62, 0.07, [bronze, stone]);
  for (let i = 0; i < 16; i++) {
    const a = i * tau / 16, minor = i % 2;
    const tip = minor ? 5.15 : i % 4 ? 6.28 : 6.91;
    const span = minor ? 0.055 : 0.115;
    const ray = (offset, width, left, right, layer) => {
      const base = polar(a, 3.99 + offset), end = polar(a, tip - offset * 2);
      triangle(base, polar(a + width, 4.48), end, left, layer);
      triangle(base, polar(a - width, 4.48), end, right, layer);
    };
    ray(0, span, ink, ink, 2);
    ray(0.09, span * 0.8, minor ? brass : light, bronze, 3);
    if (!minor) ray(0.22, span * 0.43, slate, blue, 4);
    const r = 7.31, size = minor ? 0.26 : 0.53;
    for (const [scale, tint, layer] of [[1, ink, 3], [0.8, brass, 4], [0.5, minor ? blue : jade, 5]]) {
      const w = size * scale;
      quad(polar(a, r + w), polar(a + w / r, r), polar(a, r - w), polar(a - w / r, r), tint, layer);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(up, 3));
  material ||= patchMaterial(new THREE.MeshLambertMaterial({ vertexColors: true }), { fade: false });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'PlazaCompass';
  mesh.receiveShadow = true;
  return mesh;
}

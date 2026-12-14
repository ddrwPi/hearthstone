// Lightweight CPU particle system rendered as soft additive points (dust motes, fireflies, chaos embers, hit sparks).
import * as THREE from 'three';

export class Particles {
  constructor(parent, cap = 2400) {
    this.cap = cap; this.n = 0;
    this.p = []; // particle structs
    const geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(cap * 3); this.col = new Float32Array(cap * 3); this.size = new Float32Array(cap); this.alpha = new Float32Array(cap);
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    this.geo = geo;
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: window.innerHeight * 0.9 } },
      vertexShader: `attribute vec3 aColor; attribute float aSize; attribute float aAlpha; uniform float uScale; varying vec3 vC; varying float vA;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aSize * uScale / -mv.z; gl_Position = projectionMatrix * mv; vC = aColor; vA = aAlpha; }`,
      fragmentShader: `varying vec3 vC; varying float vA;
        void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; float a = smoothstep(0.5, 0.05, d); gl_FragColor = vec4(vC * (1.2 + a), a * vA); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(geo, this.mat); this.points.frustumCulled = false; this.points.renderOrder = 5;
    parent.add(this.points);
  }
  spawn(o) {
    if (this.p.length >= this.cap) return;
    this.p.push({ x: o.x, y: o.y, z: o.z, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, life: o.life || 1, max: o.life || 1, size: o.size || 0.15, c: new THREE.Color(o.color || 0xffffff), g: o.gravity || 0, drag: o.drag ?? 0.98, twinkle: o.twinkle || 0, ph: Math.random() * 6.28, ambient: !!o.ambient, a: o.alpha ?? 1, wander: o.wander || 0 });
  }
  burst(kind, x, y, z, n = 12, color) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = Math.random();
      if (kind === 'hit') this.spawn({ x, y, z, vx: Math.cos(a) * (2 + s * 3), vy: 1 + Math.random() * 3, vz: Math.sin(a) * (2 + s * 3), life: 0.35, size: 0.12, color: color || 0xfff0c0, gravity: -9, drag: 0.9 });
      else if (kind === 'death') this.spawn({ x: x + (Math.random() - 0.5) * 0.8, y: y + Math.random(), z: z + (Math.random() - 0.5) * 0.8, vx: Math.cos(a) * s, vy: 1 + Math.random() * 2, vz: Math.sin(a) * s, life: 0.9 + Math.random() * 0.5, size: 0.22, color: color || 0xc060ff, drag: 0.95 });
      else if (kind === 'leaf') this.spawn({ x, y: y + 0.6, z, vx: Math.cos(a) * 2, vy: 2 + s * 2, vz: Math.sin(a) * 2, life: 0.7, size: 0.12, color: color || 0x90d060, gravity: -6 });
      else if (kind === 'heal') this.spawn({ x: x + Math.cos(a) * 0.6, y: y + Math.random() * 0.4, z: z + Math.sin(a) * 0.6, vy: 1.5 + s, life: 1.0, size: 0.16, color: color || 0x80ffb0, drag: 0.99 });
      else if (kind === 'level') this.spawn({ x: x + Math.cos(a) * 0.9 * s, y: y + Math.random() * 0.3, z: z + Math.sin(a) * 0.9 * s, vy: 2 + s * 2.5, life: 1.4, size: 0.2, color: color || 0x80e0ff, drag: 0.985 });
      else if (kind === 'splash') this.spawn({ x, y, z, vx: Math.cos(a) * s * 1.5, vy: 2 + s * 2, vz: Math.sin(a) * s * 1.5, life: 0.6, size: 0.1, color: 0xc0e8ff, gravity: -10 });
      else if (kind === 'ember') this.spawn({ x, y, z, vx: Math.cos(a) * s * 3, vy: s * 2, vz: Math.sin(a) * s * 3, life: 0.5, size: 0.18, color: color || 0xff8030, drag: 0.92 });
    }
  }
  update(dt, t) {
    const P = this.p; let w = 0;
    for (let i = 0; i < P.length; i++) {
      const q = P[i]; q.life -= dt; if (q.life <= 0) continue;
      q.vy += q.g * dt; q.vx *= q.drag; q.vy *= q.drag; q.vz *= q.drag;
      if (q.wander) { q.vx += Math.sin(t * 0.7 + q.ph) * q.wander * dt; q.vz += Math.cos(t * 0.6 + q.ph * 1.3) * q.wander * dt; q.vy += Math.sin(t * 0.9 + q.ph * 0.7) * q.wander * 0.5 * dt; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      P[w++] = q;
    }
    P.length = w;
    for (let i = 0; i < w; i++) {
      const q = P[i], k = q.life / q.max;
      this.pos[i * 3] = q.x; this.pos[i * 3 + 1] = q.y; this.pos[i * 3 + 2] = q.z;
      this.col[i * 3] = q.c.r; this.col[i * 3 + 1] = q.c.g; this.col[i * 3 + 2] = q.c.b;
      this.size[i] = q.size * (q.ambient ? 1 : 0.6 + k * 0.4);
      let a = q.a * Math.min(1, k * 3) * Math.min(1, (1 - k) * 8 + (q.ambient ? 0 : 1));
      if (q.twinkle) a *= 0.35 + 0.65 * Math.max(0, Math.sin(t * q.twinkle + q.ph));
      this.alpha[i] = a;
    }
    this.geo.setDrawRange(0, w);
    for (const k of ['position', 'aColor', 'aSize', 'aAlpha']) this.geo.attributes[k].needsUpdate = true;
    this.mat.uniforms.uScale.value = window.innerHeight * 0.9;
  }
  count(pred) { let c = 0; for (const q of this.p) if (pred(q)) c++; return c; }
}

// Skill-effect toolkit. Effects are real meshes in the diorama (arcs, tubes, domes, comets, ground discs)
// drawn with one shader: two scrolling samples of a noise texture are multiplied by a shape mask, the
// result is eroded away over the effect's life, and what survives is coloured through a three-step ramp
// (edge, body, white-hot core). The core is written brighter than 1 so the bloom pass picks it up.
// Alongside the meshes: sparks stretched along their velocity, and a small pool of lights so an effect
// lights the ground and the sprites near it.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { rng } from '../art/pixel.js';

// ---------------------------------------------------------------- textures
let noiseTex = null, whiteTex = null, flareTex = null, runeTex = null;

// 256 px, tiles in both directions. R: soft cloud. G: cells (blobby flakes). B: ridges (veins, cracks).
export function noiseTexture() {
  if (noiseTex) return noiseTex;
  const S = 256, data = new Uint8Array(S * S * 4);
  const lattice = (period, seed) => {
    const r = rng(seed), g = new Float32Array(period * period); for (let i = 0; i < g.length; i++) g[i] = r();
    return (u, v) => {
      const x = u * period, y = v * period, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), xa = x0 % period, xb = (x0 + 1) % period, ya = (y0 % period) * period, yb = ((y0 + 1) % period) * period;
      const a = g[ya + xa], b = g[ya + xb], c = g[yb + xa], d = g[yb + xb];
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    };
  };
  const fbm = (seed) => { const o = [4, 8, 16, 32].map((p, i) => lattice(p, seed + i * 17)); return (u, v) => o[0](u, v) * 0.5 + o[1](u, v) * 0.27 + o[2](u, v) * 0.15 + o[3](u, v) * 0.08; };
  const cloud = fbm(3), ridge = fbm(91);
  const C = 7, cr = rng(40), pts = []; for (let i = 0; i < C * C; i++) pts.push([cr(), cr()]);
  const cells = (u, v) => {
    const x = u * C, y = v * C, cx = Math.floor(x), cy = Math.floor(y); let best = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const p = pts[((cy + j + C) % C) * C + ((cx + i + C) % C)], dx = cx + i + p[0] - x, dy = cy + j + p[1] - y, d = dx * dx + dy * dy;
      if (d < best) best = d;
    }
    return 1 - Math.min(1, Math.sqrt(best) / 0.85);
  };
  const ch = [new Float32Array(S * S), new Float32Array(S * S), new Float32Array(S * S)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, i = y * S + x;
    ch[0][i] = cloud(u, v); ch[1][i] = cells(u, v) * (0.75 + 0.5 * cloud(v, u)); ch[2][i] = (1 - Math.abs(2 * ridge(u, v) - 1)) ** 3;
  }
  ch.forEach((a, k) => { // stretch each channel to the full range
    let lo = 9, hi = -9; for (const q of a) { if (q < lo) lo = q; if (q > hi) hi = q; }
    for (let i = 0; i < a.length; i++) data[i * 4 + k] = Math.round((a[i] - lo) / (hi - lo) * 255);
  });
  for (let i = 3; i < data.length; i += 4) data[i] = 255;
  noiseTex = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping; noiseTex.magFilter = noiseTex.minFilter = THREE.LinearFilter; noiseTex.needsUpdate = true;
  return noiseTex;
}
function white() {
  if (!whiteTex) { whiteTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat); whiteTex.needsUpdate = true; }
  return whiteTex;
}
function maskTexture(c) { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; }
// A hot point with thin rays: the flash of a blow landing.
export function flareTexture() {
  if (flareTex) return flareTex;
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'lighter'; g.translate(S / 2, S / 2);
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, S * 0.3); glow.addColorStop(0, 'rgba(255,255,255,1)'); glow.addColorStop(0.3, 'rgba(255,255,255,0.45)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = glow; g.fillRect(-S / 2, -S / 2, S, S);
  const ray = (ang, len, w) => {
    g.save(); g.rotate(ang); const gr = g.createLinearGradient(-len, 0, len, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-len, 0); g.lineTo(0, -w); g.lineTo(len, 0); g.lineTo(0, w); g.closePath(); g.fill(); g.restore();
  };
  ray(0, S * 0.5, 3.2); ray(Math.PI / 2, S * 0.36, 2.6); ray(Math.PI / 4, S * 0.22, 1.8); ray(-Math.PI / 4, S * 0.22, 1.8);
  return (flareTex = maskTexture(c));
}
// The ward's circle: rings, a band of marks, and two squares turned against each other round the hearth.
export function runeTexture() {
  if (runeTex) return runeTex;
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), R = S / 2, r = rng(12);
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.translate(R, R); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineCap = 'round'; g.shadowColor = '#fff'; g.shadowBlur = 7;
  const ring = (k, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, R * k, 0, Math.PI * 2); g.stroke(); };
  ring(0.95, 6); ring(0.86, 2); ring(0.66, 2.5); ring(0.33, 3.5); ring(0.27, 1.5);
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, k = i % 4 === 0 ? 0.865 : 0.905; g.lineWidth = i % 4 === 0 ? 3 : 1.5; g.beginPath(); g.moveTo(Math.cos(a) * R * k, Math.sin(a) * R * k); g.lineTo(Math.cos(a) * R * 0.945, Math.sin(a) * R * 0.945); g.stroke(); }
  for (let i = 0; i < 14; i++) { // marks in the band: a few strokes each, on a small grid
    g.save(); g.rotate(i / 14 * Math.PI * 2); g.translate(0, -R * 0.76); g.lineWidth = 2.6; const u = R * 0.035;
    for (let s = 0, n = 2 + Math.floor(r() * 3); s < n; s++) { g.beginPath(); g.moveTo((Math.floor(r() * 3) - 1) * u, (Math.floor(r() * 3) - 1) * u * 1.4); g.lineTo((Math.floor(r() * 3) - 1) * u, (Math.floor(r() * 3) - 1) * u * 1.4); g.stroke(); }
    g.restore();
  }
  for (const rot of [0, Math.PI / 4]) { g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 4; i++) { const a = rot + i / 4 * Math.PI * 2; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R * 0.64, Math.sin(a) * R * 0.64); } g.stroke(); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5, R * 0.022, 0, Math.PI * 2); g.fill(); }
  g.beginPath(); g.moveTo(0, -R * 0.2); g.bezierCurveTo(R * 0.16, -R * 0.02, R * 0.12, R * 0.16, 0, R * 0.17); g.bezierCurveTo(-R * 0.12, R * 0.16, -R * 0.16, -R * 0.02, 0, -R * 0.2); g.lineWidth = 3; g.stroke(); // the flame at the centre
  return (runeTex = maskTexture(c));
}

// ---------------------------------------------------------------- the effect shader
const VERT = /* glsl */`varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`;
const FRAG = /* glsl */`
  uniform sampler2D uNoise; uniform sampler2D uMap;
  uniform vec4 uChanA; uniform vec4 uChanB; uniform vec4 uTile; uniform vec4 uScroll; uniform float uTime;
  uniform vec3 uCore; uniform vec3 uMid; uniform vec3 uEdge;
  uniform float uGain; uniform float uHot; uniform float uAlpha; uniform float uOcclude; uniform float uErode; uniform float uSoft; uniform float uCoreAt; uniform float uBias; uniform float uNoiseAmt;
  uniform vec4 uFade; uniform float uPolar; uniform vec3 uSweep; uniform vec2 uTaper; uniform vec2 uProfile;
  uniform float uDistort; uniform float uFresnel; uniform float uFresnelPow; uniform float uFacing; uniform float uFlipU;
  uniform vec3 uComets; uniform vec4 uMapXf; uniform float uMapMode;
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main(){
    vec2 uv = vUv;
    if (uPolar > 0.5) { vec2 p = uv * 2.0 - 1.0; float r = length(p); if (r >= 1.0) discard; uv = vec2(atan(p.y, p.x) / 6.2831853 + 0.5, r); }
    if (uFlipU > 0.5) uv.x = 1.0 - uv.x;
    float na = dot(texture2D(uNoise, uv * uTile.xy + uScroll.xy * uTime), uChanA);
    float nb = dot(texture2D(uNoise, uv * uTile.zw + uScroll.zw * uTime), uChanB);
    float n = na * nb * 2.2;
    float u = uv.x, v = uv.y, m = 1.0;
    if (uTaper.x > 0.0) { // a crescent: the band narrows to nothing at both ends
      float w = mix(1.0, pow(max(sin(3.14159265 * u), 0.0), uTaper.y), uTaper.x), lo = 1.0 - w;
      m *= step(lo, v); v = clamp((v - lo) / max(w, 0.001), 0.0, 1.0);
    }
    v = clamp(v + (na - 0.5) * uDistort, 0.0, 1.0);
    if (uProfile.x > 2.5) m *= pow(1.0 - v, uProfile.y);                                        // bright at v = 0
    else if (uProfile.x > 1.5) m *= pow(clamp(1.0 - abs(v * 2.0 - 1.0), 0.0, 1.0), uProfile.y); // bright along the middle
    else if (uProfile.x > 0.5) m *= pow(v, uProfile.y);                                         // bright at v = 1
    if (uFade.x > 0.0) m *= smoothstep(0.0, uFade.x, u);
    if (uFade.y > 0.0) m *= smoothstep(0.0, uFade.y, 1.0 - u);
    if (uFade.z > 0.0) m *= smoothstep(0.0, uFade.z, v);
    if (uFade.w > 0.0) m *= smoothstep(0.0, uFade.w, 1.0 - v);
    if (uSweep.z > 0.5) m *= smoothstep(uSweep.x - uSweep.y, uSweep.x, u) * (1.0 - smoothstep(uSweep.x - 0.03, uSweep.x, u));
    if (uComets.x > 0.0) m *= pow(fract(u * uComets.x - uComets.y), uComets.z);
    float nv = abs(dot(normalize(vN), normalize(vV)));
    if (uFresnel > 0.0) m *= mix(1.0, pow(1.0 - nv, uFresnelPow), uFresnel);
    if (uFacing > 0.0) m *= pow(nv, uFacing);
    if (uMapMode > 0.5) { vec4 t = texture2D(uMap, vUv * uMapXf.zw + uMapXf.xy); m *= uMapMode > 1.5 ? t.a : t.r; }
    float e = m * (uBias + n * uNoiseAmt);
    float body = smoothstep(uErode, uErode + uSoft, e);
    float core = smoothstep(uErode + uCoreAt, uErode + uCoreAt + uSoft * 0.6 + 0.02, e);
    vec3 col = mix(uEdge, uMid, smoothstep(uErode, uErode + uCoreAt * 0.6 + 0.001, e));
    col = mix(col, uCore * uHot, core);
    float a = body * uAlpha;
    gl_FragColor = vec4(col * uGain * a, a * uOcclude); // premultiplied: uOcclude 0 adds light, 1 covers what is behind
  }`;

export const CH = { cloud: [1, 0, 0, 0], cells: [0, 1, 0, 0], ridge: [0, 0, 1, 0] };
const DEF = {
  chanA: CH.cloud, chanB: CH.cells, tile: [1, 1, 2, 2], scroll: [0, 0, 0, 0], time: 0,
  core: 0xffffff, mid: 0x80d0ff, edge: 0x2040ff,
  gain: 1.2, hot: 1.5, alpha: 1, occlude: 0.4, erode: 0, soft: 0.14, coreAt: 0.5, bias: 0.35, noiseAmt: 1,
  fade: [0, 0, 0, 0], polar: 0, sweep: [0, 0, 0], taper: [0, 1], profile: [0, 1],
  distort: 0, fresnel: 0, fresnelPow: 2, facing: 0, flipU: 0, comets: [0, 0, 1], mapXf: [0, 0, 1, 1], mapMode: 0,
};
const COLORS = new Set(['core', 'mid', 'edge']);
const uni = (k) => 'u' + k[0].toUpperCase() + k.slice(1);
function vec(a) { return a.length === 2 ? new THREE.Vector2(...a) : a.length === 3 ? new THREE.Vector3(...a) : new THREE.Vector4(...a); }
// Options are the names in DEF, plus `pal` ({ core, mid, edge }) and `map` (a texture for mapMode).
export function fxMaterial(o = {}) {
  const p = { ...DEF, ...(o.pal || {}), ...o }, uniforms = { uNoise: { value: noiseTexture() }, uMap: { value: o.map || white() } };
  for (const k of Object.keys(DEF)) uniforms[uni(k)] = { value: COLORS.has(k) ? new THREE.Color(p[k]) : Array.isArray(p[k]) ? vec(p[k]) : p[k] };
  return new THREE.ShaderMaterial({
    uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
  });
}
// A mesh carrying the effect shader. `m.u` is its uniforms.
export function fxMesh(geometry, opts, parent = G.world.group) {
  const m = new THREE.Mesh(geometry, fxMaterial(opts)); m.renderOrder = 9; m.frustumCulled = false; m.u = m.material.uniforms; parent.add(m); return m;
}
// Run an effect for `dur` seconds as an entity: tick(k 0..1, seconds, dt) each frame, then its meshes are taken away.
// It stops with the rest of the game during hit-stop, which is what makes a blow feel like it bit.
export function fxRun(dur, meshes, tick, done) {
  const e = {
    kind: 'fx', t: 0,
    update(dt) { this.t += dt; tick(Math.min(1, this.t / dur), this.t, dt); return this.t < dur; },
    remove() { for (const m of meshes) { m.parent?.remove(m); m.material.dispose(); } done?.(); },
  };
  tick(0, 0, 0); G.entities.push(e); return e;
}

// ---------------------------------------------------------------- shapes (shared, never disposed by an effect)
const geos = {};
export function geo(key, make) { return geos[key] || (geos[key] = make()); }
export const quadGeo = () => geo('quad', () => new THREE.PlaneGeometry(1, 1));
// A flat band of a circle lying on the ground plane, centred on +X. u runs along the arc, v from the inner edge out.
export function arcGeo(r0, r1, span, seg = 48) {
  return geo(`arc:${r0.toFixed(2)}:${r1.toFixed(2)}:${span.toFixed(2)}`, () => {
    const pos = [], uv = [], nor = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const a = -span / 2 + span * i / seg, c = Math.cos(a), s = Math.sin(a);
      pos.push(c * r0, 0, s * r0, c * r1, 0, s * r1); uv.push(i / seg, 0, i / seg, 1); nor.push(0, 1, 0, 0, 1, 0);
      if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    return g;
  });
}
// A flat strip from the origin to +X, one unit long and one wide. u runs along it, v across.
export const stripGeo = () => geo('strip', () => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); g.translate(0.5, 0, 0); return g; });
// An open tube standing on the ground: u goes round it, v up it.
export const tubeGeo = (rBottom, rTop, h, seg = 32) => geo(`tube:${rBottom}:${rTop}:${h}`, () => { const g = new THREE.CylinderGeometry(rTop, rBottom, h, seg, 1, true); g.translate(0, h / 2, 0); return g; });
export const domeGeo = () => geo('dome', () => new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2));
export const ballGeo = () => geo('ball', () => new THREE.SphereGeometry(1, 22, 14));
// A teardrop flying toward +X: round at the head, drawn out to a point behind. u goes round it, v from head to tail.
export const cometGeo = () => geo('comet', () => {
  const pts = []; for (let i = 0; i <= 18; i++) { const s = i / 18; pts.push(new THREE.Vector2(Math.sin(Math.PI * s ** 0.55) ** 0.9, -s)); }
  const g = new THREE.LatheGeometry(pts, 16); g.rotateZ(-Math.PI / 2); g.translate(0.22, 0, 0); return g;
});

// ---------------------------------------------------------------- sparks
// Each spark is a quad drawn from where it is back along where it came from, so a fast one is a streak.
class Sparks {
  constructor(parent, cap = 500) {
    this.cap = cap; this.p = [];
    const base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry();
    g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv);
    const add = (name, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * n), n).setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a.array; };
    this.pos = add('iPos', 3); this.vel = add('iVel', 3); this.col = add('iCol', 3); this.wa = add('iWA', 2);
    g.instanceCount = 1; this.geo = g;
    this.mat = new THREE.ShaderMaterial({
      vertexShader: /* glsl */`attribute vec3 iPos; attribute vec3 iVel; attribute vec3 iCol; attribute vec2 iWA; varying vec3 vC; varying float vA; varying vec2 vUv;
        void main(){
          vec4 c = modelViewMatrix * vec4(iPos, 1.0); vec3 d = (modelViewMatrix * vec4(iVel, 0.0)).xyz;
          float len = length(d.xy); vec2 dir = len > 0.0001 ? d.xy / len : vec2(1.0, 0.0);
          c.xy += dir * (position.x - 0.5) * max(len, iWA.x) + vec2(-dir.y, dir.x) * position.y * iWA.x;
          gl_Position = projectionMatrix * c; vUv = uv; vC = iCol; vA = iWA.y;
        }`,
      fragmentShader: /* glsl */`varying vec3 vC; varying float vA; varying vec2 vUv;
        void main(){ float y = abs(vUv.y - 0.5) * 2.0; float a = (1.0 - y * y) * smoothstep(0.0, 0.75, vUv.x) * smoothstep(1.0, 0.88, vUv.x); a *= a; gl_FragColor = vec4(vC * (1.0 + 3.0 * a) * a * vA, 0.0); }`,
      transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 10; parent.add(this.mesh);
  }
  spawn(o) {
    if (this.p.length >= this.cap) return;
    this.p.push({ x: o.x, y: o.y, z: o.z, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, life: o.life || 0.3, max: o.life || 0.3, w: o.width || 0.06, c: new THREE.Color(o.color ?? 0xffffff), g: o.gravity || 0, drag: o.drag ?? 0.92, stretch: o.stretch ?? 0.06, a: o.alpha ?? 1 });
  }
  // n sparks thrown from a point: round `dir` (a unit vector) within `spread` radians, or every way when there is no dir.
  burst(x, y, z, { n = 10, dir = null, spread = 0.8, speed = [5, 12], life = [0.18, 0.36], color = 0xffffff, width = 0.06, gravity = -14, drag = 0.9, stretch = 0.06, up = 0.35 } = {}) {
    const base = dir ? Math.atan2(dir[1], dir[0]) : 0;
    for (let i = 0; i < n; i++) {
      const a = dir ? base + (Math.random() - 0.5) * 2 * spread : Math.random() * Math.PI * 2, s = speed[0] + Math.random() * (speed[1] - speed[0]), l = life[0] + Math.random() * (life[1] - life[0]);
      this.spawn({ x, y, z, vx: Math.cos(a) * s, vy: (Math.random() * 1.4 - 0.3) * s * up, vz: Math.sin(a) * s, life: l, color: Array.isArray(color) ? color[i % color.length] : color, width: width * (0.7 + Math.random() * 0.6), gravity, drag, stretch });
    }
  }
  update(dt) {
    const P = this.p; let w = 0;
    const damp = (d) => Math.pow(d, dt * 60);
    for (let i = 0; i < P.length; i++) {
      const q = P[i]; q.life -= dt; if (q.life <= 0) continue;
      const d = damp(q.drag); q.vy += q.g * dt; q.vx *= d; q.vy *= d; q.vz *= d;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; P[w++] = q;
    }
    P.length = w;
    for (let i = 0; i < w; i++) {
      const q = P[i], k = q.life / q.max, j = i * 3;
      this.pos[j] = q.x; this.pos[j + 1] = q.y; this.pos[j + 2] = q.z;
      this.vel[j] = q.vx * q.stretch; this.vel[j + 1] = q.vy * q.stretch; this.vel[j + 2] = q.vz * q.stretch;
      this.col[j] = q.c.r; this.col[j + 1] = q.c.g; this.col[j + 2] = q.c.b;
      this.wa[i * 2] = q.w * (0.5 + 0.5 * k); this.wa[i * 2 + 1] = q.a * Math.min(1, k * 2.5);
    }
    if (!w) this.wa[1] = 0; // one unseen spark is always drawn, so the program is ready before the first blow
    this.geo.instanceCount = Math.max(1, w);
    for (const k of ['iPos', 'iVel', 'iCol', 'iWA']) this.geo.attributes[k].needsUpdate = true;
  }
}

// ---------------------------------------------------------------- lights
// A fixed pool, so the number of lights in the scene never changes while you play (a change would rebuild every
// lit material). An effect borrows one; when all are out, the one closest to dark is taken over.
class Lights {
  constructor(parent, n = 2) { this.pool = []; for (let i = 0; i < n; i++) { const l = new THREE.PointLight(0xffffff, 0, 9, 1.5); parent.add(l); this.pool.push({ l, t: 1, dur: 1, peak: 0 }); } }
  // A light that flares and dies over `dur` seconds. The handle moves it and holds it lit (call hold each frame);
  // both do nothing once another effect has taken the light over.
  flash(x, y, z, color, peak = 10, dur = 0.3, reach = 9) {
    let best = this.pool[0]; for (const r of this.pool) if (r.peak * (1 - r.t / r.dur) ** 2 < best.peak * (1 - best.t / best.dur) ** 2) best = r;
    best.l.position.set(x, y, z); best.l.color.set(color); best.l.distance = reach; best.t = 0; best.dur = dur; best.peak = peak; best.id = (best.id || 0) + 1;
    const id = best.id;
    return { hold(px, py, pz, power) { if (best.id !== id) return; best.l.position.set(px, py, pz); best.t = 0; if (power != null) best.peak = power; } };
  }
  update(dt) { for (const r of this.pool) { r.t = Math.min(r.dur, r.t + dt); const k = 1 - r.t / r.dur; r.l.intensity = r.peak * k * k; } }
}

// One per world: the sparks, the lights, and a speck that keeps the effect shader compiled.
export class Vfx {
  constructor(parent) {
    this.sparks = new Sparks(parent); this.lights = new Lights(parent);
    this.warm = new THREE.Mesh(quadGeo(), fxMaterial({ alpha: 0 })); this.warm.scale.setScalar(0.001); this.warm.frustumCulled = false; parent.add(this.warm);
  }
  update(dt) { this.sparks.update(dt); this.lights.update(dt); }
}

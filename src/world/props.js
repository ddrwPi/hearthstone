// 3D props for the diorama: lamps, stalls, fountain, crystals, rift gates, god-rays...
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { G } from '../core/state.js';
import { Time } from '../systems/time.js';
import { GeoBuilder, surfaceMat, patchMaterial, SHARED, SPRITE_PPU, SPRITE_TILT } from './geo.js';
import { tex } from '../art/textures.js';
import { PixelBuffer, spriteTexture } from '../art/pixel.js';
import { drawnFlora } from '../art/sprites.js';
import { RELIEF, reliefProp, reliefSize, flatProp, contactShadow } from './relief.js';
import { flowerMesh } from './flowers.js';
import { addStall, addCart } from './stalls.js';
import { addWestPlazaProp } from './westPlaza.js';
import { addWildernessProp } from './wilderness.js';
import { addMill } from './mill.js';
import { addEmberKnight } from './emberKnight.js';
import { addRiftGate } from './riftGate.js';
import { plazaInlay } from './plazaInlay.js';
import { addFountain } from './fountain.js';
import { buildHomestead } from './buildings.js';
import { drawValley } from '../ui/mapdraw.js';
import { buildCharacterSheet, FRAME_W, FRAME_H, POSED_COLS as COLS, ROWS, CHAR_PPU } from '../art/characters.js';

// An upright drawn sprite (public/sprites/flora, see tools/process_flora.py) standing at the prop's origin.
function spriteProp(canvas, { y = 0, z = 0 } = {}) {
  const t = spriteTexture(canvas), ppu = canvas.ppu || SPRITE_PPU, w = canvas.width / ppu, h = canvas.height / ppu;
  const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, patchMaterial(new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide }), { card: true }));
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  m.position.set(0, y, z); m.rotation.x = SPRITE_TILT; m.castShadow = true;
  return m;
}

// A drawn piece standing on open ground (WORLD_PLAN.md §8): folded over its real front and top where RELIEF says
// how, else a card, and either way with the soft shadow under it, so outside of plants and people nothing stands
// as a bare card. Returns the mesh that carries the picture.
function standProp(g, art, name, { y = 0, z = 0, shade = 0.4 } = {}) {
  const fold = RELIEF[name], ppu = art.ppu || SPRITE_PPU, W = art.width / ppu;
  const sp = fold ? reliefProp(art, fold, { y, fade: true }) : spriteProp(art, { y, z }); if (fold) sp.position.z = z;
  g.add(sp);
  const sh = fold ? (() => { const size = reliefSize(art, fold); return contactShadow(size.W * (1 - (fold.inset || 0) * 2) + 0.3, size.depth + 0.35, 0.5); })() : contactShadow(W * 0.9 + 0.2, Math.min(0.7, W * 0.4) + 0.2, shade);
  sh.position.y += y; sh.position.z = z; g.add(sh);
  return sp;
}

// Falling water: a thin ribbon whose streaky texture scrolls downward. One shared canvas; each ribbon clones the
// texture so it can have its own repeat and offset.
let streamCanvas = null;
function streamRibbon(len, width = 0.055) {
  if (!streamCanvas) {
    streamCanvas = document.createElement('canvas'); streamCanvas.width = 4; streamCanvas.height = 32; const g = streamCanvas.getContext('2d'), id = g.createImageData(4, 32);
    const body = [150, 205, 255], glint = [236, 248, 255];
    for (let y = 0; y < 32; y++) for (let x = 0; x < 4; x++) {
      const k = (y * 7 + x * 13) % 32, bright = k < 9, gap = (y + x * 5) % 16 === 3, edge = x === 0 || x === 3, c = bright ? glint : body;
      id.data.set([c[0], c[1], c[2], gap ? 60 : edge ? (bright ? 150 : 90) : bright ? 240 : 185], (y * 4 + x) * 4);
    }
    g.putImageData(id, 0, 0);
  }
  const t = new THREE.CanvasTexture(streamCanvas); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, len * 1.6); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(width, len), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, emissive: 0x2f6488, emissiveIntensity: 0.7 }));
}

// One brick of paving sett, repeated around a ring (see the fountain). `alt` offsets the tone for the second course.
const settMats = {};
function settMaterial(alt) {
  if (settMats[alt]) return settMats[alt];
  const c = document.createElement('canvas'); c.width = 16; c.height = 8; const g = c.getContext('2d'), id = g.createImageData(16, 8), base = alt ? [158, 146, 128] : [176, 162, 140];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) {
    const joint = x === 0 || y === 0, d = joint ? 0 : (x === 1 || y === 1 ? 24 : x === 15 || y === 7 ? -20 : ((x * 7 + y * 13) % 11 === 0 ? -10 : 0));
    id.data.set(joint ? [56, 50, 44, 255] : [base[0] + d, base[1] + d, base[2] + d, 255], (y * 16 + x) * 4);
  }
  g.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return (settMats[alt] = new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
}

function gbMeshes(gb, group, opts) { gb.build((k) => surfaceMat(k, opts), {}).forEach((m) => group.add(m)); }
function scaleUV(geo, su, sv) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; }
function lit(key, extra = {}) { const m = new THREE.MeshLambertMaterial({ map: tex(key), ...extra }); return m; }

// The mill wheel sits a little across the stream. Its scoops dip into the water and rise on the left.
function waterwheel(g, p, ctx) {
  const hub = 1.62, wheel = new THREE.Group();
  g.rotation.y = 0.24; wheel.position.y = hub; g.add(wheel);
  // Batch the fixed trestles and the moving parts separately, one mesh per texture in each.
  const frame = { stone: [], wood: [], metal: [] }, rotor = { wood: [], metal: [] };
  const add = (parts, geo, shade = 1) => {
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(shade), 3));
    parts.push(geo);
  };
  const plank = (w, h, d) => scaleUV(new THREE.BoxGeometry(w, h, d), w, h);
  const axle = (radius, depth, z) => new THREE.CylinderGeometry(radius, radius, depth, 12).rotateX(Math.PI / 2).translate(0, 0, z);
  for (const z of [-0.79, 0.79]) {
    add(frame.stone, plank(1.64, 0.5, 0.56).translate(0, -0.02, z), 0.72);
    add(frame.wood, plank(1.76, 0.2, 0.36).translate(0, 0.31, z), 0.65);
    for (const side of [-1, 1]) {
      add(frame.wood, plank(1.3, 0.18, 0.22).rotateZ(side * 1.13).translate(-side * 0.37, 0.9, z), 0.8);
    }
    add(frame.wood, plank(0.69, 0.21, 0.32).translate(0, hub - 0.23, z));
    add(frame.metal, plank(0.47, 0.34, 0.28).translate(0, hub, z), 0.55);
  }
  // The drive runs behind the paddles into the mill wall on the west bank.
  add(frame.wood, plank(3.9, 0.32, 0.4).translate(-1.9, hub, -0.88), 0.85);
  for (const x of [-3.4, -2.25]) {
    add(frame.stone, plank(0.56, 0.65, 0.64).translate(x, 0.22, -0.88), 0.78);
    add(frame.wood, plank(0.25, 1.35, 0.34).translate(x, 1.14, -0.88));
    add(frame.metal, plank(0.16, 0.37, 0.44).translate(x, hub, -0.88), 0.6);
  }
  add(rotor.wood, axle(0.33, 1.06, 0));
  add(rotor.metal, axle(0.15, 2.04, 0), 0.6);
  add(rotor.metal, axle(0.11, 0.07, 1.04), 2.5);
  const step = Math.PI / 8;
  for (let i = 0; i < 16; i++) {
    const a = step * i, joint = a + step / 2;
    // Each paddle spans both rims. Lighter end boards mark the outer edge against the dark water.
    add(rotor.wood, plank(0.48, 0.1, 0.88).translate(1.56, 0, 0).rotateZ(joint), i % 2 ? 0.9 : 1.1);
    add(rotor.wood, plank(0.09, 0.14, 1.08).translate(1.76, 0, 0).rotateZ(joint), 1.6);
    for (const z of [-0.44, 0.44]) {
      add(rotor.wood, plank(0.57, 0.23, 0.14).translate(0, 1.43, z).rotateZ(a), 1.35);
      if (i % 2 === 0) add(rotor.wood, plank(1.26, 0.16, 0.13).translate(0.8, 0, z * 0.8).rotateZ(a));
    }
    add(rotor.metal, plank(0.1, 0.24, 0.05).translate(1.43, 0, 0.52).rotateZ(joint), 0.5);
    add(rotor.metal, plank(0.07, 0.07, 0.06).translate(1.43, 0, 0.55).rotateZ(joint), 2.4);
  }
  for (const [parent, batches] of [[g, frame], [wheel, rotor]]) for (const [key, parts] of Object.entries(batches)) {
    const mesh = new THREE.Mesh(mergeGeometries(parts), surfaceMat(key));
    mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh);
  }
  // Driftwood wedged against the downstream trestle disappears as the wheel starts.
  const logs = new THREE.Group(); g.add(logs);
  for (const [x, y, z, angle] of [[-0.8, 0.17, 1.18, 0.12], [-0.45, 0.41, 1.35, -0.47]]) {
    const log = new THREE.Mesh(scaleUV(new THREE.CylinderGeometry(0.16, 0.21, 2.3, 8), 1, 2.3), lit('barrel'));
    log.rotation.set(0, angle, Math.PI / 2);
    log.position.set(x, y, z); log.castShadow = true; logs.add(log);
  }
  const splash = ctx.emitter({ kind: 'spray', x: p.x - 0.7, y: g.position.y, z: p.z + 0.42, rate: 0 });
  let last = G.elapsed;
  ctx.anim((t) => {
    const on = p.turning?.(G.save);
    logs.visible = !on;
    if (on) wheel.rotation.z -= Math.min(0.1, t - last) * 0.52;
    splash.rate = on ? 8 : 0; last = t;
  });
}

// Frost for the cold spots (Chapter 2): white at the heart, thinning to nothing in a ragged edge, with fern-like
// crystals scattered through it. Drawn once and shared.
let FROST = null;
function frostTex() {
  if (FROST) return FROST;
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d');
  const g = x.createRadialGradient(n / 2, n / 2, 4, n / 2, n / 2, n / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.45, 'rgba(240,248,255,0.4)'); g.addColorStop(0.8, 'rgba(230,242,255,0.12)'); g.addColorStop(1, 'rgba(230,242,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, n, n);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = 0.8;
  for (let i = 0; i < 70; i++) { // crystals: a short stroke with two barbs, thicker toward the middle
    const a = rnd() * 6.28, d = Math.sqrt(rnd()) * n * 0.44, cx0 = n / 2 + Math.cos(a) * d, cy0 = n / 2 + Math.sin(a) * d, L = 3 + rnd() * 6, b = rnd() * 6.28;
    x.globalAlpha = 1 - d / (n * 0.5); x.beginPath(); x.moveTo(cx0, cy0); x.lineTo(cx0 + Math.cos(b) * L, cy0 + Math.sin(b) * L);
    for (const s2 of [-0.7, 0.7]) { const m = 0.5; x.moveTo(cx0 + Math.cos(b) * L * m, cy0 + Math.sin(b) * L * m); x.lineTo(cx0 + Math.cos(b) * L * m + Math.cos(b + s2) * L * 0.4, cy0 + Math.sin(b) * L * m + Math.sin(b + s2) * L * 0.4); }
    x.stroke();
  }
  x.globalAlpha = 1;
  FROST = new THREE.CanvasTexture(c); FROST.colorSpace = THREE.SRGBColorSpace; return FROST;
}

let lanternMat = null;
export function getLanternMat() {
  if (!lanternMat) {
    // The same pattern masks the light, so the frame stays dark around the amber glass.
    const glass = new PixelBuffer(8, 10);
    glass.template([
      'mmmmmmmm', 'mbbaabbm', 'mbaaaabm', 'maaggaam', 'magwwgam',
      'magwwgam', 'maggggam', 'mbaaaabm', 'mbbaabbm', 'mmmmmmmm',
    ], { m: '#36252b', b: '#b65c33', a: '#ffab52', g: '#ffe49a', w: '#fffad4' });
    const pane = spriteTexture(glass.toCanvas());
    // Fade the glass and cap along with the post when the player walks behind them.
    lanternMat = patchMaterial(new THREE.MeshLambertMaterial({ map: pane, emissiveMap: pane, emissive: 0xffdf9e, emissiveIntensity: 0.4 }));
  }
  return lanternMat;
}

const swirlMats = [];
export function swirlMaterial(a, b, gain = 1.8) {
  const m = new THREE.ShaderMaterial({
    uniforms: { uTime: SHARED.uTime, uColA: { value: new THREE.Color(a) }, uColB: { value: new THREE.Color(b) }, uGain: { value: gain } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float uTime, uGain; uniform vec3 uColA, uColB; varying vec2 vUv;
      void main(){ vec2 p = vUv * 2.0 - 1.0; float r = length(p); if (r > 1.0) discard;
        float a = atan(p.y, p.x); float s = sin(a * 3.0 + r * 11.0 - uTime * 3.2) * 0.5 + 0.5;
        float core = smoothstep(1.0, 0.0, r); vec3 col = mix(uColA, uColB, s) * (0.6 + core * 2.2);
        gl_FragColor = vec4(col * uGain, smoothstep(1.0, 0.82, r) * (0.55 + 0.45 * s)); }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });
  swirlMats.push(m); return m;
}

let shaftTex = null;
function shaftTexture() {
  if (shaftTex) return shaftTex;
  const c = document.createElement('canvas'); c.width = 32; c.height = 128; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(0.25, 'rgba(255,236,190,0.9)'); gr.addColorStop(1, 'rgba(255,230,180,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 32, 128);
  const id = g.getImageData(0, 0, 32, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 32; x++) { const k = Math.sin((x / 31) * Math.PI); id.data[(y * 32 + x) * 4 + 3] *= k * k; }
  g.putImageData(id, 0, 0);
  shaftTex = new THREE.CanvasTexture(c); return shaftTex;
}

// A cottage and an east arrow can be read from the crossroads without opening a dialogue.
function homeSign(g, gb) {
  gb.box('stone', -0.16, 0, -0.16, 0.16, 0.28, 0.16, 2);
  gb.box('wood', -0.085, 0.24, -0.085, 0.085, 2.28, 0.085, 1);
  gb.box('wood', -0.87, 1, 0, 0.87, 2.06, 0.17, 1);
  gb.box('wood', -0.95, 2.06, -0.06, 0.95, 2.17, 0.23, 1);
  gbMeshes(gb, g);
  const icon = new PixelBuffer(32, 18), ivory = '#ffe5a0', green = '#184743';
  icon.fill('#c69048'); icon.rect(1, 1, 30, 16, green);
  icon.rect(6, 8, 10, 6, ivory); icon.rect(10, 10, 3, 4, green);
  icon.rect(14, 4, 2, 5, ivory);
  for (let i = 0; i < 6; i++) icon.rect(10 - i, 3 + i, 2 + 2 * i, 1, ivory);
  icon.rect(19, 8, 8, 2, ivory);
  for (let i = 0; i < 5; i++) icon.rect(23 + i, 4 + i, 1, 10 - 2 * i, ivory);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.94),
    patchMaterial(new THREE.MeshLambertMaterial({ map: spriteTexture(icon.toCanvas()) })));
  panel.position.set(0, 1.53, 0.175); g.add(panel);
}

export function buildProp(p, y, ctx) {
  const g = new THREE.Group(); g.position.set(p.x, y, p.z);
  if (ctx?.homeInterior?.addProp(g, p, ctx)) return g;
  if (p.plazaModel && addWestPlazaProp(g, p, ctx, getLanternMat())) return g;
  if ((p.wildModel === 'ValeMill' || p.kind === 'waterwheel') && addMill(g, p, ctx)) return g;
  if (p.wildModel && addWildernessProp(g, p.wildModel, ctx)) return g;
  const gb = new GeoBuilder();
  switch (p.kind) {
    case 'homesteadView': {
      // A little perspective beyond the bend. Only the yard map owns a working door.
      const cottage = buildHomestead({ x: -2.5, z: -2, w: 5, d: 4, ridge: 'x' }, G.save?.home?.level ?? 0);
      cottage.scale.setScalar(.82);
      g.add(cottage);
      break;
    }
    case 'lamp': {
      gb.box('stone', -0.2, 0, -0.2, 0.2, 0.25, 0.2, 2);
      gb.box('metal', -0.06, 0.25, -0.06, 0.06, 2.3, 0.06, 1);
      gb.box('metal', -0.22, 2.3, -0.22, 0.22, 2.38, 0.22, 1);
      gbMeshes(gb, g);
      const lan = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.36, 0.3), getLanternMat()); lan.position.y = 2.15; g.add(lan);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.24, 4), patchMaterial(lit('metal'))); cap.position.y = 2.5; cap.rotation.y = Math.PI / 4; cap.castShadow = true; g.add(cap);
      // Keep the source inside the glass so it lights the street without overexposing its own front face.
      const light = new THREE.PointLight(0xffb060, 0, 10, 1.6); light.position.copy(lan.position); g.add(light);
      ctx.lamp(light);
      break;
    }
    case 'barrel': {
      const m = new THREE.Mesh(scaleUV(new THREE.CylinderGeometry(0.3, 0.3, 0.82, 12), 2, 0.82), lit('barrel')); m.position.y = 0.41; m.castShadow = true; m.receiveShadow = true; g.add(m);
      const top = new THREE.Mesh(new THREE.CircleGeometry(0.29, 12), lit('wood')); top.rotation.x = -Math.PI / 2; top.position.y = 0.83; g.add(top);
      break;
    }
    case 'crate': { gb.box('crate', -0.36, 0, -0.36, 0.36, 0.72, 0.36, 0.72); gbMeshes(gb, g); g.rotation.y = (p.x * 13 % 1) * 0.4; break; }
    case 'stall': {
      if (addStall(g, p.cloth, getLanternMat())) return g;
      // Keep the small procedural booth available if the model failed to load.
      for (const [sx, sz] of [[-1.1, -0.5], [1.1, -0.5], [-1.1, 0.5], [1.1, 0.5]]) gb.box('wood', sx - 0.06, 0, sz - 0.06, sx + 0.06, sz < 0 ? 2.4 : 2.0, sz + 0.06, 1);
      gb.box('wood', -1.15, 0, -0.1, 1.15, 0.9, 0.55, 1);
      gbMeshes(gb, g);
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.5), new THREE.MeshLambertMaterial({ map: tex(p.cloth || 'cloth_red'), side: THREE.DoubleSide, alphaTest: 0.5 }));
      cloth.position.set(0, 2.25, 0.05); cloth.rotation.x = -Math.PI / 2 + 0.32; cloth.castShadow = true; g.add(cloth);
      const goods = ['#d84040', '#e8a030', '#80b040', '#f0e0a0', '#a050c0'];
      for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 4), new THREE.MeshLambertMaterial({ color: goods[i % 5] })); s.position.set(-0.9 + i * 0.3, 0.98, 0.25 + (i % 2) * 0.12); g.add(s); }
      break;
    }
    case 'fountain': {
      const S = p.scale || 1; g.scale.setScalar(S);
      if (p.compass) {
        const inlay = plazaInlay();
        inlay.scale.setScalar(1 / S); // The paving follows the street widths, independent of the basin size.
        g.add(inlay);
      }
      // A ring of setts on the ground around the foot of the basin: each band is one course, its bricks running round.
      for (const [r0, r1, n] of [[1.83, 2.05, 22], [2.05, 2.27, 24]]) {
        const N = 48, pos = [], uv = [], idx = [];
        for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a); pos.push(c * r0, 0.012 / S, sn * r0, c * r1, 0.012 / S, sn * r1); uv.push(i / N * n, 0, i / N * n, 1); if (i < N) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
        const ring = new THREE.Mesh(geo, settMaterial(r0 > 1.9)); ring.receiveShadow = true; g.add(ring);
      }
      if (addFountain(g, ctx)) return g;
      // Fallback for missing models: the original twelve-sided basin and drawn centrepiece.
      const SEG = 12, turn = Math.PI / SEG, stone = lit('stone', { color: 0xe6dfd2 }), pale = lit('plaza', { color: 0xfff8ea });
      const add = (geo, mat, yy, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.y = yy; m.rotation.y = turn; m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m; };
      add(scaleUV(new THREE.CylinderGeometry(1.79, 1.83, 0.14, SEG), 6, 0.14), stone, 0.07);
      add(scaleUV(new THREE.CylinderGeometry(1.7, 1.76, 0.5, SEG, 1, true), 6, 0.5), stone, 0.39);
      add(scaleUV(new THREE.CylinderGeometry(1.42, 1.42, 0.5, SEG, 1, true), 5, 0.5), lit('stone', { color: 0xa9a59c, side: THREE.BackSide }), 0.39, false);
      add(scaleUV(new THREE.CylinderGeometry(1.78, 1.78, 0.1, SEG, 1, true), 6, 0.1), pale, 0.69);
      const cap = add(scaleUV(new THREE.RingGeometry(1.36, 1.78, SEG), 2, 2), pale, 0.74, false); cap.rotation.set(-Math.PI / 2, 0, turn);
      const wt = tex('water').clone(); wt.repeat.set(2, 2); ctx.water(wt);
      const water = new THREE.Mesh(new THREE.CircleGeometry(1.42, SEG), new THREE.MeshLambertMaterial({ map: wt, emissive: 0x1e5a80, emissiveIntensity: 0.55 })); water.rotation.set(-Math.PI / 2, 0, turn); water.position.y = 0.56; water.receiveShadow = true; g.add(water);
      const art = drawnFlora('fountain');
      let top = 2.35, lean = 0;
      if (art) {
        const sp = spriteProp(art, { y: 0.5 }); g.add(sp); const h = art.height / (art.ppu || SPRITE_PPU); top = 0.5 + h * Math.cos(SPRITE_TILT) + 0.28; lean = h * Math.sin(SPRITE_TILT);
        // The streams were painted out of the art (tools/process_flora.py) and come back here as moving water, with a
        // little splash where each one lands.
        const ribbons = (art.meta?.streams || []).map(([sx, y0, y1], i) => {
          const rb = streamRibbon(y1 - y0); rb.position.set(sx, (y0 + y1) / 2, 0.012); rb.renderOrder = 2; sp.add(rb);
          ctx.emitter({ kind: 'drip', rate: 5, x: p.x + sx * S, y: y + (0.5 + y0 * Math.cos(SPRITE_TILT)) * S + (y0 < 0.1 ? 0.08 * S : 0.02), z: p.z + y0 * Math.sin(SPRITE_TILT) * S + 0.06 });
          return rb.material.map;
        });
        ctx.anim((t) => ribbons.forEach((m, i) => { m.offset.y = t * 1.9 + i * 0.37; }));
      }
      else {
        const pillar = new THREE.Mesh(scaleUV(new THREE.CylinderGeometry(0.22, 0.3, 1.5, 10), 1, 1.5), lit('stone')); pillar.position.y = 1.2; pillar.castShadow = true; g.add(pillar);
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.25, 0.3, 14), lit('stone')); bowl.position.y = 1.95; bowl.castShadow = true; g.add(bowl);
      }
      // The ember that hovers over the finial, and a fine spray from the top bowl.
      const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.17), new THREE.MeshLambertMaterial({ color: 0xffe0a0, emissive: 0xff9040, emissiveIntensity: 1.6 })); crest.position.set(0, top, lean); g.add(crest);
      ctx.anim((t) => { crest.rotation.y = t; crest.position.y = top + Math.sin(t * 2) * 0.05; });
      ctx.emitter({ kind: 'spray', x: p.x, y: y + (top - 0.55) * S, z: p.z + lean * 0.85 * S });
      break;
    }
    case 'bench': {
      if (p.flip) g.rotation.y = Math.PI; /* seat faces north, toward the stage */ gb.box('wood', -0.8, 0.4, -0.2, 0.8, 0.5, 0.2, 1); gb.box('wood', -0.7, 0, -0.15, -0.6, 0.4, 0.15, 1); gb.box('wood', 0.6, 0, -0.15, 0.7, 0.4, 0.15, 1); gb.box('wood', -0.8, 0.5, -0.22, 0.8, 0.9, -0.14, 1); gbMeshes(gb, g); break; }
    case 'board': {
      { const art = drawnFlora('noticeboard'); if (art) { standProp(g, art, 'noticeboard'); break; } }
      gb.box('wood', -0.9, 0, -0.06, -0.78, 2.0, 0.06, 1); gb.box('wood', 0.78, 0, -0.06, 0.9, 2.0, 0.06, 1);
      gb.box('wood', -0.85, 0.9, -0.05, 0.85, 1.95, 0.05, 1); gbMeshes(gb, g);
      const paper = new THREE.MeshLambertMaterial({ color: 0xf0e6cc });
      [[-0.5, 1.55, 0.1], [0.05, 1.45, -0.08], [0.5, 1.6, 0.05], [-0.25, 1.15, -0.04], [0.4, 1.15, 0.12]].forEach(([px, py, rz]) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.42), paper); s.position.set(px, py, 0.06); s.rotation.z = rz; g.add(s); });
      const pin = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), new THREE.MeshLambertMaterial({ color: 0xffd860, emissive: 0xffa020, emissiveIntensity: 1.2 })); pin.position.set(0, 2.25, 0); g.add(pin);
      ctx.anim((t) => { pin.position.y = 2.25 + Math.sin(t * 3) * 0.08; pin.rotation.y = t * 2; });
      break;
    }
    case 'sign': {
      if (p.homeward) homeSign(g, gb);
      else {
        gb.box('wood', -0.05, 0, -0.05, 0.05, 1.3, 0.05, 1);
        gb.box('wood', -0.5, 0.85, -0.04, 0.5, 1.25, 0.04, 1);
        gbMeshes(gb, g);
      }
      break;
    }
    case 'anvil': { gb.box('stone', -0.3, 0, -0.25, 0.3, 0.3, 0.25, 2); gb.box('metal', -0.4, 0.3, -0.15, 0.4, 0.55, 0.15, 1); gb.box('metal', -0.55, 0.42, -0.1, -0.4, 0.55, 0.1, 1); gbMeshes(gb, g); break; }
    case 'statue': {
      if (addEmberKnight(g, ctx)) return g;
      // Keep the drawn figure and its plaque if the sculpture couldn't be loaded.
      gb.box('stone', -0.72, 0, -0.6, 0.72, 0.2, 0.6, 2); gb.box('stone', -0.56, 0.2, -0.46, 0.56, 0.86, 0.46, 2); gb.box('stone', -0.64, 0.86, -0.54, 0.64, 0.98, 0.54, 2);
      gbMeshes(gb, g);
      const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.03), new THREE.MeshLambertMaterial({ color: 0xb48a3c, emissive: 0x4a3410, emissiveIntensity: 0.5 }));
      plaque.position.set(0, 0.54, 0.475); g.add(plaque);
      if (G.save?.flags?.plaque_restored) { // Garrick's new plaque (The Ember Knight's Name, systems/knight.js): bright brass, her name cut in
        const c = document.createElement('canvas'); c.width = 256; c.height = 110; const x = c.getContext('2d');
        x.fillStyle = '#e0bc68'; x.fillRect(0, 0, 256, 110); x.strokeStyle = '#7a5418'; x.lineWidth = 6; x.strokeRect(4, 4, 248, 102);
        x.fillStyle = '#5a3a10'; x.textAlign = 'center'; x.font = 'bold 30px Georgia, serif'; x.fillText('DAME ELSWYTH', 128, 44); x.fillText('HOLLIS', 128, 80);
        const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
        plaque.material = [plaque.material, plaque.material, plaque.material, plaque.material, new THREE.MeshLambertMaterial({ map: tx, emissive: 0x3a2a10, emissiveIntensity: 0.4 }), plaque.material];
      }
      const art = drawnFlora('statue');
      if (art) { standProp(g, art, 'statue', { y: 0.96, z: 0.08 }); break; }
      const sheet = buildCharacterSheet({ skin: '#b8b0a0', hair: '#a8a090', hairStyle: 'swept', eyes: '#8a8478', eyeStyle: 'sharp', cut: 'coat', outfit: '#a8a090', accent: '#c8c0b0', inner: '#b0a898', pants: '#989080', boots: '#888070', gloves: '#a8a090', belt: '#908878', acc: 'cape', accColor: '#9a9284' });
      const t = spriteTexture(sheet); t.repeat.set(1 / COLS, 1 / ROWS); t.offset.set(4 / COLS, 1 - 1 / ROWS);
      const w = FRAME_W / CHAR_PPU * 2.1, h = FRAME_H / CHAR_PPU * 2.1;
      const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
      const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide }));
      m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
      m.position.y = 0.96; m.rotation.x = SPRITE_TILT; m.castShadow = true; g.add(m);
      break;
    }
    case 'ranking': { // the stele of ranks
      const art = drawnFlora('stele');
      if (art) standProp(g, art, 'stele'); else { gb.box('stone', -0.45, 0, -0.35, 0.45, 0.3, 0.35, 2); gb.box('stone', -0.3, 0.3, -0.22, 0.3, 3.2, 0.22, 2); gbMeshes(gb, g); }
      break;
    }
    case 'waypoint': { // fast-travel crystal: the drawn crystal glows, with motes rising off it
      const art = drawnFlora('waypoint');
      if (art) { const sp = standProp(g, art, 'waypoint'); sp.material.emissive = new THREE.Color(0x4aa8ff); sp.material.emissiveMap = sp.material.map; sp.material.emissiveIntensity = 0.5; ctx.anim((t) => { sp.material.emissiveIntensity = 0.42 + Math.sin(t * 2.2) * 0.14; }); }
      else { const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.4), new THREE.MeshLambertMaterial({ color: 0x9ad8ff, emissive: 0x3a90e0, emissiveIntensity: 1.2 })); c.scale.y = 1.8; c.position.y = 1.4; g.add(c); }
      ctx.emitter({ kind: 'spark', x: p.x, y: y + 0.5, z: p.z + 0.1, rate: 3, spread: 0.28 });
      break;
    }
    case 'cart': {
      if (addCart(g, p, getLanternMat())) return g;
      const art = drawnFlora('cart');
      if (art) standProp(g, art, 'cart');
      else { gb.box('wood', -0.9, 0.4, -0.4, 0.9, 1.0, 0.4, 1); gbMeshes(gb, g); }
      break;
    }
    case 'gatepost': { // a stone post with a banner and a small brazier: marks an open district entrance
      gb.box('stone', -0.36, 0, -0.36, 0.36, 0.28, 0.36, 2); gb.box('stone', -0.27, 0.28, -0.27, 0.27, 2.5, 0.27, 2); gb.box('stone', -0.36, 2.5, -0.36, 0.36, 2.66, 0.36, 2);
      gb.box('metal', -0.2, 2.66, -0.2, 0.2, 2.8, 0.2, 1); gbMeshes(gb, g);
      const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.15), new THREE.MeshLambertMaterial({ color: 0xffe0a0, emissive: 0xff8830, emissiveIntensity: 1.8 })); flame.position.y = 2.98; flame.scale.y = 1.5; g.add(flame);
      ctx.anim((t) => { flame.rotation.y = t * 2; flame.scale.y = 1.4 + Math.sin(t * 7 + p.z) * 0.15; });
      const banner = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 1.25), new THREE.MeshLambertMaterial({ map: tex('cloth_red'), alphaTest: 0.5, side: THREE.DoubleSide })); banner.position.set(0, 1.62, 0.285); banner.castShadow = true; g.add(banner);
      break;
    }
    case 'gate': { // a stone town gate across a north-south road; closed ones get barred doors, some get scaffolding
      const w = p.w || 2, hw = w / 2, H = 3.3, wing = p.wing || 0;
      for (const sd of [-1, 1]) {
        const px = sd * (hw + 0.38);
        gb.box('stone', px - 0.5, 0, -0.5, px + 0.5, 0.3, 0.5, 2); gb.box('stone', px - 0.42, 0.3, -0.42, px + 0.42, H, 0.42, 2);
        gb.box('stone', sd > 0 ? hw - 0.34 : -hw, H - 0.55, -0.32, sd > 0 ? hw : -hw + 0.34, H, 0.32, 2); // corbel under the lintel
        if (wing) { const a = px + sd * 0.42, b = a + sd * wing; gb.box('stone', Math.min(a, b), 0, -0.3, Math.max(a, b), 2.3, 0.3, 2); gb.box('stone', Math.min(a, b), 2.3, -0.36, Math.max(a, b), 2.46, 0.36, 2); }
      }
      gb.box('stone', -hw - 0.86, H, -0.46, hw + 0.86, H + 0.7, 0.46, 2);
      for (let mx = -hw - 0.86; mx < hw + 0.6; mx += 0.62) gb.box('stone', mx, H + 0.7, -0.46, mx + 0.36, H + 1.0, 0.46, 2); // battlements
      if (!p.closed) for (const sd of [-1, 1]) { // an open gate flies a banner on each post
        const bn = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.5), new THREE.MeshLambertMaterial({ map: tex('cloth_blue'), alphaTest: 0.5, side: THREE.DoubleSide })); bn.position.set(sd * (hw + 0.38), 2.2, 0.44); bn.castShadow = true; g.add(bn);
      }
      if (p.closed) {
        gb.box('wood', -hw, 0, -0.1, -0.02, H - 0.02, 0.1, 1); gb.box('wood', 0.02, 0, -0.1, hw, H - 0.02, 0.1, 1);
        for (const by of [0.6, 2.2]) gb.box('metal', -hw, by, 0.1, hw, by + 0.14, 0.15, 1);
        gb.box('wood', -hw - 0.06, 1.3, 0.15, hw + 0.06, 1.52, 0.3, 1); // the bar
      }
      if (p.scaffold) { // builders' scaffold on the west post, and a stack of cut stone
        const sx = -hw - 1.25;
        for (const [ax, az] of [[sx, 0.55], [sx + 1.1, 0.55], [sx, 1.2], [sx + 1.1, 1.2]]) gb.box('wood', ax - 0.05, 0, az - 0.05, ax + 0.05, 3.0, az + 0.05, 1);
        for (const py of [1.35, 2.55]) gb.box('wood', sx - 0.15, py, 0.45, sx + 1.25, py + 0.08, 1.3, 1);
        gb.box('wood', sx - 0.05, 2.0, 0.52, sx + 1.15, 2.07, 0.58, 1);
        gb.box('stone', hw + 0.95, 0, 0.6, hw + 1.75, 0.4, 1.2, 2); gb.box('stone', hw + 1.1, 0.4, 0.7, hw + 1.7, 0.75, 1.15, 2); gb.box('crate', hw + 1.9, 0, 0.75, hw + 2.5, 0.6, 1.35, 0.6);
      }
      gbMeshes(gb, g);
      break;
    }
    case 'stage_back': { // the back of the stage: posts, a beam, curtains and bunting (the platform itself is terrain)
      for (const sx of [-2.92, 2.92]) gb.box('wood', sx - 0.09, 0, -0.09, sx + 0.09, 3.0, 0.09, 1);
      gb.box('wood', -3.05, 2.92, -0.1, 3.05, 3.1, 0.1, 1); gbMeshes(gb, g);
      const cloth = (key, w, h, x, yy, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex(key), alphaTest: 0.5, side: THREE.DoubleSide })); m.position.set(x, yy, z); m.castShadow = true; g.add(m); return m; };
      cloth('cloth_red', 5.7, 2.3, 0, 1.75, 0); cloth('cloth_blue', 0.95, 2.9, -2.4, 1.45, 0.06); cloth('cloth_blue', 0.95, 2.9, 2.4, 1.45, 0.06);
      const flags = ['#e8c050', '#d85a5a', '#6aa0d8', '#8ac070'];
      for (let i = 0; i < 12; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.3, 3), new THREE.MeshLambertMaterial({ color: flags[i % 4] })); f.position.set(-2.75 + i * 0.5, 2.78 - Math.sin(i / 11 * Math.PI) * 0.16, 0.14); f.rotation.x = Math.PI; g.add(f); }
      break;
    }
    case 'rack': { const art = drawnFlora('rack'); if (art) standProp(g, art, 'rack'); else { gb.box('wood', -0.6, 0, -0.1, 0.6, 1.2, 0.1, 1); gbMeshes(gb, g); } break; }
    case 'target': { const art = drawnFlora('target'); if (art) standProp(g, art, 'target'); else { gb.box('wood', -0.4, 0.5, -0.06, 0.4, 1.3, 0.06, 1); gbMeshes(gb, g); } break; }
    case 'standard': { const art = drawnFlora('standard'); if (art) standProp(g, art, 'standard'); else { gb.box('wood', -0.05, 0, -0.05, 0.05, 3.2, 0.05, 1); gbMeshes(gb, g); } break; }
    case 'gong': { const art = drawnFlora('gong'); if (art) standProp(g, art, 'gong'); else { gb.box('wood', -0.7, 0, -0.08, -0.56, 2.0, 0.08, 1); gb.box('wood', 0.56, 0, -0.08, 0.7, 2.0, 0.08, 1); gb.box('wood', -0.75, 1.9, -0.09, 0.75, 2.05, 0.09, 1); gb.box('metal', -0.4, 0.7, -0.03, 0.4, 1.6, 0.03, 1); gbMeshes(gb, g); } break; }
    case 'letterbox': { // the letterbox at your gate (systems/post.js): flag down (variant 0) or up (1, while something is unread); built from blocks if the art is missing
      const down = drawnFlora('letterbox', 0), up = drawnFlora('letterbox', 1);
      if (down && up) {
        const gd = new THREE.Group(), gu = new THREE.Group(); standProp(gd, down, 'letterbox'); standProp(gu, up, 'letterbox'); gu.visible = false; g.add(gd, gu);
        G.letterboxFlag = { set visible(v) { gu.visible = !!v; gd.visible = !v; }, get visible() { return gu.visible; } };
        break;
      }
      gb.box('wood', -0.07, 0, -0.07, 0.07, 1.0, 0.07, 1); gb.box('wood', -0.26, 1.0, -0.2, 0.26, 1.3, 0.2, 1); gb.box('wood', -0.29, 1.3, -0.23, 0.29, 1.36, 0.23, 1);
      gbMeshes(gb, g);
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.02), new THREE.MeshLambertMaterial({ color: 0x241a12 })); slot.position.set(0, 1.2, 0.205); g.add(slot);
      const flag = new THREE.Group(), red = new THREE.MeshLambertMaterial({ color: 0xc8342c });
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.03), new THREE.MeshLambertMaterial({ color: 0x5a4a3a })); pole.position.set(0, 0.17, 0); flag.add(pole);
      const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.02), red); cloth.position.set(0.09, 0.28, 0); flag.add(cloth);
      flag.position.set(0.3, 1.1, 0.05); flag.visible = false; g.add(flag); G.letterboxFlag = flag;
      break;
    }
    case 'post': { // one stake of the trial ring
      gb.box('wood', -0.11, 0, -0.11, 0.11, 0.95, 0.11, 1); gb.box('wood', -0.5, 0.6, -0.04, 0.5, 0.7, 0.04, 1); gb.box('wood', -0.04, 0.6, -0.5, 0.04, 0.7, 0.5, 1);
      gbMeshes(gb, g); break;
    }
    case 'furniture': { // any drawn indoor piece, named by `art`; `lift` raises it off the floor: `rest` for a thing standing on a mantel or a sill, `wall` for a thing hung on the north wall, `shelf` for one that is itself a shelf on that wall
      if (p.art === 'flowerbed') {
        const bed = flowerMesh('Bed');
        if (bed) { g.add(bed, contactShadow(1.32, 0.94)); break; }
      }
      const art = drawnFlora(p.art, p.variant || 0); let lift = p.lift || 0, sp = null;
      if (p.lie) { // low things lying on the table named by `on`: flat on its top, wherever that picture puts it
        const under = drawnFlora(p.on); lift = under && RELIEF[p.on] ? reliefSize(under, RELIEF[p.on]).rise + 0.012 : 0.76;
        if (art) { sp = flatProp(art, lift); g.add(sp); }
        break;
      }
      if (!art) { // not drawn yet: a plain box, sized (and surfaced) by `box`, or a few of them: [width, height, depth, surface, up, forward]
        for (const [bw, bh, bd, mat = 'wood', up = 0, fwd = 0] of Array.isArray(p.box?.[0]) ? p.box : [p.box || [0.8, 0.9, 0.6]]) gb.box(mat, -bw / 2, lift + up, fwd - bd / 2, bw / 2, lift + up + bh, fwd + bd / 2, 1);
        gbMeshes(gb, g);
      }
      else {
        const fold = (!lift || p.shelf) && p.flat !== true && RELIEF[p.art]; // a piece on the floor is given its depth (relief.js); one on a shelf or a wall stays a card
        sp = fold ? reliefProp(art, fold, { y: lift, fade: !!ctx.outdoor }) : spriteProp(art, { y: lift }); g.add(sp);
        if (p.art === 'bush') ctx.foliage.add(sp);
        if (fold && lift) { // a shelf on the north wall (the window and its sill): its back is on the plaster, and the wall under it is in its shadow
          const size = reliefSize(art, fold), sh = contactShadow(size.W + 0.1, 0.36, 0.45);
          sp.position.z = size.depth / 2 + 0.02; sh.rotation.x = Math.PI / 2; sh.position.set(0, lift - 0.1, 0.012); g.add(sh);
        }
        if (p.wall) { // hung on the north wall: upright, a finger off the plaster, with its shadow on the wall behind it
          sp.rotation.x = 0; sp.position.z = 0.035;
          const sh = new THREE.Mesh(sp.geometry, new THREE.MeshBasicMaterial({ map: sp.material.map, color: 0x000000, transparent: true, opacity: 0.36, alphaTest: 0.15, depthWrite: false }));
          sh.position.set(0.04, lift - 0.05, 0.012); g.add(sh);
        }
        if (p.rest) { const w = art.width / (art.ppu || SPRITE_PPU), sh = contactShadow(w + 0.12, p.restD || 0.17, 0.5); sh.position.y = lift + 0.004; g.add(sh); } // standing on a shelf or a sill: the soft shadow under it, `restD` deep
        if (p.tint) sp.material.color.set(p.tint); // darkened: a cold hearth, a chair left out in the rain
        if (p.scale) sp.scale.setScalar(p.scale);
        // the soft shadow under anything that stands on the floor
        if (fold && !lift) { const size = reliefSize(art, fold), k = p.scale || 1; g.add(contactShadow((size.W * (1 - (fold.inset || 0) * 2) + 0.3) * k, (size.depth + 0.35) * k)); }
        else if (!lift && p.shade !== false) { const w = art.width / (art.ppu || SPRITE_PPU) * (p.scale || 1); g.add(contactShadow(w * 0.9 + 0.2, Math.min(0.7, w * 0.4) + 0.2, 0.38)); }
      }
      if (p.light) { const light = new THREE.PointLight(p.light, 0, 10, 1.6); light.position.set(p.lightAt?.[0] ?? 0, p.lightAt?.[1] ?? 1.8, p.lightAt?.[2] ?? 0.3); light.userData.power = p.lightI ?? 1; light.userData.reach = p.lightR ?? 10; light.userData.decay = p.lightD ?? 1.6; g.add(light); ctx.lamp(light); } // lit like a street lamp after dark; `lightI` scales it, `lightR` is how far it reaches and `lightD` how fast it falls away
      if (!sp) break;
      if (p.glow) { const gi = p.glowI ?? 0.45; sp.material.emissive = new THREE.Color(p.glow); sp.material.emissiveMap = sp.material.map; ctx.anim((t) => { sp.material.emissiveIntensity = gi + Math.sin(t * 1.8) * gi / 3; }); if (p.spark !== false) ctx.emitter({ kind: 'spark', x: p.x, y: y + 0.6, z: p.z + 0.1, rate: 2, spread: 0.25 }); }
      if (p.embers) ctx.emitter({ kind: 'ember', x: p.x, y: y + 0.35, z: p.z + 0.3, rate: p.embers, spread: 0.3, colors: p.emberColor }); // a wood fire: sparks going up from the grate
      break;
    }
    case 'gateportal': { // an arch of the Gate Chamber; the way through shows only while its gate is open
      const art = drawnFlora('gatearch'); if (art) g.add(spriteProp(art)); else { gb.box('stone', -1, 0, -0.15, -0.6, 2.6, 0.15, 1); gb.box('stone', 0.6, 0, -0.15, 1, 2.6, 0.15, 1); gb.box('stone', -1, 2.6, -0.15, 1, 3, 0.15, 1); gbMeshes(gb, g); }
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.16), new THREE.MeshBasicMaterial({ color: p.color })); plate.position.set(0, 0.12, 0.3); g.add(plate);
      if (p.lit) {
        const disc = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.2), swirlMaterial(p.color, 0x14102c, 1.1)); disc.position.set(0, 1.25, -0.04); g.add(disc);
        ctx.emitter({ kind: 'spark', x: p.x, y: y + 0.9, z: p.z + 0.2, rate: 3, spread: 0.5 });
      }
      break;
    }
    case 'rankdoor': { const art = drawnFlora('door'); if (art) g.add(spriteProp(art)); else { gb.box('wood', -0.9, 0, -0.1, 0.9, 2.4, 0.1, 1); gbMeshes(gb, g); } break; }
    case 'rug': { // a rug or mat lying flat, `w` by `d`, drawn from `art`: a drawn sprite of that name if there is one, else the texture of that name
      const art = drawnFlora(p.art); let map; try { map = art ? spriteTexture(art) : tex(p.art); } catch { break; } // neither drawn nor generated: leave it out
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.d).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
      rug.position.y = 0.02; rug.receiveShadow = true; g.add(rug);
      if (art && !p.sunk) { // a drawn rug has some thickness: the dark line it throws on the boards along its near and right-hand edges
        const sh = new THREE.Mesh(rug.geometry, new THREE.MeshBasicMaterial({ map, color: 0x000000, transparent: true, opacity: 0.34, alphaTest: 0.15, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
        sh.position.set(0.045, 0.012, 0.06); g.add(sh);
      }
      if (p.sunk) { const gap = new THREE.Mesh(new THREE.PlaneGeometry(p.w + 0.07, p.d + 0.07).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x120c08, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); gap.position.y = 0.012; g.add(gap); } // a hatch let into the boards: the dark gap round it
      break;
    }
    case 'hanging': { // a woven hanging on the north wall, its foot `lift` above the floor, drawn from `art` as a rug is; it hangs a finger off the plaster and throws its shadow on it
      const art = drawnFlora(p.art), map = art ? spriteTexture(art) : tex(p.art), w = p.w || (art ? art.width / (art.ppu || SPRITE_PPU) : 0.85), h = p.h || w * map.image.height / map.image.width;
      const geo = new THREE.PlaneGeometry(w, h), cy = (p.lift || 1.2) + h / 2;
      const hang = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide }));
      hang.position.set(0, cy, 0.045); g.add(hang);
      const sh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, color: 0x000000, transparent: true, opacity: 0.36, alphaTest: 0.15, depthWrite: false }));
      sh.position.set(0.05, cy - 0.06, 0.014); g.add(sh);
      break;
    }
    case 'wallbanner': { // a banner hung flat on the north wall
      const bn = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.9), new THREE.MeshLambertMaterial({ map: tex(p.cloth || 'cloth_red'), alphaTest: 0.5, side: THREE.DoubleSide })); bn.position.set(0, 1.9, 0.02); g.add(bn);
      break;
    }
    case 'desk': { // the assessor's desk
      const art = drawnFlora('desk');
      if (art) standProp(g, art, 'desk'); else { gb.box('wood', -0.8, 0.62, -0.32, 0.8, 0.74, 0.32, 1); for (const sx of [-0.7, 0.62]) gb.box('wood', sx, 0, -0.26, sx + 0.08, 0.62, 0.26, 1); gbMeshes(gb, g); }
      break;
    }
    case 'urn': { // stone planter
      const urn = flowerMesh(p.variant ?? (Math.floor(p.x * 3 + p.z) % 2 ? 'UrnWest' : 'UrnEast'));
      if (urn) {
        const scale = p.scale ?? (ctx.outdoor ? 0.84 : 0.76);
        urn.scale.setScalar(scale);
        urn.position.z = p.forward || 0;
        const shade = contactShadow(0.96 * scale, 0.82 * scale, 0.45);
        shade.position.z = urn.position.z;
        g.add(urn, shade);
        break;
      }
      const art = drawnFlora('urn');
      if (art) standProp(g, art, 'urn'); else { gb.box('stone', -0.3, 0, -0.3, 0.3, 0.6, 0.3, 2); gbMeshes(gb, g); }
      break;
    }
    case 'balustrade': { // one tile of low stone railing running along x; `pier` adds a post at its west end, `end` one at its east end
      gb.box('stone', -0.5, 0, -0.1, 0.5, 0.1, 0.1, 2); gb.box('stone', -0.5, 0.42, -0.12, 0.5, 0.54, 0.12, 2);
      for (const bx of [-0.34, -0.11, 0.12, 0.35]) gb.box('stone', bx - 0.055, 0.1, -0.055, bx + 0.055, 0.42, 0.055, 2);
      for (const px of [p.pier ? -0.5 : null, p.end ? 0.5 : null]) if (px !== null) { gb.box('stone', px - 0.15, 0, -0.15, px + 0.15, 0.7, 0.15, 2); gb.box('stone', px - 0.19, 0.7, -0.19, px + 0.19, 0.8, 0.19, 2); }
      gbMeshes(gb, g); break;
    }
    case 'fence': {
      const along = p.axis === 'z';
      gb.box('wood', -0.07, 0, -0.07, 0.07, 0.95, 0.07, 1);
      if (along) { gb.box('wood', -0.04, 0.35, -0.5, 0.04, 0.47, 0.5, 1); gb.box('wood', -0.04, 0.68, -0.5, 0.04, 0.8, 0.5, 1); }
      else { gb.box('wood', -0.5, 0.35, -0.04, 0.5, 0.47, 0.04, 1); gb.box('wood', -0.5, 0.68, -0.04, 0.5, 0.8, 0.04, 1); }
      gbMeshes(gb, g); break;
    }
    case 'shaft': {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 11), new THREE.MeshBasicMaterial({ map: shaftTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.16, side: THREE.DoubleSide, fog: false }));
      m.position.set(1.8, 4.2, -1.5); m.rotation.set(-0.15, 0.25, 0.42); g.add(m);
      ctx.shaft(m.material);
      break;
    }
    // ---- Chapter 2 (CHAPTER2_PLAN.md §7)
    case 'coldspot': { // a patch of frost in the open: soft-edged, speckled, lit like the ground under it, with a few cold motes
      const r = p.r || 1.1, mat = new THREE.MeshLambertMaterial({ map: frostTex(), color: 0xe4f0ff, emissive: 0x1a2838, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
      const disc = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.3, r * 2.3).rotateX(-Math.PI / 2), mat); disc.rotation.y = (p.x * 7.3) % 6.28; disc.position.y = 0.03; disc.renderOrder = 2; g.add(disc);
      ctx.anim((t) => { mat.opacity = 0.78 + Math.sin(t * 0.9 + p.x) * 0.1; });
      ctx.emitter({ kind: 'spark', x: p.x, y: y + 0.1, z: p.z, rate: 0.7, spread: r * 0.6 });
      break;
    }
    case 'pit': { // the Festival Grounds gone down in one piece, and the inner rift turning over the hole
      const rx = p.rx || 3.6, rz = p.rz || 1.7;
      // The throat: black at the middle, earth-brown at the edge, so it reads as going down rather than painted on.
      const c = document.createElement('canvas'); c.width = c.height = 64; const cx = c.getContext('2d'), gr = cx.createRadialGradient(32, 30, 2, 32, 32, 32);
      gr.addColorStop(0, '#020103'); gr.addColorStop(0.55, '#0a0610'); gr.addColorStop(0.82, '#2a1c16'); gr.addColorStop(1, '#4a3628'); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const hole = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tx, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
      hole.scale.set(rx, 1, rz); hole.position.y = 0.03; g.add(hole);
      // The far wall of the drop, seen over the near lip: a half-cylinder of earth going down into the dark.
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.7, 1, 28, 1, true, Math.PI * 0.5, Math.PI), new THREE.MeshLambertMaterial({ color: 0x3a2a20, side: THREE.BackSide }));
      wall.scale.set(rx * 0.97, 0.9, rz * 0.97); wall.position.y = -0.4; g.add(wall);
      // The broken edge: slabs of the old paving tipped toward the hole, and loose stone, so the rim stands up.
      const slab = new THREE.MeshLambertMaterial({ color: 0x9a8a78 }), rock = new THREE.MeshLambertMaterial({ color: 0x6a5a50 });
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2 + Math.sin(i * 7.3) * 0.08, ex = Math.cos(a) * rx, ez = Math.sin(a) * rz;
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.55 + (i % 3) * 0.15, 0.12, 0.4), i % 4 === 3 ? rock : slab);
        m.position.set(ex * 1.02, 0.06 + (i % 2) * 0.04, ez * 1.02); m.rotation.y = -a; m.rotation.z = (i % 2 ? 1 : -1) * 0.12; m.rotation.x = 0.35 * Math.sign(ez || 1); g.add(m);
        if (i % 3 === 0) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16 + (i % 5) * 0.03), rock); r.position.set(ex * 1.15, 0.12, ez * 1.15); r.rotation.set(i, i * 2, 0); g.add(r); }
      }
      const disc = new THREE.Mesh(new THREE.CircleGeometry(1.7, 36), swirlMaterial(0xc040ff, 0x2a0840, 1.3)); disc.position.y = 3.2; g.add(disc);
      ctx.anim((t) => { disc.rotation.z = -t * 0.25; disc.scale.setScalar(1 + Math.sin(t * 0.7) * 0.05); });
      ctx.light(new THREE.PointLight(0xb050ff, 9, 10, 1.6), g, 3.0);
      ctx.emitter({ kind: 'chaos', x: p.x, y: y + 0.2, z: p.z, rate: 6, spread: rx * 0.7 });
      break;
    }
    case 'chalk': { // a chalk circle on the boards, with marks round it (Thessaly's tower)
      const r = p.r || 1.2, mat = new THREE.MeshBasicMaterial({ color: 0xece6da, transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
      const ring = new THREE.Mesh(new THREE.RingGeometry(r * 0.94, r, 48, 1, 0.5, Math.PI * 2 - 0.9).rotateX(-Math.PI / 2), mat); ring.position.y = 0.02; g.add(ring); // one side scuffed out
      const inner = new THREE.Mesh(new THREE.RingGeometry(r * 0.62, r * 0.66, 40).rotateX(-Math.PI / 2), mat); inner.position.y = 0.02; g.add(inner);
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.05).rotateX(-Math.PI / 2), mat); m.position.set(Math.cos(a) * r * 0.8, 0.021, Math.sin(a) * r * 0.8); m.rotation.y = -a; g.add(m); }
      break;
    }
    case 'light': { // a light and nothing else: a fire's glow, a coloured window (staged scenes)
      const l = new THREE.PointLight(p.color ?? 0xffb060, p.i ?? 2, p.reach ?? 8, 1.4); l.position.set(0, p.lift ?? 1.2, 0.2); g.add(l); ctx.glow(l);
      break;
    }
    // ---- The land (WORLD_PLAN.md §4). Keep the original walls and post as a fallback if the model fails to load.
    case 'waterfall': { // The entrance must still be visible if the cliff fails to load.
      for (const x of [-3.85, -.88]) gb.box('stone_dark', x, 0, .42, x + .87, 2.22, 1.36, 1);
      gb.box('stone_dark', -3.97, 2.09, .32, .11, 2.67, 1.46, 1);
      gbMeshes(gb, g);
      break;
    }
    case 'waterwheel': waterwheel(g, p, ctx); break;
    case 'campfire': { // a ring of stones round a bed of ash; lit, a fire with its own light and sparks
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17 + (i % 3) * 0.03), lit('stone')); st.scale.y = 0.65; st.position.set(Math.cos(a) * 0.55, 0.08, Math.sin(a) * 0.45); st.rotation.y = i; st.castShadow = true; g.add(st); }
      const ash = new THREE.Mesh(new THREE.CircleGeometry(0.44, 16).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x3a3532 })); ash.position.y = 0.04; ash.scale.z = 0.8; g.add(ash);
      const fire = new THREE.Group(); g.add(fire);
      for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.7, 6), lit('wood')); l.rotation.z = Math.PI / 2; l.rotation.y = i * 1.05; l.position.y = 0.1; l.castShadow = true; fire.add(l); }
      const flames = [0xffd070, 0xff8a30, 0xff5a20].map((c, i) => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.22 - i * 0.05, 0.55 + i * 0.12, 7), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 - i * 0.15, depthWrite: false })); f.position.y = 0.35 + i * 0.05; fire.add(f); return f; });
      const light = new THREE.PointLight(0xff9040, 0, 9, 1.6); light.position.set(0, 0.8, 0.2); Object.assign(light.userData, { power: 0.75, reach: 9, on: () => !!p.lit?.(G.save) }); g.add(light); ctx.lamp(light); // a pooled lamp: the wood already has its handful of real lights
      const em = ctx.emitter({ kind: 'ember', x: p.x, y: y + 0.4, z: p.z, rate: 0, spread: 0.25 });
      ctx.anim((t) => { const on = !!p.lit?.(G.save); fire.visible = on; em.rate = on ? 3 : 0; if (on) flames.forEach((f, i) => { f.scale.set(1, 1 + Math.sin(t * (7 + i * 3) + i) * 0.18, 1); f.rotation.y = t * (1 + i); }); });
      break;
    }
    case 'clamp': { // a charcoal clamp: a turf mound over stacked wood
      const m = new THREE.Mesh(new THREE.SphereGeometry(1.25, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ map: tex('dirt'), color: 0x8a8070 })); m.scale.set(1.15, 0.7, 0.75); m.castShadow = true; m.receiveShadow = true; g.add(m);
      for (let i = 0; i < 6; i++) { const tuft = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.3), lit('grass')); const a = i * 1.1; tuft.position.set(Math.cos(a) * 0.8, 0.45 + (i % 2) * 0.25, Math.sin(a) * 0.4); tuft.rotation.set(0.3, a, 0.2); g.add(tuft); }
      g.add(contactShadow(3.0, 2.0, 0.45)); break;
    }
    case 'logpile': { // cut lengths stacked on their sides
      [[-0.3, 0.17, 0], [0.3, 0.17, 0], [0, 0.45, 0], [-0.6, 0.17, 0.05], [0.6, 0.17, -0.05]].forEach(([x, yy, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 1.2, 8), lit('wood')); l.rotation.x = Math.PI / 2; l.position.set(x, yy, z); l.castShadow = true; g.add(l); });
      g.add(contactShadow(1.7, 1.4, 0.45)); break;
    }
    case 'leanto': { // two posts and a slope of boards, open to the south
      for (const x of [-0.9, 0.9]) gb.box('wood', x - 0.07, 0, 0.35, x + 0.07, 1.3, 0.49, 1);
      gbMeshes(gb, g);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 1.5), lit('wood')); roof.position.set(0, 0.85, -0.15); roof.rotation.x = -0.65; roof.castShadow = true; roof.receiveShadow = true; g.add(roof);
      g.add(contactShadow(2.3, 1.6, 0.4)); break;
    }
    case 'ruin': { // the walls of a house, broken to different heights: high at the back with the chimney, low at the front
      const w = p.w, d = p.d, x0 = -w / 2, z0 = -d / 2, T = 0.55, hgt = (i, n, base) => base * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.3 + n)));
      for (let i = 0; i < w; i++) gb.box('stone', x0 + i, 0, z0 + 0.5 - T / 2, x0 + i + 1, i === Math.floor(w / 2) ? 2.6 : hgt(i, 1, 1.7), z0 + 0.5 + T / 2, 1); // north wall and the chimney
      for (let k = 1; k < d - 1; k++) for (const [sx, n] of [[x0 + 0.5, 2], [x0 + w - 0.5, 3]]) gb.box('stone', sx - T / 2, 0, z0 + k, sx + T / 2, hgt(k, n, 1.1), z0 + k + 1, 1); // the sides
      for (let i = 0; i < w; i++) { const tx = Math.floor(p.x + x0 + i); if (p.door.includes(tx)) continue; gb.box('stone', x0 + i, 0, z0 + d - 0.5 - T / 2, x0 + i + 1, hgt(i, 4, 0.5), z0 + d - 0.5 + T / 2, 1); } // the front, knee-high, with the doorway
      gbMeshes(gb, g);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(w - 1.4, d - 1.4).rotateX(-Math.PI / 2), lit('path')); floor.position.y = 0.02; floor.receiveShadow = true; g.add(floor);
      if (p.crest) { // Elswyth's Stand: her shield and flame, cut into the back wall over the hearth
        const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
        x.fillStyle = 'rgba(40,34,30,0.85)'; x.beginPath(); x.moveTo(20, 14); x.lineTo(108, 14); x.lineTo(108, 62); x.quadraticCurveTo(104, 104, 64, 122); x.quadraticCurveTo(24, 104, 20, 62); x.closePath(); x.fill();
        x.strokeStyle = '#a89a88'; x.lineWidth = 6; x.stroke();
        x.fillStyle = '#d8a060'; x.beginPath(); x.moveTo(64, 30); x.quadraticCurveTo(92, 66, 76, 92); x.quadraticCurveTo(70, 80, 64, 84); x.quadraticCurveTo(58, 80, 52, 92); x.quadraticCurveTo(36, 66, 64, 30); x.fill();
        const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
        const crest = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshLambertMaterial({ map: tx, transparent: true })); crest.position.set(0, 1.75, z0 + 0.5 + T / 2 + 0.02); g.add(crest);
      }
      break;
    }
    case 'doorpost': { gb.box('wood', -0.13, 0, -0.13, 0.13, 1.9, 0.13, 1); gb.box('wood', -0.2, 1.75, -0.16, 0.25, 1.9, 0.16, 1); gbMeshes(gb, g); g.add(contactShadow(0.5, 0.5, 0.4)); break; }
    case 'hearthstone': { // a cracked slab in front of the chimney; at night, until it is lifted, something under it glints
      if (!addWildernessProp(g, 'MerrowStone', ctx)) {
        gb.box('stone_dark', -0.45, 0, -0.3, 0.45, 0.07, 0.3, 1); gbMeshes(gb, g);
      }
      const glint = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.12), new THREE.MeshBasicMaterial({ color: 0xfff4c0, transparent: true, depthWrite: false }));
      glint.position.set(0.12, 0.2, 0.1); g.add(glint);
      ctx.anim(t => {
        const lamp = !!G.lantern && (G.lantern.x - p.x) ** 2 + (G.lantern.z - p.z) ** 2 < 9;
        glint.visible = (Time.isNight() || lamp) && !G.save?.land?.areas?.forest?.secret;
        glint.material.opacity = 0.5 + 0.5 * Math.max(0, Math.sin(t * 2.6));
        glint.rotation.z = t;
      });
      break;
    }
    case 'lookout': { // a post with a carved board, on the knoll
      gb.box('wood', -0.1, 0, -0.1, 0.1, 2.0, 0.1, 1); gb.box('wood', -0.55, 1.2, -0.05, 0.55, 1.7, 0.05, 1); gbMeshes(gb, g); g.add(contactShadow(0.8, 0.6, 0.4)); break;
    }
    case 'pennant': { // a tall pole with a red cloth, seen from the camp and the road
      gb.box('wood', -0.06, 0, -0.06, 0.06, 4.6, 0.06, 1); gbMeshes(gb, g);
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.45, 6, 1), new THREE.MeshLambertMaterial({ map: tex('cloth_red'), side: THREE.DoubleSide })); cloth.geometry.translate(0.6, 0, 0); cloth.position.set(0.06, 4.3, 0); cloth.castShadow = true; g.add(cloth);
      const base = cloth.geometry.attributes.position.array.slice();
      ctx.anim((t) => { const a = cloth.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = base[i * 3]; a.setZ(i, Math.sin(t * 4 + x * 3) * 0.12 * x); } a.needsUpdate = true; });
      g.add(contactShadow(0.5, 0.5, 0.35)); break;
    }
    case 'wildrift': { // a tear no wider than a door; closed, a faint line in the air
      if (addRiftGate(g, p, ctx)) return g;
      const ringMat = new THREE.MeshLambertMaterial({ color: 0x2a2030, emissive: 0xff40c0, emissiveIntensity: 1.3 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.12, 8, 28), ringMat); ring.position.y = 1.3; ring.scale.y = 1.35; g.add(ring);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.86, 28), swirlMaterial(0xff40c0, 0x6010a0, 1.6)); disc.position.y = 1.3; disc.scale.y = 1.35; g.add(disc);
      const scar = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 1.5), new THREE.MeshBasicMaterial({ color: 0xc070ff, transparent: true, opacity: 0.6, depthWrite: false })); scar.position.y = 1.3; g.add(scar);
      const light = new THREE.PointLight(0xff40c0, 0, 8, 1.6); light.position.set(0, 1.3, 0.3); Object.assign(light.userData, { power: 0.45, reach: 8, on: () => !!p.open?.(G.save) }); g.add(light); ctx.lamp(light);
      const em = ctx.emitter({ kind: 'chaos', x: p.x, y: y + 0.4, z: p.z, rate: 0, spread: 1.0 });
      ctx.anim((t) => { const on = !!p.open?.(G.save); ring.visible = disc.visible = on; scar.visible = !on; em.rate = on ? 5 : 0; disc.rotation.z = -t * 0.6; ring.rotation.z = t * 0.3; scar.material.opacity = 0.35 + Math.sin(t * 1.5) * 0.15; });
      break;
    }
    case 'speakingtree': { // the drawn tree stands here already; this is only the name, glowing up out of its bark, and a few motes of light
      const NAMES = { elswyth: ['ELSWYTH'], fenn: ['ALDO', 'FENN'], tey: ['MAB TEY', 'ORRIN TEY'] }, lines = NAMES[p.nameId] || ['?'];
      const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
      x.fillStyle = '#ffe2a0'; x.textAlign = 'center'; x.shadowColor = '#ffb050'; x.shadowBlur = 14;
      lines.forEach((t, i) => { x.font = `bold ${lines.length > 1 ? 34 : 46}px Georgia, serif`; x.fillText(t, 128, lines.length > 1 ? 50 + i * 44 : 78); });
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const words = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.95), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); words.position.set(0, 2.15, 0.32); g.add(words);
      ctx.emitter({ kind: 'spark', x: p.x, y: y + 1.2, z: p.z + 0.2, rate: 0.6, spread: 0.6 });
      ctx.anim(() => { const read = !!G.save?.land?.names?.includes(p.nameId), on = p.nameId === 'elswyth' ? read : !!p.lit?.() && !read, o = words.material; /* the oldest says hers aloud, and it stays cut in the bark after */ o.opacity += ((on ? 0.95 : 0) - o.opacity) * 0.06; words.visible = o.opacity > 0.02; });
      break;
    }
    case 'stones': { // a short row of standing stones, set by people who meant them to last
      [[-0.75, 0.7, 0.08], [0, 0.95, -0.04], [0.75, 0.6, 0.1]].forEach(([sx, h, lean]) => { const st = new THREE.Mesh(new THREE.BoxGeometry(0.42, h, 0.28), lit('stone_dark')); st.position.set(sx, h / 2, 0); st.rotation.z = lean; st.castShadow = true; st.receiveShadow = true; g.add(st); });
      g.add(contactShadow(2.2, 0.8, 0.45)); break;
    }
    case 'namestone': { // a standing stone worn smooth; under the raised lantern, letters glow up out of it
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.25, 0.34), lit('stone_dark')); st.position.y = 0.6; st.rotation.z = 0.05; st.castShadow = true; st.receiveShadow = true; g.add(st);
      const top = new THREE.Mesh(new THREE.DodecahedronGeometry(0.33), lit('stone_dark')); top.scale.set(0.95, 0.35, 0.55); top.position.y = 1.24; g.add(top);
      const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d');
      x.fillStyle = '#ffd690'; x.font = 'bold 30px Georgia, serif'; x.textAlign = 'center'; x.shadowColor = '#ffb050'; x.shadowBlur = 12;
      const lines = p.inscription || ['TAMSIN', 'CROW', '', 'SHE KEPT', 'THE FORD'];
      lines.forEach((t, i) => { x.font = `bold ${i > 2 ? 20 : 30}px Georgia, serif`; x.fillText(t, 64, 50 + i * 38, 122); });
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const words = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 1.12), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); words.position.set(0, 0.62, 0.175); g.add(words);
      ctx.anim(() => { const on = !!p.lit?.(), o = words.material; o.opacity += ((on ? 1 : 0) - o.opacity) * 0.08; words.visible = o.opacity > 0.02; });
      g.add(contactShadow(0.9, 0.6, 0.45)); break;
    }
    case 'wallmap': { // Bram's map on the house wall: the valley in his hand, on brown paper, in a frame of laths
      // Keep the framed map above the mounted koi and Pell's drawing, below the cornice.
      const W = 1.31, H = 0.66, Y = ctx.homeInterior ? 2.975 : 2.3;
      const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * H / W);
      const seen = G.save?.land?.seen || {};
      drawValley(c.getContext('2d'), c.width, c.height, { notes: false, known: Object.keys(seen).filter((id) => seen[id]?.some(Boolean)) });
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshLambertMaterial({ map: tx })); sheet.position.set(0, Y, 0.06); sheet.rotation.x = -0.04; g.add(sheet);
      for (const [x, y, w, h] of [[0, H / 2 + 0.03, W + 0.1, 0.05], [0, -H / 2 - 0.03, W + 0.1, 0.05], [-W / 2 - 0.03, 0, 0.05, H + 0.1], [W / 2 + 0.03, 0, 0.05, H + 0.1]]) { const lath = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), lit('wood')); lath.position.set(x, Y + y, 0.05); g.add(lath); }
      break;
    }
    case 'cairn': { // Bram's cairn under the scar of the Crimson Rift: a stone for each day you laid one, and the scar itself
      const stones = [];
      for (let i = 0; i < 7; i++) { const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3 - i * 0.022), lit('stone')); st.scale.y = 0.55; st.position.set(Math.sin(i * 2.1) * 0.06, 0.12 + i * 0.17, Math.cos(i * 1.7) * 0.05); st.rotation.y = i * 0.9; st.castShadow = true; g.add(st); stones.push(st); }
      const scar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.025, 0.025), new THREE.MeshBasicMaterial({ color: 0xc070ff, transparent: true, opacity: 0.7 })); scar.position.y = 1.55; g.add(scar);
      ctx.anim((t) => { const n = G.save?.land?.hollow?.stones || 0; stones.forEach((st, i) => { st.visible = i < n; }); scar.material.opacity = 0.45 + Math.sin(t * 1.2) * 0.2; });
      g.add(contactShadow(0.9, 0.7, 0.4)); break;
    }
    case 'crystal': {
      const mat = new THREE.MeshLambertMaterial({ map: tex('crystal'), emissive: 0xa030e0, emissiveIntensity: 0.9 });
      const n = 3 + Math.floor((p.x * 3 + p.z) % 3);
      for (let i = 0; i < n; i++) {
        const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), mat);
        const a = i / n * Math.PI * 2, r = i === 0 ? 0 : 0.35;
        c.position.set(Math.cos(a) * r, 0.6 + (i === 0 ? 0.4 : 0), Math.sin(a) * r); c.scale.set(0.8, i === 0 ? 3.2 : 1.8 + (i % 2), 0.8);
        c.rotation.set(Math.cos(a) * 0.3, a, Math.sin(a) * 0.3); c.castShadow = true; g.add(c);
      }
      ctx.light(new THREE.PointLight(0xc050ff, 6, 7, 1.8), g, 1.5);
      ctx.emitter({ kind: 'chaos', x: p.x, y, z: p.z, rate: 2 });
      break;
    }
    case 'rift_gate':
    case 'portal': {
      if (addRiftGate(g, p, ctx)) return g;
      const isGate = p.kind === 'rift_gate';
      if (isGate && G.save?.flags?.warden_defeated) return g;
      const colA = isGate ? 0xff40c0 : 0x2a78d0, colB = isGate ? 0x6010a0 : 0x6ad8ff;
      const ringMat = new THREE.MeshLambertMaterial({ color: 0x2a2030, emissive: colA, emissiveIntensity: 1.4 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.22, 8, 36), ringMat); ring.position.y = 2.5; g.add(ring);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(2.0, 36), swirlMaterial(colA, colB, isGate ? 1.8 : 0.75)); disc.position.y = 2.5; g.add(disc);
      for (let i = 0; i < 6; i++) { const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25 + (i % 3) * 0.1), lit('stone_dark')); rock.castShadow = true; g.add(rock); ctx.anim((t) => { const a = t * 0.5 + i; rock.position.set(Math.cos(a) * 3, 2.5 + Math.sin(t + i) * 0.6 + (i % 3) * 0.6 - 0.6, Math.sin(a) * 1.0); }); }
      ctx.light(new THREE.PointLight(colA, 14, 12, 1.5), g, 2.5);
      ctx.emitter({ kind: isGate ? 'chaos' : 'spark', x: p.x, y: y + 0.5, z: p.z, rate: 10, spread: 2.2 });
      ctx.anim((t) => { disc.rotation.z = -t * 0.4; ring.rotation.z = t * 0.2; });
      g.userData.sealable = isGate;
      break;
    }
    default: break;
  }
  g.traverse((o) => { if (o.isMesh && o.castShadow === false && !o.material.transparent && p.kind !== 'shaft') o.castShadow = true; });
  return g;
}

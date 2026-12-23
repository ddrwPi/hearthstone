// Geometry batching helpers + shared shader patches (wind sway, occluder dither-fade).
import * as THREE from 'three';
import { tex } from '../art/textures.js';

export const LEVEL = 0.5;      // world units per height level
export const SPRITE_PPU = 16;  // sprite pixels per world unit
export const SPRITE_TILT = -0.2; // sprites lean back toward the high camera

// Shared uniforms for all patched materials.
export const SHARED = {
  uTime: { value: 0 },
  uPlayerPos: { value: new THREE.Vector3(0, -999, 0) },
  uCamK: { value: 0.85 },
  // Player in drawing-buffer pixels: x, y, distance to camera, radius in px. z < 0 disables the occluder fade.
  uPlayerScr: { value: new THREE.Vector4(0, 0, -1, 1) },
};

export function patchMaterial(mat, { sway = 0, swayH = 1, fade = true, foliage = false, card = foliage } = {}) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = SHARED.uTime; shader.uniforms.uPlayerPos = SHARED.uPlayerPos; shader.uniforms.uCamK = SHARED.uCamK; shader.uniforms.uPlayerScr = SHARED.uPlayerScr;
    shader.uniforms.uSway = { value: sway }; shader.uniforms.uSwayH = { value: swayH };
    shader.vertexShader = 'uniform float uTime; uniform float uSway; uniform float uSwayH; varying vec3 vHmWorld;\n' + shader.vertexShader
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float hmPh = 0.0;
        #ifdef USE_INSTANCING
          hmPh = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.43;
        #endif
        if (uSway > 0.0) transformed.x += sin(uTime * 1.6 + hmPh) * uSway * smoothstep(0.3, 1.0, position.y / uSwayH);`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 hmW = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          hmW = instanceMatrix * hmW;
        #endif
        vHmWorld = (modelMatrix * hmW).xyz;`);
    if (card) {
      // Overlapping hedges and props can lie on the same plane. Bias depth by the root's
      // X so wind and camera movement can't swap them. Repeat beyond the overlap width
      // to keep the bias small (about 17 steps per tile in the 24-bit depth buffer).
      shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        #ifdef USE_INSTANCING
          float hmRootX = (modelMatrix * instanceMatrix[3]).x;
        #else
          float hmRootX = modelMatrix[3].x;
        #endif
        gl_Position.z += (mod(hmRootX, 4.0) - 2.0) * 0.000002 * gl_Position.w;`);
    }
    const bayer = `float hmBayer2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
        float hmBayer4(vec2 a) { return hmBayer2(0.5 * a) * 0.25 + hmBayer2(a); }\n`;
    if (foliage) {
      // Each instance draws in exactly one pass. Collapse the other pass's quad before rasterization.
      shader.vertexShader = 'attribute float aFade; varying float vHmFade;\n' + shader.vertexShader
        .replace('#include <project_vertex>', `#include <project_vertex>
          vHmFade = aFade;
          if (aFade ${mat.transparent ? '<=' : '>'} 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);`);
      // Keep the pixel-art cutout even when opacity drops below the texture's alpha test.
      shader.fragmentShader = 'varying float vHmFade;\n' + shader.fragmentShader
        .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\ndiffuseColor.a = 1.0 - vHmFade;');
    } else if (fade) {
      // Screen-space occluder fade: anything nearer the camera than the player that covers the player's
      // silhouette is dissolved with an ordered (Bayer) dither, strongest at the centre.
      shader.fragmentShader = 'uniform vec4 uPlayerScr; varying vec3 vHmWorld;\n' + bayer + shader.fragmentShader
        .replace('void main() {', `void main() {
          if (uPlayerScr.z > 0.0) {
            vec2 hmD = (gl_FragCoord.xy - uPlayerScr.xy) / vec2(uPlayerScr.w * 0.8, uPlayerScr.w);
            float hmR = length(hmD);
            if (hmR < 1.0 && length(vHmWorld - cameraPosition) < uPlayerScr.z - 0.9) {
              float hmA = smoothstep(1.0, 0.45, hmR) * 0.82;
              if (hmBayer4(gl_FragCoord.xy) < hmA) discard;
            }
          }`);
    } else {
      shader.fragmentShader = 'varying vec3 vHmWorld;\n' + shader.fragmentShader;
    }
  };
  mat.customProgramCacheKey = () => `hm:${sway > 0}:${fade}:${foliage}:${card}:${mat.transparent}`;
  return mat;
}

// Blender's painted vertex colours use the plaza atlas for grain. Offset its warm limestone tint.
export function carvingMaterial(options) {
  const mat = patchMaterial(new THREE.MeshLambertMaterial({ map: tex('plaza'), vertexColors: true }), options);
  mat.color.setRGB(1.45, 1.82, 2.25);
  return mat;
}

export class GeoBuilder {
  constructor() { this.groups = new Map(); }
  g(key) { if (!this.groups.has(key)) this.groups.set(key, { pos: [], nor: [], uv: [], col: [] }); return this.groups.get(key); }
  quad(key, a, b, c, d, n, uv, col = [1, 1, 1, 1]) {
    const g = this.g(key);
    const tri = (i, j, k) => {
      for (const v of [i, j, k]) { const p = [a, b, c, d][v]; g.pos.push(p[0], p[1], p[2]); g.nor.push(n[0], n[1], n[2]); g.uv.push(uv[v][0], uv[v][1]); const cv = col[v]; g.col.push(cv, cv, cv); }
    };
    tri(0, 1, 2); tri(0, 2, 3);
  }
  // Vertical wall from a->b (left to right as seen from the front), normal n.
  wall(key, ax, az, bx, bz, yb, yt, n, units = 1, cb = 0.62, ct = 1, vTop = null) {
    const ua = (n[2] !== 0 ? ax : az) / units * (n[2] < 0 || n[0] > 0 ? -1 : 1);
    const ub = (n[2] !== 0 ? bx : bz) / units * (n[2] < 0 || n[0] > 0 ? -1 : 1);
    const vb = vTop === null ? yb / units : vTop - (yt - yb) / units, vt = vTop === null ? yt / units : vTop;
    this.quad(key, [ax, yb, az], [bx, yb, bz], [bx, yt, bz], [ax, yt, az], n, [[ua, vb], [ub, vb], [ub, vt], [ua, vt]], [cb, cb, ct, ct]);
  }
  top(key, x0, z0, x1, z1, y, units = 1, col = [1, 1, 1, 1]) {
    this.quad(key, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], [[x0 / units, -z1 / units], [x1 / units, -z1 / units], [x1 / units, -z0 / units], [x0 / units, -z0 / units]], col);
  }
  box(key, x0, y0, z0, x1, y1, z1, units = 1, shadeBottom = 0.75) {
    this.top(key, x0, z0, x1, z1, y1, units);
    this.wall(key, x0, z1, x1, z1, y0, y1, [0, 0, 1], units, shadeBottom);
    this.wall(key, x1, z0, x0, z0, y0, y1, [0, 0, -1], units, shadeBottom);
    this.wall(key, x1, z1, x1, z0, y0, y1, [1, 0, 0], units, shadeBottom);
    this.wall(key, x0, z0, x0, z1, y0, y1, [-1, 0, 0], units, shadeBottom);
  }
  build(materialFor, { castShadow = true, receiveShadow = true } = {}) {
    const meshes = [];
    for (const [key, g] of this.groups) {
      if (!g.pos.length) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(g.nor, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv, 2));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(g.col, 3));
      geo.computeBoundingSphere();
      const mesh = new THREE.Mesh(geo, materialFor(key));
      mesh.castShadow = castShadow; mesh.receiveShadow = receiveShadow;
      meshes.push(mesh);
    }
    return meshes;
  }
}

// Hand back the graphics memory of an area (or the homestead yard) as it closes. The browser would get to it in the end,
// but it cannot see how full the graphics memory is, and a phone may run short first. A texture is freed the first time
// something that used it closes. One that turns up again after that is shared (a wall, the water, a model's own), so it
// stays from then on. Materials are left alone: freeing the last one to use a shader throws the shader away too, and
// building it again is the wait engine.prepare() is there to avoid.
const freed = new WeakSet();
export function release(root) {
  const free = (t) => { if (t?.isTexture && !t.isRenderTargetTexture && !freed.has(t)) { freed.add(t); t.dispose(); } };
  root.traverse((o) => {
    o.geometry?.dispose();
    if (o.isInstancedMesh) o.dispose(); // where each copy stands
    for (const m of [o.material, o.customDepthMaterial].flat()) {
      if (!m) continue;
      Object.values(m).forEach(free);
      if (m.uniforms) for (const u of Object.values(m.uniforms)) free(u?.value);
    }
  });
}

const matCache = new Map();
// Lit, vertex-coloured material for a named texture. Keys like 'roof_teal' or 'timber'.
export function surfaceMat(key, { fade = true, emissiveMap = null, emissive = 0x000000, emissiveIntensity = 1, side = THREE.FrontSide, transparent = false, opacity = 1 } = {}) {
  const ck = `${key}:${fade}:${emissiveMap}:${side}:${transparent}`;
  if (matCache.has(ck)) return matCache.get(ck);
  const m = new THREE.MeshLambertMaterial({ map: tex(key), vertexColors: true, side, transparent, opacity });
  if (emissiveMap) { m.emissiveMap = tex(emissiveMap); m.emissive = new THREE.Color(emissive); m.emissiveIntensity = emissiveIntensity; }
  patchMaterial(m, { fade });
  matCache.set(ck, m);
  return m;
}

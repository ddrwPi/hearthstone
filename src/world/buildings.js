// Timber-framed buildings with stone bases, shingle roofs, glowing windows and flower boxes.
import * as THREE from 'three';
import { GeoBuilder, surfaceMat } from './geo.js';
import { flowerMesh } from './flowers.js';
import { buildBureau } from './bureau.js';
import { buildForge } from './forge.js';
import { buildHouse } from './house.js';
import { tex } from '../art/textures.js';
import { flowerSprite } from '../art/sprites.js';
import { spriteTexture } from '../art/pixel.js';

let windowMat = null;
export function getWindowMat() {
  if (windowMat) return windowMat;
  windowMat = surfaceMat('window', { emissiveMap: 'window_glow', emissive: 0xffb060, emissiveIntensity: 0 });
  // The Bureau's painted panes dim toward the arch. Ordinary window quads have white vertices.
  const base = windowMat.onBeforeCompile, baseKey = windowMat.customProgramCacheKey;
  windowMat.onBeforeCompile = (shader, renderer) => {
    base(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance *= vColor.rgb;`);
  };
  windowMat.customProgramCacheKey = () => `${baseKey()}:window`;
  return windowMat;
}

// After dark the only light on a roof is the moon's, which is blue, and blue light on a green or red roof is all
// but black (the cobbles, being grey, keep theirs). So building roofs carry a faint sheen in their own colour after
// dark, strongest toward the ridge where the moon would catch them (the slopes' vertex shade runs from 0.8 at the
// eave to 1.05 at the ridge). The world sets it with the windows (`World.setNight`).
export const ROOF_SHEEN = 0.5;
const roofMats = new Set();
export function setRoofSheen(n) { for (const m of roofMats) m.emissiveIntensity = n * ROOF_SHEEN; }
function roofMat(key) {
  const m = surfaceMat(key, { side: THREE.DoubleSide, emissiveMap: key, emissive: 0xb8c8ec, emissiveIntensity: 0 });
  if (roofMats.has(m)) return m;
  roofMats.add(m);
  const base = m.onBeforeCompile, baseKey = m.customProgramCacheKey;
  m.onBeforeCompile = (shader, renderer) => {
    base(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance *= clamp((vColor.r - 0.72) / 0.33, 0.2, 1.0);`);
  };
  m.customProgramCacheKey = () => `${baseKey()}:roof`;
  return m;
}

// A roof slope, its tiles running in rows up from the eave. The texture says how many world units one repeat of it
// covers (the drawn roofs are 8 rows over 2.5 units; the generated fallback is 4 rows a unit).
function slope(gb, key, a, b, c, d, units = tex(key).userData.units) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = new THREE.Vector3(...d), C = new THREE.Vector3(...c);
  const ab = B.clone().sub(A).normalize();
  const ad = D.clone().sub(A); const up = ad.clone().sub(ab.clone().multiplyScalar(ad.dot(ab))).normalize();
  const n = ab.clone().cross(up).normalize();
  const uv = (P) => { const v = P.clone().sub(A); return [v.dot(ab) / units, v.dot(up) / units]; };
  gb.quad(key, a, b, c, d, [n.x, n.y, n.z], [uv(A), uv(B), uv(C), uv(D)], [0.8, 0.8, 1.05, 1.05]);
}

function tri(gb, key, a, b, c, n, units = 2) {
  const uvOf = (p) => (n[2] !== 0 ? [p[0] / units, p[1] / units] : [p[2] / units, p[1] / units]);
  gb.quad(key, a, b, c, c, n, [uvOf(a), uvOf(b), uvOf(c), uvOf(c)], [0.95, 0.95, 1, 1]);
}

function flowerBox(group, x, y, z) {
  const flowers = flowerMesh('Box');
  if (flowers) {
    flowers.position.set(x, y, z + 0.16);
    group.add(flowers);
    return;
  }
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.22), surfaceMat('wood'));
  box.position.set(x, y, z + 0.12); box.castShadow = true; group.add(box);
  const t = spriteTexture(flowerSprite(['#e85a7a', '#f0c040', '#a070e0', '#f4f0e0'][Math.floor(Math.abs(x * 7 + z * 3)) % 4], Math.floor(x) % 4));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.75), new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide }));
  m.position.set(x, y + 0.42, z + 0.16); group.add(m);
}

// The cottage has a deep front stoop. The uprights and the old chimney stay in
// the same place from the first visit through the final house upgrade.
function cottageTrim(gb, x0, x1, y, z, wallH, floors) {
  const door = (x0 + x1) / 2;
  for (const side of [-1, 1]) {
    const x = door + side * 0.8;
    gb.box('stone', x - 0.14, y, z + 0.42, x + 0.14, y + 0.47, z + 0.7, 2);
    gb.box('wood', x - 0.09, y + 0.47, z + 0.47, x + 0.09, y + 2.14, z + 0.65);
    for (const h of [0.47, 1.91]) gb.box('metal', x - 0.12, y + h, z + 0.44, x + 0.12, y + h + 0.11, z + 0.68);
    const corner = side < 0 ? x0 : x1;
    gb.box('stone', corner - 0.16, y, z - 0.16, corner + 0.16, y + 0.98, z + 0.16, 2);
    gb.box('wood', corner - 0.11, y + 0.98, z - 0.11, corner + 0.11, y + wallH - 0.25, z + 0.11);
    const wx = corner - side;
    for (let floor = 0; floor < floors; floor++) {
      const wy = y + (floor ? 3.5 : 1.45);
      for (const h of [-0.52, 0.41]) gb.box('wood', wx - 0.57, wy + h, z, wx + 0.57, wy + h + 0.11, z + 0.13);
      for (const sx of [wx - 0.5, wx + 0.5]) gb.box('wood', sx - 0.09, wy - 0.41, z, sx + 0.09, wy + 0.41, z + 0.07);
    }
  }
  gb.box('wood', door - 0.97, y + 2.12, z + 0.47, door + 0.97, y + 2.26, z + 0.76);
  for (const h of [0.6, 1.57]) gb.box('metal', door - 0.56, y + h, z + 0.025, door - 0.12, y + h + 0.085, z + 0.07);
}

// A building whose windows stay dark after dark (the town going cold, Chapter 2).
let darkWindowMat = null;
const getDarkWindowMat = () => (darkWindowMat ||= surfaceMat('window', {}));

// The glimpse from the town bridge and the playable yard share the same exterior.
export function buildHomestead(site, level, baseY = 0) {
  return buildBuilding({
    ...site, id: 'homestead', level, door: site.x + site.w / 2, floors: level >= 2 ? 2 : 1,
    roof: ['roof_moss', 'roof_moss', 'roof_teal', 'roof_red'][level], chimney: level >= 1, banners: level >= 3,
  }, baseY, { ruined: level === 0 });
}

export function buildBuilding(def, baseY = 0, { ruined = false, dark = false, windowMat = null } = {}) {
  const materialFor = (key) => key === 'window' ? (dark ? getDarkWindowMat() : windowMat || getWindowMat()) : key.startsWith('roof') ? roofMat(key) : surfaceMat(key);
  if (def.id === 'homestead' || def.owner) {
    const house = buildHouse(def, baseY, materialFor);
    if (house) {
      if (def.id === 'homestead' && def.level) for (const x of [-1.6, 1.6]) flowerBox(house, x, 0.86, def.d / 2 + 0.2);
      return house;
    }
  }
  if (def.id === 'forge' && !ruined) {
    const forge = buildForge(def, baseY, materialFor);
    if (forge) {
      flowerBox(forge, 1.94, 0.87, def.d / 2 + 0.16);
      return forge;
    }
  }
  if (def.id === 'bureau' && !ruined) {
    const bureau = buildBureau(def, baseY, materialFor);
    if (bureau) return bureau;
  }
  const group = new THREE.Group();
  const gb = new GeoBuilder();
  const x0 = def.x, x1 = def.x + def.w, z0 = def.z, z1 = def.z + def.d;
  const cottage = def.id === 'homestead', dx = def.door ?? (x0 + x1) / 2;
  const floors = def.floors || 1;
  const wallH = ruined ? 1.3 : floors === 3 ? 6.2 : floors === 2 ? 4.5 : 2.8;
  const stoneH = ruined ? 1.3 : 0.95;
  const roofKey = def.roof || 'roof_teal';
  const y0 = baseY;

  gb.box('stone', x0 - 0.1, y0 - 0.2, z0 - 0.1, x1 + 0.1, y0 + 0.18, z1 + 0.1, 2);
  const walls = [[x0, z1, x1, z1, [0, 0, 1]], [x1, z0, x0, z0, [0, 0, -1]], [x1, z1, x1, z0, [1, 0, 0]], [x0, z0, x0, z1, [-1, 0, 0]]];
  if (ruined) {
    // Jagged masonry with an opening at the actual walk-in door. Both sides of
    // each broken wall are visible now that the roof has fallen in.
    for (const [ax, az, bx, bz, n] of walls) {
      const len = Math.hypot(bx - ax, bz - az), steps = Math.ceil(len / 0.5);
      for (let i = 0; i < steps; i++) {
        const t0 = i / steps, t1 = (i + 1) / steps, h = 0.5 + Math.abs(Math.sin(i * 2.3 + ax)) * 0.9;
        const x = ax + (bx - ax) * (t0 + t1) / 2, z = az + (bz - az) * (t0 + t1) / 2;
        if (n[2] === 1 && Math.abs(x - dx) < 0.65) continue;
        const w = n[2] ? len / steps / 2 : 0.13, d = n[0] ? len / steps / 2 : 0.13;
        gb.box('stone', x - w, y0, z - d, x + w, y0 + h, z + d, 2, 0.55);
      }
    }
    for (const x of [dx - 0.8, dx + 0.8]) gb.box('wood', x - 0.12, y0, z1 - 0.16, x + 0.12, y0 + 2.1, z1 + 0.16);
    gb.box('wood', dx - 1.04, y0 + 2.05, z1 - 0.18, dx + 1.1, y0 + 2.23, z1 + 0.18);
    gb.box('stone', dx - 0.8, y0, z1, dx + 0.8, y0 + 0.12, z1 + 0.55, 2);
    const cz = (z0 + z1) / 2 - 0.5;
    gb.box('stone_dark', x1 - 1.55, y0, cz - 0.44, x1 - 0.65, y0 + 1.05, cz + 0.44, 2);
    gb.box('stone', x1 - 1.4, y0 + 1.05, cz - 0.3, x1 - 0.8, y0 + 2.55, cz + 0.3, 2);
    gb.box('stone_dark', x1 - 1.4, y0 + 2.55, cz - 0.3, x1 - 1.1, y0 + 2.8, cz, 2);
    gb.box('wood', x0 + 0.4, y0 + 0.18, z0 + 0.5, x0 + 1.5, y0 + 0.32, z0 + 2.5);
    gb.box('plaza', x0 + 0.5, y0 + 0.32, z0 + 0.62, x0 + 1.4, y0 + 0.45, z0 + 2.35);
    const blanket = (x, z) => [x0 + x, y0 + 0.46, z0 + z];
    gb.quad('rug_red', blanket(0.47, 2.35), blanket(1.43, 2.35), blanket(1.43, 1.06), blanket(0.47, 1.06),
      [0, 1, 0], [[1, 0], [1, 1], [0, 1], [0, 0]]);
    gb.box('plaza', x0 + 0.59, y0 + 0.45, z0 + 0.63, x0 + 1.31, y0 + 0.58, z0 + 1.01);
  } else {
    for (const [ax, az, bx, bz, n] of walls) {
      gb.wall('stone', ax, az, bx, bz, y0, y0 + stoneH, n, 2, 0.6, 0.95);
      gb.wall('timber', ax, az, bx, bz, y0 + stoneH, y0 + wallH, n, 2, 0.9, 1);
    }
    if (floors === 2) gb.box('wood', x0 - 0.08, y0 + 2.55, z0 - 0.08, x1 + 0.08, y0 + 2.75, z1 + 0.08, 1);
    // Roof
    const oh = 0.4, ry = y0 + wallH, drop = 0.18;
    if (def.ridge === 'z') {
      const rh = def.w * 0.42 + 0.3, xc = (x0 + x1) / 2;
      slope(gb, roofKey, [x0 - oh, ry - drop, z0 - oh], [x0 - oh, ry - drop, z1 + oh], [xc, ry + rh, z1 + oh], [xc, ry + rh, z0 - oh]);
      slope(gb, roofKey, [x1 + oh, ry - drop, z1 + oh], [x1 + oh, ry - drop, z0 - oh], [xc, ry + rh, z0 - oh], [xc, ry + rh, z1 + oh]);
      tri(gb, 'timber', [x0, ry, z1], [x1, ry, z1], [xc, ry + rh - 0.1, z1], [0, 0, 1]);
      tri(gb, 'timber', [x1, ry, z0], [x0, ry, z0], [xc, ry + rh - 0.1, z0], [0, 0, -1]);
      gb.box('wood', xc - 0.12, ry + rh - 0.05, z0 - oh - 0.05, xc + 0.12, ry + rh + 0.12, z1 + oh + 0.05, 1);
      gb.box('wood', x0 - oh, ry - drop - 0.12, z1 + oh - 0.05, x1 + oh, ry - drop + 0.02, z1 + oh + 0.08, 1);
    } else {
      const rh = def.d * 0.42 + 0.3, zc = (z0 + z1) / 2;
      slope(gb, roofKey, [x0 - oh, ry - drop, z1 + oh], [x1 + oh, ry - drop, z1 + oh], [x1 + oh, ry + rh, zc], [x0 - oh, ry + rh, zc]);
      slope(gb, roofKey, [x1 + oh, ry - drop, z0 - oh], [x0 - oh, ry - drop, z0 - oh], [x0 - oh, ry + rh, zc], [x1 + oh, ry + rh, zc]);
      tri(gb, 'timber', [x0, ry, z0], [x0, ry, z1], [x0, ry + rh - 0.1, zc], [-1, 0, 0]);
      tri(gb, 'timber', [x1, ry, z1], [x1, ry, z0], [x1, ry + rh - 0.1, zc], [1, 0, 0]);
      gb.box('wood', x0 - oh - 0.05, ry + rh - 0.05, zc - 0.12, x1 + oh + 0.05, ry + rh + 0.12, zc + 0.12, 1);
    }
    if (def.chimney) {
      // Keep a gable's chimney near the ridge, clear of the neighbouring street on wide roofs.
      const cx = def.ridge === 'z' ? (x0 + x1) / 2 - 1.1 : x1 - 1.1, cz = def.ridge === 'z' ? z0 + 1.0 : (z0 + z1) / 2 - 0.5;
      gb.box('stone', cx - 0.3, ry - 0.5, cz - 0.3, cx + 0.3, ry + (def.ridge === 'z' ? def.w : def.d) * 0.42 + 1.0, cz + 0.3, 2);
      group.userData.chimney = [cx, ry + (def.ridge === 'z' ? def.w : def.d) * 0.42 + 1.1, cz]; // where its smoke comes out (world.js)
      if (cottage) {
        const top = group.userData.chimney[1];
        gb.box('stone_dark', cx - 0.4, top - 0.22, cz - 0.4, cx + 0.4, top, cz + 0.4, 2);
        gb.top('wall_top', cx - 0.23, cz - 0.23, cx + 0.23, cz + 0.23, top + 0.01);
      }
    }
    // Door with frame + awning
    if (cottage) cottageTrim(gb, x0, x1, y0, z1, wallH, floors);
    gb.quad('door', [dx - 0.55, y0 + 0.18, z1 + 0.02], [dx + 0.55, y0 + 0.18, z1 + 0.02], [dx + 0.55, y0 + 2.0, z1 + 0.02], [dx - 0.55, y0 + 2.0, z1 + 0.02], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]], [0.9, 0.9, 1, 1]);
    gb.box('wood', dx - 0.72, y0 + 0.18, z1, dx - 0.55, y0 + 2.12, z1 + 0.1, 1);
    gb.box('wood', dx + 0.55, y0 + 0.18, z1, dx + 0.72, y0 + 2.12, z1 + 0.1, 1);
    gb.box('wood', dx - 0.72, y0 + 2.0, z1, dx + 0.72, y0 + 2.16, z1 + 0.1, 1);
    slope(gb, roofKey, [dx - 0.95, y0 + 2.25, z1 + 0.75], [dx + 0.95, y0 + 2.25, z1 + 0.75], [dx + 0.95, y0 + 2.7, z1], [dx - 0.95, y0 + 2.7, z1]);
    gb.box('stone', dx - 0.8, y0 - 0.1, z1, dx + 0.8, y0 + 0.12, z1 + 0.55, 2);
    // Windows
    const win = (cx, cy, cz, n) => {
      const s = 0.42;
      if (n[2] !== 0) gb.quad('window', [cx - s, cy - s, cz], [cx + s, cy - s, cz], [cx + s, cy + s, cz], [cx - s, cy + s, cz], n, [[0, 0], [1, 0], [1, 1], [0, 1]]);
      else gb.quad('window', [cx, cy - s, cz + s * n[0]], [cx, cy - s, cz - s * n[0]], [cx, cy + s, cz - s * n[0]], [cx, cy + s, cz + s * n[0]], n, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    };
    const spacing = cottage ? Math.max(2, def.w - 2) : 2;
    for (let f = 0; f < floors; f++) {
      const wy = y0 + (f === 0 ? 1.45 : f === 1 ? 3.5 : 5.2);
      for (let wx = x0 + 1; wx < x1 - 0.5; wx += spacing) {
        if (f === 0 && Math.abs(wx - dx) < 1.2) continue;
        win(wx, wy, z1 + 0.025, [0, 0, 1]);
        if (f === 0) flowerBox(group, wx, wy - 0.62, z1);
      }
      win(x1 + 0.025, wy, (z0 + z1) / 2, [1, 0, 0]);
      win(x0 - 0.025, wy, (z0 + z1) / 2, [-1, 0, 0]);
    }
    // A roof whose ridge runs along the street turns one whole slope to the camera, square on and evenly lit, and
    // reads as a flat card. A board along its eave gives it an edge, and dormers break the slope up into shapes
    // with sides and shadows (their windows light at night with the rest). Every part stays below the ridge, so the
    // ground the building hides is the same (maps.js `roofAt`).
    if (def.ridge !== 'z') {
      const rh = def.d * 0.42 + 0.3, zc = (z0 + z1) / 2, half = def.d / 2 + oh, rise = rh + drop; // ry, oh, drop: the roof's, above
      gb.box('wood', x0 - oh - 0.04, ry - drop - 0.15, z1 + oh - 0.05, x1 + oh + 0.04, ry - drop + 0.01, z1 + oh + 0.07, 1);
      const yAt = (z) => ry - drop + rise * (1 - (z - zc) / half); // the front slope's height over z
      const zf = z1 - 0.25, ys = yAt(zf), yt = ys + Math.min(1.0, 0.3 * def.d - 0.35), yd = yt + 0.38, hw = 0.55, eo = 0.17;
      const zb = zc + Math.max(0.05, (1 - (yd + 0.06 - (ry - drop)) / rise) * half); // where the dormer's ridge meets the roof
      const n = def.dormers ?? Math.max(1, Math.round(def.w / 4.5));
      for (let i = 0; i < n; i++) {
        const dx = x0 + def.w * (i + 0.5) / n;
        gb.box('timber', dx - hw, ry, zb, dx + hw, yt, zf, 2);
        tri(gb, 'timber', [dx - hw, yt, zf], [dx + hw, yt, zf], [dx, yd - 0.06, zf], [0, 0, 1]);
        slope(gb, roofKey, [dx - hw - eo, yt - 0.04, zb], [dx - hw - eo, yt - 0.04, zf + 0.2], [dx, yd, zf + 0.2], [dx, yd, zb]);
        slope(gb, roofKey, [dx + hw + eo, yt - 0.04, zf + 0.2], [dx + hw + eo, yt - 0.04, zb], [dx, yd, zb], [dx, yd, zf + 0.2]);
        gb.box('wood', dx - 0.06, yd - 0.04, zb, dx + 0.06, yd + 0.06, zf + 0.22, 1); // its ridge
        if (i === 0) group.userData.dormerRidge = [dx, yd + 0.06, zf + 0.12];
        const s = Math.max(0.16, Math.min(0.3, (yt - ys) / 2 - 0.08)), wy = (ys + yt) / 2 + 0.06, wz = zf + 0.03;
        gb.quad('window', [dx - s, wy - s, wz], [dx + s, wy - s, wz], [dx + s, wy + s, wz], [dx - s, wy + s, wz], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]]);
        gb.box('wood', dx - s - 0.07, wy - s - 0.09, zf, dx + s + 0.07, wy - s - 0.01, zf + 0.09, 1); // sill
      }
    }
  }

  const meshes = gb.build(materialFor);
  meshes.forEach((m) => group.add(m));

  if (def.banners && !ruined) {
    const bmat = new THREE.MeshLambertMaterial({ map: surfaceMat('cloth_red').map, alphaTest: 0.5, side: THREE.DoubleSide });
    for (const bx of cottage ? [dx] : [x0 + 2, x1 - 2]) {
      const b = new THREE.Mesh(new THREE.PlaneGeometry(0.9, cottage ? 1.45 : 1.9), bmat);
      b.position.set(bx, y0 + (cottage ? 3.5 : 3.3), z1 + 0.06); b.castShadow = true; group.add(b);
    }
  }
  return group;
}

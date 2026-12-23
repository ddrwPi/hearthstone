// Paint the routes on the same ground that carries the actors. A few samples per tile
// describe the bends, while grain and individual stones stay locked to world pixels.
import * as THREE from 'three';
import { noise2, rng } from '../art/pixel.js';
import { tex } from '../art/textures.js';

const floors = { grass: 1, path: 2, dirt: 3, cobble: 4, plaza: 5 };
const cache = new WeakMap();
let grain;

function dataMap(w, h, fill, repeat = false) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) fill(data, (z * w + x) * 4, x, z);
  const map = new THREE.DataTexture(new Uint8Array(data.buffer), w, h);
  if (repeat) map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.minFilter = map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}

// Smooth the shape of the track across tile boundaries. Ignore the water and built
// edges, so a road running onto a bridge keeps its full width up to the first board.
function coverage({ id, w, d, tiles, props }, fountain) {
  const statue = props.find(p => p.kind === 'statue');
  // In the roofless house the meadow also runs beneath the boards and masonry.
  const samples = 4, ruin = id === 'home_0';
  const kinds = Uint8Array.from(tiles, t => ruin && t.t !== 'dirt' ? floors.grass : floors[t.t]);
  // Integrated smoothstep for a one-tile box. Cache the weights for each sub-tile.
  const falloff = (n) => {
    const u = THREE.MathUtils.clamp(0.5 + n / 2.6, 0, 1);
    return u * u * (3 - 2 * u);
  };
  const weights = Array.from({ length: samples }, (_, i) => {
    const a = (i + 0.5) / samples;
    return [-2, -1, 0, 1, 2].map(j => falloff(j + 1 - a) - falloff(j - a));
  });
  return dataMap(w * samples, d * samples, (data, i, u, v) => {
    const x = Math.floor(u / samples), z = Math.floor(v / samples);
    const wx = weights[u % samples], wz = weights[v % samples];
    const height = tiles[z * w + x].h;
    let sum = 0, road = 0, stone = 0, earth = 0, plaza = 0;
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      const f = wx[dx + 2] * wz[dz + 2];
      if (!f || x + dx < 0 || x + dx >= w || z + dz < 0 || z + dz >= d) continue;
      const neighbor = (z + dz) * w + x + dx, type = kinds[neighbor];
      if (!type || (!ruin && tiles[neighbor].h !== height)) continue;
      sum += f;
      if (type !== floors.grass) road += f;
      if (type === floors.cobble) stone += f;
      if (type === floors.dirt) earth += f;
      if (type === floors.plaza) plaza += f;
    }
    if (sum) {
      // Red gives the track outline. Green and blue describe cobbles and bare earth
      // within it. Only the remaining travelled ground gets fragments of old paving.
      data[i] = 255 * road / sum;
      const verge = road - plaza;
      data[i + 1] = verge > 0 ? 255 * stone / verge : 0;
      data[i + 2] = verge > 0 ? 255 * earth / verge : 0;
      // Follow the compass inlay and the monument's plinth in a single sweep.
      const px = (u + 0.5) / samples, pz = (v + 0.5) / samples;
      let paving = plaza / sum;
      if (fountain) {
        const dx = Math.abs(px - fountain.x), dz = Math.abs(pz - fountain.z);
        if (dx < 12 && dz < 12) {
          const radial = 9.84 - Math.sqrt(dx * dx + dz * dz);
          const crossing = Math.min(dx - (pz < fountain.z ? 4.5 : 3.5), dz - 2.5);
          paving = 0.5 + Math.max(radial, -crossing) * 0.54;
        }
      }
      if (statue) {
        const dx = px - statue.x, dz = pz - statue.z;
        if (Math.abs(dx) < 5.4 && dz > -6.3 && dz < 5.3) {
          const radial = 4.22 - Math.sqrt(dx * dx + dz * dz);
          const halfWidth = 2.4 + 1.1 * THREE.MathUtils.smoothstep(-dz, 4.5, 6.3);
          const approach = Math.min(halfWidth - Math.abs(dx), -dz - 1.7);
          paving = 0.5 + Math.max(radial, approach) * 0.54;
        }
      }
      data[i + 3] = 255 * paving;
    }
  });
}

// A tileable sheet of broad colour washes, a crumbling edge, fine grit, and
// clusters of gravel with a lit top and a short dark foot.
function roadGrain() {
  const n = noise2(338, 32), r = rng(601);
  const size = 256;
  const map = dataMap(size, size, (data, i, x, z) => {
    const broad = n(x / 8, z / 8), fine = n(x / 4, z / 4), grit = r();
    data[i] = broad * 255;
    data[i + 1] = (broad * 0.4 + fine * 0.3 + n(x / 2, z / 2) * 0.15 + grit * 0.15) * 255;
    data[i + 2] = grit * 255;
    data[i + 3] = 128;
  }, true);
  const dot = (x, z, c) => { map.image.data[4 * ((z & 255) * size + (x & 255)) + 3] = c; };
  for (let j = 0; j < 170; j++) {
    const px = r() * size, pz = r() * size;
    for (let k = 0; k < 4; k++) {
      const x = Math.floor(px + k * (r() - 0.5) * 6), z = Math.floor(pz + k * (r() - 0.5) * 5);
      const w = k ? 1 + Math.floor(r() * 2) : 2 + Math.floor(r() * 4);
      for (let a = 0; a < w; a++) {
        const h = Math.round(Math.sqrt((a + 0.5) * (w - a - 0.5)) * 0.9);
        dot(x + a, z, a === 0 ? 154 : 218);
        for (let b = 1; b < h; b++) dot(x + a, z + b, a === w - 1 ? 104 : 160);
        dot(x + a, z + h, 55);
      }
    }
  }
  return map;
}

const paint = /* glsl */`
  vec2 ground = vMapUv * vec2(1., -1.);
  vec2 pixel = (floor(ground * 32.) + 0.5) / 32.;
  vec4 detail = texture2D(hmGrain, pixel / 8.);
  vec4 wash = texture2D(hmGrain, pixel / 64.);
  vec4 field = texture2D(hmRoads, ground / hmExtent);
  float drift = (wash.r - .5) * .28 + (detail.g - .5) * .63 + (detail.b - .5) * .08;
  float wear = field.r + drift;
  float track = smoothstep(.54, 1., field.r + drift * .38);
  float stone = field.g, dust = smoothstep(.14, .74, field.b);
  float speck = detail.b - .5;
  float chip = detail.a - .502;
  vec3 turf = texture2D(hmGrass, vMapUv / hmGrassSize).rgb;
  turf *= 1. + (wash.r - .5) * .28 + (wash.g - .5) * .18;
  vec3 groundColor = turf;
  if (field.r > .0 || field.a > .0) {
    vec3 bed = texture2D(map, vMapUv * 1.7 / hmPlazaSize).rgb;
    vec3 setts = texture2D(hmCobble, (vMapUv + (wash.rg - .5) * .14) / hmCobbleSize).rgb;

    // Sun-baked clay fades to ochre at the shoulders. The same gravel lies in
    // the grass by the track and in the sandy mortar of the old paving.
    vec3 trail = mix(vec3(.18, .081, .034), vec3(.391, .215, .1), track);
    float clay = floor(7. * (wash.g * .64 + detail.g * .36)) / 7.;
    trail *= 1. + (clay - .43) * .56 + (detail.g - .5) * .42 + speck * .15;
    trail *= 1. - .36 * dust;
    float exposed = smoothstep(.625, .756, wash.r + (detail.g - .5) * .46 + (bed.r - .4) * .37);
    trail = mix(trail, bed * vec3(.725, .66, .58), exposed * .95 * (1. - dust));
    trail *= 1. + chip * (2.28 - .52 * track);
    turf *= 1. + smoothstep(.21, .5, wear) * vec3(.46, .04, -.16);
    turf *= 1. + chip * smoothstep(.12, .47, wear);

    float grassLine = smoothstep(.428, .562, wear + (setts.r - .134) * stone * 1.52);
    float cobbles = smoothstep(.397, .601, stone + drift * .73 + (setts.r - .165) * 1.53);
    float moss = smoothstep(.54, .84, wash.g + detail.r * .18 - track * .1);
    setts *= 1. + (wash.r - .5) * .59 + (wash.g - .5) * .44;
    setts *= mix(vec3(1.), vec3(1.18, 1.14, 1.07), track);
    setts = mix(setts, turf, moss * (1. - smoothstep(.048, .155, setts.r)) * .74);
    setts *= 1. + chip * (.91 - .63 * track);
    vec3 route = mix(trail, setts, cobbles);
    route *= .71 + .29 * smoothstep(.42, .78, wear);
    groundColor = mix(turf, route, grassLine);
    if (field.a > .42) {
      // Cut limestone, a band of slate and a thin brass line around a public square.
      float paving = field.a;
      vec3 flags = texture2D(map, vMapUv / hmPlazaSize).rgb;
      float rim = smoothstep(.426, .445, paving) - smoothstep(.663, .679, paving);
      vec3 slate = vec3(.064, .093, .129) * (.54 + .92 * bed.r + .16 * detail.g);
      vec3 border = mix(slate, bed * .70, smoothstep(.543, .552, paving));
      border *= .42 + .65 * smoothstep(.45, .468, paving) - .79 * smoothstep(.637, .652, paving);
      border += vec3(.55, .292, .084) * (smoothstep(.47, .48, paving) - smoothstep(.498, .514, paving));
      border += vec3(.10, .07, .037) * (smoothstep(.556, .565, paving) - smoothstep(.576, .58, paving));
      // Around the fountain the stones are cut to follow its bronze compass ring.
      vec2 radial = ground - hmCompass;
      float radius = length(radial);
      if (radius > 3.76 && radius < 9.25) {
        float angle = atan(radial.y, radial.x) / 6.2831853;
        vec2 course = vec2(angle * (radius < 7.3 ? 9. : 15.), radius / 3.92);
        vec3 roundel = texture2D(map, course).rgb;
        flags = roundel * (radius < 7.3 ? vec3(.96, .97, .99) : vec3(.89, .89, .9));
        flags *= 1. - .57 * smoothstep(9.16, 9.21, radius);
      }
      flags *= .94 + .12 * wash.g + .12 * (wash.r - .5);
      groundColor = mix(groundColor, flags, smoothstep(.50, .61, paving));
      groundColor = mix(groundColor, border, rim);
    }
  }
  diffuseColor.rgb *= groundColor;
`;

export function pathMaterial(def) {
  if (!['town', 'homestead', 'forest'].includes(def.kind) && def.id !== 'home_0') return null;
  if (cache.has(def)) return cache.get(def);
  grain ||= roadGrain();
  const compass = def.props.find(p => p.compass), roads = coverage(def, compass);
  const grass = tex('grass'), cobble = tex('cobble'), plaza = tex('plaza');
  const mat = new THREE.MeshLambertMaterial({ map: plaza, vertexColors: true });
  mat.customProgramCacheKey = () => 'hm:townPaths';
  mat.onBeforeCompile = shader => {
    const params = { hmRoads: roads, hmGrain: grain, hmGrass: grass, hmCobble: cobble,
      hmGrassSize: grass.userData.units, hmCobbleSize: cobble.userData.units, hmPlazaSize: plaza.userData.units,
      hmExtent: new THREE.Vector2(def.w, def.d), hmCompass: new THREE.Vector2(compass?.x ?? -20, compass?.z ?? -20) };
    for (const [name, value] of Object.entries(params)) shader.uniforms[name] = { value };
    shader.fragmentShader = `uniform sampler2D hmRoads, hmGrain, hmGrass, hmCobble;
      uniform float hmGrassSize, hmCobbleSize, hmPlazaSize;
      uniform vec2 hmExtent, hmCompass;
    ` + shader.fragmentShader.replace('#include <map_fragment>', paint);
  };
  const paths = { material: mat, has: key => !!floors[key] };
  cache.set(def, paths);
  return paths;
}

// The Blender scene keeps the three ruins, crossings and head pond in separate local frames.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { carvingMaterial, LEVEL } from './geo.js';
import { flights } from './steps.js';
import { loadParts } from './paintedParts.js';

let parts, painted, water;
export async function preloadWilderness() {
  parts = await loadParts('wilderness.glb', [
    'MerrowHouse', 'MerrowPost', 'MerrowStone', 'NameMoss', 'ValeMill', 'ElswythStand', 'HeadwaterCliff', 'Cascade',
    'MillBridge', 'WoodlandBridge', 'KnightBridge', 'IslandBridge', 'FishingPier',
    'Stair2W1H', 'Stair2W2H', 'Stair3W1H', 'Stair3W2H',
  ]);
}

function place(group, name) {
  painted ||= carvingMaterial();
  const mesh = new THREE.Mesh(parts[name], painted);
  mesh.name = name;
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

// The water mesh has UVs following time of flight over each ledge.
export function fallingWater() {
  const data = new Uint8Array(16 * 64 * 4);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 16; x++) {
    const wave = (y + x * 29 + (x * x % 13)) % 64;
    const color = wave < 7 || (wave > 36 && wave < 41) ? [228, 255, 250, 248]
      : x % 4 === 0 ? [93, 177, 200, 218] : [146, 219, 233, 230];
    data.set(color, (y * 16 + x) * 4);
  }
  const map = new THREE.DataTexture(data, 16, 64);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;
  return new THREE.MeshLambertMaterial({ map, vertexColors: true, transparent: true,
    emissive: 0x174353, emissiveIntensity: 0.42, depthWrite: false });
}

export function addWildernessProp(group, name, ctx) {
  if (!parts?.[name]) return false;
  place(group, name);
  if (name === 'MerrowPost') {
    const moss = place(group, 'NameMoss');
    ctx.anim(() => { moss.visible = !G.save?.land?.names?.includes('merrow'); });
  }
  if (name === 'HeadwaterCliff') {
    water ||= fallingWater();
    const stream = new THREE.Mesh(parts.Cascade, water);
    stream.name = 'Cascade';
    stream.renderOrder = 2;
    group.add(stream);
    // The rift pulls the stream uphill. Closing it restores the current
    // even before the player takes the driftwood out of the wheel.
    let last = G.elapsed;
    ctx.anim(t => {
      const speed = G.save?.land?.areas?.millwater?.rift ? 1.58 : -1.1;
      water.map.offset.y += (t - last) * speed;
      last = t;
    });
    const p = group.position;
    for (const [x, y, z] of [[1.08, 1.53, 1.37], [.88, .08, 2.15], [1.58, .08, 2.01], [2.16, .08, 2.05]]) {
      ctx.emitter({ kind: 'spray', rate: 7, x: p.x + x, y: p.y + y, z: p.z + z });
    }
  }
  return true;
}

// Only skip the tile mesh when a full replacement fits. Collision, foot height
// and routes still use the same stair ramps and level bridge tiles.
export function addWildernessTerrain(group, def, tile) {
  if (!parts || def.kind !== 'forest') return;
  const covered = new Set();
  for (const { tiles, ramp, x0, z0, x1, z1 } of flights(tile, def.w, def.d)) {
    if (!ramp || (ramp.dx ? x1 !== x0 : z1 !== z0)) continue;
    const name = 'Stair' + tiles.length + 'W' + (ramp.hi - ramp.lo) + 'H';
    if (!parts[name]) continue;
    const mesh = place(group, name);
    mesh.position.set((x0 + x1 + 1) / 2, ramp.lo * LEVEL, (z0 + z1 + 1) / 2);
    mesh.rotation.y = Math.atan2(-ramp.dx, -ramp.dz);
    for (const [x, z] of tiles) covered.add(tile(x, z));
  }
  for (const { model, x0, x1, z0, z1 } of def.decks) {
    if (!parts[model]) continue;
    place(group, model).position.set((x0 + x1 + 1) / 2, 0, (z0 + z1 + 1) / 2);
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) covered.add(tile(x, z));
  }
  return covered;
}

// The plaza's Blender model. The three pools, spillways and ember share the town clock.
// Splash empties in the source file mark where the streams meet the water.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { tex } from '../art/textures.js';
import { G } from '../core/state.js';
import { patchMaterial } from './geo.js';

// Compensate for the warm plaza atlas on the dry limestone. The cold day
// desaturates the gold leaf and the ember's painted orange facets.
const limestone = new THREE.Color(1.45, 1.82, 2.25), coldStone = new THREE.Color(.76, 1.24, 3.1);
const coldEmber = new THREE.Color(.21, .34, 2.7);
let template;

// Load before the title builds its first town. A missing model leaves the drawn fountain available.
export async function preloadFountain() {
  try {
    const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./models/grand-plaza-fountain.glb');
    const stone = patchMaterial(new THREE.MeshLambertMaterial({ vertexColors: true, color: limestone }));
    const pools = patchMaterial(new THREE.MeshLambertMaterial({
      map: tex('water').clone(), vertexColors: true, color: 0xdbf4ff, emissive: 0x174c76, emissiveIntensity: 0.52,
    }));
    const cascades = patchMaterial(new THREE.MeshBasicMaterial({
      map: flowTexture(), transparent: true, depthWrite: false,
    }));
    const ember = patchMaterial(new THREE.MeshLambertMaterial({
      vertexColors: true, emissive: 0xff8c1d, emissiveIntensity: 1.8,
    }));
    const materials = { Limestone: stone, Pools: pools, Cascades: cascades, Ember: ember };
    const splashes = [];
    const remaining = new Set(Object.keys(materials));
    scene.traverse(o => {
      if (o.name.startsWith('Splash_')) splashes.push(o.position);
      if (!o.isMesh) return;
      const name = o.material.name;
      if (!remaining.delete(name)) throw new Error('Unexpected fountain mesh: ' + name);
      o.material = materials[name];
      o.castShadow = name === 'Limestone';
      o.receiveShadow = o.castShadow || name === 'Pools';
      if (name === 'Cascades') o.renderOrder = 2;
    });
    if (remaining.size || !scene.getObjectByName('Ember')?.isMesh || !splashes.length) throw new Error('Missing fountain markers');
    template = { scene, stone, splashes, pools, cascades, ember };
  } catch (err) {
    console.warn('Using the drawn plaza fountain.', err);
  }
}

// Narrow streaks alternate between blue glass and white foam as the UVs travel down each spillway.
function flowTexture() {
  const pixels = new Uint8Array(8 * 32 * 4);
  for (let y = 0; y < 32; ++y) for (let x = 0; x < 8; ++x) {
    const glint = (y + (x * 11) + (y >> 3) * x) % 13 < 4;
    const color = glint ? [227, 253, 255, 245] : x % 3 ? [139, 211, 252, 193] : [79, 162, 217, 180];
    pixels.set(color, (y * 8 + x) * 4);
  }
  const map = new THREE.DataTexture(pixels, 8, 32);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;
  return map;
}

export function addFountain(group, ctx) {
  if (!template) return false;
  const { scene, stone, pools, cascades, ember, splashes } = template;
  // The drawn atlas becomes available after preloadTextures.
  if (!stone.map) {
    stone.map = tex('plaza').clone();
    stone.map.flipY = false;
  }
  const model = scene.clone();
  // World.dispose owns town geometry. Keep the preloaded copy for the next visit.
  model.traverse(o => { if (o.isMesh) o.geometry = o.geometry.clone(); });
  group.add(model);
  ctx.water(pools.map);
  const jewel = model.getObjectByName('Ember'), rest = jewel.position.y;
  // Borrow a lamp from the town pool so the ember lights the carvings after dark.
  const glow = new THREE.PointLight(0xffad50);
  glow.position.y = rest;
  Object.assign(glow.userData, { power: .38, reach: 6, on: () => !G.story?.fountainDead() });
  group.add(glow);
  ctx.lamp(glow);
  const scale = group.scale.x;
  const emit = (kind, at, rate) => {
    const v = at.clone().multiplyScalar(scale).add(group.position);
    ctx.emitter({ kind, rate, x: v.x, y: v.y, z: v.z });
  };
  emit('spray', new THREE.Vector3(0, rest - 0.83, 0), 4);
  for (const point of splashes) emit('drip', point, 5);

  const landings = splashes.length * 2, rainRings = 18;
  const ripples = new THREE.InstancedMesh(
    new THREE.RingGeometry(.85, 1, 20).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    landings + rainRings,
  );
  ripples.geometry.addEventListener('dispose', () => ripples.dispose());
  ripples.renderOrder = 1;
  group.add(ripples);
  const m = new THREE.Matrix4(), foam = new THREE.Color(0x96e3fa), tint = new THREE.Color();
  ctx.anim(t => {
    const wet = G.save?.time?.weather === 'rain', cold = G.story?.fountainDead();
    // The cold takes the heat out of the stone but the carp keep pouring.
    stone.color.copy(cold ? coldStone : limestone).multiplyScalar(wet ? .82 : 1);
    ember.emissiveIntensity = cold ? 0 : 1.8;
    if (cold) ember.color.copy(coldEmber);
    else ember.color.setScalar(1);
    cascades.map.offset.y = t * 1.93;
    jewel.rotation.y = t;
    jewel.position.y = rest + Math.sin(t * 2) * .05;
    // A pair of expanding wavelets per landing. Stagger the phases around the bowl.
    ripples.count = landings + (wet ? rainRings : 0);
    for (let i = 0; i < landings; i++) {
      const point = splashes[i >> 1];
      const age = (t * 1.15 + (i >> 1) * .37 + (i % 2) * .5) % 1;
      const size = (.022 + age * .18) * (point.y > 1 ? .57 : 1);
      ripples.setMatrixAt(i, m.makeScale(size, 1, size).setPosition(point));
      ripples.setColorAt(i, tint.copy(foam).multiplyScalar((1 - age) ** 1.6));
    }
    // Scatter raindrops between the pedestal and each rim in the same draw call.
    for (let i = landings; i < ripples.count; i++) {
      const cycle = t * 1.8 + i * .61, age = cycle % 1;
      const angle = i * 2.4 + Math.floor(cycle) * 4.1;
      const upper = i % 4 === 0;
      const radius = (.6 + .65 * ((i * .31 + Math.floor(cycle) * .57) % 1)) * (upper ? .53 : 1);
      const size = (.018 + age * .12) * (upper ? .6 : 1);
      ripples.setMatrixAt(i, m.makeScale(size, 1, size).setPosition(
        Math.sin(angle) * radius, upper ? 1.906 : .621, Math.cos(angle) * radius));
      ripples.setColorAt(i, tint.copy(foam).multiplyScalar((1 - age) * .7));
    }
    ripples.instanceMatrix.needsUpdate = ripples.instanceColor.needsUpdate = true;
  });
  return true;
}

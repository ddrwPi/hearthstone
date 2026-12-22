// The Bureau's two urns and smaller arrangements share the town's painted stone atlas.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { carvingMaterial } from './geo.js';

const geometry = new Map();
let still, swaying;

export async function preloadFlowers() {
  try {
    const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./models/flowers.glb');
    for (const name of ['UrnWest', 'UrnEast', 'Bed', 'Box', 'Wild0', 'Wild1', 'Wild2', 'Wild3']) {
      const mesh = scene.getObjectByName(name);
      const a = mesh?.geometry?.attributes;
      if (!mesh?.isMesh || !a?.position?.count || [a.normal, a.uv, a.color].some(attr => attr?.count !== a.position.count)) {
        throw new Error('Invalid flower mesh: ' + name);
      }
      geometry.set(name, mesh.geometry);
    }
    return true;
  } catch (err) {
    geometry.clear();
    console.warn('Using the drawn flowers.', err);
    return false;
  }
}

// Static placements share immutable geometry. Materials are resolved after preloadTextures.
export function flowerMesh(name) {
  const geo = geometry.get(name);
  if (!geo) return null;
  const mesh = new THREE.Mesh(geo, still ||= carvingMaterial());
  mesh.name = name;
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function wildflowerBatch(variant, list) {
  const name = 'Wild' + variant, source = geometry.get(name);
  if (!source) return null;
  // One instanced draw per colour. Keep the base fixed and bend the stems in the grass wind.
  swaying ||= carvingMaterial({ sway: 0.05, swayH: 0.62, fade: false });
  const mesh = new THREE.InstancedMesh(source.clone(), swaying, list.length);
  mesh.name = name;
  mesh.geometry.addEventListener('dispose', () => mesh.dispose());
  const m = new THREE.Matrix4(), scale = new THREE.Vector3();
  list.forEach(({ x, y, z, flip, s }, i) => {
    // Keep the blossoms facing up and toward the camera. Use the existing seeded flip and scale.
    m.makeRotationY((flip ? -0.38 : 0.38) + s - 1).scale(scale.setScalar(s)).setPosition(x, y, z);
    mesh.setMatrixAt(i, m);
  });
  mesh.computeBoundingSphere();
  return mesh;
}

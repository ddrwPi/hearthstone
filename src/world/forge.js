// Vane Forge shares the plaza's painted detail, clay roof sheen and window lights.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { carvingMaterial } from './geo.js';

let template, carving;

export async function preloadForge() {
  try {
    const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./models/vane-forge.glb');
    for (const name of ['Carving', 'Tiles', 'Glass']) {
      const obj = scene.getObjectByName(name);
      const a = obj?.geometry?.attributes;
      if (!obj?.isMesh || !a?.position?.count || [a.uv, a.normal, a.color].some(attr => attr?.count !== a.position.count)) {
        throw new Error('Invalid forge mesh: ' + name);
      }
    }
    if (!scene.getObjectByName('Flue')) throw new Error('Missing forge chimney marker');
    template = scene;
  } catch (err) {
    template = null;
    console.warn('Using the procedural forge.', err);
  }
}

export function buildForge(def, baseY, materialFor) {
  if (!template) return null;
  const group = template.clone();
  group.name = 'VaneForge';
  group.position.set(def.x + def.w / 2, baseY, def.z + def.d / 2);
  carving ||= carvingMaterial();
  const materials = { Carving: carving, Tiles: materialFor(def.roof), Glass: materialFor('window') };
  for (const [name, material] of Object.entries(materials)) {
    const mesh = group.getObjectByName(name);
    mesh.geometry = mesh.geometry.clone(); // The map owns geometry for this visit.
    mesh.material = material;
    mesh.castShadow = mesh.receiveShadow = true;
  }
  group.userData.chimney = group.getObjectByName('Flue').position.clone().add(group.position).toArray();
  return group;
}

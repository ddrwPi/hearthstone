// Each Blender house has an origin at its foundation and a marker in the chimney.
import { Group } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { carvingMaterial } from './geo.js';
import { RESIDENCES } from '../data/residences.js';

let levels, residences, carving;

function readHouse(scene, prefix, markers) {
  const parts = {};
  for (const key of markers.length ? ['Carving', 'Tiles', 'Glass'] : ['Carving']) {
    const mesh = scene.getObjectByName(prefix + key);
    const a = mesh?.geometry?.attributes;
    if (!mesh?.isMesh || !a?.position?.count || [a.uv, a.normal, a.color].some(attr => attr?.count !== a.position.count)) {
      throw new Error('Invalid house mesh: ' + prefix + key);
    }
    parts[key] = mesh;
  }
  for (const key of markers) {
    const marker = scene.getObjectByName(prefix + key);
    if (!marker || marker.isMesh || !marker.position.toArray().every(Number.isFinite)) {
      throw new Error('Invalid house marker: ' + prefix + key);
    }
    parts[key] = marker.position;
  }
  return parts;
}

export async function preloadHouse() {
  try {
    const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./models/homestead.glb');
    levels = [0, 1, 2, 3].map(level => readHouse(scene, 'Home' + level, level ? ['Flue', 'Perch'] : []));
  } catch (err) {
    levels = null;
    console.warn('Using the procedural homestead.', err);
  }
}

export async function preloadResidences() {
  try {
    const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./models/emberhollow-houses.glb');
    residences = new Map(RESIDENCES.map(({ owner }) => [owner, readHouse(scene, owner + '_', ['Flue'])]));
  } catch (err) {
    residences = null;
    console.warn('Using the procedural town houses.', err);
  }
}

export function buildHouse(def, baseY, materialFor) {
  const parts = def.owner ? residences?.get(def.owner) : levels?.[def.level];
  if (!parts) return null;
  const group = new Group();
  group.name = def.owner ? 'Residence_' + def.owner : 'Homestead' + def.level;
  group.position.set(def.x + def.w / 2, baseY, def.z + def.d / 2);
  const add = (source, material) => {
    const mesh = source.clone(false);
    mesh.geometry = source.geometry.clone(); // Upgrades and map changes dispose the previous house.
    mesh.material = material;
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  };
  add(parts.Carving, carving ||= carvingMaterial());
  if (parts.Flue) {
    add(parts.Tiles, materialFor(def.roof));
    add(parts.Glass, materialFor('window'));
    // Smoke and Soot live in separate groups and need world-space coordinates.
    group.userData.chimney = parts.Flue.clone().add(group.position).toArray();
    if (parts.Perch) group.userData.dormerRidge = parts.Perch.clone().add(group.position).toArray();
  }
  return group;
}

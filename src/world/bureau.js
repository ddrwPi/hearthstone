// The Guild Bureau shares the town's roof sheen, window lights and drawn textures.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { carvingMaterial } from './geo.js';

let template, carving;

export async function preloadBureau() {
  try {
    const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./models/guild-bureau.glb');
    const remaining = new Set(['Slate', 'Masonry', 'Oak', 'Glass', 'Carving']);
    scene.traverse(o => {
      if (!o.isMesh) return;
      const name = o.material.name;
      const { position, normal, uv, color } = o.geometry.attributes;
      if (!remaining.delete(name) || !position?.count || [normal, uv, color].some(a => a?.count !== position.count)) {
        throw new Error('Invalid Guild Bureau mesh: ' + name);
      }
    });
    if (remaining.size) throw new Error('Missing Guild Bureau meshes: ' + [...remaining].join(', '));
    template = scene;
  } catch (err) {
    template = null;
    console.warn('Using the procedural Guild Bureau.', err);
  }
}

export function buildBureau(def, baseY, materialFor) {
  if (!template) return null;
  // Resolve the atlas after preloadTextures. The exported UVs already match the town textures.
  carving ||= carvingMaterial();
  const materials = {
    Slate: materialFor('roof_slate'), Masonry: materialFor('stone'), Oak: materialFor('floor_oak'),
    Glass: materialFor('window'), Carving: carving,
  };
  const group = template.clone();
  group.name = 'GuildBureau';
  group.position.set(def.x + def.w / 2, baseY, def.z + def.d / 2);
  group.traverse(o => {
    if (!o.isMesh) return;
    // World.dispose frees the geometry for this visit.
    o.geometry = o.geometry.clone();
    o.material = materials[o.material.name];
    o.castShadow = o.receiveShadow = true;
  });
  return group;
}

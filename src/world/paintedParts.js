import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

// Each painted model exports named meshes with transforms baked into local geometry.
export async function loadParts(file, names) {
  try {
    const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./models/' + file);
    const geometry = {};
    for (const name of names) {
      const mesh = scene.getObjectByName(name);
      const a = mesh?.geometry?.attributes;
      if (!mesh?.isMesh || !a?.position?.count || [a.uv, a.normal, a.color].some(attr => attr?.count !== a.position.count)) {
        throw new Error('Invalid painted mesh: ' + name);
      }
      geometry[name] = mesh.geometry;
    }
    return geometry;
  } catch (err) {
    console.warn('Using the original artwork in place of ' + file, err);
    return null;
  }
}

// The stalls and travelling cart share the plaza palette and the town's day/night lanterns.
import * as THREE from 'three';
import { loadParts } from './paintedParts.js';
import { carvingMaterial } from './geo.js';
import { contactShadow } from './relief.js';

let stalls, cart, painted;

export async function preloadStalls() {
  stalls = await loadParts('market-stalls.glb', ['Fruit', 'Bakery', 'Glass']);
}

export async function preloadCart() {
  cart = await loadParts('pedlar-cart.glb', ['Cart', 'Glass', 'Cloth', 'Rail']);
  return !!cart;
}

// Share the immutable geometry at each location. The atlas loads after the models.
function assemble(group, parts, names, lanternMaterial) {
  painted ||= carvingMaterial();
  for (const name of names) {
    const mesh = new THREE.Mesh(parts[name], painted);
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  const glass = new THREE.Mesh(parts.Glass, lanternMaterial);
  glass.name = 'Glass';
  group.add(glass);
}

export function addStall(group, cloth, lanternMaterial) {
  if (!stalls) return false;
  const name = cloth === 'cloth_blue' ? 'Fruit' : 'Bakery';
  group.name = name + 'Stall';
  assemble(group, stalls, [name], lanternMaterial);
  group.add(contactShadow(2.68, 1.54, 0.52));
  return true;
}

export function addCart(group, prop, lanternMaterial) {
  if (!cart) return false;
  group.name = 'PedlarCart';
  group.scale.setScalar(prop.scale ?? 1);
  if (prop.offset) {
    group.position.x += prop.offset[0];
    group.position.z += prop.offset[1];
  }
  // Leave the carved horse visible at the timber yard.
  assemble(group, cart, ['Cart', prop.use?.frag === 'ember_cart' ? 'Rail' : 'Cloth'], lanternMaterial);
  const shadow = contactShadow(1.96, 1.56, 0.52);
  shadow.position.x = -0.14;
  group.add(shadow);
  return true;
}

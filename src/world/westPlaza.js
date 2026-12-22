// The stage, waypoint and street furniture west of the Grand Plaza fountain.
import * as THREE from 'three';
import { loadParts } from './paintedParts.js';
import { carvingMaterial, patchMaterial } from './geo.js';
import { contactShadow } from './relief.js';

const groups = {
  Stage: 'PerformanceStage', Board: 'BountyBoard', Bench: 'PlazaBench', Dais: 'WestWaypoint',
  Post: 'ArtisanPost', Anvil: 'ForgeAnvil', Brazier: 'ForgeBrazier', Barrel: 'ForgeBarrel', Lamp: 'PlazaLamp',
};
let parts, painted, magic, flame;

export async function preloadWestPlaza() {
  parts = await loadParts('west-plaza.glb', [
    ...Object.keys(groups), 'StageGlass', 'LampGlass', 'Runes', 'Crystal', 'Shards', 'Torch', 'ForgeFlame',
  ]);
  return hasWestPlaza();
}

export function hasWestPlaza() { return !!parts; }

function luminous(r, g, b) {
  const material = patchMaterial(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  material.color.setRGB(r, g, b);
  return material;
}

function addMesh(group, name, material) {
  const mesh = new THREE.Mesh(parts[name], material);
  mesh.name = name;
  mesh.castShadow = mesh.receiveShadow = material === painted;
  group.add(mesh);
  return mesh;
}

function addFire(group, ctx, name, y) {
  flame ||= luminous(1.85, 1.3, 0.94);
  const fire = addMesh(group, name, flame);
  fire.position.y = y;
  const phase = group.position.z;
  ctx.anim(t => {
    fire.rotation.y = t * 0.62 + phase;
    fire.scale.y = 1 + 0.11 * Math.sin(t * 7 + phase) + 0.055 * Math.sin(t * 13 - phase);
    fire.scale.x = 1 + 0.06 * Math.cos(t * 9 + phase);
  });
}

function addCrystal(group, ctx) {
  magic ||= luminous(1.3, 1.54, 2);
  const crystal = addMesh(group, 'Crystal', magic);
  const shards = addMesh(group, 'Shards', magic);
  const runes = addMesh(group, 'Runes', magic);
  const { x, y, z } = group.position;
  ctx.emitter({ kind: 'spark', x, y: y + 0.5, z: z + 0.1, rate: 3, spread: 0.28 });
  const hover = t => {
    crystal.position.y = 1.784 + Math.sin(t * 1.62) * 0.065;
    crystal.rotation.y = t * 0.33;
    shards.position.y = 1.435 + Math.sin(t * 2) * 0.06;
    shards.rotation.y = -t * 0.42;
    runes.rotation.y = t * 0.08;
  };
  hover(0);
  ctx.anim(hover);
}

export function addWestPlazaProp(group, p, ctx, lanternMaterial) {
  if (!parts) return false;
  painted ||= carvingMaterial();
  group.name = groups[p.plazaModel];
  addMesh(group, p.plazaModel, painted);
  switch (p.plazaModel) {
    case 'Stage':
      addMesh(group, 'StageGlass', lanternMaterial);
      break;
    case 'Lamp': {
      addMesh(group, 'LampGlass', lanternMaterial);
      const light = new THREE.PointLight(0xffb060, 0, 10, 1.6);
      light.position.y = 2.146;
      group.add(light);
      ctx.lamp(light);
      break;
    }
    case 'Bench':
      if (p.flip) group.rotation.y = Math.PI;
      group.add(contactShadow(1.94, 0.82, 0.52));
      break;
    case 'Board':
      group.add(contactShadow(2.28, 0.93, 0.5));
      break;
    case 'Dais':
      group.add(contactShadow(1.95, 1.95, 0.65));
      addCrystal(group, ctx);
      break;
    case 'Post':
      addFire(group, ctx, 'Torch', 2.75);
      break;
    case 'Brazier': {
      addFire(group, ctx, 'ForgeFlame', 0.85);
      const light = new THREE.PointLight(p.light, 0, 10, 1.6);
      light.position.set(p.lightAt[0], p.lightAt[1], p.lightAt[2] ?? 0.3);
      group.add(light);
      ctx.lamp(light);
      ctx.emitter({ kind: 'ember', x: p.x, y: group.position.y + 0.86, z: p.z, rate: p.embers, spread: 0.22, colors: p.emberColor });
      break;
    }
    case 'Anvil':
    case 'Barrel':
      group.add(contactShadow(1.04, 1.04, 0.54));
      break;
  }
  return true;
}

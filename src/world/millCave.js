// The entrance and cutaway share one Blender scene. Gameplay still uses the
// map's footprint and the same two-tile gate when the artwork is unavailable.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { tex } from '../art/textures.js';
import { carvingMaterial, surfaceMat } from './geo.js';
import { loadParts } from './paintedParts.js';
import { fallingWater } from './wilderness.js';
import { setCavePassage } from './millCaveMap.js';

let parts, paint, glow, spring, pool;
export async function preloadMillCave() {
  parts = await loadParts('millwater-cave.glb', [
    'Landing', 'Rock', 'Stream', 'Lode', 'Glow', 'Cover', 'Recess', 'Stone', 'Scales', 'Cloth', 'Camp', 'Shelf', 'Penny',
  ]);
}

function place(group, name, x = 0, y = 0, z = 0, material) {
  const mesh = new THREE.Mesh(parts[name], material || (paint ||= carvingMaterial()));
  mesh.name = name;
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = !material;
  group.add(mesh);
  return mesh;
}

function lamp(group, ctx, x, y, z, color, power, reach, on) {
  const light = new THREE.PointLight(color, 0, reach, 1.65);
  light.position.set(x, y, z);
  Object.assign(light.userData, { power, reach, on });
  group.add(light);
  ctx.lamp(light);
}

function block(group, x, y, z, w, h, d, key = 'stone_dark') {
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), surfaceMat(key));
  box.position.set(x, y, z);
  group.add(box);
  return box;
}

export function addCaveLanding(group, ctx) {
  lamp(group, ctx, 35.49, 1.07, 11.7, 0xffa146, .55, 5);
  if (parts) place(group, 'Landing', 33, 0, 12);
  return !!parts;
}

function water(group, ctx) {
  glow ||= new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.28, 1.48, 1.63) });
  place(group, 'Glow', 0, 0, 0, glow);
  spring ||= fallingWater();
  place(group, 'Lode', 0, 0, 0, spring);
  ctx.anim(t => { spring.map.offset.y = t * 1.4; });
  if (!pool) {
    const map = tex('water').clone();
    map.needsUpdate = true;
    pool = new THREE.MeshLambertMaterial({ map, vertexColors: true, emissive: 0x0a3d4a, emissiveIntensity: .68 });
  }
  place(group, 'Stream', 0, 0, 0, pool);
  ctx.water(pool.map);
  for (const x of [11.94, 12.42, 12.92]) ctx.emitter({ kind: 'spray', rate: 5, x, y: -.1, z: 5.39 });
  for (const [x, z] of [[9.94, 10.3], [14.21, 9.74], [12.92, 11.54]]) {
    ctx.emitter({ kind: 'drip', rate: .9, x, y: 2.7, z });
  }
}

// A small flash catches the light on the hem, the slot and the loose penny.
const gold = new THREE.MeshBasicMaterial({ color: 0xffed9b, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
function glint(group, ctx, x, y, z, visible) {
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.126), gold);
  gem.position.set(x, y, z);
  group.add(gem);
  ctx.anim(t => {
    const s = Math.max(0, Math.cos(2.4 * t)) ** 6;
    gem.visible = visible() && s > .03;
    gem.scale.set(.79 * s, 1.6 * s, .52 * s);
  });
}

export function buildMillCave(world) {
  const { group } = world, ctx = world.ctx(), a = G.save.land.areas.millwater;
  let wheel, cover, cloth, start;
  let open = a.cave === 'open';
  const room = new THREE.Group();
  group.add(room);
  if (parts) {
    place(group, 'Rock');
    water(group, ctx);
    place(group, 'Scales', 6, 0, 6);
    place(group, 'Camp', 21.5, 0, 7);
    cloth = place(group, 'Cloth', 6, 0, 6);
    const penny = place(group, 'Penny', 6.69, 1.112, 6.58);
    // The same penny turns up in the little blue dish when the stone rolls back.
    ctx.anim(t => {
      penny.visible = !a.cave || (room.visible && !a.secret);
      if (!room.visible || a.secret) return;
      const spin = start == null ? 0 : 1 - THREE.MathUtils.smoothstep(t - start, .58, 1.68);
      penny.position.set(19.924, .864 + .08 * spin, 2.685);
      penny.rotation.set(0, 12 * spin, 1.25 * spin, 'YXZ');
    });
    cover = place(group, 'Cover');
    wheel = place(group, 'Stone', 19, 1.16, 5.93);
    place(room, 'Recess');
    place(room, 'Shelf', 19, 0, 2.5);
    for (const [x, y, z] of [[17.78, 1.37, 2.525], [20.24, 1.22, 2.64]]) {
      const flame = new THREE.Mesh(new THREE.OctahedronGeometry(.064), gold);
      flame.position.set(x, y + .071, z);
      room.add(flame);
      ctx.anim(t => { flame.scale.y = 1.8 + Math.sin(t * 10 + x) * .28; });
    }
  } else {
    block(group, 6, .47, 6, 4, .94, 1.4, 'wood');
    block(group, 21.5, .65, 7, 2.85, 1.3, 1.54, 'wood');
    cloth = block(group, 6.35, 1, 6.23, .83, .12, .69, 'cloth_red');
    cover = block(group, 19, 1.32, 3.76, 6, 2.85, 3.26);
    wheel = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, .38, 20).rotateX(Math.PI / 2), surfaceMat('stone'));
    wheel.position.set(19, 1.16, 5.93);
    group.add(wheel);
    block(room, 19, .56, 2.5, 3.26, 1.12, .98, 'wood');
  }

  lamp(group, ctx, 7.48, 2.1, 6.6, 0xffa455, .83, 7.5);
  lamp(group, ctx, 12.6, 1.52, 6.28, 0x70dfff, .88, 7);
  lamp(group, ctx, 12.25, 1.62, 10.23, 0x49dbe3, 1.49, 8);
  lamp(group, ctx, 12.5, 2.55, 18.35, 0xffcd88, 1.53, 7);
  lamp(group, ctx, 19.57, 2.2, 7.81, 0xffb366, 1.04, 7);
  lamp(group, ctx, 19, 2.32, 3.65, 0xffac61, .72, 5, () => room.visible);
  lamp(group, ctx, 3.8, 1.4, 10.16, 0x61dccc, .44, 5);
  lamp(group, ctx, 21.95, 1.22, 10.52, 0x68e4d0, .47, 5);
  glint(group, ctx, 6.69, 1.15, 6.6, () => !a.cave);
  glint(group, ctx, 19, 1.16, 6.18, () => a.cave === 'penny');
  glint(room, ctx, 19.924, 1.03, 2.685, () => open && !a.secret);

  // Only animate an opening the player witnesses. Returning to an open room
  // restores the passage before saved positions or portal returns are checked.
  setCavePassage(world, open);
  const coverY = cover.position.y;
  const reveal = f => {
    const distance = 2.2 * f;
    wheel.position.x = 19 - distance;
    wheel.rotation.z = distance / 1.15;
    cover.visible = f < 1;
    cover.position.y = coverY - 5 * f;
    room.visible = f > .32;
  };
  reveal(open ? 1 : 0);
  cloth.visible = !a.cave;
  ctx.anim(t => {
    cloth.visible = !a.cave;
    if (open || a.cave !== 'open') return;
    start ??= t;
    const f = THREE.MathUtils.smoothstep(t - start, 0, 1.35);
    reveal(f);
    if (f === 1) {
      open = true;
      setCavePassage(world, true);
    }
  });
  return !!parts;
}

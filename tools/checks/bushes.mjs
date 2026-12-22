// Run with node tools/checks/bushes.mjs. Check the fade values sent to the foliage shader.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Actor } from '../../src/entities/actor.js';
import { Foliage } from '../../src/world/foliage.js';
import { SPRITE_TILT } from '../../src/world/geo.js';

const ctx = { fillRect() {}, createRadialGradient: () => ({ addColorStop() {} }) };
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 16 / 9, 1, 160);
camera.position.set(0, 17, 20); camera.lookAt(0, 0.6, 0); camera.updateMatrixWorld();
const actor = () => new Actor({ canvas: { width: 16, height: 24 }, parent: scene });
const player = actor(), enemy = actor(), foliage = new Foliage();
const geometry = () => new THREE.PlaneGeometry(2, 1.6).translate(0, 0.8, 0);
const batch = new THREE.InstancedMesh(geometry(), new THREE.MeshLambertMaterial(), 2);
const roots = [0, 4].map(x => ({ x, y: 0, z: 0.6, s: 1 }));
foliage.add(batch, roots);
const berry = new THREE.Mesh(geometry(), new THREE.MeshLambertMaterial());
berry.rotation.x = SPRITE_TILT; berry.position.set(4, 0, 0.85);
scene.add(batch, berry); foliage.add(berry);
let time = 0;
function tick(dt = 0.25) {
  scene.updateMatrixWorld();
  foliage.update(camera, time += dt, player, [enemy]);
}
const fade = (i) => batch.geometry.attributes.aFade.getX(i);
const berryFade = () => berry.geometry.attributes.aFade.getX(0);
enemy.group.visible = false;
player.group.position.z = 0.7; // in front, despite overlapping on screen
tick();
assert.equal(fade(0), 0);
player.group.position.z = 0.55; // just behind
tick(0.04);
const partial = fade(0);
tick();
assert(partial > 0 && partial < fade(0) && fade(0) < 1);
assert.equal(fade(1), 0);
assert.equal(berryFade(), 0);
player.invuln = 1; player.mesh.visible = false;
enemy.group.position.x = 4; enemy.group.visible = true;
tick();
assert(fade(0) > 0); // no pulsing during the player's damage blink
assert(fade(1) > 0 && berryFade() > 0);
assert(Math.abs(fade(1) * berryFade() - fade(0)) < 1e-5);
berry.visible = false; player.group.visible = false;
tick();
assert.equal(berryFade(), 0);
assert.equal(fade(0), 0);
assert(fade(1) > 0);
enemy.group.position.y = 3; // above the leaves on a raised ledge
tick(0.08);
assert(fade(1) > 0);
tick();
assert.equal(fade(1), 0);

// A narrow trunk with a canopy extending to the right, including a mirrored instance.
const width = 32, height = 48, data = new Uint8ClampedArray(width * height * 4);
for (let y = 0; y < height; y++) {
  for (let x = 15; x < (y < 24 ? width : 17); x++) data[(y * width + x) * 4 + 3] = 255;
}
const map = new THREE.CanvasTexture({ width, height, getContext: () => ({ getImageData: () => ({ width, height, data }) }) });
const tree = new THREE.InstancedMesh(new THREE.PlaneGeometry(4, 6).translate(0, 3, 0), new THREE.MeshLambertMaterial({ map }), 1);
const root = { x: 0, y: 0, z: 0, s: 1, flip: false };
scene.add(tree); foliage.add(tree, [root], 0.07, true);
const treeFade = () => tree.geometry.attributes.aFade.getX(0);
batch.visible = false;
enemy.group.position.set(0, 0, -0.6); // behind the trunk
tick();
assert(Math.abs(treeFade() - 0.7) < 1e-5);
assert.equal(tree.children[0].visible, true);
assert.equal(tree.children[0].material.depthWrite, false);
enemy.group.position.x = 1.2; // clear space beside the trunk
tick();
assert.equal(treeFade(), 0);
assert.equal(tree.children[0].visible, false);
enemy.group.position.z = -5.5; // behind the canopy
tick();
assert(Math.abs(treeFade() - 0.7) < 1e-5);
root.flip = true;
tick();
assert.equal(treeFade(), 0);
enemy.group.position.x = -1.2;
tick();
assert(treeFade() > 0);
enemy.group.position.set(0, 0, 0.2); // in front of the tree
tick();
assert.equal(treeFade(), 0);
batch.visible = true;
enemy.group.position.z = -0.5;
tick();
assert(Math.abs(treeFade() * fade(0) - 0.7) < 1e-5);
enemy.group.visible = false;
tick();
assert.equal(treeFade(), 0);
assert.equal(fade(0), 0);
console.log('Bush and tree fades pass for depth, movement, trunks, mirrored canopies, stacked foliage, harvesting, hidden actors and elevation.');

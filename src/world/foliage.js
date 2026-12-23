// Trees, bushes and characters are parallel cards. In the cards' coordinate system, projecting a
// point onto a nearer card just scales its offset from the camera by the ratio of depths.
import * as THREE from 'three';
import { patchMaterial, SPRITE_TILT } from './geo.js';

const C = Math.cos(SPRITE_TILT), S = Math.sin(SPRITE_TILT);
const FADE = 0.7; // 30% opacity when foliage covers a character
// A mote stretches in place and a floating wisp bobs 0.3 units. Only widen the
// exit threshold for the part that actually triggered the fade.
const EXIT_X = 0.1, EXIT_Y = 0.32, EXIT_DEPTH = 0.07, EXIT_VIEW = 0.4, HOLD = 0.08;
const corner = new THREE.Vector3(), view = new THREE.Matrix4(), frustum = new THREE.Frustum(), outer = new THREE.Frustum();

// A tree has a lot of empty space beside its trunk and between its branches. Cache the
// sprite once and check only the small rectangle where an actor could be hidden.
const treeMasks = new WeakMap();
function treeMask(canvas) {
  if (!canvas?.getContext) return null;
  if (!treeMasks.has(canvas)) treeMasks.set(canvas, canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height));
  return treeMasks.get(canvas);
}

function touchesTree({ width, height, data }, x, y, rx, ry) {
  const x0 = Math.max(0, Math.floor((0.5 + x - rx) * width)), x1 = Math.min(width, Math.ceil((0.5 + x + rx) * width));
  const y0 = Math.max(0, Math.floor((0.5 - y - ry) * height)), y1 = Math.min(height, Math.ceil((0.5 - y + ry) * height));
  for (let row = y0; row < y1; row++) {
    for (let col = x0; col < x1; col++) if (data[(row * width + col) * 4 + 3] >= 128) return true;
  }
  return false;
}

function coveredPart(parts, x, y, z, w, h, mask, flip, previous) {
  const depth = S * y - C * z;
  if (depth <= 0) return null;
  const mid = C * y + S * z + h / 2;
  for (const p of parts) {
    const keep = p.id === previous?.id;
    if ((!p.inView && !keep) || depth > p.depth + (keep ? EXIT_DEPTH : 0.001)) continue;
    const rx = p.halfW * depth + (keep ? EXIT_X : 0), ry = p.halfH * depth + (keep ? EXIT_Y : 0);
    const cx = p.x * depth - x, dx = Math.max(0, Math.abs(cx) - rx);
    if (dx > w / 2) continue;
    const cy = p.y * depth - mid, dy = Math.max(0, Math.abs(cy) - ry);
    if (dy > h / 2) continue;
    if (mask) {
      if (touchesTree(mask, (flip ? -cx : cx) / w, cy / h, rx / w, ry / h)) return p;
    } else if ((dx / w) ** 2 + (dy / h) ** 2 < 0.25) return p;
  }
  return null;
}

export class Foliage {
  constructor() {
    this.batches = [];
    this.covered = new WeakMap(); // keyed by root, so clearing brush can move a plant to another instance slot
  }

  add(mesh, list = null, sway = 0, tree = false) {
    const geo = mesh.geometry, { width, height } = geo.parameters;
    const fade = list ? new THREE.InstancedBufferAttribute(new Float32Array(list.length), 1)
      : new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count), 1);
    geo.setAttribute('aFade', fade.setUsage(THREE.DynamicDrawUsage));
    // A faded crown must not write its depth over the actor or the focus pass will blur
    // the actor too. Share the geometry and transforms, drawing the extra layer only when needed.
    const opts = { sway, swayH: height, fade: false, foliage: true };
    const mat = mesh.material.clone();
    mat.transparent = true; mat.depthWrite = false; mat.forceSinglePass = true;
    patchMaterial(mesh.material, opts); patchMaterial(mat, opts);
    const layer = list ? new THREE.InstancedMesh(geo, mat, 0) : new THREE.Mesh(geo, mat);
    if (list) { layer.instanceMatrix = mesh.instanceMatrix; layer.instanceColor = mesh.instanceColor; }
    layer.renderOrder = 3; layer.visible = false;
    mesh.add(layer);
    this.batches.push({ mesh, list, fade, width, height, layer, mask: tree && treeMask(mat.map?.image) });
  }

  update(camera, time, player, entities) {
    if (!this.batches.length) return;
    const dt = this.lastTime == null ? 1 : time - this.lastTime;
    this.lastTime = time;
    const cam = camera.position, parts = [], active = [];
    let actorReach = 0;
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    outer.copy(frustum);
    for (const plane of outer.planes) plane.constant += EXIT_VIEW;
    const collect = (mesh) => {
      if (!mesh.userData.actorPart) return;
      const inView = frustum.intersectsObject(mesh);
      if (!inView && !outer.intersectsObject(mesh)) return;
      const pos = mesh.geometry.attributes.position;
      let left = Infinity, right = -Infinity, bottom = Infinity, top = -Infinity, depth;
      for (let i = 0; i < pos.count; i++) {
        corner.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld).sub(cam);
        const up = C * corner.y + S * corner.z;
        depth = S * corner.y - C * corner.z;
        left = Math.min(left, corner.x); right = Math.max(right, corner.x);
        bottom = Math.min(bottom, up); top = Math.max(top, up);
      }
      if (depth <= 0) return;
      // A nearer tree can cover an actor only between the camera and the actor's
      // outer edge. Skip the distant woods before testing individual character parts.
      actorReach = Math.max(actorReach, Math.abs(left), Math.abs(right));
      // Leave out the transparent padding around each animation frame.
      parts.push({ id: mesh.id, time, inView, depth, layers: 0, x: (left + right) / (2 * depth), y: (bottom + top) / (2 * depth),
        halfW: (right - left) * 0.39 / depth, halfH: (top - bottom) * 0.47 / depth });
    };
    if (player?.group.visible) {
      player.group.traverseVisible(collect);
      if (!player.mesh.visible && player.invuln > 0) collect(player.mesh); // damage blink
    }
    for (const e of entities) e.group?.traverseVisible(collect);

    for (const { mesh, list, fade, width, height, layer, mask } of this.batches) {
      const m = mesh.matrixWorld.elements;
      layer.visible = false;
      if (list) {
        layer.count = mesh.count;
        layer.boundingSphere = mesh.boundingSphere;
      }
      for (let i = 0; i < (list ? list.length : 1); i++) {
        const it = list?.[i], s = it ? it.s : mesh.scale.x;
        const x = (it ? it.x : m[12]) - cam.x;
        const root = it || mesh, old = fade.getX(i), previous = old ? this.covered.get(root) : null;
        const part = mesh.visible && Math.abs(x) <= actorReach + width * s / 2 + EXIT_X && coveredPart(parts, x,
          (it ? it.y : m[13]) - cam.y, (it ? it.z : m[14]) - cam.z, width * s, height * s, mask, it?.flip, previous);
        if (!part && !old) continue;
        if (part) {
          part.layers++;
          this.covered.set(root, part);
        } else if (mesh.visible && previous && time - previous.time < HOLD) {
          // Ignore a brief disappearance, e.g. a held item blinking with its owner.
          layer.visible = true;
          continue;
        } else if (previous) this.covered.delete(root);
        active.push({ fade, i, part, layer, old });
      }
    }
    // A stack of trees and bushes should let through as much light as one faded plant.
    for (const { fade, i, part, layer, old } of active) {
      const target = part ? FADE ** (1 / part.layers) : 0;
      const step = dt * FADE / (target > old ? 0.1 : 0.18);
      const value = Math.fround(THREE.MathUtils.clamp(target, old - step, old + step));
      if (value > 0) layer.visible = true;
      if (value === old) continue;
      if (fade.isInstancedBufferAttribute) fade.setX(i, value);
      else fade.array.fill(value);
      fade.needsUpdate = true;
    }
  }
}

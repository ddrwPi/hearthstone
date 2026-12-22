// Field work plays whole illustrated frames, just like the player's combat
// animations. Each pair is the time in seconds and the new sheet column.
// Reuse the carry and reach drawings on recovery, never the overhead windup.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { CHAR_PPU, FRAME_W, FRAME_H } from '../art/characters.js';
import { dressSheet, dressedLook } from '../art/wardrobe.js';
import { WORK_W, WORK_H, WORK_COLS, WORK_ROWS, workSheet, workRow } from '../art/workSheets.js';
import { spriteTexture, PixelBuffer } from '../art/pixel.js';
import { SPRITE_TILT } from '../world/geo.js';

export const CLIPS = {
  plant: {
    duration: 0.86, contact: 0.54, sound: 0.31, release: 0.38, flight: 0.16, spread: 0.08,
    frames: [[0, 0], [0.11, 1], [0.28, 2], [0.50, 3], [0.64, 2], [0.71, 1], [0.80, 0]],
  },
  water: {
    duration: 0.90, contact: 0.50, sound: 0.29, release: 0.32, flight: 0.18, spread: 0.26,
    frames: [[0, 0], [0.12, 1], [0.29, 2], [0.59, 3], [0.70, 2], [0.77, 1], [0.84, 0]],
  },
  chop: {
    duration: 0.80, contact: 0.44, sound: 0.44,
    frames: [[0, 0], [0.11, 1], [0.31, 2], [0.39, 3], [0.56, 2], [0.68, 0]],
  },
  mine: {
    duration: 0.88, contact: 0.49, sound: 0.49,
    frames: [[0, 0], [0.12, 1], [0.36, 2], [0.44, 3], [0.63, 2], [0.76, 0]],
  },
  pickup: { duration: 0.35, contact: 0.35, sound: 0 },
};
const PX = 1 / CHAR_PPU;
const axis = new THREE.Vector3(1, 0, 0);

// Source pixels relative to the soles on the release drawing (column 2).
// Rows are front, back, and profile. The right profile mirrors the left.
const RELEASE = {
  plant: [[-32, 15], [-37, 47], [-47, 10]],
  water: [[12, 22], [-49, 51], [-55, 27]],
};

export function syncWork(pl) {
  pl.mesh.scale.set(WORK_W / FRAME_W, WORK_H / FRAME_H, 1);
}

function bindSheet(pl, w, sheet) {
  if (pl.workTex?.image !== sheet) {
    pl.workTex?.dispose();
    pl.workTex = spriteTexture(sheet);
    pl.workTex.minFilter = pl.tex.minFilter;
  }
  const tex = pl.workTex;
  tex.repeat.set(w.flip / WORK_COLS, 1 / WORK_ROWS);
  tex.offset.y = 1 - (w.row + 1) / WORK_ROWS;
  pl.mat.map = pl.mat.emissiveMap = pl.mesh.customDepthMaterial.map = tex;
  syncWork(pl);
}

// The menu can open mid-swing. Replace the costume without replaying the hit.
export function refreshWork(pl, look) {
  const w = pl.work;
  const image = dressSheet(workSheet(look.sheet), look, true);
  if (!image || image === w.sheet) return;
  w.sheet = image;
  bindSheet(pl, w, image);
  pl.workTex.offset.x = (w.frame + (w.flip < 0 ? 1 : 0)) / WORK_COLS;
}

function showFrame(pl, w, t) {
  const frame = w.frames.findLast(([start]) => t >= start)[1];
  if (frame === w.frame) return;
  w.frame = frame;
  // With a negative repeat, the UVs start at the right edge of this same cell.
  pl.workTex.offset.x = (frame + (w.flip < 0 ? 1 : 0)) / WORK_COLS;
}

// Droplets and seeds travel in world space, from the moving tool to the selected plot.
// Small opaque pixels stay legible in sunlight, when the normal additive sparks wash out.
function makeStream(water) {
  const b = new PixelBuffer(5, 6);
  b.template(['..h', '.hcc', 'hccc', '.ccs'], water
    ? { h: '#eaffff', c: '#77dcff', s: '#388dce' }
    : { h: '#fff1aa', c: '#ecb35b', s: '#aa622a' }, 0, 1);
  b.outline(0.4, water ? '#388abd' : '#663625');
  const map = spriteTexture(b.toCanvas());
  const pixel = (water ? 0.85 : 1.1) * PX;
  const geo = new THREE.PlaneGeometry(b.w * pixel, b.h * pixel);
  geo.rotateX(SPRITE_TILT);
  const drops = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map, alphaTest: 0.5 }), water ? 34 : 5);
  drops.frustumCulled = false; drops.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return drops;
}

const point = new THREE.Vector3(), matrix = new THREE.Matrix4();
function pour(w, t) {
  // All the drops leave during the open-palm or tilted-can frame. Compute each
  // from its own release time, including on a slow frame that spans a pose change.
  const { origin, target, stream, kind, flight, release, spread } = w;
  const n = stream.instanceMatrix.count;
  stream.count = 0;
  for (let i = 0; i < n; i++) {
    const u = (t - release - i / (n - 1) * spread) / flight;
    if (u < 0 || u > 1) continue;
    point.lerpVectors(origin, target, u);
    point.x += Math.cos(i * 2.4) * 0.11 * u;
    point.z += Math.sin(i * 2.4) * 0.09 * u;
    point.y += (kind === 'water' ? 0.16 : 0.23) * u * (1 - u);
    stream.setMatrixAt(stream.count++, matrix.makeTranslation(point));
  }
  stream.instanceMatrix.needsUpdate = true;
}

function tend(pl, w, node) {
  const [x, y] = RELEASE[w.kind][w.row % 3];
  w.origin = new THREE.Vector3(x * w.flip * PX, y * PX, 0).applyAxisAngle(axis, SPRITE_TILT);
  const streams = pl.workStreams ||= {};
  w.stream = streams[w.kind] ||= makeStream(w.kind === 'water');
  w.stream.count = 0;
  pl.group.add(w.stream);
  // Aim inside the chosen bed, including when the player stands on its edge.
  w.target = new THREE.Vector3(node.x, G.world.heightAt(node.x, node.z) + 0.16, node.z).sub(pl.pos);
  w.target.x += THREE.MathUtils.clamp(w.origin.x * 1.12 - w.target.x, -0.31, 0.31);
  // From behind, the can hides the near edge of the bed. Aim past it.
  w.target.z += w.row % 3 === 1 && w.target.z < -0.7
    ? -0.18 : THREE.MathUtils.clamp(0.06 - w.target.z, -0.25, 0.30);
  w.hit = w.target.clone().add(pl.pos);
}

export function startWork(pl, kind, node, done) {
  pl.faceToward(node.x - pl.pos.x, node.z - pl.pos.z);
  pl.lean = pl.leanTo = 0; pl.setShear(0); pl.squash = 1;
  pl.mesh.scale.setScalar(1); pl.mesh.position.y = 0;
  const dir = pl.dirRow(), row = workRow(kind, dir);
  const sheet = row >= 0 ? dressSheet(workSheet(G.save.look?.sheet), dressedLook(G.save.look, G.save.equip), true) : null;
  // On a diagonal, keep the working hand on the target side. The front
  // watering drawing is the only one with its spout on the right.
  const right = dir === 0 && kind === 'water';
  const mirror = right ? pl.face.x < -0.1 : pl.face.x > 0.1;
  const w = pl.work = { ...CLIPS[kind], kind, done, row, sheet, flip: mirror ? -1 : 1 };
  if (sheet) bindSheet(pl, w, sheet);
  if (w.flight) tend(pl, w, node);
  else if (kind !== 'pickup') {
    // Chips scatter from the near face of the resource as the blade lands.
    const ground = G.world.heightAt(node.x, node.z);
    w.hit = new THREE.Vector3(node.x - pl.face.x * 0.25, ground + 0.28, node.z - pl.face.y * 0.25);
  }
  updateWork(pl);
}

export function updateWork(pl) {
  const w = pl.work, t = pl.stateT;
  if (w.sheet) showFrame(pl, w, w.done && t >= w.contact ? w.contact : t);
  else pl.setFrame(0, pl.walkRow());
  if (w.stream) pour(w, t);
  if (t >= w.sound) { Audio.sfx('trade_' + w.kind); w.sound = Infinity; }
  if (t >= w.contact && w.done) { const done = w.done; w.done = null; done(w.hit); }
  if (t >= w.duration) stopWork(pl);
}

export function stopWork(pl) {
  if (!pl.work) return;
  pl.work.stream?.removeFromParent();
  pl.mat.map = pl.mat.emissiveMap = pl.mesh.customDepthMaterial.map = pl.tex;
  pl.mesh.scale.setScalar(1);
  pl.work = null; pl.squash = 1; pl.leanTo = 0;
  pl.state = 'move'; pl.setFrame(0, pl.walkRow());
}

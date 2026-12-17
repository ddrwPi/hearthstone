// Drawn furniture with real depth.
//
// A drawn piece is one picture, seen from the south and from above. Stood up as a single card it looks pasted
// on: the room's light falls on it as on a wall, its shadow is a sliver, and nothing is under it. Here the same
// picture is wrapped over the planes the piece really has: a front face, a top, and what rises behind the top
// (or legs, a table top, and what stands on it), each placed where that part of the piece is in the room. The
// top then takes the light from above and the fire's light from the side, shadows fall on it and from it, and a
// soft shadow lies under it on the boards.
//
// The camera follows but never turns, so a picture wrapped this way still shows exactly as it was drawn.
import * as THREE from 'three';
import { patchMaterial, SPRITE_PPU } from './geo.js';
import { spriteTexture } from '../art/pixel.js';
import { CAM_OFFSET } from '../core/engine.js';

const PITCH = Math.atan2(CAM_OFFSET.y, CAM_OFFSET.z), COS = Math.cos(PITCH), SIN = Math.sin(PITCH); // how far the camera looks down

// Where each picture folds, as fractions of its height from the bottom: `front` is the row where the front face
// ends and the top begins, `top` the row where the top ends. With `legs`, the picture is a top on legs instead:
// `front` and `top` are the nearest and furthest rows of the table top, and the legs stand under its middle.
// `inset` narrows the body (for the shadow and the sides) when the picture has things sticking out sideways.
// A piece not listed here stands as a plain card.
export const RELIEF = {
  chest: { front: 0.62, top: 0.97 },
  // The house (art-src/home_furniture.png): drawn from the camera's own angle, so these fold cleanly.
  bed: { front: 0.30, top: 0.78, inset: 0.03 },
  bedroll: { front: 0.10, top: 0.97, inset: 0.04 },
  bramchair: { front: 0.28, top: 0.52, inset: 0.06 },
  stool: { front: 0.62, top: 0.97, legs: true },
  suppertable: { front: 0.40, top: 0.98, inset: 0.02 },
  longtable: { front: 0.44, top: 0.87, inset: 0.02 },
  coldgrate: { front: 0.78, top: 0.98, inset: 0.03 },
  greathearth: { front: 0.68, top: 0.80, inset: 0.04 },
  // art-src/home_dressing.png
  washstand: { front: 0.52, top: 0.82, inset: 0.04 },
  wardrobe: { front: 0.82, top: 0.99, inset: 0.02 },
  guestbed: { front: 0.32, top: 0.78, inset: 0.03 },
  keep_basket: { front: 0.45, top: 0.95, inset: 0.05 },
  // art-src/home_keepsakes1.png: the reading lamp is drawn standing on its bedside table
  keep_lamp: { front: 0.35, top: 0.61, inset: 0.03 },
  // art-src/home_keepsakes2.png: the window stands on the wall and its sill is a real shelf (`shelf` in props.js)
  windowsill: { front: 0.146, top: 0.25 },
  // art-src/cellar_props.png (Chapter 2): the boxy pieces; the ladder, the hearth foot and the peg post stand as cards against walls
  trunk: { front: 0.58, top: 0.97, inset: 0.02 },
  chessbox: { front: 0.62, top: 0.97, inset: 0.03 },
  cellarshelf: { front: 0.90, top: 0.99, inset: 0.02 },
  cellarpost: { front: 0.95, top: 0.995, inset: 0.04 },
  // art-src/halls_props.png: the coach (drawn side-on from above, its roof the top) and the chess table on its pedestal
  coach: { front: 0.70, top: 0.90, inset: 0.06 },
  chesstable: { front: 0.47, top: 0.95, legs: true },
  // Outdoors (WORLD_PLAN.md §8, step 0). Drawn from the front and above, so each folds where its front face meets
  // its top; a tall piece (a stele, a statue, a standing stone) folds only its base, and the rest stands at the
  // back of that base. Pieces with no top (signs, standards, the rack, the target, the gong, a person) stay cards
  // and get only the shadow.
  brazier: { front: 0.50, top: 0.68, legs: true },
  urn: { front: 0.56, top: 0.88, inset: 0.10 },
  statue: { front: 0.05, top: 0.10, inset: 0.15 },
  stele: { front: 0.07, top: 0.12, inset: 0.12 },
  waypoint: { front: 0.12, top: 0.27, inset: 0.15 },
  cart: { front: 0.42, top: 0.60, inset: 0.08 },
  scrapheap: { front: 0.32, top: 0.62, inset: 0.08 },
  ingots: { front: 0.42, top: 0.62, inset: 0.03 },
  salvagebench: { front: 0.60, top: 0.78, inset: 0.04 },
  pylon: { front: 0.10, top: 0.16, inset: 0.15 },
  supplies: { front: 0.58, top: 0.90, inset: 0.06 },
  tub: { front: 0.48, top: 0.80, inset: 0.03 },
  kennel: { front: 0.50, top: 0.90, inset: 0.05 },
  trough: { front: 0.50, top: 0.85, inset: 0.04 },
  stonelantern: { front: 0.10, top: 0.17, inset: 0.15 },
  flowerbed: { front: 0.36, top: 0.52, inset: 0.02 },
  altar: { front: 0.42, top: 0.60, inset: 0.06 },
  menhir: { front: 0.07, top: 0.14, inset: 0.10 },
  memorial: { front: 0.12, top: 0.22, inset: 0.06 },
  kegs: { front: 0.82, top: 0.97, inset: 0.04 },
  // art-src/props_4e.png (world step 4e): the bar and the appraiser's desk with nobody at them, and the letterbox
  barcounter: { front: 0.34, top: 0.49, inset: 0.03 },
  appraisaldesk: { front: 0.34, top: 0.53, inset: 0.03 },
  letterbox: { front: 0.78, top: 0.96, inset: 0.22 },
  desk: { front: 0.58, top: 0.80, inset: 0.03 },
};

function quad(out, x0, x1, a, b, v0, v1, n) { // a, b: [y, z] of the near and far edge; picture rows v0 .. v1
  const i = out.pos.length / 3;
  out.pos.push(x0, a[0], a[1], x1, a[0], a[1], x1, b[0], b[1], x0, b[0], b[1]);
  out.uv.push(0, v0, 1, v0, 1, v1, 0, v1);
  for (let k = 0; k < 4; k++) out.nor.push(...n);
  out.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
}

// The size a folded picture takes in the room: how high its top is, how deep it is, how wide.
export function reliefSize(canvas, spec) {
  const ppu = canvas.ppu || SPRITE_PPU, W = canvas.width / ppu, H = canvas.height / ppu;
  const mid = spec.legs ? (spec.front + spec.top) / 2 : spec.front;
  return { W, H, rise: mid * H / COS, depth: (spec.top - spec.front) * H / SIN, above: (1 - (spec.legs ? mid : spec.top)) * H / COS, mid };
}

export function reliefProp(canvas, spec, { y = 0, fade = false } = {}) { // `fade`: dissolve when the player is behind it, as outdoor things do
  const t = spriteTexture(canvas), { W, rise, depth, above, mid } = reliefSize(canvas, spec);
  const out = { pos: [], uv: [], nor: [], idx: [] }, x0 = -W / 2, x1 = W / 2, zf = depth / 2, zb = -depth / 2;
  const stand = spec.legs ? 0 : zf, back = spec.legs ? 0 : zb; // where the lower and the upper upright planes are
  quad(out, x0, x1, [0, stand], [rise, stand], 0, mid, [0, 0, 1]);
  quad(out, x0, x1, [rise, zf], [rise, zb], spec.front, spec.top, [0, 1, 0]);
  if (above > 0.02) quad(out, x0, x1, [rise, back], [rise + above, back], spec.legs ? mid : spec.top, 1, [0, 0, 1]);
  if (!spec.legs) for (const sx of [-1, 1]) { // the two ends, so the floor never shows under the top from off to one side: a strip of the front face, turned
    const x = sx * W * (0.5 - (spec.inset || 0)), u = 0.5 + sx * (0.5 - (spec.inset || 0)), i = out.pos.length / 3;
    out.pos.push(x, 0, zf, x, 0, zb, x, rise, zb, x, rise, zf);
    out.uv.push(u - sx * 0.04, 0, u - sx * 0.14, 0, u - sx * 0.14, spec.front, u - sx * 0.04, spec.front);
    for (let k = 0; k < 4; k++) out.nor.push(sx, 0, 0);
    out.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(out.uv, 2));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(out.nor, 3));
  geo.setIndex(out.idx);
  const m = new THREE.Mesh(geo, patchMaterial(new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide }), { fade })); // indoors solid: it does not dissolve when you stand behind it, it hides your feet
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  m.position.y = y; m.castShadow = true; m.receiveShadow = true;
  return m;
}

// A picture of low things lying on a table (a cloth, bowls, a loaf), laid flat at height `y`. It was drawn from
// the camera's angle, so lying down it is as deep as the picture is tall seen from there, and shows as drawn.
export function flatProp(canvas, y) {
  const t = spriteTexture(canvas), ppu = canvas.ppu || SPRITE_PPU;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(canvas.width / ppu, canvas.height / ppu / SIN).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.position.y = y; m.receiveShadow = true;
  return m;
}

// The soft dark patch under a piece that stands on the floor, `w` by `d`.
let shadeTex = null;
export function contactShadow(w, d, strength = 0.62) {
  if (!shadeTex) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), img = g.createImageData(64, 64);
    for (let py = 0; py < 64; py++) for (let px = 0; px < 64; px++) {
      const ex = Math.min(px, 63 - px) / 14, ey = Math.min(py, 63 - py) / 14, k = Math.min(1, ex) * Math.min(1, ey); // full in the middle, gone at the edge
      img.data[(py * 64 + px) * 4 + 3] = Math.round(255 * k * k * (3 - 2 * k));
    }
    g.putImageData(img, 0, 0); shadeTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shadeTex, color: 0x0a0608, transparent: true, opacity: strength, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
  m.position.y = 0.03; m.renderOrder = 2;
  return m;
}

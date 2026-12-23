// The tables, chairs and crockery are solid Blender geometry. Each sitter gets
// an independent Aseprite track. Depth testing lets the table hide their knees.
import * as THREE from 'three';
import { CHAR_PPU } from '../art/characters.js';
import { coldLevel } from '../data/ch2.js';
import { patchMaterial, SPRITE_TILT } from './geo.js';
import { contactShadow } from './relief.js';
import { spriteUrl } from '../art/spriteUrl.js';

const COLS = 32, ROWS = 7, WIDTH = 96, HEIGHT = 120;
// Each pair shares a beat so the toast, card play and laugh get a reply.
const BEATS = [[8, 0], [7.25, 9], [7.7, 17], [8.2, 24]];
let guests;

export async function preloadTavernGuests() {
  try {
    const atlas = await new THREE.TextureLoader().loadAsync('./' + spriteUrl('grand-tavern'));
    if (atlas.image.width !== COLS * WIDTH || atlas.image.height !== ROWS * HEIGHT) throw new Error('Wrong tavern sheet size');
    atlas.colorSpace = THREE.SRGBColorSpace;
    atlas.generateMipmaps = false;
    atlas.minFilter = THREE.LinearFilter;
    atlas.magFilter = THREE.NearestFilter;
    atlas.repeat.set(1 / COLS, 1 / ROWS);
    // Cached across visits. Seven UV transforms share one texture source.
    guests = Array.from({ length: ROWS }, (_, row) => {
      const map = atlas.clone();
      map.offset.y = 1 - (row + 1) / ROWS;
      return patchMaterial(new THREE.MeshLambertMaterial({
        map, alphaTest: 0.5, side: THREE.DoubleSide, emissiveMap: map, emissive: 0x382d36,
      }));
    });
  } catch (err) {
    console.warn('Using fallback tavern patrons', err);
    guests = null;
  }
}

export function tavernArtFailed() { return guests === null; }

function sit(group, ctx, save, row, x, z) {
  const material = guests?.[row];
  if (!material) return;
  const w = WIDTH / CHAR_PPU, h = HEIGHT / CHAR_PPU;
  const shape = new THREE.PlaneGeometry(w, h, 10, 1);
  shape.translate(0, h / 2, 0);
  // Round the sprite just enough to catch candlelight on the inside cheek.
  const p = shape.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, -0.57 * p.getX(i) ** 2);
  shape.computeVertexNormals();
  const guest = new THREE.Mesh(shape, material);
  guest.name = 'TavernGuest_' + row;
  guest.castShadow = true;
  guest.rotation.x = SPRITE_TILT;
  if (row === 6) guest.scale.setScalar(1.088);
  guest.position.set(x, 0.012, z);
  group.add(guest);
  const [fps, offset] = BEATS[Math.floor(row / 2)];
  const update = t => {
    guest.visible = row === 6 || save.time.min >= 17 * 60;
    if (guest.visible) material.map.offset.x = Math.floor(t * fps + offset) % COLS / COLS;
  };
  update(0);
  ctx.anim(update);
}

export function dressTavern(group, def, save, ctx) {
  function shade(x, z, w, d, strength = 0.52) {
    const s = contactShadow(w, d, strength);
    s.position.set(x, 0.034, z);
    group.add(s);
  }
  function lamp(x, y, z, color, power, reach = 8) {
    const light = new THREE.PointLight(color, 0, reach, 1.6);
    light.position.set(x, y, z);
    Object.assign(light.userData, { power, reach });
    group.add(light);
    ctx.lamp(light);
  }
  const fire = group.getObjectByName('tavern_Flame');
  fire.visible = !coldLevel(save);
  if (fire.visible) {
    // Different tongues lift and bend at different times, with the coals fixed.
    const tips = fire.geometry.attributes.position;
    const rest = tips.clone();
    tips.setUsage(THREE.DynamicDrawUsage);
    ctx.anim(t => {
      for (let i = 0; i < rest.count; i++) {
        const x = rest.getX(i), y = rest.getY(i), h = Math.max(0, y - 0.43);
        tips.setXY(i, x + h * h * 0.102 * Math.sin(t * 6.4 + x * 5.1),
          y + h * (0.15 * Math.sin(t * 7.3 + x * 10) + 0.087 * Math.sin(t * 13.4 + x * 6)));
      }
      tips.needsUpdate = true;
    });
    lamp(3, 1.04, 2.29, 0xff8437, 0.71);
    ctx.emitter({ kind: 'ember', x: 3, y: 0.61, z: 2.03, rate: 5, spread: 0.45 });
  }
  lamp(6.36, 2.5, 2.66, 0xffddb0, 0.58);
  lamp(9.41, 2.04, 2.31, 0xffb765, 0.49);
  lamp(13.54, 2.52, 3.68, 0xffd18b, 0.67);
  lamp(3.14, 2.58, 5.71, 0xffd79f, 0.51);
  lamp(10.57, 2.49, 5.46, 0xffc883, 0.6);
  lamp(5.01, 2.56, 9.44, 0xffc584, 0.93);
  lamp(11.98, 2.63, 10.28, 0xffd397, 1.17);
  for (const x of [1.49, 14.52]) shade(x, 8.58, 1.17, 1.12);
  shade(3, 1.7, 3.54, 1.51);
  shade(11.5, 1.54, 6.9, 1.4);
  shade(11, 2.69, 4.79, 1.55);
  shade(6.27, 1.41, 3.24, 1.32);
  for (const p of def.props) {
    if (p.art === 'dicetable') {
      shade(p.x, p.z - 0.21, 2.72, 1.77);
      sit(group, ctx, save, 6, p.x, p.z - 0.64);
    } else if (p.art === 'table') {
      shade(p.x, p.z, 1.74, 1.29);
      for (const side of [-1, 1]) {
        const x = p.x + side * p.seat;
        shade(x, p.z, 0.92, 0.79);
        sit(group, ctx, save, p.pair * 2 + (side > 0 ? 1 : 0), x, p.z + 0.202);
      }
    }
  }
}

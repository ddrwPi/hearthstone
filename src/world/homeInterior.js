// The map owns movement, stair heights and interactions. The Blender library supplies
// the cutaway, then furnishing models at the very same points as the map props.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GeoBuilder, carvingMaterial, patchMaterial, surfaceMat } from './geo.js';
import { contactShadow } from './relief.js';
import { styleOf, STYLES } from '../data/rooms.js';
import { HOME_MAPS } from './interiors.js';
import { VISIT_ROOMS } from '../data/visitRooms.js';
import { visitMap } from '../data/households.js';
import { HOME_DETAILS } from '../data/homeDetails.js';
import { dressTavern, tavernArtFailed } from './tavernInterior.js';
import { pathMaterial } from './paths.js';

let library, carved, glow, glass, flame, goldenFlame, candlelight;

async function loadRooms(file) {
  try {
    const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`./models/${file}.glb`);
    const models = new Map();
    for (const mesh of scene.children) {
      const split = mesh.name.lastIndexOf('_'), key = mesh.name.slice(0, split), batch = mesh.name.slice(split + 1);
      const a = mesh.geometry?.attributes;
      if (!mesh.isMesh || !a?.position?.count || [a.uv, a.normal, a.color].some(v => v?.count !== a.position.count)) {
        throw new Error('Invalid home interior mesh: ' + mesh.name);
      }
      if (!models.has(key)) models.set(key, {});
      models.get(key)[batch] = mesh;
    }
    return models;
  } catch (err) {
    console.warn('Using fallback interiors for ' + file, err);
    return new Map();
  }
}

export async function preloadHomeInteriors() {
  const [home, town, pub] = await Promise.all([
    loadRooms('homestead-interiors'), loadRooms('emberhollow-interiors'), loadRooms('grand-tavern-interior'),
  ]);
  library = new Map([...home, ...town]);
  const tavern = pub.get('tavern');
  if (tavern?.Carving && tavern.Wall && tavern.Floor && tavern.Pane && tavern.Flame && tavern.Glow) library.set('tavern', tavern);
  for (const id of HOME_MAPS) {
    const room = home.get(id);
    if (!room?.Carving || !room.Floor || (id !== 'home_0' && !room.Wall)) library.delete(id);
  }
  // Only the current room is cloned. The furniture keys share the Homestead's
  // existing meshes, with a separate layout and local lighting for each family.
  for (const owner of Object.keys(VISIT_ROOMS)) {
    const id = visitMap(owner), room = town.get(id);
    if (!room) continue;
    try {
      const layout = JSON.parse(room.Carving.userData.layout);
      const { w, d } = VISIT_ROOMS[owner];
      const base = `shell_${w}x${d}`;
      if (!town.get(base)?.Floor || !town.get(base)?.Wall || !layout.pieces.some(([key]) => key === base) ||
          !layout.pieces.every(([key]) => library.get(key)?.Carving)) throw new Error('Missing room pieces');
      room.Carving.userData.layout = layout;
    } catch (err) {
      library.delete(id);
      console.warn('Using fallback interior for ' + id, err);
    }
  }
}

function animateFire(fire, ctx) {
  ctx.anim(t => {
    fire.scale.y = 1 + 0.087 * Math.sin(t * 7.5) + 0.056 * Math.sin(t * 12.3);
    fire.position.y = 0.32 * (1 - fire.scale.y);
    fire.rotation.z = 0.035 * Math.sin(t * 8.4);
  });
}

// A brief reflection on the object itself, a little way beyond the Look position.
const glintMaterial = new THREE.MeshBasicMaterial({ color: 0xffeba0, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
function markDetail(group, owner, ctx) {
  const star = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4, r = i % 2 ? 0.032 : 0.145;
    const x = Math.cos(angle) * r * 0.78, y = Math.sin(angle) * r;
    if (i) star.lineTo(x, y); else star.moveTo(x, y);
  }
  const glint = new THREE.Mesh(new THREE.ShapeGeometry(star), glintMaterial);
  glint.position.set(...HOME_DETAILS[owner].glint);
  glint.rotation.x = -0.65;
  group.add(glint);
  ctx.anim(t => {
    const pulse = Math.max(0, Math.cos(t * 1.65)) ** 6;
    glint.visible = pulse > 0.05;
    glint.scale.setScalar(pulse);
  });
}

function luminous(color) {
  return patchMaterial(new THREE.MeshBasicMaterial({ color, vertexColors: true, side: THREE.DoubleSide }));
}

function meadow(group, def) {
  // Beyond the playable rim the coverage map clamps to grass. Keep UVs in
  // absolute tile coordinates, just like the paths outside the house.
  const ground = new GeoBuilder();
  ground.top('grass', -40, -40, 52, 48, -0.082, 1);
  const [field] = ground.build(() => pathMaterial(def).material, { castShadow: false });
  field.position.set(-group.position.x, 0, -group.position.z);
  group.add(field);
}

let pool;
// A soft patch of light through the sash, sheared along the floor. Keep it
// below the rugs, contact shadows and feet, and let it fade out at dusk.
function sunlight(group, x, z) {
  if (!pool) {
    const size = 96, pixels = new Uint8Array(size * size * 4);
    const smooth = THREE.MathUtils.smoothstep;
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const u = Math.abs((i + 0.5) / size - 0.5), v = (j + 0.5) / size;
      const arch = Math.hypot(u, Math.max(0, 0.39 - v));
      const edge = (1 - smooth(arch, 0.32, 0.46)) * (1 - smooth(v, 0.82, 1));
      const frame = smooth(u, 0.005, 0.08) * smooth(Math.abs(v - 0.42), 0, 0.07) * smooth(Math.abs(v - 0.67), 0, 0.07);
      pixels.set([255, 214, 135, Math.round(255 * edge * (0.18 + 0.82 * frame) * (0.52 + v * 0.44))], (j * size + i) * 4);
    }
    const map = new THREE.DataTexture(pixels, size, size);
    map.minFilter = map.magFilter = THREE.LinearFilter;
    map.needsUpdate = true;
    pool = new THREE.MeshBasicMaterial({ map, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  }
  const plane = new THREE.PlaneGeometry(1.29, 2.17).rotateX(-Math.PI / 2);
  plane.applyMatrix4(new THREE.Matrix4().makeShear(0, 0, 0, 0, -0.41, 0));
  const light = new THREE.Mesh(plane, pool);
  light.position.set(x - 0.83, 0.009, z);
  group.add(light);
}

export function buildHomeInterior(def, save) {
  const id = def.id === 'past_cottage' ? 'home_1' : def.id;
  const shell = library?.get(id);
  if (!shell || (id === 'tavern' && tavernArtFailed())) return null;
  const layout = shell.Carving.userData.layout;
  const tier = def.tier ?? 1, style = layout ? STYLES[layout.style] : def.home && tier ? styleOf(save) : STYLES.bram;
  const group = new THREE.Group();
  group.name = 'Interior_' + def.id;
  group.position.set(def.origin[0], 0, def.origin[1]);
  const materials = {
    Carving: carved ||= carvingMaterial(),
    Floor: surfaceMat(style.floor, { fade: false }),
    Wall: surfaceMat(style.wall, { fade: false }),
    Glow: glow ||= luminous(0xfff3d9),
    Pane: glass ||= luminous(0xe3f6ff),
    Flame: def.home && save.home.core === 'hearth'
      ? (goldenFlame ||= luminous(new THREE.Color(1.9, 2.2, 1.05)))
      : (flame ||= luminous(new THREE.Color(1.95, 1.29, 1.12))),
  };
  // One geometry per asset for this visit, even if two bookcases or four
  // supper stools use it. World.dispose releases it with the room.
  const geometry = new Map();
  function place(target, parts) {
    for (const [batch, src] of Object.entries(parts)) {
      if (!geometry.has(src)) geometry.set(src, src.geometry.clone());
      const m = new THREE.Mesh(geometry.get(src), materials[batch]);
      m.name = src.name;
      m.castShadow = m.receiveShadow = batch === 'Carving' || batch === 'Wall';
      if (batch === 'Floor') m.receiveShadow = true;
      target.add(m);
    }
  }
  if (id === 'tavern') materials.Glow = candlelight ||= luminous(new THREE.Color(2.24, 1.49, 0.93));
  place(group, shell);
  if (id === 'home_0') meadow(group, def);
  if (layout) {
    for (const [key, x, y, z, scale, yaw] of layout.pieces) {
      const part = new THREE.Group();
      part.position.set(x, y, z);
      part.rotation.y = yaw;
      part.scale.setScalar(scale);
      place(part, library.get(key));
      group.add(part);
    }
    for (const x of layout.suns) sunlight(group, x, 3.66);
  } else if (id === 'tavern') {
    sunlight(group, 6.34, 3.25);
  } else if (shell.Pane) {
    if (id.endsWith('_up')) sunlight(group, tier === 2 ? 4.19 : 6.03, 3.39);
    else {
      sunlight(group, 5.65, 3.16);
      sunlight(group, tier === 1 ? 8.89 : def.w - 2, 4.14);
    }
  }

  function setNight(n) {
    const f = THREE.MathUtils.smoothstep(n, 0.28, 1);
    glass.color.setRGB(1.5 - f * 1.38, 1.24 - f * 1.05, 1.09 - f * 0.59);
    if (pool) pool.opacity = (1 - f) * 0.119;
  }

  // All tavern fixtures are part of the cutaway. Map props still supply their
  // collision, interactions and the original art if the model fails to load.
  if (id === 'tavern') return {
    group, setNight, addProp: () => true,
    dressRoom: ctx => dressTavern(group, def, save, ctx),
  };

  function addProp(target, p, ctx) {
    const art = p.kind === 'lamp' ? 'lamp' : p.art;
    if (!art) return false;
    const key = 'prop_' + art;
    const model = library.get(key + '_' + tier) || library.get(key);
    if (!model) return false;
    target.name = 'Furniture_' + art;
    const piece = new THREE.Group();
    piece.scale.setScalar(p.scale || 1);
    piece.position.y = p.lie ? 0.78 : p.lift || 0;
    place(piece, model);
    target.add(piece);
    if (p.tint) {
      const mesh = piece.getObjectByName(model.Carving.name);
      mesh.material = mesh.material.clone();
      mesh.material.color.multiply(new THREE.Color(p.tint));
    }
    if (art === 'greathearth') {
      if (def.home && save.home.built.kitchen && library.has('prop_pot')) place(piece, library.get('prop_pot'));
      const fire = piece.getObjectByName(model.Flame?.name);
      if (fire) animateFire(fire, ctx);
    }
    if (p.shade !== false && !p.lie && !p.lift && !p.sunk) {
      const geo = geometry.get(model.Carving);
      if (!geo.boundingBox) geo.computeBoundingBox();
      const size = geo.boundingBox.getSize(new THREE.Vector3());
      const sh = contactShadow(size.x + 0.23, size.z + 0.25, 0.48);
      sh.position.z = (geo.boundingBox.max.z + geo.boundingBox.min.z) / 2;
      piece.add(sh);
    }
    if (p.light || art === 'lamp') {
      const light = new THREE.PointLight(p.light ?? 0xffb060, 0, 10, 1.6);
      light.position.set(...(p.lightAt || [0, 1.49, 0]));
      Object.assign(light.userData, { power: p.lightI ?? 1, reach: p.lightR ?? 10, decay: p.lightD ?? 1.6 });
      target.add(light);
      ctx.lamp(light);
    }
    if (p.embers) ctx.emitter({ kind: 'ember', x: p.x, y: target.position.y + 0.35, z: p.z + 0.3, rate: p.embers, spread: 0.3, colors: p.emberColor });
    return true;
  }
  function dressRoom(ctx) {
    markDetail(group, def.resident, ctx);
    for (const [x, y, z, color, power] of layout.lamps) {
      const light = new THREE.PointLight(color, 0, 8, 1.6);
      light.position.set(x, y, z);
      Object.assign(light.userData, { power, reach: 8 });
      group.add(light);
      ctx.lamp(light);
    }
    for (const [kind, x, z, w = 1, d = 1] of VISIT_ROOMS[def.resident].furnishings) {
      const shadow = contactShadow(w + 0.16, d + 0.19, 0.46);
      shadow.position.set(x + w / 2, 0.032, z + d / 2);
      group.add(shadow);
      if (['kitchen', 'oven', 'fire'].includes(kind)) {
        ctx.emitter({ kind: 'ember', x: x + w / 2, y: 0.42, z: 1.65, rate: 1.5, spread: 0.28 });
      }
    }
    group.traverse(mesh => {
      if (mesh.name === 'prop_greathearth_Flame') animateFire(mesh, ctx);
    });
  }
  return { group, addProp, setNight, dressRoom: layout ? dressRoom : null };
}

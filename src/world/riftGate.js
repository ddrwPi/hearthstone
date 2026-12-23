// Six matched pairs of arch stones, with a separate brass drive and twelve pivoting leaves.
// Each Blender part is drawn once per gate, including while the joints are coming apart.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { carvingMaterial, patchMaterial, SHARED } from './geo.js';
import { loadParts } from './paintedParts.js';

let parts;
export async function preloadRiftGate() {
  parts = await loadParts('rift-gate.glb', ['Crown', 'Wedge', 'Cabochon', 'Leaf', 'Ratchet', 'Track', 'Scar']);
}

// A dark centre with two layers of light winding into it. Draw behind the shutters
// so the opening is determined by the edges of the leaves, even at an oblique angle.
function passage(exit) {
  return patchMaterial(new THREE.ShaderMaterial({
    uniforms: {
      time: SHARED.uTime, power: { value: 1 },
      flame: { value: new THREE.Color(exit ? 0x41daff : 0xff307b) },
      sky: { value: new THREE.Color(exit ? 0x3156ff : 0x8a31ff) },
    },
    vertexShader: `varying vec2 p;
      void main() {
        p = uv * 2.0 - 1.0;
        #include <begin_vertex>
        #include <project_vertex>
      }`,
    fragmentShader: `uniform float time, power;
      uniform vec3 flame, sky;
      varying vec2 p;
      void main() {
        float r = length(p), a = atan(p.y, p.x);
        float twist = a + log(r + .18) * 3.4;
        float mist = .5 + .5 * sin(twist * 3.0 + time * 1.65 + .42 * sin(a * 7.0 - time + r * 15.0));
        float thread = .5 + .5 * sin(twist * 8.0 + time * 3.8 + .85 * sin(a * 3.0 + time));
        float halo = exp(-abs(r - .88) * 23.0);
        float pupil = smoothstep(.05, .42, r);
        vec3 col = vec3(.012, .004, .032) + sky * (.09 + mist * .48) * pupil;
        col += flame * (.63 * pow(mist, 3.0) + .44 * pow(thread, 7.0) * mist) * pupil;
        col += (flame + vec3(.23, .12, .13)) * (1.35 * halo + .55 * exp(-abs(r - .18) * 55.0));
        // Stagger the dust winding into the centre along each spoke.
        vec2 cell = vec2((a / 6.2831853 + .5) * 52.0, r * 9.0 + time * .95);
        cell.y += fract(sin(floor(cell.x) * 71.43) * 382.7) * 13.0;
        float seed = fract(sin(dot(floor(cell), vec2(12.989, 18.234))) * 421.3);
        vec2 q = (fract(cell) - .5) * vec2(1.6, 1.0);
        float star = step(.78, seed) * (1.0 - smoothstep(.015, .16, length(q)));
        gl_FragColor = vec4((col + vec3(2.4, 1.7, 1.4) * star * pupil) * power, 1.);
      }`,
  }));
}

const step = Math.PI / 6;
const smooth = THREE.MathUtils.smoothstep;

export function addRiftGate(group, prop, ctx) {
  if (!parts) return false;
  const wild = prop.kind === 'wildrift', exit = prop.kind === 'portal';
  const sealed = () => wild ? !prop.open(G.save) : !exit && !!G.save?.flags?.warden_defeated;
  const color = exit ? 0x55caff : 0xff326c;
  const hub = new THREE.Group();
  hub.name = 'RiftMechanism';
  hub.position.y = wild ? 1.33 : 2.54;
  if (wild) hub.scale.set(.413, .535, .44);
  else if (exit) hub.scale.setScalar(.93);
  group.add(hub);

  const stone = carvingMaterial();
  const gem = patchMaterial(new THREE.MeshLambertMaterial({ color, vertexColors: true, emissive: color }));
  const iris = new THREE.Mesh(new THREE.CircleGeometry(1.96, 64), passage(exit));
  iris.name = 'Passage';
  iris.position.z = -.115;
  hub.add(iris);
  const scar = new THREE.Mesh(parts.Scar, new THREE.MeshBasicMaterial({
    color: 0xe7a1ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  scar.name = 'Scar';
  hub.add(scar);

  const batches = [];
  function repeat(name, n, material = stone) {
    const mesh = new THREE.InstancedMesh(parts[name], material, n);
    mesh.name = name;
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4.6);
    mesh.castShadow = mesh.receiveShadow = material === stone;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    hub.add(mesh);
    batches.push(mesh);
    return mesh;
  }
  const crowns = repeat('Crown', 6), wedges = repeat('Wedge', 6), gems = repeat('Cabochon', 6, gem);
  const leaves = repeat('Leaf', 12), teeth = repeat('Ratchet', 12), tracks = repeat('Track', 12, gem);
  // World.dispose releases geometry. The instance buffers and uniforms belong to this gate.
  iris.geometry.addEventListener('dispose', () => {
    for (const batch of batches) batch.dispose();
    for (const mat of [stone, gem, iris.material, scar.material]) mat.dispose();
  });

  const light = new THREE.PointLight(color, 0, wild ? 8 : 12, 1.6);
  light.position.z = .86;
  if (wild) {
    light.position.y = hub.position.y;
    Object.assign(light.userData, { power: .45, reach: 8, on: () => !sealed() });
    group.add(light);
    ctx.lamp(light);
  } else ctx.light(light, group, hub.position.y);
  const motes = ctx.emitter({ kind: exit ? 'spark' : 'chaos', x: prop.x, y: group.position.y + .45,
    z: prop.z, rate: 0, spread: wild ? .86 : 2 });

  const pose = new THREE.Object3D(), pivot = new THREE.Vector3(), pin = new THREE.Matrix4();
  // Fractures start at the crown. Each stone recoils on its own axis, then is
  // pulled into the tear with its setting still attached.
  function place(i, turn, split, radius) {
    const a = i * step + turn, x = Math.cos(a), y = Math.sin(a);
    const phase = smooth(split, .08 + .095 * (1 - y), .91 + .03 * (i % 3));
    const kick = Math.sin(phase * Math.PI), pull = smooth(phase, .36, 1);
    const r = (radius + kick * (.49 + (i % 3) * .11)) * (1 - pull);
    pose.rotation.set(kick * x * 1.3, kick * Math.sin(i * 7) * .95, a + phase * (i % 2 ? 1 : -1.2), 'ZXY');
    pose.scale.setScalar(1 - .999 * pull);
    pose.position.set(x * r, y * r - kick * phase * .54, kick * Math.cos(i * 9) * .72);
    pose.position.sub(pivot.set(radius, 0, 0).applyQuaternion(pose.quaternion).multiplyScalar(pose.scale.x));
    pose.updateMatrix();
    return pose.matrix;
  }

  let last = G.elapsed, opening = 0, wasSealed = sealed(), fracture = -Infinity;
  // The Warden dies on a different map. Only the actual trip back plays the break.
  if (prop.kind === 'rift_gate') group.userData.fracture = at => { fracture = at; opening = 1; };
  const update = t => {
    const dt = THREE.MathUtils.clamp(t - last, 0, .1);
    last = t;
    const closed = sealed();
    if (closed && !wasSealed) fracture = t;
    wasSealed = closed;
    const split = closed ? THREE.MathUtils.clamp((t - fracture) / (wild ? .94 : 1.68), 0, 1) : 0;
    const energy = 1 - smooth(split, .4, .95);
    const active = group.visible && split < 1;
    motes.rate = active ? energy * (wild ? 5 : 10) * (1 + 3 * Math.sin(split * Math.PI)) : 0;
    if (!wild) light.intensity = active ? (6 + opening * 6) * energy : 0;
    // Wild rifts leave a permanent seam. In the Hollow the lasting scar is already
    // above Bram's cairn, so let the vertical crack fade out after the break.
    const trace = wild ? 1 : 1 - smooth(t - fracture, 2, 2.8);
    scar.visible = closed && split > .72 && trace > 0;
    if (scar.visible) scar.material.opacity = trace * smooth(split, .72, 1) * (.58 + Math.sin(t * 1.5) * .14);
    iris.visible = active;
    for (const mesh of batches) mesh.visible = active;
    if (!active) return;

    const player = G.player?.pos;
    const near = player && (player.x - prop.x) ** 2 + (player.z - prop.z) ** 2 < 8 ** 2;
    const ready = exit || wild || G.save?.quests?.active?.q_rift?.done?.[0];
    // Unlock on Sable's last line. A distant gate still shows a slit of light.
    const target = closed || exit || (ready && near) ? 1 : ready ? .38 : .13;
    opening += THREE.MathUtils.clamp(target - opening, -dt * .56, dt * .85);
    const travel = smooth(opening, 0, 1);
    const wet = !exit && G.save?.time?.weather === 'rain';
    stone.color.setRGB(wet ? 1.08 : 1.45, wet ? 1.43 : 1.82, wet ? 2.02 : 2.25);
    gem.emissiveIntensity = .9 + .7 * travel + .18 * Math.sin(t * 2.8) + 2.8 * Math.sin(split * Math.PI);
    iris.material.uniforms.power.value = .74 + .36 * travel + 1.7 * Math.sin(split * Math.PI);
    iris.scale.set(Math.max(.002, energy), 1 - .998 * smooth(split, .68, .98), 1);
    const turn = travel * .98;
    // Pin centre in the Blender leaf. Translate back about that pin after turning.
    pin.makeRotationZ(turn).setPosition(1.864 * (1 - Math.cos(turn)), -1.864 * Math.sin(turn), 0);
    for (let i = 0; i < 12; ++i) {
      const joint = place(i, 0, split, 2.2);
      if (i % 2) {
        crowns.setMatrixAt(i >> 1, joint);
        gems.setMatrixAt(i >> 1, joint);
      } else wedges.setMatrixAt(i >> 1, joint);
      leaves.setMatrixAt(i, joint.multiply(pin));
      const ring = place(i, -.54 * travel - .055 * t, split, 1.83);
      teeth.setMatrixAt(i, ring);
      tracks.setMatrixAt(i, ring);
    }
    for (const mesh of batches) mesh.instanceMatrix.needsUpdate = true;
  };
  update(last);
  ctx.anim(update);
  return true;
}

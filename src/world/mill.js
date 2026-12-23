// Edda Vale's mill. The damaged building stays in the wilderness set so maps
// without the drive model can still use the ruin and the procedural wheel.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { carvingMaterial } from './geo.js';
import { loadParts } from './paintedParts.js';
import { addWildernessProp } from './wilderness.js';

let parts, paint, glassPaint;
export async function preloadMill() {
  parts = await loadParts('mill.glb', [
    'MillHouse', 'MillGlass', 'MillFlour', 'MillFrame', 'MillWheel',
    'MillIdler', 'MillPinion', 'MillLogs', 'MillRod', 'MillShoe',
  ]);
}

function place(group, name, material = paint) {
  const mesh = new THREE.Mesh(parts[name], material);
  mesh.name = name;
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function addHouse(group, ctx) {
  const ruin = new THREE.Group();
  if (!addWildernessProp(ruin, 'ValeMill', ctx)) return false;
  group.add(ruin);
  const house = place(group, 'MillHouse'), flour = place(group, 'MillFlour');
  glassPaint ||= carvingMaterial();
  glassPaint.emissive.set(0xff8a26);
  const glass = place(group, 'MillGlass', glassPaint);
  const lamp = new THREE.PointLight(0xffaf60, 0, 5, 1.6);
  lamp.position.set(-2.08, 1.52, 1.91);
  Object.assign(lamp.userData, { power: .35, reach: 5, on: () => house.visible });
  group.add(lamp);
  ctx.lamp(lamp);
  const update = () => {
    const area = G.save?.land?.areas?.millwater;
    house.visible = glass.visible = !!area?.wheel;
    ruin.visible = !house.visible;
    flour.visible = house.visible && area.flourDay !== G.save.time.day;
    glassPaint.emissiveIntensity = .38 + Math.max(0, G.world?.night ?? 0) * 1.6;
  };
  update();
  ctx.anim(update);
  return true;
}

// The pinion's eccentric pulls the shoe back and forth below the fixed hopper.
// Solve the horizontal slide from the fixed-length rod, keeping both end pins seated.
function flourDresser(group, pinion) {
  const rod = place(group, 'MillRod'), shoe = place(group, 'MillShoe');
  rod.scale.x = 1.186;
  let dust = 0;
  return (running, dt) => {
    rod.visible = shoe.visible = running;
    if (!running) return;
    const x = pinion.position.x + .18 * Math.cos(pinion.rotation.z);
    const dy = pinion.position.y + .18 * Math.sin(pinion.rotation.z) - 1.572;
    const dx = Math.sqrt(rod.scale.x ** 2 - dy ** 2);
    rod.position.set(x - dx, 1.572, 1.84);
    rod.rotation.z = Math.atan2(dy, dx);
    shoe.position.set(rod.position.x - .13, 1.533, 1.805);
    dust += dt * 28;
    while (dust >= 1) {
      dust--;
      G.world?.particles?.spawn({
        x: group.position.x + shoe.position.x + (Math.random() - .5) * .075,
        y: group.position.y + 1.53, z: group.position.z + 1.798,
        vy: -.44, gravity: -6, life: .32, size: .071, color: 0xffedc5, alpha: .68,
      });
    }
  };
}

export function addMill(group, prop, ctx) {
  if (!parts) return false;
  paint ||= carvingMaterial();
  if (prop.wildModel === 'ValeMill') return addHouse(group, ctx);
  if (prop.kind !== 'waterwheel') return false;

  place(group, 'MillFrame');
  const wheel = place(group, 'MillWheel'), idler = place(group, 'MillIdler'), pinion = place(group, 'MillPinion');
  const logs = place(group, 'MillLogs'), dress = flourDresser(group, pinion);
  // The bronze gears have a common .095 module. Their shaft spacing is the
  // sum of each pair's pitch radii. The final shaft sits one idler tooth uphill.
  const rise = Math.PI / 10;
  wheel.position.set(0, 1.67, 0);
  idler.position.set(-1.805, 1.67, 0);
  pinion.position.set(-1.805 - 1.71 * Math.cos(rise), 1.67 + 1.71 * Math.sin(rise), 0);
  const spray = ctx.emitter({ kind: 'spray', x: prop.x - .7, y: group.position.y, z: prop.z + .42, rate: 0 });
  // The first repair sticks at a quarter turn. Revisiting a working mill skips the start-up.
  let last = G.elapsed, age = prop.turning(G.save) ? Infinity : 0;
  const update = t => {
    const dt = THREE.MathUtils.clamp(t - last, 0, .1);
    last = t;
    const running = prop.turning(G.save), raining = G.save?.time?.weather === 'rain';
    logs.visible = !running;
    logs.rotation.z = G.save?.land?.areas?.millwater?.rift ? -.12 : 0;
    age = running ? age + dt : 0;
    if (age <= 1.25) {
      wheel.rotation.z = -Math.PI / 2 * THREE.MathUtils.smoothstep(age, 0, .85);
    } else {
      wheel.rotation.z -= dt * (raining ? .64 : .52) * THREE.MathUtils.smoothstep(age, 1.25, 1.8);
    }
    idler.rotation.z = Math.PI / 20 - wheel.rotation.z * 18 / 20;
    pinion.rotation.z = wheel.rotation.z * 18 / 16 - rise;
    const moving = running && (age < .85 || age > 1.25);
    spray.rate = moving ? (raining ? 12 : 8) : 0;
    dress(running, moving ? dt : 0);
  };
  update(last);
  ctx.anim(update);
  return true;
}

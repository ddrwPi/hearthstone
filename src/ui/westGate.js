import * as THREE from 'three';
import { G } from '../core/state.js';

// Look east through the two braziers, then crane back around the forge. The
// player's chosen sprite starts behind the lens and comes into view on the turn.
export function westGateShot(done) {
  const { camera, dofPass } = G.engine;
  const { x, y, z } = G.player.pos;
  const at = (dx, dy, dz) => new THREE.Vector3(x + dx, y + dy, z + dz);
  const end = new THREE.Vector3(), target = new THREE.Vector3();
  const eye = new THREE.CatmullRomCurve3([
    at(1.04, 3.24, -0.1), at(-0.8, 5.8, 3.2), at(-2.2, 9.4, 8.6), at(1.1, 13.8, 15), end,
  ]);
  const aim = new THREE.CatmullRomCurve3([
    at(11.4, 1.44, -0.1), at(8.7, 1.35, -0.1), at(6.4, 0.9, -0.3), at(2.5, 0.6, -0.7), target,
  ]);
  const focus = dofPass.material.uniforms.focusDist;
  const point = new THREE.Vector3();
  const cast = [G.player, ...G.entities.filter(e => e.kind === 'npc')];
  let moving = false, elapsed = 0;
  function shot(dt) {
    if (moving) elapsed += dt;
    if (elapsed >= 0.55 && elapsed - dt < 0.55) G.ui.mapName(G.world.def.name, 'West Gate');
    // Follow already accounted for aspect, bounds and zoom this frame. Use
    // that exact pose as the destination, including after a phone rotation.
    end.copy(camera.position);
    camera.getWorldDirection(target);
    target.multiplyScalar((y + 0.6 - end.y) / target.y).add(end);
    const k = THREE.MathUtils.smoothstep(elapsed, 0, 3.9);
    eye.getPoint(k, camera.position);
    aim.getPoint(k, point);
    camera.lookAt(point);
    focus.value = THREE.MathUtils.lerp(camera.position.distanceTo(point), focus.value, k ** 6);
    // Sprites normally face south. Keep them broadside to the turning camera.
    const yaw = Math.atan2(camera.position.x - point.x, camera.position.z - point.z);
    for (const actor of cast) {
      actor.group.rotation.y = k === 1 ? 0 : yaw;
      actor.bubble?.scale.setScalar(THREE.MathUtils.smoothstep(k, 0.94, 1));
    }
    if (k === 1) done();
  }
  shot.depart = () => { moving = true; };
  return shot;
}

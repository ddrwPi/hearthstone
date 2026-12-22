// A flower bed is a solid tile. Walk to its open side before starting the clock.
import { MathUtils } from 'three';
import { G } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { WALK_FRAMES, SIT } from '../art/characters.js';
import { REACH_FRAMES } from '../art/lioPoses.js';
import { BODY, fits, roomNear, clearWalk } from '../world/room.js';
import { tileRoute } from '../world/routes.js';

const ease = MathUtils.smoothstep;
const PICK_SECONDS = 5;

export function startMoonPick(lio, key, [x, z]) {
  const flower = G.world.resources.find((r) => r.res.kind === 'moonpetal' && r.x === x && r.z === z);
  // Catching up to a sprinting player can leave a follower straddling a ledge.
  const start = roomNear(lio.pos.x, lio.pos.z);
  if (!flower || !start) return null;
  const p = G.player.pos, side = lio.pos.x < x ? -1 : 1;
  const goals = [x + side * 0.86, x - side * 0.86];
  if (Math.hypot(p.x - goals[0], p.z - z) < 0.8) goals.reverse();
  for (const goal of goals) {
    if (!fits(goal, z)) continue;
    // The stairs east of the beds have closed sides. Cross them down the middle
    // if she cannot reach the bed in a straight line.
    const path = clearWalk(...start, goal, z) ? [[goal, z]] : tileRoute(G.world, ...start, goal, z);
    if (!path) continue;
    if (!clearWalk(...start, ...path[0])) path.unshift(start.map((v) => Math.floor(v) + 0.5));
    [lio.pos.x, lio.pos.z] = start;
    // A bed still has a bloom for Lio if the player foraged here earlier today.
    flower.mesh.visible = true;
    lio.setBubble(null);
    return { lio, key, flower, path, elapsed: 0, duration: PICK_SECONDS, ground: 0, foes: null };
  }
  return null;
}

export function updateMoonPick(pick, dt) {
  const { lio, path, flower } = pick;
  if (path.length) {
    const [gx, gz] = path[0], dx = gx - lio.pos.x, dz = gz - lio.pos.z, d = Math.hypot(dx, dz);
    const k = Math.min(1, 3.4 * dt / (d || 1));
    [lio.pos.x, lio.pos.z] = G.world.move(lio.pos.x, lio.pos.z, dx * k, dz * k, BODY);
    lio.faceToward(dx, dz); lio.animT += dt * 7;
    lio.setFrame(WALK_FRAMES[Math.floor(lio.animT) % 4], lio.dirRow());
    if (Math.hypot(gx - lio.pos.x, gz - lio.pos.z) < 0.04) path.shift();
    if (path.length) return;
    lio.faceToward(flower.x - lio.pos.x, 0);
  }
  if (pick.elapsed >= pick.duration) { lio.breathe(dt); return; }

  pick.elapsed += dt;
  if (pick.duration - pick.elapsed < 1e-6) pick.elapsed = pick.duration;
  const t = pick.elapsed / pick.duration, side = lio.face.x;
  // Lower the lamp, ease the stem loose in three pulls, then lift the bloom into her bag.
  const down = pick.ground = ease(t, 0, 0.1) * (1 - ease(t, 0.88, 1));
  const pull = ease(t, 0.78, 0.9), bag = ease(t, 0.91, 0.98);
  const reach = down * (1 - pull) * (0.64 - 0.36 * Math.cos((t - 0.1) * Math.PI * 7.4));
  const frame = Math.round(REACH_FRAMES * reach);
  const crouch = down > 0.5;
  lio.squash = 1 - 0.14 * (crouch ? 1 - down : down) - reach * 0.09;
  const pose = frame && lio.tex.image.pick ? lio.tex.image.pick + frame - 1 : SIT;
  lio.setFrame(crouch ? pose : 0, lio.dirRow());

  const m = flower.mesh;
  m.rotation.z = side * (0.2 * reach + 0.08 * pull);
  m.position.x = flower.x - side * (0.51 * pull + 0.34 * bag);
  m.position.y = lio.pos.y + 0.42 * pull + 0.16 * bag;
  m.scale.setScalar((1 - pull * 0.46) * (1 - bag));
  if (bag === 1 && m.visible) {
    G.world.setHarvested(flower, true); // free the tile as soon as the flower disappears
    G.world.particles.burst('leaf', lio.pos.x, lio.pos.y, lio.pos.z, 10, 0xb8e0ff);
    Audio.sfx('trade_pickup', { volume: 0.55 });
  }
}

export function endMoonPick({ lio, flower }, complete) {
  lio.squash = 1;
  const m = flower.mesh;
  m.position.x = flower.x; m.position.y = G.world.heightAt(flower.x, flower.z);
  m.rotation.z = 0; m.scale.setScalar(1);
  // Only save the harvest after the fight. An interrupted pick leaves the bed as it was.
  if (complete) G.save.resources[flower.res.id] = G.save.time.day;
  G.world.setHarvested(flower, G.save.resources[flower.res.id] === G.save.time.day);
}

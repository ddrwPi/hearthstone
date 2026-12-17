// Room to stand: where a person's body fits, and whether they can walk there in a straight line. People move as a
// circle of radius BODY (World.move); a goal their body cannot fit on is one they walk into the wall short of and
// never reach. Used by townsfolk (entities/npc.js) and by anything that sends them somewhere (systems/notice.js).
import { G } from '../core/state.js';

export const BODY = 0.25;
const CORNERS = [[-BODY, -BODY], [BODY, -BODY], [-BODY, BODY], [BODY, BODY]];

// A body fits at (x, z): every corner of its footprint is open ground it may step onto from its centre.
export function fits(x, z, w = G.world) {
  return !!w && !w.blocked(x, z) && CORNERS.every(([a, b]) => w.passable(x + a, z + b, x, z));
}

// The nearest place to (x, z) a body fits, looking out in rings up to `reach`; null if there is none.
export function roomNear(x, z, reach = 1.5, w = G.world) {
  if (fits(x, z, w)) return [x, z];
  for (let r = 0.25; r <= reach + 1e-6; r += 0.25) {
    const n = Math.max(8, Math.ceil((Math.PI * 2 * r) / 0.2));
    for (let i = 0; i < n; i++) {
      const a = i * Math.PI * 2 / n, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      if (fits(px, pz, w)) return [px, pz];
    }
  }
  return null;
}

// A straight walk from a to b: the body fits all along it, and every step is one the height rule allows.
export function clearWalk(ax, az, bx, bz, w = G.world) {
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.2));
  let px = ax, pz = az;
  for (let i = 1; i <= n; i++) {
    const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n;
    if (!fits(x, z, w) || !w.canStep(px, pz, x, z)) return false;
    px = x; pz = z;
  }
  return true;
}

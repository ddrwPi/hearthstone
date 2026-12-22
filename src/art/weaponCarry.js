// Strap the weapon to the moving shoulder line. A staff rides head-up.
// A sword's hilt is at the shoulder, its sheathed tip at the opposite hip.
import { paintWeapon, weaponSize } from './weaponArt.js';

export function carryWeapon(frame, weapon) {
  if (!weapon) return;
  const { id, pose, dir, flip, back, side, work, occupied, put, protectedAt } = frame;
  const [nx, ny, bx, by] = pose;
  const staff = weapon === 'oak_staff';
  const { reach } = weaponSize(weapon);
  const quarter = dir >= 4;
  const sign = side || quarter ? flip : back ? 1 : -1;
  const high = side ? 24 : quarter ? 21 : 22;
  const low = side ? 18 : quarter ? -4 : -17;
  const clamp = (x) => work ? x : Math.min(74, Math.max(5, x));
  const x = clamp(nx + sign * high), y = ny - (side ? 2 : 5);
  const vx = clamp(bx + sign * low) - x, vy = Math.max(28, by - y + (side ? 13 : 9));
  const length = Math.hypot(vx, vy);
  const dx = vx / length, dy = vy / length;
  const scale = staff ? .92 : Math.min(1.16, (117 - y) / (dy * reach), (length + 6) / reach);
  const grip = staff
    ? { x: x + dx * 23, y: y + dy * 23, dx: -dx, dy: -dy }
    : { x, y, dx, dy };
  paintWeapon((px, py, color) => {
    if (occupied(px, py)) {
      // Keep the crest, hair, raised hands and work tools in front of the sling.
      if (!back || protectedAt(px, py)) return;
      const d = Math.abs(px - nx);
      if (py < ny + 4 && d < 19) return;
      if (id === 'hero_rose' && py < by && d < 21) return;
      if (id === 'hero_ranger' && py < by && d < 10) return;
      if (quarter && (px - nx) * flip < -4) return;
    }
    put(px, py, color);
  }, weapon, grip, { stowed: true, scale });
}

// The ordinary frames are 80 × 120. Give the drawn attack poses extra space
// for extended arms, long blades and the staff, keeping the feet on the same
// baseline. These cells are shared by the player and the Wardrobe.
import { attackGrip } from './weaponPoses.js';
import { paintWeapon, weaponSize } from './weaponArt.js';
import { STRIKES } from './weaponMotion.js';
import { combatHand, poseCombat } from './heroCombat.js';

export const STRIKE_W = 200, STRIKE_H = 168;
const keys = Object.keys(STRIKES);
export const STRIKE_COLS = keys.length;
export const strikeColumn = (key) => keys.indexOf(key);
export const combatPose = { 4: 'cut', 8: 'coil', 9: 'sweep', 10: 'slam' };
const sheets = new WeakMap();

// Both the rendered weapon and the light at its tip use this transform.
export function strikePlacement(id, weapon, row, key) {
  const { col, angles, depth } = STRIKES[key];
  const grip = attackGrip(id, row, col);
  const hand = id === 'hero' ? combatHand(grip, row, key) : grip;
  const { x, y } = hand, face = Math.min(row, 2);
  const angle = angles && angles[face] * Math.PI / 180;
  const dx = angles ? Math.cos(angle) * (row === 3 ? -1 : 1) : hand.dx;
  const dy = angles ? Math.sin(angle) : hand.dy;
  const { reach, butt } = weaponSize(weapon);
  // Foreshorten the point on thrusts toward camera and plant the blade
  // on, rather than below, the ground at the end of an overhead strike.
  const scale = Math.min(face !== 2 && depth ? depth : 1, (118 - y) / Math.max(1, dy * reach, -dy * butt));
  return { x, y, dx, dy, scale, behind: hand.behind || (face === 1 && !!depth) };
}

function drawWeapon(pixels, width, ox, oy, id, weapon, row, key) {
  if (!weapon) return;
  const { x, y, dx, dy, scale, behind } = strikePlacement(id, weapon, row, key);
  const extendedStaff = weapon === 'oak_staff' && (STRIKES[key].col === 9 || row >= 2 && STRIKES[key].col === 4);
  paintWeapon((px, py, rgb) => {
    if (px < -60 || px >= 140 || py < -48 || py >= 120) return;
    const i = ((oy + 48 + py) * width + (ox + 60 + px)) * 4;
    if (pixels[i + 3]) {
      // The knuckles cross the grip, with the pommel visible on the far side.
      // On an extended arm the staff's long tail runs behind the elbow.
      if (extendedStaff && (px - x) * dx + (py - y) * dy < 0) return;
      if (behind || (px - x) ** 2 + (py - y) ** 2 <= 17) return;
    }
    pixels[i] = rgb >> 16; pixels[i + 1] = rgb >> 8 & 255; pixels[i + 2] = rgb & 255; pixels[i + 3] = 255;
  }, weapon, { x, y, dx, dy }, { scale });
}

export function strikeSheet(base) {
  if (!base.combat) return null;
  if (sheets.has(base)) return sheets.get(base);
  const { id, weapon } = base.combat;
  const c = document.createElement('canvas');
  c.width = STRIKE_W * STRIKE_COLS; c.height = STRIKE_H * 4;
  const g = c.getContext('2d', { willReadFrequently: true });
  for (let row = 0; row < 4; row++) for (const [index, key] of keys.entries()) {
    g.drawImage(base, STRIKES[key].col * 80, row * 120, 80, 120,
      index * STRIKE_W + 60, row * STRIKE_H + 48, 80, 120);
  }
  const image = g.getImageData(0, 0, c.width, c.height);
  const pixels = new Uint32Array(image.data.buffer);
  const cell = id === 'hero' && new Uint32Array(80 * 120);
  for (let row = 0; row < 4; row++) for (const [index, key] of keys.entries()) {
    if (cell) {
      const origin = (row * STRIKE_H + 48) * c.width + index * STRIKE_W + 60;
      const { col } = STRIKES[key];
      poseCombat(pixels, c.width, origin, cell, row, key, col, attackGrip(id, row, col));
    }
    drawWeapon(image.data, c.width, index * STRIKE_W, row * STRIKE_H, id, weapon, row, key);
  }
  g.putImageData(image, 0, 0);
  sheets.set(base, c);
  return c;
}

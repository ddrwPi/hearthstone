// Lio braces one hand on her knee and reaches out with the other. Keep her boots
// and skirt planted, pivot the torso at the waist and reuse the extended walk sleeve.
import { FRAME_W as W, FRAME_H as H, SIT } from './characters.js';

const cache = new WeakMap();
export const REACH_FRAMES = 5;

export function lioSheet(src) {
  if (!src.posed) return src;
  if (cache.has(src)) return cache.get(src);
  const sheet = document.createElement('canvas');
  sheet.width = src.width + REACH_FRAMES * W; sheet.height = src.height;
  sheet.posed = true; sheet.pick = src.width / W;
  const c = sheet.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(src, 0, 0);
  for (let i = 1; i <= REACH_FRAMES; i++) for (const row of [2, 3]) {
    const k = i / REACH_FRAMES, flip = row === 3;
    c.setTransform(flip ? -1 : 1, 0, 0, 1, src.width + (i - 1 + Number(flip)) * W, row * H);
    c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    const y = 2 * H;
    c.drawImage(src, SIT * W, y + 80, W, 40, 0, 80, W, 40);
    c.translate(38 - 4 * k, 82 + 5 * k); c.rotate(-0.32 * k); c.translate(-38, -82);
    c.save();
    c.translate(31, 68); c.rotate(0.64 * k - 0.25);
    c.drawImage(src, W + 6, y + 58, 19, 21, -19 - 2 * k, -2, 21 + 2 * k, 21);
    c.restore();
    c.drawImage(src, SIT * W, y, W, 87, 0, 0, W, 87);
    c.restore();
  }
  cache.set(src, sheet);
  return sheet;
}

// Aseprite holds the scarf poses and eyelids for different lengths of time.
// Repeated drawings share cells. Each cell uses the standing (0) or lowered
// (5) shoulder, glove and helmet anchors from the ordinary character sheet.
import { dressSheet } from './wardrobe.js';
import { FRAME_W, FRAME_H, DIAG_ROWS } from './characters.js';
import { spriteUrl } from './spriteUrl.js';

const anchors = [0, 0, 0, 5, 5, 5, 5, 5, 0, 0];
export const IDLE_COLS = anchors.length;
const beats = [
  [450, 0], [1050, 1], [1350, 2], [1590, 1], [1800, 3], [1950, 4],
  [2000, 5], [2090, 6], [2150, 5], [2400, 4], [3000, 7],
  [3300, 8], [3600, 0], [3900, 1], [4050, 9], [4350, 2], [4590, 1],
  [4800, 3], [5100, 4], [5850, 7], [6000, 8],
];
let idle;

export function idleFrame(seconds) {
  const ms = Math.floor(seconds * 1000) % 6000;
  for (const [end, column] of beats) if (ms < end) return column;
  return 0;
}

export function preloadHeroIdle() {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () => {
      if (image.width === FRAME_W * anchors.length && image.height === FRAME_H * DIAG_ROWS) {
        idle = image;
        idle.poseColumns = anchors;
      }
      resolve();
    };
    image.onerror = () => resolve(); // Base sheet still has the two breathing poses.
    image.src = spriteUrl('hero_idle');
  });
}

export function idleSheet(base, look) {
  return idle && look.sheet === 'hero' && base.height === idle.height ? dressSheet(idle, look) : null;
}

// Each action has four frames facing down, up and left. The player mirrors left for right.
import { spriteUrl } from './spriteUrl.js';
const actions = ['plant', 'water', 'chop', 'mine'];
export const WORK_W = 200, WORK_H = 168, WORK_COLS = 4, WORK_ROWS = actions.length * 3;
const sheets = new Map();

export function workRow(kind, dirRow) {
  const action = actions.indexOf(kind);
  if (action < 0 || !Number.isInteger(dirRow) || dirRow < 0 || dirRow > 3) return -1;
  return action * 3 + (dirRow === 3 ? 2 : dirRow);
}

export const workSheet = (heroId) => sheets.get(heroId) || null;

// Missing or incorrectly sized sheets leave that hero on the fallback animation.
export function preloadWorkSheets(heroes) {
  return Promise.all(heroes.filter(({ id }) => !sheets.has(id)).map(({ id }) => new Promise((done) => {
    const img = new Image();
    img.onload = () => {
      if (img.width === WORK_W * WORK_COLS && img.height === WORK_H * WORK_ROWS) sheets.set(id, img);
      else console.warn(`sprites/work/${id}.png is ${img.width}x${img.height}, expected ${WORK_W * WORK_COLS}x${WORK_H * WORK_ROWS}`);
      done();
    };
    img.onerror = () => done();
    img.src = spriteUrl('work/' + id);
  })));
}

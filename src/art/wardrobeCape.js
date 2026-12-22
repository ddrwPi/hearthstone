// A lined cape, with the train behind the arms in profile. On the back, part
// the neckline around the character's braid and keep raised tools in front.
const sun = [
  '......+......',
  '..+...+...+..',
  '...+..+..+...',
  '....+++++....',
  '...++...++...',
  '...+..+..+...',
  '++++.+++.++++',
  '...+..+..+...',
  '...++...++...',
  '....+++++....',
  '...+.+++.+...',
  '..+...+...+..',
  '......+......',
  '......+......',
];

export function paintCape(frame, kind, main, edge) {
  const { id, pose, col, work, dir, flip, back, side, get, put, protectedAt } = frame;
  const [nx, ny, bx, by] = pose;
  const silk = kind === 'silk', royal = kind === 'royal';
  const start = ny + 7, length = Math.min(114 - start, by - start + (royal ? 37 : silk ? 22 : 30));
  const stride = col >= 13 ? Math.floor((col - 13) / 2) : col;
  const wind = work || stride > 3 ? 0 : [0, 3, 0, -3][stride];
  const swing = work ? col * 2 : col === 4 || col === 9 ? 5 : 0;
  const room = flip > 0 ? 78 - bx : bx - 1;
  const trail = side ? Math.min(27 + wind + swing, room - 12) : (dir >= 4 ? 9 : 0) + wind + swing;
  for (let j = 0; j < length; j++) {
    const t = j / length, y = start + j;
    // In profile the fabric starts at the back of the neck, then lifts with the stride.
    const offset = t * trail + (side ? 10 * (1 - t) + 3 * Math.sin(t * Math.PI) : 0);
    const mid = Math.round(nx + (bx - nx) * Math.min(1, t * 2) + flip * offset);
    const half = Math.round((side ? 8 : 13) + t * (side ? 5 : royal ? 19 : 15));
    for (let k = -half; k <= half; k++) {
      const x = mid + k * flip;
      if (x < 0 || x >= 80) continue;
      const a = Math.abs(k) / half, rim = half - Math.abs(k);
      const seam = ny + 12 - Math.round(a * 6);
      const behind = id === 'hero_ranger' ? by - Math.round(a * 5)
        : id === 'hero_rose' ? by - 3 + Math.round(a * 9) : seam;
      const onBack = back && y > behind && a < (dir === 1 ? 0.95 : 0.76);
      if (get(x, y) !== null && (!onBack || protectedAt(x, y))) continue;
      const fold = Math.cos(11 * k / half + 0.6 * Math.sin(t * 4) + t * (wind * 0.3 + 0.5));
      const lip = length - 1 - j - Math.round(a ** 3 * 7 + 1.5 * fold + (side ? 4 * k / half : 0));
      if (lip < 0) continue;
      let color = main[fold < -0.7 || j < 6 ? 1 : fold > 0.35 ? (k < 0 && fold > 0.9 && t > 0.35 ? 4 : 3) : 2];
      const embroidery = royal && sun[y - by - 5]?.[k + 6] === '+';
      if (!lip || !rim) color = main[0];
      else if (lip === 2 || lip === 3 || Math.abs(lip - 6) + Math.abs(k % 10) === 2
        || (royal && (rim === 2 || lip === 8 || embroidery))) color = edge[fold > 0 ? 5 : 3];
      put(x, y, color);
    }
  }
  // Fasten over the breastplate without replacing the chest's shoulder pieces.
  if (back || side) return;
  const reach = dir >= 4 ? 8 : 12, center = nx - (dir >= 4 ? 3 * flip : 0);
  for (let k = -reach; k <= reach; k++) {
    const x = center + k * flip, d = Math.abs(k);
    const y = ny + 10 - Math.floor(d / 2);
    for (let v = -2; v <= 2; v++) {
      if (get(x, y + v) === null || protectedAt(x, y + v)) continue;
      if (d + Math.abs(v) <= 2) put(x, y + v, d + Math.abs(v) === 2 ? edge[5] : main[v < 0 ? 5 : 2]);
      else if (v < 1) put(x, y + v, v === 0 ? edge[3] : main[v < -1 ? 4 : 2]);
    }
  }
}

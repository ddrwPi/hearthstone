// Hand positions and blade tips in the 80 × 120 attack cells. Each row is
// down, up or left. The loader uses the profile attacks for diagonals too.
// The two blades crossing the figure also give the blade base, guard ends
// (front cut only), silhouette edge and pommel. Exposed blades only need a
// trim boundary. Finishers point down and record [hand X, hand Y, hem Y].
const attacks = {
  hero: {
    cut: [[31,74,64,51, 38,69,32,65,41,75,50,57,22,80], [25,55,68,45, 43,50,13], [29,49,2,65, 50,25]],
    wind: [[23,41,67,54, 14,36,58], [55,39,20,55, 47,42,23,61,34], [49,43,67,34, 52]],
    slash: [[29,60,0,62, 26], [55,55,79,55, 57], [25,62,0,62, 23]],
    finish: [[39,84,96], [40,83,95], [36,85,96]],
  },
  hero_frost: {
    cut: [[33,70,65,49, 40,67,35,62,43,73,49,56,26,76], [26,54,68,45, 46,49], [28,48,1,64, 49,24]],
    wind: [[21,38,66,52, 11,33], [55,37,17,57, 47,40,22,63,32], [49,42,67,30, 54]],
    slash: [[32,58,1,60, 30], [53,52,79,53, 55], [21,59,0,59, 19]],
    finish: [[41,83,99], [41,83,99], [35,82,95]],
  },
  hero_ranger: {
    cut: [[32,73,64,52, 40,69,35,65,42,75,50,58,25,80], [28,54,69,46, 49,50,18], [31,49,9,63, 50,29]],
    wind: [[24,37,66,50, 13,32], [55,36,17,55, 47,39,22,62,32], [48,42,67,30, 53]],
    slash: [[33,57,1,59, 31], [53,52,78,53, 55], [27,59,0,59, 25]],
    finish: [[40,82,97], [41,82,100], [38,83,94]],
  },
  hero_ember: {
    cut: [[34,72,66,49, 41,67,35,63,44,73,52,57,26,78], [28,52,70,43, 44,48], [30,47,3,65, 49,26]],
    wind: [[24,39,67,53, 14,34,57], [55,37,18,56, 47,41,23,61,33], [49,43,68,32, 53]],
    slash: [[32,59,1,61, 30], [53,53,79,54, 56], [30,60,1,60, 28]],
    finish: [[40,84,96], [40,83,95], [38,85,97]],
  },
  hero_duelist: {
    cut: [[31,73,63,50, 38,68,32,63,41,74,49,58,23,79], [27,54,71,45, 47,50], [30,47,3,65, 49,27]],
    wind: [[21,38,66,52, 11,34], [55,37,19,55, 47,40,23,62,32], [48,42,67,30, 53]],
    slash: [[32,58,0,60, 30], [53,52,79,53, 55], [30,59,0,59, 28]],
    finish: [[39,83,99], [40,83,94], [37,83,97]],
  },
  hero_rose: {
    cut: [[35,73,66,51, 42,68,36,64,45,74,58,53,27,79], [28,54,69,46, 50,50], [29,48,1,63, 49,26]],
    wind: [[19,38,64,52, 8,33], [59,36,22,54, 51,39,20,66,31], [48,43,69,29, 53]],
    slash: [[31,58,0,59, 29], [57,52,80,52, 59], [26,59,0,59, 24]],
    finish: [[40,86,99], [39,85,98], [37,87,99]],
  },
};

const moves = { 4: 'cut', 8: 'wind', 9: 'slash', 10: 'finish' };
const mirrored = (row) => row === 3 || row === 6 || row === 7;

// The procedural hero has no painted combat cells. Its arm painter and the
// weapon layer share these hand positions (in the same 80 × 120 grid).
const generated = {
  cut:    [[59,69,28], [57,38,-46], [26,61,150]],
  wind:   [[21,42,9], [59,43,190], [56,43,-44]],
  slash:  [[15,62,178], [65,59,0], [11,59,180]],
  finish: [[41,83,90], [40,81,90], [23,80,108]],
};

// In the profile close cut the original sword is behind the cheek. Use
// the closed fist on the near arm when presenting a drawn weapon.
const closeHand = {
  hero: [23, 65], hero_frost: [22, 64], hero_ranger: [24, 64],
  hero_ember: [25, 62], hero_duelist: [25, 65], hero_rose: [21, 63],
};
export function attackGrip(id, row, col) {
  const facing = Math.min(row, 2), move = moves[col];
  if (id === 'generated') {
    const [x, y, deg] = generated[move][facing], a = deg * Math.PI / 180;
    return { x: row === 3 ? 79 - x : x, y, dx: Math.cos(a) * (row === 3 ? -1 : 1), dy: Math.sin(a), behind: facing === 1 };
  }
  const data = attacks[id]?.[move]?.[facing];
  if (!data) return null;
  const [x, y, tx, ty] = data, right = mirrored(row);
  const dx = move === 'finish' ? 0 : tx - x, dy = move === 'finish' ? 1 : ty - y;
  const length = Math.hypot(dx, dy);
  if (move === 'cut' && facing === 2) {
    const [cx, cy] = closeHand[id];
    return { x: right ? 79 - cx : cx, y: cy, dx: (right ? -dx : dx) / length, dy: dy / length, behind: false };
  }
  const behind = (move === 'cut' && facing !== 0) || (move === 'wind' && facing !== 1) || (move === 'finish' && facing === 1);
  return { x: right ? 79 - x : x, y, dx: (right ? -dx : dx) / length, dy: dy / length, behind };
}

// Continue texture from both sides of the blade. Reflect a few rows of the
// original folds and blend only where the two sides meet.
function blend(a, b, t) {
  const channel = (shift) => Math.round((a >> shift & 255) * (1 - t) + (b >> shift & 255) * t);
  return channel(16) << 16 | channel(8) << 8 | channel(0);
}

function mend(f, x, top, bottom) {
  const a = f.get(x, top - 1), b = f.get(x, bottom + 1);
  for (let y = top; y <= bottom; y++) {
    const depth = Math.min(3, y - top, bottom - y);
    const above = f.get(x, top - 1 - depth) ?? a, below = f.get(x, bottom + 1 + depth) ?? b;
    const t = (y - top + 1) / (bottom - top + 2);
    const color = a == null || b == null ? (t < 0.5 ? a : b) : blend(above, below, t);
    if (color == null) f.clear(x, y);
    else f.put(x, y, color);
  }
}

function crossing(f, p, wind) {
  const [, , tipX, tipY, baseX, baseY] = p;
  const [gx, gy, ex, ey, edgeX, edgeY, knobX, knobY] = wind
    ? [baseX - 1, baseY - 5, baseX + 3, baseY + 3, p[6], tipY, p[7], p[8]]
    : p.slice(6);
  const left = Math.min(gx, ex, tipX), right = Math.max(gx, ex, tipX);
  for (let x = left - 2; x <= right + 2; x++) {
    const bladeY = baseY + (tipY - baseY) * (x - baseX) / (tipX - baseX);
    let top = 120, bottom = -1;
    if (wind ? x <= baseX + 1 : x >= baseX - 1) {
      top = Math.round(bladeY - 4);
      bottom = Math.round(bladeY + 4);
    }
    if (x >= gx - 1 && x <= ex + 1) {
      const t = Math.max(0, Math.min(1, (x - gx) / (ex - gx)));
      const guardY = gy + t * (ey - gy);
      top = Math.min(top, Math.floor(guardY - 2));
      bottom = Math.max(bottom, Math.ceil(guardY + 2));
    }
    if (top > bottom) continue;
    if (wind ? x < edgeX : x > edgeX) {
      // Beyond the silhouette, trim to the outline of the shoulder.
      const edge = wind ? edgeY + (edgeX - x) : edgeY + (x - edgeX);
      const shade = f.get(x, bottom + 1);
      for (let y = top; y <= bottom; y++) {
        if (y >= edge && shade != null) f.put(x, y, shade);
        else f.clear(x, y);
      }
    } else mend(f, x, top, bottom);
  }
  // Pommel to the outside of the fist.
  for (let x = knobX - 3; x <= knobX + 3; x++) {
    if (wind) {
      for (let y = knobY - 3; y <= knobY + 3; y++) if (x >= knobX - 1 || y < knobY + 1) f.clear(x, y);
    } else mend(f, x, knobY - 2, knobY + 2);
  }
  if (wind) {
    // The raised blade's brass quillon extends past the knuckles.
    for (let y = baseY - 6; y <= baseY + 5; y++) {
      for (let x = baseX; x <= baseX + 3; x++) {
        const skin = f.get(baseX + 5, y);
        if (x < baseX + 2 || skin == null || y >= baseY + 1) f.clear(x, y);
        else f.put(x, y, skin);
      }
    }
  }
}

function finish(f, [cx, cy, hem], back) {
  if (!back) {
    // Keep both closed fists. Continue the glove on either side over the
    // narrow handle, and the tunic or trousers over the wider crossguard.
    for (let y = cy - 6; y <= hem; y++) {
      const guard = y >= cy + 2 && y <= cy + 7;
      const half = guard ? 6 : y < cy + 2 ? 2 : 3;
      const left = f.get(cx - half - 1, y), right = f.get(cx + half + 1, y);
      for (let u = -half; u <= half; u++) {
        const x = cx + u;
        let shade = u < 0 ? left : right;
        if (left != null && right != null) shade = blend(left, right, 0.5 + u / (half * 2 + 2));
        if (guard && y < cy + 5 && Math.abs(u) < 5) {
          const glove = f.get(cx + (u < 0 ? -4 : 4), cy + 1);
          if (glove != null) shade = glove;
        }
        if (shade == null) f.clear(x, y);
        else f.put(x, y, shade);
      }
    }
  }
  for (let y = back ? hem : hem + 1; y < 120; y++) {
    for (let x = cx - 3; x <= cx + 3; x++) f.clear(x, y);
  }
}

// Operate on the raw sprite before adding the new equipment. For right-facing
// cells, reflect the coordinates of all reads and writes together.
export function cleanAttack(frame) {
  const { id, row, col } = frame;
  const dir = Math.min(row, 2), move = moves[col], p = attacks[id]?.[move]?.[dir];
  if (!p) return;
  const f = mirrored(row) ? {
    get: (x, y) => frame.get(79 - x, y),
    put: (x, y, rgb) => frame.put(79 - x, y, rgb),
    clear: (x, y) => frame.clear(79 - x, y),
  } : frame;
  const [, y, , ty, edge, start, end] = p;
  if (move === 'finish') return finish(f, p, dir === 1);
  if ((move === 'cut' && dir === 0) || (move === 'wind' && dir === 1)) {
    crossing(f, p, dir === 1);
    if (id === 'hero_duelist' && dir === 0) f.clear(61, 56);
    return;
  }
  if (move === 'slash') {
    for (let v = y - 6; v <= y + 6; v++) {
      if (id === 'hero_rose' && dir === 0 && v >= 64) continue;
      const reach = edge + (dir === 1 ? -1 : 1) * Math.max(0, Math.abs(v - y) - 3);
      if (dir === 1) for (let x = reach; x < 80; x++) f.clear(x, v);
      else for (let x = 0; x <= reach; x++) f.clear(x, v);
    }
    if (id === 'hero_ember' && dir === 0) for (let x = 24; x <= 29; x++) f.clear(x, 66);
  } else if (move === 'cut' && dir === 1) {
    for (let v = ty - 4; v <= start + 3; v++) {
      for (let x = edge + Math.max(0, v - start); x < 80; x++) f.clear(x, v);
    }
    if (end) for (let x = 10; x < end + 3; x++) for (let v = 50; v < 55; v++) f.clear(x, v);
  } else if (move === 'cut') {
    for (let v = edge; v <= ty + 3; v++) {
      for (let x = 0; x <= start - Math.min(7, Math.round((v - edge) * 0.8)); x++) f.clear(x, v);
    }
  } else if (dir === 2) {
    for (let v = ty - 2; v <= ty + 10; v++) for (let x = edge; x < 80; x++) f.clear(x, v);
  } else {
    for (let v = start - 2; v <= start + 5; v++) for (let x = 0; x < edge + 5; x++) f.clear(x, v);
    if (end) for (let v = ty - 4; v <= ty + 1; v++) for (let x = end; x < 80; x++) f.clear(x, v);
  }
}

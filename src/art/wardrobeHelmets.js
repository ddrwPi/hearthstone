// The neck follows the body during a swing. The head can lead it by a few
// pixels. Sample through the hair above the eyes, avoiding the ends of braids.
function head({ pose: [nx, ny], side, back, flip, work, row, col, get }) {
  const bend = work && col >= 2;
  let x = nx - flip * (bend && back ? 7 : side ? (bend ? 4 : 2) : 0);
  let y = ny - (back ? 9 : 11);
  if (get(x, y) == null) return null;
  if (back && work) {
    // As the head bows the nape rises behind it. The crown still follows the skull.
    const tops = [];
    for (let i = -6; i <= 6; i += 3) {
      let t = y + 1;
      while (t > y - 29 && get(x + i, t - 1) != null) t--;
      tops.push(t);
    }
    y += Math.max(-3, Math.min(10, tops.sort((a, b) => a - b)[2] + 19 - y));
  }
  const mids = [];
  for (const offset of [-12, -10, -8, -6, -4]) {
    const yy = y + offset;
    if (get(x, yy) == null) continue;
    let l = x, r = x;
    while (l > x - 23 && get(l - 1, yy) != null) l--;
    while (r < x + 23 && get(r + 1, yy) != null) r++;
    if (r - l > 19 && r - l < 43) mids.push(Math.round((l + r) / 2));
  }
  if (mids.length >= 2) x = mids.sort((a, b) => a - b)[mids.length >> 1];
  if (work && col === 1 && (row === 6 || row === 9)) x = nx + 1;
  return [x, y];
}

// Centre stone, raised leaf, hinge and cheek plates. Numbers use the body
// dye, letters use the edging dye. The jewel reflects a spot of white.
const stone = [
  '....a....',
  '...afa...',
  '..agefa..',
  '.af565da.',
  'ae5*542ca',
  'ac45432ba',
  '.ad332ca.',
  '..ac2ba..',
  '...ada...',
  '....a....',
];
const leaf = [
  '......aa',
  '....aaga',
  '..aafefa',
  '.afefda.',
  'aeedcaaa',
  'acdaafea',
  '.aaedca.',
  '.adcaa..',
  '..aa....',
];
const hinge = [
  '..000..',
  '.0efd0.',
  '0ef4cb0',
  '0d423c0',
  '0dc2cb0',
  '.0cba0.',
  '..000..',
];
const wing = [
  '...........00',
  '..........060',
  '........00650',
  '......0065530',
  '....00655430.',
  '...065543000.',
  '..0654320650.',
  '.06532055420.',
  '.0542543320..',
  '0ee54320000..',
  '0fd32044420..',
  '0edc332210...',
  '.0cc11100....',
  '..00000......',
];
const cheek = [
  '...000000',
  '..0534320',
  '..0544320',
  '..0433220',
  '.0d433210',
  '.0d432210',
  '.0e33210.',
  '0ed32210.',
  '0dc3210..',
  '0dc2110..',
  '0c2100...',
  '0c10.....',
  '.00......',
];
// Widths of the hand-drawn crown, starting at its highest pixel.
const dome = [4, 8, 10, 12, 13, 14, 15, 16, 17, 17, 18, 18, 18, 19, 19, 19, 19, 19, 19, 19, 18, 18, 18, 17, 17, 16, 15, 14, 12, 8];
const drape = [1, 4, 7, 9, 11, 13, 14, 15, 16, 17, 17, 18, 18, 19, 19, 19, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 19, 19, 20, 20, 21, 21, 20, 19, 17, 15, 11];

// The work masks for cloth leave large areas around the tool untouched.
// At head height only the raised shaft, glove and sword pass in front.
function foreground(f, x, y) {
  if (f.get(x, y) == null) return false;
  if (!f.work) return f.col === 8 && f.dir === 1 && f.protectedAt(x, y);
  if (f.row === 9 && f.col === 0) return f.protectedAt(x, y);
  if (f.col !== 1) return false;
  if (f.row === 11) {
    // Only these two heroes grip the pick with its haft in front of their hair.
    const across = f.id === 'hero_ranger' || f.id === 'hero_duelist';
    if (across && Math.abs(y - 36 + x * 0.12) <= 3) return true;
    return x < 27 + Math.max(0, y - 36) * 0.52 || x >= 44 && y < 38;
  }
  if (f.row === 9) {
    const shaft = (f.id === 'hero' ? 49 : 45) - x * 0.5;
    return y <= shaft + (x < 32 ? 5 : 3) || x < 17 + Math.max(0, y - 43) * 0.55;
  }
  if (f.row === 8) return x >= 31 && y > 60 - (x - 20) * 1.2;
  return false;
}

export function paintHelmet(frame, kind, main, edge) {
  if (!kind) return;
  const center = head(frame);
  if (!center) return;
  const [cx, cy] = center, { flip, side, back, dir } = frame;
  const quarter = dir >= 4, facing = side ? -15 : quarter ? -6 : 0;
  // The circlet is made of the primary metal, with a contrasting stone.
  if (kind === 'circlet') [main, edge] = [edge, main];
  const tilt = Math.max(-0.2, Math.min(0.2, (cx - frame.pose[2]) / (back ? 68 : 104)));
  const paint = (u, v, rgb) => {
    const x = cx + flip * u, y = cy + v + Math.round(tilt * flip * u);
    if ((!frame.work && (x < 0 || x >= 80 || y < 0)) || foreground(frame, x, y)) return;
    frame.put(x, y, rgb);
  };
  function stamp(rows, x, y, sign = 1) {
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
      const p = rows[j][i];
      if (p !== '.') paint(x + sign * i, y + j, p === '*' ? 0xffffea : p >= 'a' ? edge[p.charCodeAt(0) - 97] : main[p]);
    }
  }

  if (kind === 'circlet') {
    // A thin diadem with a small raised point at the temples.
    for (let x = -16; x <= 16; x++) {
      const d = Math.abs(x - facing);
      const y = back ? -5 - Math.floor(x * x / 80) : -7 - Math.min(4, Math.floor(d / 3)) + (side ? Math.floor(d / 6) : 0);
      const light = x < -11 ? 4 : x < 5 ? 5 : 3;
      paint(x, y - 1, edge[0]);
      paint(x, y, edge[light]);
      paint(x, y + 1, edge[d % 6 === 3 ? 6 : 2]);
      paint(x, y + 2, edge[0]);
    }
    if (back) stamp(hinge, -3, -8);
    else stamp(stone, facing - 4, -12);
    if (!side && !quarter) stamp(leaf, -10, -15, -1);
    stamp(leaf, side ? -3 : 10, side ? -14 : -15);
    return;
  }

  if (kind === 'hood') {
    // A pointed cowl, with a double hem folded back around the face.
    for (let i = 0; i < drape.length; i++) {
      const y = i - 26, half = drape[i], peak = Math.max(0, 9 - i);
      const shift = side ? (peak >> 1) : quarter ? peak >> 2 : 0;
      for (let x = shift - half; x <= shift + half; x++) {
        const a = Math.abs(x - shift), rim = half - a;
        const d = Math.abs(x - facing);
        const hem = side ? Math.max(-9, (x + 7) * 2 - 10) : d - 14 + Math.max(0, d - 11) * 3;
        const opening = back ? 99 : hem - y;
        if (opening < 0) continue;
        const fold = x + Math.floor(i * i / 48);
        const crest = y + Math.floor((x + 3) ** 2 / 24);
        let shade = fold < -13 ? 2 : fold < -8 ? 3 : fold < 1 ? 4 : fold < 11 ? 3 : 2;
        if (i < 8 && rim > 2) shade = x < 1 ? 4 : 3;
        if (crest === -18 && x < -2 || crest === -19 && x < -6 || rim === 3 && x < 0 && i < 17) shade = 5;
        if (fold > 9 && i > 9 && i < 27 && x < 13) shade = 2;
        if (i > 16 && x > 5 && y < x - 14 && y >= x - 18) shade = 1;
        if (rim <= 2 || y > 4) shade = 1;
        if (rim === 1 && x < 0 && i < 19) shade = 3;
        let color = main[shade];
        if (back) {
          const seam = y + Math.floor(a / 2);
          if (seam >= 2) color = main[seam < 4 ? 1 : seam < 6 ? 3 : 2];
          if (seam === 8 || seam === 9) color = edge[seam === 8 ? 4 : 2];
          if (seam === 6 && a % 5 === 1) color = edge[4];
          const stitch = x - Math.floor((y + 11) / 7);
          if (stitch === 0 && y < -4) color = main[2];
          if (stitch === -1 && y < -8 && y % 3) color = main[4];
        } else if (opening < 6) {
          color = [main[0], main[1], edge[2], edge[x < 2 ? 5 : 4], main[2], main[3]][opening];
        } else if (opening === 7 && (d + 1) % 5 === 0) {
          color = edge[4];
        }
        if (rim === 0 || i === 0 || i + 1 === drape.length || a > (drape[i - 1] ?? 0) || a > (drape[i + 1] ?? 0)) color = main[0];
        paint(x, y, color);
      }
    }
    if (back) stamp(stone, -4, -1);
    else stamp(hinge, side ? 2 : 12, 1);
    return;
  }

  if (kind !== 'helm') return;
  // Open-faced sallet. Fluted steel on the skull, a chased brow band
  // and a separate riveted cheek guard on either side of the face.
  for (let i = 0; i < dome.length; i++) {
    const y = i - 24, half = dome[i];
    for (let x = -half; x <= half; x++) {
      const a = Math.abs(x), rim = half - a;
      const brow = back ? -5 - Math.floor(a / 6) : -6 - Math.min(2, Math.floor(Math.abs(x - facing) / 5));
      if (y > brow && !back && (side ? x < 0 : Math.abs(x - facing) < 13)) continue;
      const rib = Math.abs(x - Math.round(facing * (i + 5) / 24));
      const glint = Math.abs(x + 8 + Math.round((y + 14) * 0.5));
      const curve = y + Math.floor(a * a / 37);
      let shade = rim < 2 ? 1 : x < -12 ? 3 : x < -2 ? 4 : x < 7 ? 3 : 2;
      if (curve < -19 && rim > 1) shade++;
      if (glint < 3 && i < 12) shade = glint === 0 && i < 8 ? 6 : 5;
      if (glint === 4 && y < -13) shade = 3;
      if (curve > -12 && rim > 2) shade = Math.max(1, shade - 1);
      if (x > 5 && rim === 2 && i < 16) shade = 4;
      if (y > brow) {
        const lame = y + Math.floor(a * a / 46);
        shade = lame < -2 ? 1 : lame < 0 ? 3 : lame < 2 ? 2 : 1;
        if (lame === 3 && a < 14) shade = 4;
      }
      if (rib <= 2 && y < brow - 4) shade = [5, 4, 1][rib];
      const lip = brow - y;
      let color = main[shade];
      if (lip >= 0 && lip < 5) color = [main[0], edge[2], edge[x < 3 ? 5 : 4], main[2], main[1]][lip];
      if (lip === 5 && (a === 8 || a === 14)) color = edge[5];
      if (lip === 6 && (a === 8 || a === 14)) color = edge[2];
      if (!rim || !i || a > (dome[i - 1] ?? 0) || a > (dome[i + 1] ?? 0)) color = main[0];
      paint(x, y, color);
    }
  }
  // The far wing disappears behind the skull in profile.
  const near = side ? 3 : quarter && !back ? 9 : 12;
  // The outward wing turns edge-on at the far end of a wide slash.
  const room = (sign) => frame.work ? 80 : sign * flip > 0 ? 79 - cx : cx;
  if (!side && !quarter) {
    if (room(-1) >= 24) stamp(wing, -12, -19, -1);
    else stamp(leaf, -9, -15, -1);
  }
  if (room(1) >= near + 12) stamp(wing, near, -19);
  else stamp(leaf, 9, -15);
  if (back) {
    stamp(hinge, -3, -10);
  } else {
    if (!side && !quarter) stamp(cheek, -10, -5, -1);
    if (!side && !quarter) stamp(hinge, -12, -8, -1);
    const guard = side ? -2 : quarter ? 6 : 10;
    stamp(cheek, guard, -5);
    stamp(hinge, guard + 2, -8);
    stamp(stone, facing - 4, -13);
  }
}

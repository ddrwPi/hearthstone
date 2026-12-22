// One guide per visible boot: x at the cuff, x at the foot, sole y, shaft
// height. The guide selects the leg. Its exact outline comes from the drawing,
// including the planted toe, lifted heel and the overlaps on a crossing step.
const stand = [[30,28], [49,51]];
const profile = [[34,33,118,16], [44,42]];
const stride = [[56,60,117,18], [28,21,118,20]];
const pass = [[51,52,113,14], [42,39]];
const attacks = [
  [[[17,12], [51,56,116]], [[21,14], [57,65]], [[28,20], [70,74]], [[18,14,115], [59,64,115]]],
  [[[18,14], [56,61]], [[19,14], [56,61]], [[5,1], [49,55]], [[19,14,117], [57,63,117]]],
  [[[26,22,116], [64,71]], [[18,14], [51,56]], [[35,29], [77,79,117,14]], [[23,18,115], [65,70,115]]],
];
const diagonal = [
  [[[26,23], [46,46,117]], [[47,50,111,15], [23,17]], [[25,22,111,15], [41,40]], [[47,50,111,15], [23,17]]],
  [[[32,28,117], [51,52]], [[20,14,106,15], [53,58]], [[53,54,112,15], [36,34]], [[20,14,106,15], [53,58]]],
];
// The extended walk has a lifted foot visible behind the leading leg.
const steps = [
  [[[46,46,112,16], [34,35]], [[48,47,109,15], [36,36]], [[34,33,118,18], [44,45,116]], [[33,34,111,15], [43,43]]],
  [[[33,33,107,14], [45,44]], [[34,34,110,15], [45,45]], [[47,47,107,14], [35,35]], [[46,46,109,15], [35,35]]],
  [stride, pass, [[28,29,110,14], [44,43]], stride],
  [[[50,55,111,16], [22,14]], [[45,45,110,15], [30,27]], [[28,28,109,14], [41,40]], [[48,52,112,16], [25,17]]],
  [[[19,15,105,14], [54,59]], [[56,59,115,15], [35,31]], [[48,48,111,13], [38,36,119]], [[24,20,108,15], [54,60]],
    [[19,15,103,14], [54,59]], [[48,49,111,15], [34,32]], [[33,33,113,14], [44,44,118]], [[24,20,108,15], [54,60]]],
];
const split = [[20,17], [50,57]];
const backswing = [[23,20], [53,55,116]];
const swing = [[25,21], [55,61,113]];
const workSteps = [
  [stand, [[27,27,118,15], [50,51,118,15]], [[51,51,118,15]], [[49,49,118,13]]],
  [stand, backswing, [[32,32,118,10], [47,47,118,10]], [[32,32,118,10], [47,47,118,10]]],
  [profile, [[28,26,118,17], [45,45,118,17]], [[23,21,118,16], [54,56,118,10]], [[25,23,118,15], [54,56,118,10]]],
  [stand, [[26,24], [48,51]], [[27,24], [50,54,116]], [[25,22,118,9], [51,55,116,17]]],
  [stand, [[27,26], [50,51,116]], [[27,26], [49,50]], [[26,25], [50,52]]],
  [profile, profile, [[30,28], [47,50]], [[27,26], [45,49]]],
  [stand, [[22,18], [51,57]], swing, [[24,19,114,11], [58,64,118,17]]],
  [stand, backswing, [[25,24], [48,50]], [[24,23], [50,51]]],
  [profile, split, split, split],
];

function guides({ row, col, work, dir, side }) {
  if (work) return workSteps[row >= 9 ? row - 3 : row][col];
  const view = side ? 2 : dir >= 6 ? dir - 2 : dir;
  if (col === 4 || (col >= 8 && col <= 10)) return attacks[view][col === 4 ? 0 : col - 7];
  if (col >= 13) {
    const step = col - 13;
    if (view < 2 && step >= 4) return steps[view][step - 4].map(([a,b,y,h]) => [79-a,79-b,y,h]);
    const cycle = steps[view < 3 ? view : view - 1];
    return cycle[step % cycle.length];
  }
  const step = col >= 1 && col <= 3 ? col : 0;
  if (view >= 4) return diagonal[view - 4][step];
  if (side) return !step ? profile : step === 2 ? pass : stride;
  if (!step) return stand;
  if (step === 2) return view ? [[46,46,113,14], [38,38]] : [[34,34,113,14], [44,44]];
  return [[step === 1 ? 42 : 40, step === 1 ? 42 : 40, 118, 20]];
}

// Pixel clusters on the folded cuff. Numbers use the boot dye, letters are
// trim. The small brass clasp and the edge of the sabaton catch the light.
const cuffs = {
  leather: [
    '..000000000..',
    '.04455544330.',
    '0433433333220',
    '031eed1112220',
    '.1dc+dbbbcb1.',
    '..1ddb11111..',
  ],
  plate: [
    '....00000....',
    '..004565400..',
    '.04554444320.',
    '0433454433320',
    '02+2344322+10',
    '.0edcccccdb0.',
    '..011222110..',
  ],
  fur: [
    '...0..00...0.',
    '.0ef0fgfe0ee0',
    '0fegffefffed0',
    '0edffededefd0',
    '.ddecddcccdc.',
    '..cb.dc.bcb..',
    '...1..1..1...',
  ],
};
const light = { hero: 86, hero_frost: 69, hero_ranger: 79, hero_ember: 102, hero_duelist: 71, hero_rose: 108 };

export function paintBoots(frame, kind, main, edge) {
  const cuff = cuffs[kind];
  if (!cuff) return;
  const { id, get, put, protectedAt, flip, work, row, col } = frame;
  const X = flip < 0 ? x => 79 - x : x => x;
  // In profile the hands and handle end above the planted toe. Restrict the
  // broad hand mask to that height so the toe stays whole through the swing.
  const clearToe = work && (row === 8 || row === 11) && col >= 2;
  const visible = (x, y) => x >= 0 && x < 80 && y < 120 && get(X(x), y) !== null &&
    ((clearToe && y >= 104) || !protectedAt(X(x), y));
  const pair = guides(frame);
  const kneel = work && row === 1 && col >= 2;
  for (const [n, [calf, toe, floor = 118, height = 20]] of pair.entries()) {
    // Snap to the sole on this particular hero's sheet. A raised foot may
    // finish several pixels higher, especially in profile.
    let bottom = Math.min(119, floor + 3);
    for (; bottom >= floor - 6; bottom--) {
      let count = 0;
      for (let x = toe - 5; x <= toe + 5; x++) if (visible(x, bottom)) count++;
      if (count >= 3) break;
    }
    if (bottom < floor - 6) continue;
    // The Duelist's split tails drop over the back of her boots. The
    // kneeling pose also leaves less shaft visible under a folded skirt.
    const highHem = id === 'hero_rose' || (id === 'hero_duelist' && frame.back);
    const h = Math.min(height, highHem ? 15 : 20, work && row === 1 && col === 1 ? 14 : 20);
    const overlap = pair.length > 1 && Math.abs(pair[1][1] - pair[0][1]) < 18;
    const far = n === 0 && overlap;
    const raised = !work && (frame.side || frame.dir >= 4) && (col === 1 || col === 3 || col >= 13) && toe < 24;
    const shade = rgb => {
      const lum = ((rgb >> 16) * 8 + (rgb >> 8 & 255) * 9 + (rgb & 255) * 3) / 20;
      return Math.max(0, Math.min(5, Math.floor((lum - 15) * 3 / light[id]) - (far ? 1 : 0)));
    };
    // In a long stride the upturned toe is a separate island of pixels
    // several rows above the instep. Trace it before fitting the shin.
    if (raised) {
      for (let y = bottom - 15; y < bottom - 3; y++) {
        for (let x = toe - 14; x < toe - 1; x++) {
          if (visible(x, y)) put(X(x), y, main[shade(get(X(x), y))]);
        }
      }
    }
    const top = bottom - h + 1;
    for (let y = top; y <= bottom; y++) {
      const v = y - top, base = bottom - y;
      const target = Math.round(calf + (toe - calf) * Math.min(1, v / (h - 5)));
      let center = target;
      for (let d = 1; d <= 6 && !visible(center, y); d++) center = visible(target - d, y) ? target - d : target + d;
      if (!visible(center, y)) continue;
      let l = center, r = center;
      while (l > center - 17 && visible(l - 1, y)) l--;
      while (r < center + 17 && visible(r + 1, y)) r++;
      if (r - l < 2) continue;
      if (overlap && r - l >= 15) {
        const other = pair[1 - n];
        const seam = (target + other[1]) >> 1;
        if (target < other[1]) r = Math.min(r, seam);
        else l = Math.max(l, seam + 1);
      }
      if (r - l < 19) center = (l + r) >> 1;
      const reach = raised ? 14 : base < 9 ? 11 : 7;
      for (let x = Math.max(l, center - reach); x <= Math.min(r, center + reach); x++) {
        const tone = shade(get(X(x), y)), u = x - center;
        let color = main[tone];
        if (!base || x === l || x === r) color = main[0];
        else if (kneel) color = (base === 2 || v === 3 || v === 5) && Math.abs(u) < 4 ? main[2] : main[Math.min(1, tone)];
        else {
          const mark = h > 11 && cuff[v]?.[u + 6];
          if (mark && mark !== '.') {
            color = mark === '+' ? 0xffce7e : mark <= '6' ? main[+mark] : edge[mark.charCodeAt(0) - 97];
          } else if (base >= 3 && h > 11 && Math.abs(u) < 6) {
            // Curve the ankle joint around the shin. Let the original shading
            // describe the lifted toes and the dark tread of a raised sole.
            const joint = base - Math.floor(Math.abs(u) / 3);
            if (kind === 'plate') {
              if (joint === 8) color = main[1];
              else if (joint === 7 && tone > 1) color = main[u < 2 ? 4 : 3];
              else if (u === -2 && tone > 1 && joint > 4) color = main[5];
            } else if (kind === 'leather' && joint === 8) color = main[1];
            else if (kind === 'fur' && joint === 7 && tone > 1) color = edge[2];
          }
        }
        put(X(x), y, color);
      }
    }
  }
}

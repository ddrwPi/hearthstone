// Keep dyes off objects painted with the same swatches as the costume. Each
// stroke runs between two pixel centres in the 80 × 120 frame, with a radius.
function near(x, y, [ax, ay, bx, by, radius = 4]) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 <= radius * radius;
}

// Down, up, left. The angled cut and the vertical finisher vary by hero.
// The other two attacks follow nearly identical paths across all six sheets.
const cut = {
  hero:         [[37,70,64,51], [42,52,68,45], [2,65,26,51]],
  hero_frost:   [[40,68,65,50], [45,51,68,46], [1,64,25,51]],
  hero_ranger:  [[40,70,65,52], [49,51,69,46], [9,63,30,51]],
  hero_ember:   [[40,68,66,49], [44,49,70,43], [3,65,28,51]],
  hero_duelist: [[38,69,65,50], [46,52,71,45], [3,65,29,51]],
  hero_rose:    [[42,69,66,52], [47,51,69,46], [1,64,27,51]],
};
const finishX = {
  hero: [39,39,37], hero_frost: [41,41,35], hero_ranger: [40,41,38],
  hero_ember: [40,40,40], hero_duelist: [39,40,37], hero_rose: [40,40,37],
};
const windup = [[57,49,67,54], [18,55,48,39], [53,40,68,32]];
const slash = [[0,61,25,59,5], [58,53,79,54,5], [0,60,22,60,5]];

// The Duelist's ponytail passes in front of the jacket. The first entry
// covers the standing and walking poses, followed by cuts 4, 8, 9 and 10.
const tail = [
  [[57,53,61,62,3], [53,55,56,66,4], [58,50,67,57,4], [42,60,32,69,4], [55,55,60,67,6]],
  [[41,53,45,65,9], [39,58,46,69,9], [35,59,31,70,8], [23,55,20,67,8], [40,60,46,73,9]],
  [[54,54,60,67,6], [59,57,68,71,6], [52,53,55,65,6], [69,52,77,63,6], [55,52,62,64,6]],
];
const workTail = [
  [[58,52,61,59,3], [56,54,60,61,4], [58,60,62,69,4], [58,68,63,77,4]],
  [[41,59,45,70,8], [42,65,49,75,8], [49,79,58,89,8], [44,85,56,91,8]],
  [[53,56,57,65,5], [49,62,54,70,5], [43,70,53,77,5], [43,77,54,83,5]],
  [[58,53,61,59,3], [58,52,62,59,4], [58,60,62,69,4], [58,68,62,77,4]],
  [[41,59,45,70,8], [42,59,48,69,8], [44,64,52,73,8], [37,69,48,75,8]],
  [[55,57,59,65,5], [54,57,58,65,5], [44,60,51,67,5], [43,67,52,73,5]],
  [[58,52,61,59,3], [54,55,57,64,5], [57,57,61,65,4], [54,64,59,71,4]],
  [[40,61,44,72,8], [35,61,42,71,8], [43,64,50,72,8], [39,66,50,70,8]],
  [[56,58,60,66,5], [48,66,53,74,5], [43,65,50,72,5], [42,70,51,76,5]],
];

// Work frames are already facing down, up or left. The renderer mirrors the
// entire dressed sprite for a right-facing action. Rows 9–11 repeat the
// chopping poses for the pickaxe, with a different tool head and handhold.
const pouch = [
  [[40,74,40,80,8], [39,82,39,92,8], [43,83,43,93,10], [47,88,47,97,10]],
  [[16,61,16,74,8], [14,69,14,81,8], [18,77,18,89,9], [13,86,13,98,8]],
  [[28,77,28,84,10], [31,82,31,91,9], [34,89,34,98,9], [34,91,34,101,9]],
];
const can = [
  [[35,71,35,84,11], [33,62,33,76,11], [26,86,34,78,11], [21,101,28,93,11]],
  [[14,68,14,81,10], [10,56,10,70,10], [11,57,4,65,10], [6,71,0,79,10]],
  [[21,79,21,91,11], [13,69,13,81,11], [5,89,11,82,11], [3,100,9,93,11]],
];
const spout = [[42,83,56,77,4], [40,73,55,71,4], [34,89,49,93,5], [28,102,41,109,5]];
const axe = [[3,68,56,84,5], [6,52,19,58,5], [2,90,37,80,6], [2,104,38,94,6]];
const pick = [[28,58,33,100,4], [10,46,18,50,4], [0,87,36,80,6], [0,104,37,94,6]];
// The top hand sits above the can's rim. In the last two frames both hands
// rotate with the can and the brass rose swings into view beside the spout.
const pour = [[24,73,26,74,5], [25,58,27,58,5], [28,68,31,68,6], [24,80,28,82,6]];
const rose = [[54,77,55,78,6], [53,71,55,72,6], [49,95,51,97,7], [40,108,42,110,7]];
const chopGrip = [[21,67,26,80,8], null, [4,73,15,81,7], [2,87,15,90,7]];
const mineGrip = [[22,77,38,81,7], null, [5,73,18,80,7], [6,92,18,87,8]];

function workItem(row, col, x, y) {
  if (row < 3) {
    if (near(x, y, pouch[row][col])) return true;
    if (row === 0 && col === 2) return x < 18 && y >= 89;
    if (row === 0 && col === 3) return x >= 13 && x < 26 && y >= 95;
    if (row === 1 && col === 2) return x < 13 && y < 76;
    return false;
  }
  if (row < 6) {
    if (near(x, y, can[row - 3][col])) return true;
    if (row === 3) return near(x, y, spout[col]) || near(x, y, pour[col]) || near(x, y, rose[col]);
    if (col >= 2) return x < 10 && y > 60;
    return col < 2 && x < 15 && y >= 61 - col * 7 && y < 89 - col * 7;
  }
  if (row === 6 || row === 9) {
    if (near(x, y, (row === 6 ? axe : pick)[col])) return true;
    if (row === 9 && col === 0) return x <= 52 && Math.abs(y - 54 - ((x - 28) ** 2) / 60) <= 5;
    return col !== 1 && x < 15 && y > (col === 0 ? 64 : 79);
  }
  if (row % 3 === 1) return x < 17 && y < 81;
  if (col === 1) return false;
  if (near(x, y, (row === 8 ? chopGrip : mineGrip)[col])) return true;
  if (col === 0) return row === 8 ? x < 23 && y < 64 : x < 15 && y >= 52;
  return x < 15;
}

export function protectedPixel(id, row, col, x, y, work) {
  if (work) {
    if (id === 'hero_duelist' && near(x, y, workTail[row >= 9 ? row - 3 : row][col])) return true;
    // The Sentinel's fringe drops below the scarf on deep forward bends.
    if (id === 'hero_frost' && row % 3 === 1) {
      if (col === 3 && x <= 18 && y < (row === 1 ? 84 : 67)) return true;
      if (row === 1 && col === 2 && x < 25 && y < 71) return true;
    }
    return workItem(row, col, x, y);
  }
  // Side attacks are copied into both three-quarter rows on the same side.
  if (row === 3 || row >= 6) x = 79 - x;
  const dir = Math.min(row, 2);
  if (id === 'hero_duelist') {
    const frame = col === 4 ? 1 : col >= 8 && col <= 10 ? col - 6 : 0;
    if (near(x, y, tail[dir][frame])) return true;
  }
  if (col === 4) return near(x, y, cut[id][dir]);
  if (col === 8) {
    if (dir === 0 && (id === 'hero_ranger' || id === 'hero_frost')) return false;
    return near(x, y, windup[dir]);
  }
  if (col === 9) return near(x, y, slash[dir]);
  if (col === 10) return y >= (dir === 1 ? 94 : 87) && Math.abs(x - finishX[id][dir]) <= 4;
  return false;
}

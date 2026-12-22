// The Wanderer's fighting stances are keyed against his four painted poses.
// Each entry is [shoulder travel x/y, wrist travel relative to the shoulder x/y,
// scarf lift]. Front, back and profile use different foreshortening. The other
// profile is mirrored after posing, so gloves, dyes and grips stay on the hand.
const keys = {
  coil:     [[ 4,  1, -3, -3,  2], [-4,  1,  3, -3,  2], [ 5,  2,  1, -2,  2]],
  high:     [[ 1, -5,  0, -5, -1], [-1, -5,  0, -5, -1], [ 3, -4,  1, -3, -1]],
  guard:    [[ 0, -2,  1, -3,  2], [ 0, -2,  0, -1,  1], [ 3, -2,  1, -2,  3]],
  cut:      [[-3,  3, -3,  1,  7], [ 3,  0,  0,  0,  7], [-5,  2, -4,  2,  7]],
  rising:   [[-1, -1,  2, -4,  4], [ 1, -3,  0, -2,  3], [-3, -2, -3, -3,  4]],
  sweep:    [[-5,  2, -5,  0,  6], [ 5,  0,  5,  0,  5], [-7,  2, -5,  0,  0]],
  through:  [[-7,  4, -4,  4,  9], [ 6, -2,  3, -3,  8], [-4,  4, -3,  4,  0]],
  turn:     [[-2,  1, -1,  3,  3], [ 2,  0,  0, -2,  3], [-1,  0,  1, -2,  0]],
  brace:    [[ 3,  3, -1,  2,  0], [-3,  3,  0,  1,  0], [ 5,  3,  1,  2,  0]],
  thrust:   [[-3,  5, -3,  4,  7], [ 4, -4,  3, -3,  8], [-9,  3, -7,  0,  0]],
  jab:      [[-2,  1, -2,  2,  4], [ 2, -3,  2, -3,  4], [-6,  0, -4, -2,  0]],
  plunge:   [[-1, -5,  0, -3,  5], [ 1, -5,  0,  0,  4], [-2, -5, -3, -3,  5]],
  slam:     [[ 0,  5,  0,  2,  9], [ 0,  4,  0,  0,  9], [-5,  5, -2,  2,  8]],
  focus:    [[ 2, -2, -2, -3,  1], [-2, -2,  0,  0,  1], [ 3, -2, -1, -3,  1]],
  pulse:    [[-4, -2, -4, -3,  6], [ 4, -3,  4, -3,  6], [-6, -3, -5, -3,  0]],
  rebound:  [[ 0,  0,  0, -2,  4], [ 0,  0,  0,  0,  4], [-1,  0, -1, -2,  4]],
  withdraw: [[ 1,  0,  1,  1,  3], [-1,  0, -1, -1,  3], [ 0,  0,  2, -1,  0]],
};

// Project the same wrist used to paint the sprite into weapon and VFX space.
export function combatHand(hand, row, key) {
  const [x, y, reach, lift] = keys[key][Math.min(row, 2)];
  return { ...hand, x: hand.x + (row === 3 ? -1 : 1) * (x + reach), y: hand.y + y + lift };
}

const unit = n => Math.min(1, Math.max(0, n));

// Pose dressed pixels once per outfit, before drawing the held weapon. Keep
// rigid detail on the helmet, glove and boot. The elbow bends between cuff
// and shoulder, the hips carry half the lunge, and both soles stay planted.
export function poseCombat(pixels, stride, origin, cell, row, key, col, hand) {
  const facing = Math.min(row, 2), sign = row === 3 ? -1 : 1;
  const [lean, drop, extend, lift, wind] = keys[key][facing];
  const hx = sign === 1 ? hand.x : 79 - hand.x;
  const waist = col === 10 ? 86 : 76;
  const tail = col === 9 && !facing ? -1 : 1;
  const edge = tail === -1 ? 23 : 57;
  for (let y = 0; y < 120; y++) {
    const i = origin + y * stride;
    cell.set(pixels.subarray(i, i + 80), y * 80);
  }
  for (let y = 0; y < 106; y++) {
    const weight = unit((106 - y) / (106 - waist - drop));
    const dx = Math.round(lean * weight), dy = Math.round(drop * weight);
    const forearm = unit((18 - Math.abs(y - hand.y - drop - lift)) / 12);
    const fabric = wind * unit((29 - Math.abs(y - 73)) / 15);
    for (let x = -16; x < 96; x++) {
      const grip = Math.min(forearm, unit((19 - Math.abs(x - hx - lean - extend)) / 13));
      // A rear sweep can cross in front of the streaming end.
      const scarf = fabric * unit((x - dx - edge) * tail / 16) * (1 - grip);
      const u = x - dx - Math.round(extend * grip);
      const v = y - dy - Math.round(lift * grip - scarf);
      const dest = origin + y * stride + (sign === 1 ? x : 79 - x);
      pixels[dest] = u < 0 || u >= 80 || v < 0 || v >= 120
        ? 0 : cell[v * 80 + (sign === 1 ? u : 79 - u)];
    }
  }
}

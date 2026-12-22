// Body pose columns refer to the four combat drawings on the hero sheet.
// Angles are in screen space for front, rear and left views. A null angle
// follows the grip in the original drawing. Right-facing frames mirror left.
export const STRIKES = {
  coil:    { col: 8 },
  high:    { col: 8, angles: [-78, -103, -64] },
  guard:   { col: 4, angles: [-47, -43, -143] },
  cut:     { col: 4 },
  rising:  { col: 4, angles: [-18, -5, -161] },
  sweep:   { col: 9 },
  through: { col: 9, angles: [143, -32, 152] },
  turn:    { col: 9, angles: [98, -103, -151], depth: 0.66 },
  brace:   { col: 4, angles: [35, -35, 174] },
  thrust:  { col: 9, angles: [119, -52, 179], depth: 0.68 },
  jab:     { col: 9, angles: [111, -62, -173], depth: 0.75 },
  plunge:  { col: 10, angles: [112, 65, 136] },
  slam:    { col: 10 },
  focus:   { col: 4, angles: [-114, -42, -123] },
  pulse:   { col: 9, angles: [-129, -48, -150] },
};
// During a long hold the Wanderer can pull the point back or lift his
// shoulders after planting the blade. Other heroes keep the held drawing.
STRIKES.rebound = STRIKES.slam;
STRIKES.withdraw = STRIKES.thrust;

function hit(motion, contact, ...frames) {
  // Frames before contact are the anticipation. The contact frame also
  // starts the trail and sound. No separate preview timing to drift apart.
  return { motion, contact, frames };
}

// The blade, moving flame and gold boundary all follow the same turn.
// Angles run from +X toward +Z. The front-facing cast sweeps to screen right first.
export const WATCH_FIRE = { contact: .06, close: .54, duration: .60 };
const spinFrames = [
  ['sweep', 3], ['through', 3], ['turn', 0], ['through', 0],
  ['sweep', 2], ['turn', 2], ['turn', 1], ['sweep', 1],
];
const startEighth = [2, 6, 4, 0]; // down, up, left, right
export const watchStart = row => startEighth[row] * Math.PI / 4;
export function watchTurn(t) {
  const k = Math.max(0, Math.min(1, (t - WATCH_FIRE.contact) / (WATCH_FIRE.close - WATCH_FIRE.contact)));
  return k * (0.65 + 0.35 * k * (3 - 2 * k));
}
export function watchPose(row, t) {
  if (t < WATCH_FIRE.contact) return ['coil', row];
  if (t >= WATCH_FIRE.close) return ['brace', row];
  const step = Math.round(8 * watchTurn(t));
  return spinFrames[(startEighth[row] + 8 - step) % 8];
}

const short = [
  hit('slash', .05, [0, 'coil'], [.05, 'cut'], [.14, 'rising'], [.22, 'guard']),
  hit('slash', .04, [0, 'cut'], [.04, 'sweep'], [.13, 'through'], [.22, 'brace']),
  hit('thrust', .11, [0, 'guard'], [.06, 'brace'], [.11, 'thrust'], [.21, 'withdraw'], [.27, 'brace'], [.34, 'guard']),
];
const sword = [
  hit('slash', .06, [0, 'coil'], [.06, 'cut'], [.15, 'rising'], [.23, 'guard']),
  hit('slash', .05, [0, 'rising'], [.05, 'sweep'], [.16, 'through'], [.24, 'brace']),
  hit('cleave', .12, [0, 'coil'], [.06, 'high'], [.12, 'plunge'], [.18, 'slam'], [.28, 'rebound'], [.35, 'guard']),
];
const heavy = [
  hit('cleave', .10, [0, 'high'], [.10, 'cut'], [.16, 'plunge'], [.23, 'slam']),
  hit('slash', .08, [0, 'brace'], [.08, 'sweep'], [.20, 'through']),
  hit('cleave', .16, [0, 'coil'], [.07, 'high'], [.16, 'plunge'], [.22, 'slam'], [.31, 'rebound'], [.36, 'brace']),
];
const sabre = [
  hit('slash', .06, [0, 'brace'], [.06, 'through'], [.12, 'sweep'], [.20, 'guard']),
  hit('slash', .05, [0, 'guard'], [.05, 'rising'], [.13, 'cut'], [.20, 'coil']),
  hit('slash', .10, [0, 'coil'], [.10, 'sweep'], [.18, 'through'], [.30, 'guard']),
];
const rapier = [
  hit('thrust', .04, [0, 'brace'], [.04, 'thrust'], [.10, 'withdraw'], [.14, 'brace'], [.21, 'guard']),
  hit('thrust', .06, [0, 'guard'], [.06, 'jab'], [.15, 'cut'], [.22, 'brace']),
  hit('thrust', .09, [0, 'coil'], [.05, 'brace'], [.09, 'thrust'], [.19, 'withdraw'], [.25, 'brace'], [.34, 'guard']),
];
const staff = [
  hit('staff', .09, [0, 'focus'], [.09, 'pulse'], [.19, 'sweep'], [.24, 'focus']),
  hit('staff', .08, [0, 'focus'], [.08, 'thrust'], [.17, 'pulse'], [.23, 'focus']),
  hit('staff', .15, [0, 'focus'], [.07, 'high'], [.15, 'plunge'], [.21, 'slam'], [.29, 'rebound'], [.34, 'focus']),
];
const fists = [
  hit('punch', .05, [0, 'guard'], [.05, 'sweep'], [.14, 'guard']),
  hit('punch', .06, [0, 'coil'], [.06, 'cut'], [.14, 'sweep'], [.21, 'guard']),
  hit('punch', .12, [0, 'guard'], [.06, 'high'], [.12, 'slam'], [.23, 'rebound'], [.31, 'guard']),
];

export const WEAPON_COMBOS = {
  rusty_sword: short, honed_sword: short, iron_sword: sword,
  fang_sword: heavy, chaos_blade: heavy, dawnbrand: sword,
  guard_sabre: sabre, duellist_edge: rapier, oak_staff: staff,
};
export const HIT_LENGTHS = [0.28, 0.28, 0.42];
export const attackClip = (id, combo) => (WEAPON_COMBOS[id] || fists)[combo];
export const attackPose = (clip, t) => clip.frames.findLast(([at]) => t >= at)[1];

// Equipment can change while a swing is paused. Keep that swing's original
// contact time and step, mapping the new art onto its remaining time.
export function swingPose(clip, elapsed, contact, duration) {
  if (contact === clip.contact) return attackPose(clip, elapsed);
  const t = elapsed < contact
    ? elapsed * clip.contact / contact
    : clip.contact + (elapsed - contact) * (duration - clip.contact) / (duration - contact);
  return attackPose(clip, t);
}

// Include a short pause between complete preview combos.
export function previewStrike(id, elapsed) {
  let t = elapsed % 1.44;
  for (let i = 0; i < HIT_LENGTHS.length; i++) {
    if (t < HIT_LENGTHS[i]) return attackPose(attackClip(id, i), t);
    t -= HIT_LENGTHS[i];
  }
  return null;
}

// What the player's blows and Arts look like, built from the toolkit in src/world/vfx.js. Each one is layered
// the same way: a shaped body of scrolling noise, a white-hot line or core inside it, a mark on the ground,
// sparks thrown off it, and a light.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { strikePlacement } from '../art/weaponSheet.js';
import { attackClip, attackPose } from '../art/weaponMotion.js';
import { STAFF_GEM, weaponSize } from '../art/weaponArt.js';
import { CHAR_PPU, FRAME_W, FRAME_H } from '../art/characters.js';
import { SPRITE_TILT } from '../world/geo.js';
import { CH, fxMesh, fxRun, quadGeo, arcGeo, stripGeo, tubeGeo, domeGeo, ballGeo, cometGeo, flareTexture, runeTexture } from '../world/vfx.js';

export const PAL = {
  steel: { core: 0xffffff, mid: 0x58b4ff, edge: 0x2244e0 },    // an ordinary cut
  finisher: { core: 0xffffff, mid: 0x3fd0ff, edge: 0x2a3cf0 }, // the third hit of the combo
  rift: { core: 0xffffff, mid: 0x4fd4ff, edge: 0x5a34ff },     // Rift Slash
  crack: { core: 0xffffff, mid: 0xb08cff, edge: 0x5a2cff },    // the line it leaves on the ground
  ember: { core: 0xfff4cc, mid: 0xff8a2a, edge: 0xd4201a },    // Ember Bolt
  hearth: { core: 0xfffbe6, mid: 0xffc24a, edge: 0xff7418 },   // Hearth Ward
  wind: { core: 0xffffff, mid: 0x62dcf4, edge: 0x1a7cb0 },     // Cyclone
};
// A ramp for any colour (enemy shots): the colour itself, a pale core, and a deeper edge a step round the wheel.
export function palFrom(color) {
  const c = new THREE.Color(color), h = {}; c.getHSL(h, THREE.SRGBColorSpace);
  return { core: c.clone().lerp(new THREE.Color(0xffffff), 0.75).getHex(), mid: c.getHex(), edge: new THREE.Color().setHSL((h.h + 0.93) % 1, 1, Math.max(0.2, h.l * 0.55), THREE.SRGBColorSpace).getHex() };
}

const easeOut = (k, p = 3) => 1 - (1 - k) ** p;
const back = (k) => 1 + 2.70158 * (k - 1) ** 3 + 1.70158 * (k - 1) ** 2; // overshoots, then settles
const ramp = (k, from, p = 1.5) => (k <= from ? 0 : ((k - from) / (1 - from)) ** p);
const vfx = () => G.world.vfx;
const cam = () => G.engine.camera;
const tmp = new THREE.Vector3();

// ---------------------------------------------------------------- pieces
// A ring of light that runs out across the ground (or faces the camera, for a blow in the air).
export function fxRing(x, y, z, { pal = PAL.steel, r0 = 0.3, r1 = 2.6, dur = 0.4, gain = 1.2, power = 5, face = false } = {}) {
  const m = fxMesh(quadGeo(), { pal, polar: 1, profile: [1, power], fade: [0, 0, 0, 0.12], tile: [3, 0.6, 5, 0.4], scroll: [0.2, 0.8, -0.3, 1.4], bias: 0.5, coreAt: 0.5, gain, occlude: 0.4 });
  m.position.set(x, y, z); if (face) m.quaternion.copy(cam().quaternion); else m.rotation.x = -Math.PI / 2;
  return fxRun(dur, [m], (k, t) => { const r = r0 + (r1 - r0) * easeOut(k); m.scale.set(r * 2, r * 2, 1); m.u.uErode.value = k * k * 1.5; m.u.uTime.value = t; });
}
// The flash where something lands: a hot point with rays, facing the camera and stepped a little toward it.
export function fxFlare(x, y, z, { pal = PAL.steel, size = 1.3, dur = 0.16, gain = 1.3, rot = Math.random() * Math.PI } = {}) {
  const m = fxMesh(quadGeo(), { pal, map: flareTexture(), mapMode: 1, noiseAmt: 0, bias: 1, coreAt: 0.55, soft: 0.3, gain, hot: 1.6, occlude: 0.15 });
  tmp.copy(cam().position).sub(m.position.set(x, y, z)).normalize(); m.position.addScaledVector(tmp, 0.45);
  m.quaternion.copy(cam().quaternion); m.rotateZ(rot); m.renderOrder = 11;
  return fxRun(dur, [m], (k) => { const s = size * (0.4 + 0.8 * easeOut(k)); m.scale.set(s, s * (1 - 0.35 * k), 1); m.u.uErode.value = k * k * 0.85; });
}
// A blow landing on something: flash, sparks thrown the way the blow was going, and a ring and a light for a critical.
export function fxImpact(x, y, z, dx, dz, { pal = PAL.steel, crit = false, size = 1 } = {}) {
  fxFlare(x, y, z, { pal, size: (crit ? 2.0 : 1.3) * size, dur: crit ? 0.2 : 0.15 });
  if (crit) fxRing(x, y, z, { pal, r0: 0.2, r1: 1.5 * size, dur: 0.24, face: true, power: 7, gain: 1.5 });
  vfx().sparks.burst(x, y, z, { n: crit ? 16 : 8, dir: [dx, dz], spread: 0.9, speed: [6, crit ? 17 : 13], color: [pal.core, pal.mid, pal.mid], width: 0.07 });
  if (crit) vfx().lights.flash(x, y + 0.3, z, pal.mid, 7, 0.22);
}
// A still copy of an actor's sprite in one colour, fading where it stood.
export function fxGhost(actor, { color = PAL.rift.mid, life = 0.24, alpha = 0.45 } = {}) {
  const tex = actor.mat?.map || actor.tex;
  const m = fxMesh(actor.mesh.geometry, { core: color, mid: color, edge: color, map: tex, mapMode: 2, mapXf: [tex.offset.x, tex.offset.y, tex.repeat.x, tex.repeat.y], noiseAmt: 0, bias: 1, erode: 0.4, soft: 0.2, coreAt: 5, gain: 0.9, alpha, occlude: 0.25 });
  m.position.copy(actor.group.position); m.position.y += actor.mesh.position.y; m.rotation.x = SPRITE_TILT; m.scale.copy(actor.mesh.scale); m.renderOrder = 8;
  return fxRun(life, [m], (k) => { m.u.uAlpha.value = alpha * (1 - k) ** 1.5; });
}

// ---------------------------------------------------------------- sword
// A crescent swept flat through the air in front of the swordsman, leaning to one side so it reads as a cut and
// not a disc. The second hit of the combo sweeps the other way; the third is wider, and marks the ground.
export function fxSlash(pos, face, { combo = 0, finisher = false, pal = finisher ? PAL.finisher : PAL.steel, scale = 1, lift = 0.75, cleave = false } = {}) {
  const phi = Math.atan2(face.y, face.x), r1 = (finisher ? 2.35 : 1.85) * scale, span = cleave ? 1.72 : finisher ? 3.8 : 2.8;
  const g = arcGeo(r1 * 0.3, r1, span), flipU = !cleave && combo === 1 ? 1 : 0;
  // Mirror the overhead plane on a leftward swing so the low end always falls toward the camera.
  const roll = cleave ? (face.x < 0 ? Math.PI - 1.05 : 1.05) : finisher ? 0.14 : combo === 1 ? -0.4 : 0.4;
  const shape = { taper: [1, 0.8], sweep: [0, 1.25, 1], flipU };
  const body = fxMesh(g, { ...shape, pal, tile: [0.5, 2.6, 0.9, 1.4], scroll: [-2.6, 0, -1.4, 0.3], profile: [1, 1.0], fade: [0, 0, 0, 0.07], bias: 0.15, coreAt: 0.9, soft: 0.1, gain: 1.15, occlude: 0.85 });
  const line = fxMesh(g, { ...shape, core: 0xffffff, mid: pal.mid, edge: pal.edge, profile: [1, 14], fade: [0, 0, 0, 0.05], noiseAmt: 0.25, bias: 0.9, coreAt: 0.4, gain: 1.4, hot: 1.7, occlude: 0.5 }); // the bright edge of the blade
  for (const m of [body, line]) {
    m.position.set(pos.x + face.x * 0.1, pos.y + lift, pos.z + face.y * 0.1);
    m.rotation.set(roll, -phi, 0, 'YXZ');
    if (cleave) m.rotateY(0.19); // start over the shoulder and stop at ground level
  }
  fxRun(finisher ? 0.4 : 0.32, [body, line], (k, t) => {
    const head = easeOut(Math.min(1, k / 0.33), 2) * 1.25, er = ramp(k, 0.45, 2), s = 1 + k * 0.12;
    for (const m of [body, line]) { m.u.uSweep.value.x = head; m.u.uTime.value = t; m.scale.setScalar(s); }
    body.u.uErode.value = 0.12 + er * 1.4; line.u.uErode.value = er * 1.4;
  });
  if (finisher) {
    const distance = cleave ? 1 : 1.3, fx = pos.x + face.x * distance, fz = pos.z + face.y * distance;
    fxRing(fx, G.world.heightAt(fx, fz) + 0.07, fz, { pal, r0: 0.3, r1: 2.0 * scale, dur: 0.34, gain: 1.1 });
    vfx().sparks.burst(pos.x + face.x * 1.2, pos.y + 0.5, pos.z + face.y * 1.2, { n: 8, dir: [face.x, face.y], spread: 1.1, speed: [4, 10], color: [pal.core, pal.mid], width: 0.06 });
  }
}

// Match the blade, fittings or staff gem. Keep the weapon's colour on combo finishers.
const WEAPON_LIGHT = {
  rusty_sword:   { core: 0xfff1de, mid: 0xe29a67, edge: 0x943e29 },
  honed_sword:   { core: 0xffffff, mid: 0xb1d4e9, edge: 0x4a73a3 },
  iron_sword:    PAL.steel,
  fang_sword:    { core: 0xfff8e2, mid: 0xffcb90, edge: 0x92519e },
  chaos_blade:   { core: 0xffedff, mid: 0xd46aff, edge: 0x6915d4 },
  guard_sabre:   { core: 0xfffdeb, mid: 0x9be2cb, edge: 0x247b83 },
  duellist_edge: { core: 0xfaffff, mid: 0x97e6ff, edge: 0x4561e8 },
  dawnbrand:     { core: 0xfffbd5, mid: 0xffcd35, edge: 0xef4919 },
  oak_staff:     { core: 0xfaffff, mid: 0x48dfff, edge: 0x235cbb },
};

// Project the knuckles, staff gem or blade tip from the actual contact drawing into the
// billboard plane. On a diagonal the player keeps one of the cardinal poses.
function contactPoint(pos, face, combo, hero, weapon, row) {
  const clip = attackClip(weapon, combo);
  const facing = row ?? (Math.abs(face.x) > Math.abs(face.y) ? face.x < 0 ? 2 : 3 : face.y < 0 ? 1 : 0);
  return strikePoint(pos, hero, weapon, facing, attackPose(clip, clip.contact));
}

export function strikePoint(pos, hero, weapon, facing, pose) {
  const grip = strikePlacement(hero, weapon, facing, pose);
  const length = (weapon === 'oak_staff' ? STAFF_GEM : weaponSize(weapon).reach) * grip.scale;
  const h = (FRAME_H - grip.y - length * grip.dy) / CHAR_PPU;
  const x = pos.x + (grip.x + length * grip.dx - FRAME_W / 2) / CHAR_PPU;
  return new THREE.Vector3(x, pos.y + h * Math.cos(SPRITE_TILT), pos.z + h * Math.sin(SPRITE_TILT));
}

// The crossed strips keep a thrust visible from above and in profile. The tail
// catches up to the tip as the glint dies, even if the player has moved on.
function fxThrust(pos, face, pal, finisher, tip) {
  const { x: dx, y: dz } = face;
  const forward = new THREE.Vector3(dx, 0, dz);
  const reach = finisher ? 1.68 : 1.46;
  // Start just inside the blade and carry the point along the aim. Even a
  // diagonal thrust comes out of the tip of the visible cardinal drawing.
  const travel = reach - forward.dot(tip.clone().sub(pos));
  const { x, y, z } = tip.addScaledVector(forward, travel);
  const phi = Math.atan2(dz, dx);
  const streak = { pal, profile: [2, 2.2], fade: [0.72, 0.1, 0, 0], bias: 0.82, noiseAmt: 0.28, coreAt: 0.58, scroll: [-4, 0, -2, 0], occlude: 0.65 };
  const strips = [fxMesh(stripGeo(), streak), fxMesh(stripGeo(), streak)];
  strips[0].rotation.set(0, -phi, 0, 'YXZ');
  strips[1].rotation.set(Math.PI / 2, -phi, 0, 'YXZ');
  fxRun(finisher ? 0.21 : 0.16, strips, (k, t) => {
    const length = (travel + 0.16) * (1 - k * k);
    for (const m of strips) {
      m.position.set(x - dx * length, y, z - dz * length);
      m.scale.set(length, 1, finisher ? 0.38 : 0.26);
      m.u.uTime.value = t; m.u.uErode.value = k * k * 1.2;
    }
  });
  fxFlare(x, y, z, { pal, size: finisher ? 0.94 : 0.64, dur: 0.12 });
  vfx().sparks.burst(x, y, z, { n: finisher ? 5 : 3, dir: [dx, dz], spread: 0.32, speed: [3, 6], life: [0.1, 0.18], width: 0.04, gravity: -4, color: [pal.core, pal.mid] });
}

// Called once at contact. Basic attacks borrow the cut shader, while Arts keep
// their own palettes and sizes.
export function fxWeaponAttack(pos, face, { weapon, combo = 0, finisher = false, motion, hero = 'hero', row } = {}) {
  const pal = WEAPON_LIGHT[weapon] || PAL.steel, { x: dx, y: dz } = face;
  if (!weapon || motion === 'punch') {
    const { x, y, z } = contactPoint(pos, face, combo, hero, weapon, row);
    fxFlare(x, y, z, { pal: PAL.hearth, size: finisher ? 0.85 : 0.55, dur: 0.11 });
    vfx().sparks.burst(x, y, z, { n: finisher ? 7 : 4, dir: [dx, dz], spread: 1.1, speed: [2.5, 5], life: [0.1, 0.18], width: 0.05, gravity: -8, color: [PAL.hearth.core, PAL.hearth.mid] });
  } else if (motion === 'staff') {
    const { x, y, z } = contactPoint(pos, face, combo, hero, weapon, row);
    fxRing(x, y, z, { pal, r0: 0.09, r1: finisher ? 0.69 : 0.48, dur: 0.26, face: !finisher, power: 6 });
    fxFlare(x, y, z, { pal, size: finisher ? 1.12 : 0.8, dur: 0.16, rot: Math.PI / 4 });
    vfx().sparks.burst(x, y, z, { n: finisher ? 9 : 6, dir: [dx, dz], spread: 1.45, speed: [1, 3], life: [0.16, 0.32], width: 0.05, gravity: 1, up: 0.85, color: [pal.core, pal.mid] });
    vfx().lights.flash(x, y, z, pal.mid, finisher ? 3 : 1.8, 0.21, 3);
  } else if (motion === 'thrust') {
    fxThrust(pos, face, pal, finisher, contactPoint(pos, face, combo, hero, weapon, row));
  } else {
    const cleave = motion === 'cleave';
    const short = weapon === 'rusty_sword' || weapon === 'honed_sword';
    const scale = cleave ? (finisher ? 0.52 : 0.61) : short ? 0.56 : 0.68;
    fxSlash(pos, face, { combo, finisher, pal, scale, cleave });
  }
}

// ---------------------------------------------------------------- Rift Slash
// The dash drags a blade of light behind it (two strips crossed, so it has body from above and from the side),
// leaves copies of the swordsman where he passed and a bright crack along the ground, and ends in a wide cut.
export function fxRiftDash(pl) {
  // Keep the electric pitch constant through Long Cut and hit-stop. A wall can
  // bring the sword forward, so release the charge on the actual arc.
  const releaseCharge = Audio.sfx('art_rift_slash', { releasable: true, volume: 0.78 });
  const pal = PAL.rift, sx = pl.pos.x, sy = pl.pos.y, sz = pl.pos.z, fx = pl.face.x, fz = pl.face.y, phi = Math.atan2(fz, fx);
  const blade = { pal, tile: [0.3, 1.6, 0.5, 1.0], scroll: [3.5, 0, 5.5, 0.1], profile: [2, 2.0], fade: [0.7, 0.03, 0, 0], bias: 0.2, coreAt: 0.9, gain: 1.3, hot: 1.6, occlude: 0.9 };
  const flat = fxMesh(stripGeo(), blade), up = fxMesh(stripGeo(), blade);
  const crack = fxMesh(stripGeo(), { pal: PAL.crack, chanB: CH.ridge, tile: [1, 0.2, 1, 0.8], scroll: [0.4, 0, 0, 0], profile: [2, 7], distort: 0.9, fade: [0.25, 0.05, 0, 0], bias: 0.6, noiseAmt: 0.6, coreAt: 0.5, gain: 1.2, hot: 1.6, occlude: 0.3 });
  flat.position.set(sx, sy + 0.7, sz); flat.rotation.set(0, -phi, 0, 'YXZ'); flat.scale.z = 1.0;
  up.position.set(sx, sy + 0.78, sz); up.rotation.set(Math.PI / 2, -phi, 0, 'YXZ'); up.scale.z = 1.1;
  crack.position.set(sx, sy + 0.06, sz); crack.rotation.set(0, -phi, 0, 'YXZ'); crack.scale.z = 1.2;
  fxRing(sx, sy + 0.07, sz, { pal, r0: 0.3, r1: 2.1, dur: 0.32 });
  const light = vfx().lights.flash(sx, sy + 1, sz, pal.mid, 6, 0.3);
  const meshes = [flat, up, crack]; let end = -1, ghostT = 0, len = 0.01;
  const e = {
    kind: 'fx', t: 0,
    update(dt) {
      this.t += dt; const t = this.t, p = pl.pos;
      if (end < 0 && pl.state === 'slash' && pl.riftFx === e) {
        len = Math.max(0.01, Math.hypot(p.x - sx, p.z - sz)); light.hold(p.x, p.y + 1, p.z);
        ghostT -= dt; if (ghostT <= 0 && dt > 0) { ghostT = 0.03; fxGhost(pl); }
        if (dt > 0) for (let i = 0; i < 2; i++) vfx().sparks.spawn({ x: p.x + (Math.random() - 0.5) * 0.5, y: p.y + 0.2 + Math.random() * 1.1, z: p.z + (Math.random() - 0.5) * 0.5, vx: -fx * (4 + Math.random() * 6), vy: (Math.random() - 0.4) * 2, vz: -fz * (4 + Math.random() * 6), life: 0.22 + Math.random() * 0.15, color: Math.random() < 0.5 ? pal.mid : pal.core, width: 0.05, stretch: 0.09, drag: 0.94 });
      } else if (end < 0) { // the dash is over: the cut at the end of it
        releaseCharge?.();
        end = t; fxSlash(p, pl.face, { pal, finisher: true, scale: 1.05 });
        Audio.sfx('art_rift_cut');
        fxFlare(p.x + fx * 0.9, p.y + 0.8, p.z + fz * 0.9, { pal, size: 1.8, dur: 0.16 });
      }
      for (const m of meshes) { m.scale.x = len; m.u.uTime.value = t; }
      flat.u.uTile.value.set(len * 0.09, 1.6, len * 0.15, 1.0); up.u.uTile.value.copy(flat.u.uTile.value); crack.u.uTile.value.set(len * 0.9, 0.2, len * 0.5, 0.8);
      const a = end < 0 ? 0 : t - end;
      flat.u.uErode.value = up.u.uErode.value = 0.16 + Math.min(1, a / 0.3) ** 1.4 * 1.8; crack.u.uErode.value = Math.min(1, a / 0.75) ** 2 * 1.7;
      return end < 0 || a < 0.75;
    },
    remove() {
      if (end < 0) releaseCharge?.();
      for (const m of meshes) { m.parent?.remove(m); m.material.dispose(); }
      if (pl.riftFx === e) pl.riftFx = null;
    },
  };
  pl.riftFx = e; G.entities.push(e);
}

// ---------------------------------------------------------------- Ember Bolt (and every other shot)
// A burning teardrop: an outer flame whose noise streams back along it, a white core inside, a soft glow round
// the head, sparks shed behind, and a light that travels with it. The caller moves it and removes it.
export function fxBolt(dx, dz, { pal = PAL.ember, size = 1 } = {}) {
  const grp = new THREE.Group(); G.world.group.add(grp); grp.rotation.y = -Math.atan2(dz, dx);
  const flame = fxMesh(cometGeo(), { pal, chanA: CH.cells, chanB: CH.cloud, tile: [2, 1.2, 3, 0.8], scroll: [0.3, -3.2, -0.4, -4.6], fade: [0, 0, 0, 0.75], facing: 0.6, bias: 0.4, coreAt: 0.95, soft: 0.12, gain: 1.0, occlude: 0.9 }, grp);
  const core = fxMesh(cometGeo(), { core: 0xffffff, mid: pal.core, edge: pal.mid, tile: [2, 0.8, 3, 0.6], scroll: [0, -4, 0.2, -6], fade: [0, 0, 0, 0.6], bias: 0.8, noiseAmt: 0.6, coreAt: 0.7, gain: 1.1, occlude: 0.9 }, grp);
  const glow = fxMesh(quadGeo(), { pal, polar: 1, profile: [3, 2], noiseAmt: 0, bias: 1, soft: 0.8, coreAt: 2, gain: 0.8, alpha: 0.32, occlude: 0 });
  glow.renderOrder = 8;
  let light = null;
  return {
    set(x, y, z, t) {
      const a = easeOut(Math.min(1, t / 0.07)), wob = 1 + 0.08 * Math.sin(t * 46);
      grp.position.set(x, y, z); flame.scale.set(2.3 * size * a, 0.46 * size * wob, 0.46 * size * wob); core.scale.set(1.1 * size * a, 0.17 * size, 0.17 * size);
      glow.position.set(x, y, z); glow.quaternion.copy(cam().quaternion); glow.scale.setScalar(1.5 * size * wob);
      flame.u.uTime.value = core.u.uTime.value = t;
      if (Math.random() < 0.75) vfx().sparks.spawn({ x: x + (Math.random() - 0.5) * 0.2, y: y + (Math.random() - 0.5) * 0.2, z: z + (Math.random() - 0.5) * 0.2, vx: -dx * (1 + Math.random() * 3) + (Math.random() - 0.5) * 2, vy: Math.random() * 2, vz: -dz * (1 + Math.random() * 3) + (Math.random() - 0.5) * 2, life: 0.25 + Math.random() * 0.25, color: Math.random() < 0.3 ? pal.core : pal.mid, width: 0.05 * size, gravity: -3, stretch: 0.05 });
      if (!light) light = vfx().lights.flash(x, y, z, pal.mid, 6 * size, 0.25, 7); else light.hold(x, y + 0.3, z);
    },
    remove() { for (const m of [flame, core, glow]) { m.parent?.remove(m); m.material.dispose(); } G.world.group.remove(grp); },
  };
}
// The flash as a shot leaves the hand.
export function fxMuzzle(x, y, z, pal = PAL.ember) {
  fxFlare(x, y, z, { pal, size: 1.1, dur: 0.12, gain: 1.0 });
  fxRing(x, G.world.heightAt(x, z) + 0.07, z, { pal, r0: 0.2, r1: 1.3, dur: 0.28, gain: 1.0 });
}
// A shot bursting: a ball of fire that swells and is eaten away, a flash, a ring along the ground, sparks, a light.
export function fxExplosion(x, y, z, { pal = PAL.ember, size = 1 } = {}) {
  const ball = fxMesh(ballGeo(), { pal, tile: [2, 1.5, 3, 1], scroll: [0.1, -1.2, -0.15, -0.7], chanA: CH.cloud, chanB: CH.cloud, facing: 0.35, bias: 0.1, noiseAmt: 1.5, coreAt: 0.8, soft: 0.08, gain: 1.1, occlude: 0.7 });
  ball.position.set(x, y, z);
  fxRun(0.36, [ball], (k, t) => { ball.scale.setScalar(size * (0.3 + 0.85 * easeOut(k, 4))); ball.u.uErode.value = 0.22 + k ** 1.3 * 1.7; ball.u.uTime.value = t; });
  fxFlare(x, y, z, { pal, size: 2.0 * size, dur: 0.12, gain: 1.1 });
  fxRing(x, G.world.heightAt(x, z) + 0.07, z, { pal, r0: 0.3, r1: 2.3 * size, dur: 0.4 });
  vfx().sparks.burst(x, y, z, { n: Math.round(16 * size), speed: [4, 11], life: [0.3, 0.6], color: [pal.core, pal.mid, pal.edge], gravity: -12, up: 0.9, width: 0.08 });
  G.world.particles.burst('ember', x, y, z, Math.round(8 * size), pal.mid);
  vfx().lights.flash(x, y + 0.5, z, pal.mid, 11 * size, 0.4);
}

// ---------------------------------------------------------------- Hearth Ward
// A circle of marks opens under the hero, a column of light goes up through it, and a dome closes over him.
// The column is gone in a second; the circle and the dome stay, quietly, for as long as the ward holds, and
// flare when it takes a blow. Returns a handle: hit() for a blow turned, end() to drop it early.
export function fxWard(pl, secs) {
  pl.wardFx?.end();
  const pal = PAL.hearth, grp = new THREE.Group(); G.world.group.add(grp);
  const rune = fxMesh(quadGeo(), { pal, map: runeTexture(), mapMode: 1, polar: 1, tile: [4, 1, 6, 0.5], scroll: [0.15, 0, -0.1, 0.3], bias: 0.7, noiseAmt: 0.5, coreAt: 0.55, soft: 0.25, gain: 1.2, occlude: 0.1 }, grp);
  rune.rotation.x = -Math.PI / 2; rune.position.y = 0.07;
  const pillar = fxMesh(tubeGeo(0.8, 0.95, 4.5), { pal, chanB: CH.cloud, tile: [3, 0.25, 5, 0.4], scroll: [0.05, -1.8, -0.08, -2.9], fade: [0, 0, 0.04, 0.85], facing: 0.8, bias: 0.2, coreAt: 1.3, gain: 0.9, alpha: 0.35, occlude: 0.3 }, grp);
  const beam = fxMesh(tubeGeo(0.16, 0.26, 5), { core: 0xffffff, mid: pal.core, edge: pal.mid, chanB: CH.cloud, tile: [2, 0.2, 3, 0.3], scroll: [0, -3, 0.1, -4.5], fade: [0, 0, 0.02, 0.7], facing: 1.5, bias: 0.5, noiseAmt: 0.7, coreAt: 0.9, gain: 1.0, alpha: 0.7, occlude: 0.2 }, grp);
  const dome = fxMesh(domeGeo(), { pal, chanA: CH.cells, chanB: CH.cloud, tile: [6, 3, 3, 2], scroll: [0.05, 0.12, -0.04, 0.2], fresnel: 1, fresnelPow: 1.7, fade: [0, 0, 0.05, 0], bias: 0.7, noiseAmt: 0.8, coreAt: 1.4, soft: 0.3, gain: 1.0, occlude: 0.1 }, grp);
  const p = pl.pos, cast = 0.9, out = 0.5, total = Math.max(secs, cast + out); let pulse = 0, h = null;
  fxRing(p.x, p.y + 0.07, p.z, { pal, r0: 0.4, r1: 3.0, dur: 0.5, gain: 1.0 });
  vfx().lights.flash(p.x, p.y + 1.2, p.z, pal.mid, 9, 0.9);
  for (let i = 0; i < 26; i++) { const a = Math.random() * Math.PI * 2, r = 0.3 + Math.random() * 0.9; vfx().sparks.spawn({ x: p.x + Math.cos(a) * r, y: p.y + Math.random() * 0.5, z: p.z + Math.sin(a) * r, vx: -Math.sin(a) * 1.5, vy: 3 + Math.random() * 6, vz: Math.cos(a) * 1.5, life: 0.5 + Math.random() * 0.5, color: Math.random() < 0.4 ? pal.core : pal.mid, width: 0.055, stretch: 0.07, drag: 0.96 }); }
  const e = fxRun(total, [rune, pillar, beam, dome], (k, t, dt) => {
    grp.position.set(p.x, p.y, p.z);
    const pk = Math.min(1, t / cast), left = total - t, gone = left < out ? 1 - left / out : 0;
    const rs = 3.0 * back(Math.min(1, t / 0.3)); rune.scale.set(rs, rs, 1); rune.rotation.z = t * 0.5;
    rune.u.uTime.value = t; rune.u.uGain.value = 0.7 + 0.6 * (1 - pk) + pulse * 0.6; rune.u.uAlpha.value = 0.5 + 0.5 * (1 - pk); rune.u.uErode.value = gone * 1.3;
    pillar.visible = beam.visible = pk < 1;
    const rise = easeOut(Math.min(1, t / 0.16)), er = ramp(pk, 0.3) * 1.7;
    pillar.scale.set(1, rise, 1); beam.scale.set(1, rise, 1);
    pillar.u.uTime.value = beam.u.uTime.value = t; pillar.u.uErode.value = er; beam.u.uErode.value = er * 1.2;
    dome.scale.setScalar(1.25 * back(Math.min(1, t / 0.32))); dome.u.uTime.value = t;
    dome.u.uGain.value = 0.8 + 0.5 * (1 - pk) + pulse; dome.u.uAlpha.value = Math.min(1, 0.6 + 0.4 * (1 - pk) + pulse * 0.4); dome.u.uErode.value = gone * 1.5;
    pulse = Math.max(0, pulse - dt * 4);
    if (!gone && Math.random() < dt * 12) { const a = Math.random() * Math.PI * 2; vfx().sparks.spawn({ x: p.x + Math.cos(a) * 1.1, y: p.y + 0.1, z: p.z + Math.sin(a) * 1.1, vx: -Math.sin(a) * 0.8, vy: 1.2 + Math.random() * 1.2, vz: Math.cos(a) * 0.8, life: 0.7, color: pal.mid, width: 0.045, stretch: 0.05, drag: 0.98 }); }
  }, () => { G.world.group.remove(grp); if (pl.wardFx === h) pl.wardFx = null; });
  h = { hit() { pulse = 1; vfx().sparks.burst(p.x, p.y + 0.8, p.z, { n: 10, speed: [3, 7], color: [pal.core, pal.mid], gravity: -6 }); }, end() { e.t = Math.max(e.t, total - 0.15); } };
  return (pl.wardFx = h);
}

// ---------------------------------------------------------------- Cyclone
// Two blades of wind chasing each other round the hero in a wide flat ring, inside a funnel of air that opens
// upward, with dust thrown out along the ground.
export function fxCyclone(pl) {
  const pal = PAL.wind, grp = new THREE.Group(), p = pl.pos; G.world.group.add(grp);
  const ringG = arcGeo(1.2, 2.9, Math.PI * 2, 72), shape = { comets: [2, 0, 4], tile: [2, 3, 3, 1.5], scroll: [-1.5, 0.3, -2.5, 0] };
  const blade = fxMesh(ringG, { ...shape, pal, profile: [1, 2.4], fade: [0, 0, 0, 0.08], bias: 0.2, coreAt: 0.8, soft: 0.1, gain: 1.2, occlude: 0.85 }, grp);
  const rim = fxMesh(ringG, { ...shape, core: 0xffffff, mid: pal.core, edge: pal.mid, comets: [2, 0, 2.5], profile: [1, 14], fade: [0, 0, 0, 0.04], noiseAmt: 0.2, bias: 0.9, coreAt: 0.4, gain: 1.3, hot: 1.7, occlude: 0.5 }, grp);
  blade.position.y = rim.position.y = 0.7;
  const air = { pal, chanB: CH.cloud, facing: 0.9, bias: 0, noiseAmt: 1.2, soft: 0.08, coreAt: 0.7, gain: 0.9, alpha: 0.5, occlude: 0.3 }; // only the peaks of the noise show: thin streaks of air, not fog
  const funnel = fxMesh(tubeGeo(0.6, 2.0, 2.2), { ...air, tile: [1, 3, 2, 5], scroll: [-2.0, -0.5, -3.1, -0.8], fade: [0, 0, 0.2, 0.55] }, grp);
  const inner = fxMesh(tubeGeo(0.35, 1.1, 2.8), { ...air, tile: [1, 2.5, 3, 4], scroll: [-2.8, -0.9, -4.0, -1.2], fade: [0, 0, 0.15, 0.6] }, grp);
  fxRing(p.x, p.y + 0.07, p.z, { pal, r0: 0.5, r1: 3.2, dur: 0.45, gain: 0.8, power: 8 });
  vfx().lights.flash(p.x, p.y + 1, p.z, pal.mid, 6, 0.5);
  let thrown = false;
  fxRun(0.52, [blade, rim, funnel, inner], (k, t) => {
    grp.position.set(p.x, p.y, p.z);
    const grow = easeOut(Math.min(1, k / 0.3)), er = ramp(k, 0.5) * 1.9, tilt = Math.sin(t * 18) * 0.06;
    for (const m of [blade, rim]) { m.scale.setScalar(0.35 + 0.65 * grow); m.rotation.z = tilt; m.u.uComets.value.y = t * 5.5; m.u.uTime.value = t; }
    blade.u.uErode.value = 0.14 + er; rim.u.uErode.value = er;
    funnel.scale.set(grow, 0.3 + 0.7 * grow, grow); inner.scale.set(grow, 0.3 + 0.7 * grow, grow);
    for (const m of [funnel, inner]) { m.u.uTime.value = t; m.u.uErode.value = 0.42 + ramp(k, 0.4) * 1.3; }
    if (!thrown && t > 0.12) { // as the blow lands: sparks flung off the ring the way it turns
      thrown = true;
      for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2 + Math.random() * 0.2, s = 6 + Math.random() * 6; vfx().sparks.spawn({ x: p.x + Math.cos(a) * 2.5, y: p.y + 0.5 + Math.random() * 0.5, z: p.z + Math.sin(a) * 2.5, vx: -Math.sin(a) * s + Math.cos(a) * 3, vy: 1 + Math.random() * 3, vz: Math.cos(a) * s + Math.sin(a) * 3, life: 0.3 + Math.random() * 0.2, color: i % 3 ? pal.mid : pal.core, width: 0.06, stretch: 0.07, gravity: -5 }); }
    }
  }, () => G.world.group.remove(grp));
}

// ---------------------------------------------------------------- Ember Calling (HERO_PLAN.md §3)
// Beacon, the Ember signature: a column of fire goes up through the hero, a ball of it bursts round him and two
// rings run out along the ground to the edge of its reach.
export function fxBeacon(pl, r = 3.2, pal = PAL.ember) {
  const p = pl.pos, grp = new THREE.Group(); G.world.group.add(grp);
  const pillar = fxMesh(tubeGeo(0.9, 1.4, 5.5), { pal, chanB: CH.cloud, tile: [3, 0.3, 5, 0.5], scroll: [0.06, -2.4, -0.1, -3.6], fade: [0, 0, 0.04, 0.8], facing: 0.7, bias: 0.25, coreAt: 1.1, gain: 1.2, alpha: 0.55, occlude: 0.25 }, grp);
  const beam = fxMesh(tubeGeo(0.22, 0.4, 6), { core: 0xffffff, mid: pal.core, edge: pal.mid, chanB: CH.cloud, tile: [2, 0.2, 3, 0.3], scroll: [0, -3.5, 0.1, -5], fade: [0, 0, 0.02, 0.7], facing: 1.5, bias: 0.55, noiseAmt: 0.7, coreAt: 0.9, gain: 1.2, alpha: 0.85, occlude: 0.2 }, grp);
  fxExplosion(p.x, p.y + 0.7, p.z, { pal, size: 1.3 * r / 3.2 });
  fxRing(p.x, p.y + 0.07, p.z, { pal, r0: 0.4, r1: r, dur: 0.45, gain: 1.6, power: 4 });
  fxRing(p.x, p.y + 0.07, p.z, { pal, r0: 0.2, r1: r * 0.65, dur: 0.6, gain: 1.2, power: 7 });
  vfx().lights.flash(p.x, p.y + 1.2, p.z, pal.mid, 14, 0.8, 12);
  for (let i = 0; i < 36; i++) { const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 8; vfx().sparks.spawn({ x: p.x + Math.cos(a) * 0.6, y: p.y + 0.3 + Math.random() * 1.2, z: p.z + Math.sin(a) * 0.6, vx: Math.cos(a) * s, vy: 2 + Math.random() * 6, vz: Math.sin(a) * s, life: 0.4 + Math.random() * 0.4, color: Math.random() < 0.35 ? pal.core : pal.mid, width: 0.07, stretch: 0.08, gravity: -8 }); }
  fxRun(0.9, [pillar, beam], (k, t) => {
    grp.position.set(p.x, p.y, p.z);
    const rise = easeOut(Math.min(1, t / 0.14)), er = ramp(k, 0.25) * 1.8;
    pillar.scale.set(1 + 0.3 * k, rise, 1 + 0.3 * k); beam.scale.set(1, rise, 1);
    pillar.u.uTime.value = beam.u.uTime.value = t; pillar.u.uErode.value = er; beam.u.uErode.value = er * 1.2;
  }, () => G.world.group.remove(grp));
}

// The guard of Ember Riposte: a small burning shield of light in front of the hero, held until end().
export function fxGuard(pl, pal = PAL.ember) {
  const m = fxMesh(quadGeo(), { pal, map: runeTexture(), mapMode: 1, polar: 1, tile: [3, 1, 5, 0.5], scroll: [0.3, 0, -0.2, 0.4], bias: 0.75, noiseAmt: 0.5, coreAt: 0.6, soft: 0.25, gain: 1.2, occlude: 0.1, alpha: 0 });
  let ending = 0;
  const e = fxRun(9, [m], (k, t, dt) => {
    m.quaternion.copy(cam().quaternion);
    m.position.set(pl.pos.x + pl.face.x * 0.45, pl.pos.y + 0.75, pl.pos.z + pl.face.y * 0.45);
    tmp.copy(cam().position).sub(m.position).normalize(); m.position.addScaledVector(tmp, 0.3);
    const s = 1.1 * back(Math.min(1, t / 0.15)); m.scale.set(s, s, 1); m.rotateZ(t * 1.5);
    m.u.uTime.value = t; m.u.uAlpha.value = ending ? Math.max(0, 1 - (t - ending) / 0.12) : 0.85;
    if (ending && t - ending > 0.12) e.t = 9;
  });
  return { end() { if (!ending) ending = e.t; } };
}

// The answer of Ember Riposte: a burning cut that runs all the way round (wide) or across the front.
export function fxAnswer(pl, wide = false, pal = PAL.ember) {
  const p = pl.pos;
  if (wide) fxRing(p.x, p.y + 0.6, p.z, { pal, r0: 0.6, r1: 2.6, dur: 0.3, gain: 1.6, power: 9 });
  fxSlash(p, pl.face, { combo: 2, finisher: true, pal, scale: wide ? 1.3 : 1.15 });
  fxFlare(p.x + pl.face.x * 0.8, p.y + 0.8, p.z + pl.face.y * 0.8, { pal, size: 2.2, dur: 0.22 });
  vfx().lights.flash(p.x, p.y + 1, p.z, pal.mid, 10, 0.4);
}

// Ember's Watch-fire. The outer line stays on the guard radius even as the fire dies down.
// The fire entity owns these meshes, including their clock and cleanup on a map change.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { WATCH_FIRE, watchStart, watchTurn } from '../art/weaponMotion.js';
import { CH, fxMesh, quadGeo, flareTexture } from '../world/vfx.js';
import { PAL, fxRing, strikePoint } from './skillfx.js';

const TAU = Math.PI * 2;
const smooth = THREE.MathUtils.smoothstep;
let seal;

// A thin gold boundary, with four spear points and a broken inner band of coals.
function watchSeal() {
  if (seal) return seal;
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.translate(256, 256);
  g.shadowColor = '#fff'; g.shadowBlur = 10;
  g.strokeStyle = '#fff'; g.lineWidth = 5;
  g.beginPath(); g.arc(0, 0, 248, 0, TAU); g.stroke();
  for (let i = 0; i < 8; i++) {
    g.rotate(TAU / 8);
    g.lineWidth = 3; g.strokeStyle = '#aaa';
    g.beginPath(); g.arc(0, 0, 228, 0.09, TAU / 8 - 0.09); g.stroke();
    g.fillStyle = '#fff';
    g.beginPath(); g.moveTo(0, -246); g.lineTo(11, -226);
    g.lineTo(0, i % 2 ? -212 : -187); g.lineTo(-11, -226); g.fill();
  }
  seal = new THREE.CanvasTexture(c);
  return seal;
}

// A single batch of tapered tongues. Rings of vertices bend more toward the tips,
// with the curl travelling up each flame at a different speed.
function flameBed(r, start) {
  const sides = 6, rows = 7, rim = Math.round(13 * r), count = rim + 5;
  const geo = new THREE.BufferGeometry(), uv = [], normals = [], index = [], flames = [];
  const pos = new THREE.BufferAttribute(new Float32Array(count * rows * (sides + 1) * 3), 3).setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < count; i++) {
    const outer = i < rim, at = (i + 0.15 * Math.sin(i * 11)) / rim;
    const a = outer ? start - TAU * at : (i - rim) * TAU / 5;
    const d = outer ? r * (0.79 + 0.044 * Math.sin(17 * i)) : 0.21;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    const h = outer ? (0.56 + 0.24 * Math.sin(i * 4)) * (1 - 0.17 * Math.sin(a)) : i === rim ? 1.56 : 0.96;
    flames.push({ x, z, h, outer, at, width: outer ? 0.127 + 0.04 * Math.cos(i * 9) : 0.20, phase: i * 2.4 });
    for (let j = 0; j < rows; j++) for (let k = 0; k <= sides; k++) {
      const n = uv.length / 2, u = k / sides;
      uv.push(u + i * 0.39, j / (rows - 1) * (outer ? 1 : 0.85));
      normals.push(Math.sin(u * TAU), 0.25, Math.cos(u * TAU));
      if (j && k < sides) index.push(n - sides - 1, n - sides, n, n - sides, n + 1, n);
    }
  }
  geo.setAttribute('position', pos); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3)); geo.setIndex(index);
  const normal = geo.attributes.normal;
  function animate(t, turn, rise, centre) {
    let n = 0;
    for (const f of flames) {
      const phase = f.phase - t * (10 + 2 * Math.sin(f.phase));
      const lit = f.outer ? smooth(turn - f.at, 0, 0.06) : 1;
      const height = f.h * (f.outer ? rise * lit : centre) * (1 + 0.26 * Math.sin(phase) + 0.16 * Math.cos(phase * 1.7));
      const width = f.width * Math.min(1, Math.sqrt(height * 2.4));
      for (let j = 0; j < rows; j++) {
        const v = j / (rows - 1), bend = phase + v * 6;
        const w = width * (1 - v) * (1 + 0.33 * Math.sin(bend) + Math.sin(Math.PI * v) * 0.42);
        const x = f.x + v * (0.07 + width * 1.15 * Math.sin(bend));
        const z = f.z + v * 0.08 * Math.cos(bend);
        for (let k = 0; k <= sides; k++, n++) pos.setXYZ(n, x + w * normal.getX(n), v * height, z + w * normal.getZ(n));
      }
    }
    pos.needsUpdate = true;
  }
  return { geo, animate };
}

// A curling ribbon, narrow at the hand and broad where it lights the rim.
// Its tail stays inside the arc already swept. The front dips down as the circle closes.
function fireTrail(r) {
  const steps = 32, geo = new THREE.PlaneGeometry(1, 1, steps, 1);
  const pos = geo.attributes.position.setUsage(THREE.DynamicDrawUsage);
  function bend(angle, turn, drop, tip) {
    const span = Math.min(2.12, turn * TAU);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, a = angle + span * u, dx = Math.cos(a), dz = Math.sin(a);
      const s = 1 - (1 - u) ** 5, radius = 0.91 * r * s;
      const width = 0.49 * r * Math.sin(Math.PI * Math.sqrt(u)) * (1 - u);
      const h = tip.y * (1 - s) + (0.76 - 0.54 * u) * (1 - 0.75 * drop) * s;
      const x = tip.x * (1 - s) + dx * radius, z = tip.z * (1 - s) + dz * radius;
      pos.setXYZ(i, x, h, z);
      pos.setXYZ(i + steps + 1, x - dx * width, h - 0.16 * width, z - dz * width);
    }
    pos.needsUpdate = true;
  }
  return { geo, bend };
}

export function fxWatchFire(x, y, z, { r, dur, heal, flare }) {
  const { sparks, lights } = G.world.vfx, pal = PAL.ember;
  const origin = new THREE.Vector3(x, y, z);
  const start = watchStart(G.player.dirRow()), bed = flameBed(r, start);
  // The disc and open cylinder wind the same way after rotation. Each cast
  // owns its draw ranges so an overlapping fire can finish independently.
  const segments = 96, disc = new THREE.CircleGeometry(0.5, segments);
  const wall = new THREE.CylinderGeometry(0.79, 0.87, 1, segments, 1, true).translate(0, 0.5, 0);
  const coals = fxMesh(quadGeo(), {
    edge: 0x280913, mid: 0x821707, core: 0xff6a0e, polar: 1, profile: [1, 0.24], fade: [0, 0, 0, 0.09],
    chanB: CH.ridge, tile: [5, 1.5, 7, 1.6], scroll: [0.04, -0.32, -0.04, -0.25],
    bias: 0.26, noiseAmt: 0.83, coreAt: 0.83, hot: 1, occlude: 0.93, soft: 0.26,
  });
  const line = fxMesh(disc, {
    pal: heal ? PAL.hearth : pal, map: watchSeal(), mapMode: 1, polar: 1, tile: [5, 1, 3, 1],
    scroll: [0.2, -0.45, -0.12, -0.32], bias: 0.77, noiseAmt: 0.55, coreAt: 0.85, occlude: 0.78,
  });
  const skirt = fxMesh(wall, {
    core: 0xffbf40, mid: 0xff5011, edge: 0xa60e05, profile: [3, 1.3],
    tile: [6, 0.3, 5, 0.38], scroll: [-0.11, -0.6, 0.18, -1.1], bias: 0.18, noiseAmt: 1.1,
    coreAt: 0.86, soft: 0.12, hot: 1.2, occlude: 0.85,
  });
  const fire = fxMesh(bed.geo, {
    core: 0xffda5a, mid: 0xff5007, edge: 0xb4100a, profile: [3, 1.05], facing: 0.36,
    tile: [1, 0.7, 1, 0.5], scroll: [0.15, -1.5, -0.18, -2.2], bias: 0.71, noiseAmt: 0.73,
    coreAt: 0.8, soft: 0.1, hot: 1.12, gain: 1.08, occlude: 0.97,
  });
  fire.material.side = THREE.FrontSide;
  // The hot edge passes at hand height, throwing sparks onto the ground behind it.
  const ribbon = fireTrail(r);
  const sweep = fxMesh(ribbon.geo, {
    pal, profile: [1, 1.4], fade: [0.03, 0.76, 0, 0.1],
    tile: [1.3, 2.4, 1.8, 1.6], scroll: [-3.4, -0.7, -5, -1], bias: 0.6, coreAt: 0.95, occlude: 0.83,
  });
  const edge = fxMesh(ribbon.geo, {
    pal, profile: [1, 10], fade: [0.035, 0.82, 0, 0.025],
    bias: 0.91, noiseAmt: 0.2, coreAt: 0.36, hot: 1.7, occlude: 0.56,
  });
  const tip = fxMesh(quadGeo(), { pal, map: flareTexture(), mapMode: 1, bias: 1, noiseAmt: 0, gain: 1.6 });
  const meshes = [coals, line, skirt, fire, sweep, edge, tip];
  for (const m of meshes) { m.position.set(x, y, z); m.visible = false; }
  for (const m of [coals, line]) m.rotation.set(-Math.PI / 2, -start, 0, 'YXZ');
  coals.scale.setScalar(2 * r);
  line.scale.setScalar(2 * r * 256 / 248);
  skirt.rotation.y = Math.PI / 2 - start;
  sweep.renderOrder = edge.renderOrder = 10;
  tip.scale.setScalar(0.62); tip.renderOrder = 11;
  coals.renderOrder = 7; line.renderOrder = 8;
  // Light from the near side of the circle so faces stay readable after dark.
  const lx = x - 0.65, ly = y + 0.48, lz = z + 0.8;
  const light = lights.flash(lx, ly, lz, pal.mid, 1, 0.22, 3 * r);
  let guard = 0, embers = 0, healing = 0;

  function ignite() {
    if (flare) fxRing(x, y + 0.16, z, { pal, r0: 0.4, r1: r * 1.22, dur: 0.34, power: 8 });
  }

  function update(t, dt) {
    const p = G.player.pos, distance = Math.hypot(p.x - x, p.z - z);
    const age = Math.max(0, t - WATCH_FIRE.contact), left = dur - t;
    const turn = watchTurn(t), angle = start - TAU * turn;
    const dx = Math.cos(angle), dz = Math.sin(angle), drawn = Math.round(turn * segments);
    disc.setDrawRange(0, drawn * 3); wall.setDrawRange(0, drawn * 6);
    const finish = t - WATCH_FIRE.close;
    const surge = smooth(finish, -0.13, 0.04) * (1 - smooth(finish, 0.04, 0.34)) * (flare ? 1.65 : 1);
    const pulse = (1 - (age % 0.5) * 2) ** 3;
    const out = smooth(left, 0, 0.55), heat = 1 + 0.13 * pulse + 0.55 * guard;
    const rise = smooth(age, 0, 0.12) * out;
    // Leave room for the caster's silhouette until they step away.
    const centre = 1.08 * smooth(distance, 0.24, 1.05);
    bed.animate(t, turn + 0.06 * smooth(finish, 0, 0.06), rise * (heat + 0.73 * surge), rise * (centre + surge * 0.28));
    for (const m of meshes) { m.visible = true; m.u.uTime.value = t; }
    const trail = smooth(age, 0, 0.05) * (1 - smooth(finish, 0, 0.12));
    sweep.visible = edge.visible = tip.visible = trail > 0;
    if (trail > 0) {
      const player = G.player, drop = smooth(finish, -0.045, 0.11);
      const reach = 0.58 + (r * 0.84 - 0.58) * drop;
      tip.position.set(dx * reach, 0.8 - 0.60 * drop, dz * reach);
      // Release the trail on interruption. The field finishes turning in place.
      if (finish < 0 && player.state === 'watch_fire' && player.strikeKey) {
        const point = strikePoint(p, player.tex.image.combat.id, G.save.equip.weapon, player.strikeRow, player.strikeKey);
        tip.position.lerp(point.sub(origin), 0.86 * (1 - drop));
      }
      ribbon.bend(angle, turn, drop, tip.position);
      tip.position.add(origin);
      tip.quaternion.copy(G.engine.camera.quaternion);
      sweep.u.uAlpha.value = edge.u.uAlpha.value = tip.u.uAlpha.value = trail;
    }
    coals.u.uErode.value = 0.055 + (1 - out) * 0.7;
    coals.u.uAlpha.value = (0.66 + 0.11 * pulse) * smooth(turn, 0.78, 1) * out;
    coals.visible = coals.u.uAlpha.value > 0;
    line.u.uGain.value = 0.9 * heat + 0.34 * surge;
    line.u.uAlpha.value = smooth(left, 0, 0.16);
    line.u.uErode.value = (1 - out) * 0.45;
    skirt.u.uFade.value.x = 0.065 * (1 - smooth(turn, 0.85, 1));
    skirt.scale.set(r, 0.39 * rise * (heat + surge), r);
    fire.visible = skirt.visible = rise > 0;
    fire.u.uErode.value = skirt.u.uErode.value = 0.045 + (1 - out) * 0.75;
    fire.u.uAlpha.value = skirt.u.uAlpha.value = smooth(age, 0, 0.08) * out;
    const follow = trail * 0.78;
    light.hold(lx + follow * (x + dx * r - lx), ly, lz + follow * (z + dz * r - lz),
      out * (1.15 * heat + 1.65 * trail + 2.8 * surge + 0.19 * Math.sin(t * 24)));
    guard = Math.max(0, guard - dt * 3.5);
    embers += dt * (11 * r * rise + 62 * trail);
    while (embers >= 1) {
      embers--;
      const a = trail ? angle + Math.random() * 0.34 : Math.random() * TAU;
      const d = trail || Math.random() < 0.75 ? 0.84 * r : 0.24, speed = trail * (2 + 3 * Math.random());
      sparks.spawn({ x: x + d * Math.cos(a), y: y + 0.28 + trail * 0.21, z: z + d * Math.sin(a),
        vx: dz * speed + Math.random() - 0.32, vy: 1.5 + 2.2 * Math.random(), vz: -dx * speed + Math.random() - 0.5,
        width: 0.07, life: 0.42 + 0.45 * Math.random(), drag: 0.982, stretch: 0.075, color: Math.random() < 0.7 ? pal.mid : pal.core });
    }
    if (heal && distance < r) {
      healing -= dt;
      if (healing <= 0) { healing += 0.5; G.world.particles.burst('heal', p.x, p.y, p.z, 4); }
    }
  }
  return {
    ignite, update,
    hit() {
      guard = 1;
      const p = G.player.pos;
      fxRing(p.x, p.y + 0.65, p.z, { pal: PAL.hearth, r0: 0.28, r1: 0.94, dur: 0.26, face: true, power: 8 });
    },
    remove() {
      for (const m of meshes) { m.removeFromParent(); m.material.dispose(); }
      bed.geo.dispose(); ribbon.geo.dispose(); disc.dispose(); wall.dispose();
    },
  };
}

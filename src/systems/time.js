// Clock, calendar, weather and time-of-day lighting.
import * as THREE from 'three';
import { G, Events } from '../core/state.js';

export const DAY_START = 6 * 60, DAY_END = 26 * 60; // 06:00 -> 02:00
const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
const WEEK = ['Sun', 'Moon', 'Ember', 'Root', 'Gale', 'Hearth', 'Star'];

const C = (h) => new THREE.Color(h);
const KEYS = [
  [0, { sun: C('#7088c8'), sunI: 0.55, sky: C('#2c3c6c'), ground: C('#1a1a2c'), hemiI: 0.6, fog: C('#121a30'), night: 1, exp: 1.0 }],
  [4.5, { sun: C('#7088c8'), sunI: 0.55, sky: C('#2c3c6c'), ground: C('#1a1a2c'), hemiI: 0.6, fog: C('#121a30'), night: 1, exp: 1.0 }],
  [6, { sun: C('#ff9a70'), sunI: 1.5, sky: C('#c49aa8'), ground: C('#4a3a3a'), hemiI: 0.75, fog: C('#a8889a'), night: 0.55, exp: 1.0 }],
  [8, { sun: C('#ffe4c0'), sunI: 2.7, sky: C('#cfe0ff'), ground: C('#6a5a40'), hemiI: 0.95, fog: C('#b8c6d0'), night: 0, exp: 1.05 }],
  [15.5, { sun: C('#ffdcaa'), sunI: 2.6, sky: C('#d4dcf0'), ground: C('#6a5a40'), hemiI: 0.9, fog: C('#c4c4c4'), night: 0, exp: 1.05 }],
  [18, { sun: C('#ff8448'), sunI: 1.8, sky: C('#cc8478'), ground: C('#4a3040'), hemiI: 0.75, fog: C('#c48070'), night: 0.35, exp: 1.05 }],
  [20, { sun: C('#5a70b8'), sunI: 0.6, sky: C('#34406c'), ground: C('#1e1c2c'), hemiI: 0.6, fog: C('#1c2442'), night: 1, exp: 1.0 }],
  [24, { sun: C('#7088c8'), sunI: 0.55, sky: C('#2c3c6c'), ground: C('#1a1a2c'), hemiI: 0.6, fog: C('#121a30'), night: 1, exp: 1.0 }],
];
// Moonlight on the paving and softer reflected light on faces and walls between streetlamps.
const TOWN_SKY = C('#99ade1'), TOWN_GROUND = C('#bfafcf');
// Indoors the light is the same at any hour: warm and even, with the lamps lit.
const INDOOR = { sun: C('#ffe6c4'), sunI: 0.95, sky: C('#ffeeda'), ground: C('#5c4a3c'), hemiI: 1.0, fog: C('#0b0a10'), night: 0.28, exp: 1.0 };
// Houses keep the hour: by day it is lit like any other room, and after dark the
// room itself goes dim and blue and the fire and the lamps do the work (HOUSE_PLAN.md §3).
const HOME_NIGHT = { sun: C('#7088c8'), sunI: 0.55, sky: C('#7486c8'), ground: C('#2c2c4c'), hemiI: 1.3, fog: C('#0b0a10'), night: 1, exp: 1.0 };
const mix = (A, B, f) => ({ sun: A.sun.clone().lerp(B.sun, f), sunI: A.sunI + (B.sunI - A.sunI) * f, sky: A.sky.clone().lerp(B.sky, f), ground: A.ground.clone().lerp(B.ground, f), hemiI: A.hemiI + (B.hemiI - A.hemiI) * f, fog: A.fog.clone().lerp(B.fog, f), night: A.night + (B.night - A.night) * f, exp: A.exp + (B.exp - A.exp) * f });
function byHour(h) {
  let a = KEYS[0], b = KEYS[1];
  for (let i = 0; i < KEYS.length - 1; i++) if (h >= KEYS[i][0] && h < KEYS[i + 1][0]) { a = KEYS[i]; b = KEYS[i + 1]; break; }
  return mix(a[1], b[1], (h - a[0]) / (b[0] - a[0]));
}
// A map can ask for its own light (`lightAs`): 'night' is the house after dark, at any hour (Bram's last night);
// 'cellar' is the cellar, near black until the lantern in it has been lit, then lit by it.
const CAVE = { sun: C('#aecce4'), sunI: 0.59, sky: C('#a9c4ee'), ground: C('#685878'), hemiI: 0.87, fog: C('#080914'), night: 1, exp: 1.08 };
const CELLAR = { sun: C('#3a4058'), sunI: 0.15, sky: C('#2a3048'), ground: C('#0c0c14'), hemiI: 0.35, fog: C('#050508'), night: 1, exp: 1.0 };
const CELLAR_LIT = { sun: C('#ffcc90'), sunI: 0.5, sky: C('#c8a888'), ground: C('#3a2a20'), hemiI: 0.75, fog: C('#07060a'), night: 1, exp: 1.0 };
const RIFT = { sun: C('#ff7ccc'), sunI: 2.1, sky: C('#b07ae8'), ground: C('#4a1c58'), hemiI: 1.3, fog: C('#2e1244'), night: 1, exp: 1.15 };

let rain = null;
function makeRain() {
  const n = 600, pos = new Float32Array(n * 6);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xa8c0e0, transparent: true, opacity: 0.35, depthWrite: false }));
  m.frustumCulled = false; m.userData.drops = Array.from({ length: n }, () => ({ x: Math.random() * 40 - 20, y: Math.random() * 14, z: Math.random() * 40 - 25, v: 14 + Math.random() * 6 }));
  return m;
}

export const Time = {
  speed: 1.5,
  get t() { return G.save.time; },
  hour() { return (this.t.min / 60) % 24; },
  clock() { const m = Math.floor(this.t.min) % (24 * 60); const h = Math.floor(m / 60), mm = Math.floor(m % 60 / 10) * 10; const ap = h < 12 ? 'AM' : 'PM'; return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${ap}`; },
  season() { return SEASONS[Math.floor((this.t.day - 1) / 30) % 4]; },
  dayOfSeason() { return ((this.t.day - 1) % 30) + 1; },
  weekday() { return WEEK[(this.t.day - 1) % 7]; },
  isNight() { const h = this.hour(); return h >= 19 || h < 5.5; },
  rollWeather() { const r = Math.random(); this.t.weather = r < 0.18 ? 'rain' : r < 0.4 ? 'cloud' : 'sun'; },
  update(dt) {
    if (G.paused || !G.started) return;
    this.t.min += dt * this.speed;
    if (this.t.min >= DAY_END) Events.emit('pass_out');
    const h = Math.floor(this.t.min / 60); if (h !== this._h) { this._h = h; Events.emit('hour', h % 24); }
  },
  apply(dt = 1) {
    const eng = G.engine, kind = G.world?.def.kind;
    let k;
    const indoor = !!G.world?.def.indoor;
    if (kind === 'rift') k = RIFT;
    else if (G.world?.def.lightAs === 'cave') k = CAVE;
    else if (G.world?.def.lightAs) k = G.world.def.lightAs === 'night' ? mix(INDOOR, HOME_NIGHT, 1) : G.save.flags.lantern_lifted ? mix(CELLAR_LIT, CELLAR_LIT, 0) : mix(CELLAR, CELLAR, 0);
    else if (indoor) {
      // A fallback layout has no lamp locations, so keep the room evenly lit.
      const litInterior = G.world.def.home || (G.world.homeInterior && (G.world.def.resident || G.world.id === 'tavern'));
      k = litInterior ? mix(INDOOR, HOME_NIGHT, byHour(this.hour()).night) : INDOOR;
    }
    else {
      k = byHour(this.hour());
      // Follow the sun here, before weather can bring the lamps on early.
      if (kind === 'town' || kind === 'homestead') {
        k.sky.lerp(TOWN_SKY, k.night);
        k.ground.lerp(TOWN_GROUND, k.night);
        k.hemiI += k.night;
        k.sunI += 0.35 * k.night;
      }
      const wx = this.t.weather;
      if (wx === 'rain' || wx === 'cloud') { const g = wx === 'rain' ? 0.55 : 0.8; k.sunI *= g; k.fog.lerp(C('#7a8494'), wx === 'rain' ? 0.5 : 0.25).multiplyScalar(k.night > 0.5 ? 0.5 : 1); k.night = Math.min(1, k.night + (wx === 'rain' ? 0.25 : 0.08)); }
      if (kind === 'forest') { k.sunI *= 0.85; k.fog.lerp(C('#6a8a70'), 0.15); }
    }
    eng.sun.color.copy(k.sun); eng.sun.intensity = k.sunI;
    eng.hemi.color.copy(k.sky); eng.hemi.groundColor.copy(k.ground); eng.hemi.intensity = k.hemiI;
    eng.scene.fog.color.copy(k.fog); eng.scene.background.copy(kind === 'rift' ? C('#140818') : indoor ? k.fog : k.fog.clone().multiplyScalar(0.7));
    eng.scene.fog.density = kind === 'rift' ? 0.017 : indoor ? 0 : kind === 'forest' ? 0.016 : 0.012;
    eng.renderer.toneMappingExposure = k.exp;
    const h = this.hour(); const ang = ((h - 6) / 14) * Math.PI;
    eng.sunDir.set(Math.cos(ang) * -0.75, 1, 0.5).normalize();
    G.world?.setNight(k.night);
    // Rain
    const raining = this.t.weather === 'rain' && kind !== 'rift' && !indoor;
    if (raining && !rain) { rain = makeRain(); eng.scene.add(rain); }
    if (rain) {
      rain.visible = raining;
      if (raining && G.player) {
        const p = G.player.pos, arr = rain.geometry.attributes.position.array;
        rain.userData.drops.forEach((d, i) => {
          d.y -= d.v * dt; if (d.y < 0) { d.y = 12 + Math.random() * 4; d.x = Math.random() * 40 - 20; d.z = Math.random() * 40 - 25; }
          const x = p.x + d.x, z = p.z + d.z;
          arr.set([x, d.y + p.y, z, x - 0.06, d.y + p.y + 0.55, z - 0.04], i * 6);
        });
        rain.geometry.attributes.position.needsUpdate = true;
      }
    }
  },
};

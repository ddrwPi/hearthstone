// The glass looks into the plaza on the way out and back at the cast site
// on the way home. Neither view requires keeping two worlds alive.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { fxMesh, fxRun, noiseTexture, quadGeo, runeTexture } from '../world/vfx.js';
import { fxFlare, fxRing, strikePoint } from './skillfx.js';

const pal = { core: 0xfaffff, mid: 0x52faff, edge: 0x4942ed };
const gold = 0xffca64;
const smooth = THREE.MathUtils.smoothstep;
const tilt = -0.33, halfW = 1.08, halfH = 1.50;
const loader = new THREE.TextureLoader();
const plaza = loader.load(new URL('../art/portal-plaza.webp', import.meta.url).href);
const trim = loader.load(new URL('../art/portal-trim.png', import.meta.url).href);
plaza.colorSpace = trim.colorSpace = THREE.SRGBColorSpace;

// One small render at cast time, before the new doorway appears. The texture
// belongs to the link and survives visits to other maps until the return trip.
export function captureOrigin() {
  const { renderer, scene } = G.engine;
  if (!renderer) return null;
  const target = new THREE.WebGLRenderTarget(256, 352, { type: THREE.HalfFloatType });
  const camera = new THREE.PerspectiveCamera(37, 256 / 352, 1, 100);
  const { pos, group } = G.player;
  camera.position.set(pos.x, pos.y + 17.5, pos.z + 21.5);
  camera.lookAt(pos.x, pos.y + .3, pos.z - .65);
  const previous = renderer.getRenderTarget(), visible = group.visible;
  try {
    group.visible = false;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    return target;
  } finally {
    renderer.setRenderTarget(previous);
    group.visible = visible;
  }
}

function doorway(view) {
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, premultipliedAlpha: true,
    uniforms: {
      noiseMap: { value: noiseTexture() }, destination: { value: view }, trimMap: { value: trim },
      time: { value: 0 }, view: { value: 0 }, light: { value: 0 },
      gain: { value: G.world.def.kind === 'town' ? .84 : .52 },
    },
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: /* glsl */`
      varying vec2 vUv;
      uniform sampler2D noiseMap, destination, trimMap;
      uniform float time, view, light, gain;
      const float tau = 6.2831853;
      float band(float d, float width) {
        return 1. - smoothstep(width, width + fwidth(d), abs(d));
      }
      void main() {
        vec2 p = (vUv - .5) * 2.9;
        float r = length(p), a = atan(p.y, p.x) / tau;
        // Two currents twist into the throat. Whole turns give a seamless join.
        float t = time;
        vec3 n = texture2D(noiseMap, vec2(a * 3. - r * .64 - t * .48, r * .96 + t * .36)).rgb;
        vec3 m = texture2D(noiseMap, vec2(a * 5. + r * .82 + t * .32, r * 1.3 + t * .51)).rgb;
        float swirl = sin(tau * (a * 3. - r * 1.24 - t * .48 + .22 * n.r));
        float edge = r - .935 + .056 * (n.r + m.r - 1.) + .014 * swirl;
        float rim = abs(edge);
        float fill = 1. - smoothstep(.00, .06, edge);
        vec3 deep = vec3(.006, .008, .055);
        vec3 blue = vec3(.029, .078, .86);
        vec3 ice = vec3(.008, .85, 1.);
        vec3 hot = vec3(.62, 1.55, 1.84);
        vec3 mist = deep + blue * (.05 + .45 * n.r) * r;
        mist += ice * (.03 + .23 * m.b * n.g + .06 * swirl * swirl) * r;
        vec2 lens = p * (.49 + .03 * r) + (n.rg - .5) * (.006 + .042 * r * r);
        vec3 scene = texture2D(destination, .5 + lens).rgb;
        scene += .24 * scene * (1. - smoothstep(.04, .25, max(scene.r, max(scene.g, scene.b))));
        vec3 glass = mix(mist, scene * vec3(1.1, 1.07, 1.24), view * (1. - smoothstep(.52, .85, r))) * fill;
        // Irregular blue flame outside the lip, a white thread at the edge.
        vec3 col = blue * exp(-rim * 9.) * (.38 + 1.55 * m.g);
        col += ice * exp(-rim * 19.) * (.16 + n.b * .72 + m.b * .4);
        col += hot * band(edge, .009 + .008 * n.g);
        col += ice * band(edge + .07 + .052 * swirl, .007) * (.22 + n.r);
        col += ice * band(edge - .06 + .028 * swirl, .006) * m.g;
        col += (ice + hot * .33) * light * (1. - smoothstep(.2, 1.19, r));
        // Light travels around the bevels and across the four gold clasps.
        vec4 frame = texture2D(trimMap, vUv);
        float glint = pow(max(0., cos(tau * a * 2. - t * 2.7)), 18.);
        vec3 metal = frame.rgb * vec3(1.12,.84,.62) * (1.27 + glint * .95) + col * gain * .17;
        gl_FragColor = vec4(mix(glass + col * gain, metal, frame.a), max(fill, frame.a));
      }`,
  });
  const mesh = new THREE.Mesh(quadGeo(), material);
  mesh.name = 'Town portal';
  mesh.userData.actorPart = true; // fade covering foliage like the actor walking through
  mesh.rotation.x = tilt;
  mesh.renderOrder = 9;
  G.world.group.add(mesh);
  return mesh;
}

// The stationary meshes live with the map. Short actor clips drive the same
// aperture and lighting while it opens, admits the player, or folds shut.
export function portalEffect(x, z, view = plaza) {
  const { vfx: fx } = G.world, y = G.world.heightAt(x, z);
  const cy = y + halfH * Math.cos(tilt), cz = z + halfH * Math.sin(tilt);
  const door = doorway(view), u = door.material.uniforms;
  door.position.set(x, cy, cz);
  const seal = fxMesh(quadGeo(), { pal, map: runeTexture(), mapMode: 1, noiseAmt: .25, bias: .78, coreAt: .77, gain: .62 });
  seal.rotation.x = -Math.PI / 2;
  seal.position.set(x, y + .055, z);
  const light = fx.lights.flash(x, y + 1.1, z, pal.mid, 0, .36, 6);
  let aperture = 1, time = 0, sparks = 0, flare = 0;

  function update(dt) {
    time += dt;
    const height = smooth(aperture, .025, .55), width = smooth(aperture, .18, .94);
    const w = halfW * (.064 * height + .936 * width + .06 * Math.sin(Math.PI * width));
    const h = halfH * height;
    door.visible = height > 0;
    door.scale.set(2.9 * w, 2.9 * h, 1);
    u.time.value = time;
    u.view.value = smooth(aperture, .46, 1);
    u.light.value = flare + (1 - width) * .56;
    seal.scale.setScalar(3.12 * smooth(aperture, .04, .74));
    seal.rotation.z = time * .38;
    seal.u.uAlpha.value = height * (.65 + .09 * Math.sin(time * 3.1));
    light.hold(x, y + 1.1, z, height * (2 + 3 * width + 5 * flare));
    if (Math.hypot(x - G.player.pos.x, z - G.player.pos.z) > 18) return;
    sparks += dt * height * (aperture < 1 || flare > 0 ? 58 : 19);
    while (sparks >= 1) {
      sparks--;
      const a = Math.random() * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      fx.sparks.spawn({ x: x + c * w, y: cy + s * h * Math.cos(tilt), z: cz + s * h * Math.sin(tilt),
        vx: -s * 1.8 + c * .58, vy: c * 2.4 + s + .65, vz: .32, gravity: -.45, drag: .97, life: .32 + Math.random() * .38,
        color: Math.random() < .5 ? gold : pal.mid, width: .06, stretch: .071 });
    }
  }

  function summon() {
    const p = G.player;
    p.faceToward(x - p.pos.x, z - p.pos.z || -1);
    p.turnT = 0;
    G.engine.push(.085, 1.12);
    Audio.sfx('magic', { rate: .84 });
    fxFlare(x, cy, cz, { pal, size: 1.4, dur: .38, rot: Math.PI / 2 });
    let released = false;
    return new Promise(resolve => fxRun(.92, [], (k, t) => {
      aperture = k;
      if (t === 0) update(0); // a map-button cast can start on a paused frame
      if (t >= .6) return;
      p.showStrike(t < .14 || t > .44 ? 'focus' : 'pulse');
      p.sync(0);
      if (!released && t >= .14) {
        released = true;
        const tip = strikePoint(p.pos, p.tex.image.combat?.id || 'generated', G.save.equip.weapon, p.dirRow(), 'pulse');
        fxFlare(tip.x, tip.y, tip.z, { pal, size: 1.12, dur: .32 });
      }
    }, resolve));
  }

  function cross(arriving, closing) {
    const p = G.player, dx = x - p.pos.x, dz = z - p.pos.z;
    const flash = G.engine.gradePass.material.uniforms.flash.value;
    const duration = closing ? 1.33 : arriving ? .94 : .88;
    // Suppress nearby talk markers just while the actor passes through.
    const bubbles = G.entities.filter(e => e.kind === 'npc' && e.bubble.visible && Math.hypot(e.pos.x - x, e.pos.z - z) < 3).map(e => e.bubble);
    for (const bubble of bubbles) bubble.visible = false;
    p.faceToward(arriving ? -dx : dx, arriving ? -dz : dz || -1);
    p.turnT = 0;
    if (!arriving) G.engine.push(.12, 1.36);
    let crossed = false;
    return new Promise(resolve => fxRun(duration, [], (k, t) => {
      const step = arriving ? 1 - smooth(t, .1, .8) : smooth(t, 0, .72);
      const through = smooth(step, .73, 1);
      if (step > 0 && step < 1) {
        p.animT = (arriving ? 1 - step : step) * 4;
        p.animate(0, true);
      }
      p.group.position.set(p.pos.x + dx * step, p.pos.y + (y - p.pos.y) * step + .6 * through, p.pos.z + dz * step - .21 * through);
      p.group.scale.setScalar(1 - .3 * through);
      p.group.visible = through < .99;
      if (p.aura.sil) p.aura.sil.visible = p.aura.disc.visible = false;
      if (closing) aperture = Math.min(1, (duration - t) / .82);
      flare = through * through;
      flash.set(.56, 1.28, 1.6, arriving ? 1 - smooth(t, 0, .36) : smooth(t, .62, duration));
      if (!crossed && t >= (arriving ? .8 : .35)) {
        crossed = true;
        if (arriving) p.faceToward(0, 1);
        Audio.sfx(arriving ? 'heal' : 'rift', { rate: arriving ? 1.12 : 1, volume: .85 });
        fxRing(x, y + .07, z, { pal, r0: .36, r1: 2.18, dur: .46, gain: .68 });
        fx.sparks.burst(x, y + .6, z, { n: 19, speed: [2, 5], up: .9, gravity: -4, color: [gold, pal.core, pal.mid] });
      }
    }, () => {
      for (const bubble of bubbles) bubble.visible = true;
      resolve();
    }));
  }

  update(0);
  return {
    group: door, update, summon, cross,
    hit(clientX, clientY) {
      const rect = G.engine.renderer.domElement.getBoundingClientRect();
      const ray = new THREE.Raycaster();
      ray.setFromCamera({ x: 2 * (clientX - rect.left) / rect.width - 1, y: 1 - 2 * (clientY - rect.top) / rect.height }, G.engine.camera);
      const uv = ray.intersectObject(door, false)[0]?.uv;
      return uv && Math.hypot(uv.x - .5, uv.y - .5) < .39;
    },
    remove() {
      for (const mesh of [door, seal]) { mesh.removeFromParent(); mesh.material.dispose(); }
    },
  };
}

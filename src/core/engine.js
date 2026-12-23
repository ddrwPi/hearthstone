// HD-2D rendering pipeline: perspective camera over a 3D diorama, billboarded pixel sprites,
// depth-of-field (tilt-shift miniature look), bloom, colour grade, vignette, grain.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { G } from './state.js';

const fsVert = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;

// The blur is worked out at half size, a quarter of the pixels, since what is blurred has no fine detail to lose. The
// second step lays it over the full-size picture, which stays untouched wherever things are in focus.
const COC = /* glsl */`
  #include <packing>
  uniform sampler2D tColor; uniform sampler2D tDepth;
  uniform float cameraNear, cameraFar, focusDist, focusBand, focusRange, maxBlur, tilt;
  varying vec2 vUv;
  float viewZ(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, cameraNear, cameraFar); }
  float cocAt(float z, vec2 uv){
    float c = clamp((abs(z - focusDist) - focusBand) / focusRange, 0.0, 1.0);
    if (z < focusDist) c = clamp(c * 1.5, 0.0, 1.0);
    float t = smoothstep(0.30, 0.62, abs(uv.y - 0.47)) * tilt;
    return max(c, t);
  }`;

class DoFPass extends Pass {
  constructor(camera) {
    super();
    this.camera = camera;
    this.half = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
    const uniforms = {
      tColor: { value: null }, tDepth: { value: null }, tBlur: { value: this.half.texture },
      cameraNear: { value: camera.near }, cameraFar: { value: camera.far },
      focusDist: { value: 20 }, focusBand: { value: 3.0 }, focusRange: { value: 9.0 },
      maxBlur: { value: 7.0 }, tilt: { value: 0.55 }, resolution: { value: new THREE.Vector2(1, 1) },
    };
    const make = (fragmentShader) => new THREE.ShaderMaterial({ uniforms, vertexShader: fsVert, fragmentShader, depthTest: false, depthWrite: false });
    this.blur = make(/* glsl */`${COC}
        uniform vec2 resolution;
        void main(){
          vec3 center = texture2D(tColor, vUv).rgb;
          float radius = cocAt(viewZ(vUv), vUv) * maxBlur;
          if (radius < 0.6) { gl_FragColor = vec4(center, 1.0); return; }
          vec3 acc = center; float wsum = 1.0;
          const int N = 20;
          for (int i = 1; i < N; i++) {
            float fi = float(i);
            float r = sqrt(fi / float(N));
            float th = fi * 2.39996323;
            vec2 suv = vUv + vec2(cos(th), sin(th)) * r * radius / resolution;
            float sz = viewZ(suv);
            float sc = cocAt(sz, suv) * maxBlur;
            float w = clamp(sc / max(r * radius, 0.5), 0.0, 1.0);
            vec3 col = texture2D(tColor, suv).rgb;
            float lum = dot(col, vec3(0.299, 0.587, 0.114));
            w *= 1.0 + smoothstep(0.8, 2.5, lum) * 3.0; // bokeh highlights
            acc += col * w; wsum += w;
          }
          gl_FragColor = vec4(acc / wsum, 1.0);
        }`);
    this.material = make(/* glsl */`${COC}
        uniform sampler2D tBlur;
        void main(){
          vec3 sharp = texture2D(tColor, vUv).rgb;
          float radius = cocAt(viewZ(vUv), vUv) * maxBlur;
          gl_FragColor = vec4(mix(sharp, texture2D(tBlur, vUv).rgb, smoothstep(0.6, 1.8, radius)), 1.0);
        }`);
    this.fsQuad = new FullScreenQuad(this.material);
  }
  setSize(w, h) { this.material.uniforms.resolution.value.set(w, h); this.half.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); }
  render(renderer, writeBuffer, readBuffer) {
    const u = this.material.uniforms; // shared by both steps
    u.tColor.value = readBuffer.texture;
    u.tDepth.value = readBuffer.depthTexture;
    u.cameraNear.value = this.camera.near; u.cameraFar.value = this.camera.far;
    this.fsQuad.material = this.blur;
    renderer.setRenderTarget(this.half); this.fsQuad.render(renderer);
    this.fsQuad.material = this.material;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.fsQuad.render(renderer);
  }
}

class GradePass extends Pass {
  constructor() {
    super();
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null }, time: { value: 0 }, vignette: { value: 0.55 }, saturation: { value: 1.08 },
        grain: { value: 0.025 }, lift: { value: new THREE.Vector3(0.0, 0.012, 0.03) }, gain: { value: new THREE.Vector3(1.04, 1.0, 0.95) },
        tint: { value: new THREE.Color(1, 1, 1) }, flash: { value: new THREE.Vector4(0, 0, 0, 0) }, fade: { value: 0 },
        land: { value: new THREE.Vector4(1, 1, 1, 1) }, // the state of the land you stand in (systems/land.js): rgb a tint, w a saturation
      },
      vertexShader: fsVert,
      fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse; uniform float time, vignette, saturation, grain, fade;
        uniform vec3 lift, gain, tint; uniform vec4 flash, land; varying vec2 vUv;
        void main(){
          vec3 c = texture2D(tDiffuse, vUv).rgb;
          float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
          c = mix(vec3(l), c, saturation * land.w);
          c = c * gain + lift * (1.0 - clamp(l, 0.0, 1.0));
          c *= tint * land.rgb;
          vec2 d = (vUv - 0.5) * vec2(1.0, 1.15);
          c *= clamp(1.0 - dot(d, d) * vignette * 2.4, 0.0, 1.0);
          float n = fract(sin(dot(vUv * vec2(1920.0, 1080.0) + time * 61.0, vec2(12.9898, 78.233))) * 43758.5453);
          c += (n - 0.5) * grain * (0.4 + l);
          c = mix(c, flash.rgb, flash.a);
          c *= 1.0 - fade;
          gl_FragColor = vec4(max(c, 0.0), 1.0);
        }`,
      depthTest: false, depthWrite: false,
    });
    this.fsQuad = new FullScreenQuad(this.material);
  }
  render(renderer, writeBuffer, readBuffer) {
    this.material.uniforms.tDiffuse.value = readBuffer.texture;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.fsQuad.render(renderer);
  }
}

export const CAM_OFFSET = new THREE.Vector3(0, 17, 20);
const BLOOM = { strength: 0.45, radius: 0.65, threshold: 0.82 };
// Keep speech bubbles below the threshold and confine the glow to the lamp glass.
const TOWN_BLOOM = { strength: 0.15, radius: 0.24, threshold: 1 };
const PHONE_ZOOM = 0.82;
// A phone held upright sees a strip about a third as wide as the 16:9 view the maps were laid out for. Stand
// further back, and let the camera follow past its side limits by the width that is missing, so you are never
// walked off the edge of the screen; the top and bottom limits tighten by the extra height that shows.
const UPRIGHT_BACK = 1.4;
const VIEW_HALF_H = CAM_OFFSET.length() * Math.tan(THREE.MathUtils.degToRad(15)), VIEW_HALF_W = VIEW_HALF_H * 16 / 9;

export function createEngine(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1820);
  scene.fog = new THREE.FogExp2(0x9fb0c0, 0.018);

  const camera = new THREE.PerspectiveCamera(30, window.innerWidth / window.innerHeight, 1, 160);
  camera.position.copy(CAM_OFFSET);
  camera.lookAt(0, 0, 0);
  // Three updates the camera and actor transforms just before this callback.
  scene.onBeforeRender = () => {
    G.world?.cover.preview(G.game?.focus?.root);
    G.world?.foliage.update(camera, G.elapsed, G.player, G.entities);
  };

  // Lighting rig — driven by the time-of-day system.
  const hemi = new THREE.HemisphereLight(0xbfd6ff, 0x5a4a3a, 0.9);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe2b8, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 90;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 2;
  scene.add(sun); scene.add(sun.target);
  const sunDir = new THREE.Vector3(-0.55, 1, 0.45).normalize();

  // Post-processing chain.
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, {
    type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(size.x, size.y),
  });
  const composer = new EffectComposer(renderer, rt);
  const renderPass = new RenderPass(scene, camera);
  const dofPass = new DoFPass(camera);
  const bloomPass = new UnrealBloomPass(size, BLOOM.strength, BLOOM.radius, BLOOM.threshold);
  const gradePass = new GradePass();
  const outputPass = new OutputPass();
  composer.addPass(renderPass); composer.addPass(dofPass); composer.addPass(bloomPass); composer.addPass(gradePass); composer.addPass(outputPass);

  const target = new THREE.Vector3();
  const camTarget = new THREE.Vector3();
  let zoom = G.touch ? PHONE_ZOOM : 1; // a phone is a small window held close: start nearer
  let push = 0, pushTo = 0, pushUntil = 0; // a short lean in on a moment (the last foe falling), on top of the zoom

  function syncDepthSizes() {
    for (const r of [composer.renderTarget1, composer.renderTarget2]) {
      if (r.depthTexture) { r.depthTexture.image.width = r.width; r.depthTexture.image.height = r.height; r.depthTexture.needsUpdate = true; }
    }
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    composer.setSize(w, h);
    syncDepthSizes();
    const ds = renderer.getDrawingBufferSize(new THREE.Vector2());
    dofPass.setSize(ds.x, ds.y);
    dofPass.material.uniforms.maxBlur.value = 7.5 * (ds.y / 1080);
  }
  window.addEventListener('resize', resize);
  resize();

  let prepared = 0;
  const engine = {
    renderer, scene, camera, composer, hemi, sun, sunDir, dofPass, bloomPass, gradePass,
    bounds: null,
    resize,
    preparing: false,
    // Call once a new place is in the scene, before its first frame. Left to the first draw, its shaders build one
    // after another and the game stands still, for over a second where none are cached. Here they are all started
    // together, and the frame loop (main.js) waits until they are ready. Never longer than `most` milliseconds:
    // whatever is left then builds as it is drawn.
    prepare(most = 4000) {
      const turn = ++prepared, done = () => { if (turn === prepared) engine.preparing = false; };
      engine.preparing = true;
      return Promise.race([engine.buildShaders(), new Promise((r) => setTimeout(r, most))]).then(done, done);
    },
    // Start every shader the scene needs as it stands. Done when they are ready to draw with.
    async buildShaders() {
      const was = renderer.getRenderTarget();
      renderer.setRenderTarget(composer.renderTarget1); // a shader is built for the target it draws to
      try { return renderer.compileAsync(scene, camera); } finally { renderer.setRenderTarget(was); }
    },
    get zoom() { return zoom; }, set zoom(v) { zoom = v; }, // pinch on touch screens, Shift + wheel on desktop
    setTarget(v, snap = false) { target.copy(v); if (snap) camTarget.copy(v); },
    // Lean the camera in by `amount` (0.1 is a tenth nearer) for `secs` real seconds, then ease back out.
    push(amount, secs) { pushTo = amount; pushUntil = G.elapsed + secs; },
    update(dt) {
      // Smooth follow with clamped bounds so map edges stay hidden.
      const k = 1 - Math.pow(0.0015, dt);
      camTarget.lerp(target, k);
      const b = engine.bounds;
      const t = camTarget.clone();
      const upright = G.touch && camera.aspect < 1;
      if (pushTo && G.elapsed > pushUntil) pushTo = 0;
      push += (pushTo - push) * Math.min(1, dt * (pushTo ? 7 : 2.5));
      // Open squares need more ground in view. The steeper angle also clears nearby eaves.
      const openSky = G.world?.id === 'town' || G.world?.id === 'homestead';
      const off = CAM_OFFSET.clone();
      if (openSky) {
        off.y += G.touch ? 2.5 : 4;
        off.z += G.touch ? 0.5 : 1.5;
      }
      off.multiplyScalar((upright ? zoom * UPRIGHT_BACK : zoom) * (1 - push));
      if (b && upright) {
        const half = VIEW_HALF_H * zoom * UPRIGHT_BACK, sx = Math.max(0, VIEW_HALF_W - half * camera.aspect), sz = Math.max(0, half - VIEW_HALF_H), mz = (b.minZ + b.maxZ) / 2;
        t.x = THREE.MathUtils.clamp(t.x, b.minX - sx, b.maxX + sx); t.z = THREE.MathUtils.clamp(t.z, Math.min(b.minZ + sz, mz), Math.max(b.maxZ - sz, mz));
      } else if (b) { t.x = THREE.MathUtils.clamp(t.x, b.minX, b.maxX); t.z = THREE.MathUtils.clamp(t.z, b.minZ, b.maxZ); }
      camera.position.copy(t).add(off);
      if (G.shake > 0) {
        camera.position.x += (Math.random() - 0.5) * G.shake;
        camera.position.y += (Math.random() - 0.5) * G.shake;
        G.shake = Math.max(0, G.shake - dt * 2.5);
      }
      camera.lookAt(t.x, t.y + 0.6, t.z);
      // Focus on the followed target.
      dofPass.material.uniforms.focusDist.value = camera.position.distanceTo(target) - 0.3;
      // Sun follows, snapped to shadow texels to avoid shimmering.
      const texel = (sc.right - sc.left) / sun.shadow.mapSize.x;
      const sx = Math.round(t.x / texel) * texel, sz = Math.round(t.z / texel) * texel;
      sun.target.position.set(sx, 0, sz);
      sun.position.set(sx, 0, sz).addScaledVector(sunDir, 40);
      gradePass.material.uniforms.time.value = G.elapsed;
    },
    render() {
      dofPass.enabled = G.settings.dof;
      bloomPass.enabled = G.settings.bloom;
      Object.assign(bloomPass, (G.world?.def.kind === 'town' || G.world?.def.kind === 'homestead') ? TOWN_BLOOM : BLOOM);
      composer.render();
    },
    worldToScreen(v) {
      const p = v.clone().project(camera);
      return { x: (p.x * 0.5 + 0.5) * window.innerWidth, y: (-p.y * 0.5 + 0.5) * window.innerHeight, visible: p.z < 1 };
    },
  };
  return engine;
}

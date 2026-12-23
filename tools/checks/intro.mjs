// Run with node tools/checks/intro.mjs.
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { PerspectiveCamera, Vector3 } from 'three';
import { INTRO_ART } from '../../src/art/intro.js';
import { westGateShot } from '../../src/ui/westGate.js';
import { Audio } from '../../src/core/audio.js';
import { G } from '../../src/core/state.js';
import { INTRO } from '../../src/data/story.js';
import { INTRO_CAPTIONS } from '../../src/data/introCaptions.js';
import { VO_INDEX } from '../../src/data/vo_index.js';

const captions = INTRO_CAPTIONS.map(([, , text]) => text).join(' ').replace(/\s+/g, ' ');
assert.equal(captions, INTRO.join(' '));
// The downloadable film and the game use different caption formats.
const srt = readFileSync(new URL('../../art-src/intro/anime-full/narration.srt', import.meta.url), 'utf8');
function seconds(timestamp) {
  const [h, m, s, ms] = timestamp.split(/[:,]/).map(Number);
  return ((h * 3600 + m * 60 + s) * 1000 + ms) / 1000;
}
const movieCues = srt.trim().replace(/\r/g, '').split('\n\n').map(block => {
  const [, range, ...lines] = block.split('\n');
  return [...range.split(' --> ').map(seconds), lines.join('\n')];
});
assert.deepEqual(movieCues, INTRO_CAPTIONS);
let last = 0;
for (const [start, end, text] of INTRO_CAPTIONS) {
  assert(last <= start && start < end && end <= 54, text);
  last = end;
}
for (const text of INTRO) {
  const url = VO_INDEX['narrator:' + text];
  assert(url && statSync(new URL('../../public/' + url, import.meta.url)).size > 0, text);
}
for (const file of ['fx.mp3', 'score.mp3', ...INTRO_ART.map((name) => name + '.webp')]) {
  assert(statSync(new URL('../../public/intro/' + file, import.meta.url)).size > 0, file);
}

// The same scheduler handles a non-looping score, an effects bed and short voice lines.
const nodes = [], controller = new AbortController();
class MockContext extends EventTarget {
  state = 'running';
  currentTime = 10;
  constructor() { super(); ctx = this; }
  createGain() {
    return { gain: { value: 1 }, connect(output) { this.output = output; }, disconnect() { this.output = null; } };
  }
  decodeAudioData(buffer) { return buffer; }
  createBufferSource() {
    const node = {
      loop: false, connect(output) { this.output = output; },
      start(when, offset) { this.startAt = [when, offset]; },
      stop() { this.stopped = true; },
      disconnect() { this.output = null; },
    };
    nodes.push(node);
    return node;
  }
}
let ctx, loaded;
const late = new Promise((resolve) => { loaded = resolve; });
const originalFetch = globalThis.fetch;
const defaults = { ...G.settings };
const gain = node => node ? node.gain.value * gain(node.output) : 1;
try {
  globalThis.window = { AudioContext: MockContext };
  globalThis.fetch = async (url) => ({
    ok: true,
    arrayBuffer: async () => url === 'bed' ? late : { duration: url === 'score' ? 54 : 2 },
  });
  Audio.init();
  const sound = Audio.sequence([
    { at: 0, url: 'bed' }, { at: 0, url: 'score', bus: 'music' },
    { at: 1, url: 'first' }, { at: 5, url: 'next' },
  ], controller.signal);
  await new Promise(setImmediate);
  sound.play(0);
  assert.deepEqual(nodes.map(n => n.startAt), [[10, 0], [11, 0], [15, 0]]);
  ctx.currentTime = 12;
  loaded({ duration: 54 });
  await sound.ready;
  assert.equal(sound.time, 2);
  assert.deepEqual(nodes[3].startAt, [12, 2]);
  const score = nodes[0].output, effects = nodes[1].output;
  assert(nodes.slice(1).every(n => n.output === effects));
  assert(Math.abs(gain(score) - gain(effects)) < 1e-9);
  G.settings.music = 0;
  Audio.setVolumes();
  assert.equal(gain(score), 0);
  assert(gain(effects) > 0);
  G.settings.music = defaults.music;
  G.settings.sfx = 0;
  Audio.setVolumes();
  assert(gain(score) > 0);
  assert.equal(gain(effects), 0);
  sound.play(4);
  assert(nodes.slice(0, 4).every(n => n.stopped && !n.output));
  assert.deepEqual(nodes.slice(4).map(n => n.startAt), [[12, 4], [13, 0], [12, 4]]);
  assert.deepEqual(nodes.slice(4).map(n => n.output), [score, effects, effects]);
  assert(nodes.every(n => !n.loop));
  controller.abort();
  sound.play(0);
  assert.equal(nodes.length, 7);
  assert.equal(score.output, null);
  assert(nodes.every(n => n.stopped && !n.output));
} finally {
  Object.assign(G.settings, defaults);
  globalThis.fetch = originalFetch;
  delete globalThis.window;
}
// The live street must hold steady under the last cel and finish at the exact
// follow pose, including a change of viewport while the camera is moving.
{
  const camera = new PerspectiveCamera(30, 16 / 9, 1, 160);
  const focusDist = { value: 30 };
  const pos = new Vector3(33.6, 0, 55.6);
  const labels = [];
  G.engine = { camera, dofPass: { material: { uniforms: { focusDist } } } };
  G.player = { pos, group: { rotation: { y: 0 } } };
  G.world = { def: { name: 'Emberhollow' } };
  G.ui = { mapName: (...label) => labels.push(label) };
  let finished = 0;
  const shot = westGateShot(() => finished++);
  const follow = (height, back) => {
    camera.position.copy(pos).add(new Vector3(0, height, back));
    camera.lookAt(pos.x, 0.6, pos.z);
    focusDist.value = camera.position.distanceTo(pos) - 0.3;
  };
  follow(21, 21.5);
  shot(1 / 24);
  const start = camera.position.clone();
  assert(start.x > pos.x && camera.getWorldDirection(new Vector3()).x > 0.95);
  follow(21, 21.5);
  shot(1 / 24);
  assert(camera.position.equals(start));
  assert.equal(labels.length, 0);
  shot.depart();
  for (let i = 0; i < 120 && !finished; i++) {
    if (i < 45) follow(21, 21.5);
    else follow(15.99, 16.81);
    const end = camera.position.clone(), rotation = camera.quaternion.clone(), focus = focusDist.value;
    shot(1 / 24);
    assert(Number.isFinite(camera.position.length()) && focusDist.value > 0);
    if (finished) {
      assert(camera.position.distanceTo(end) < 1e-6);
      assert(camera.quaternion.angleTo(rotation) < 1e-6);
      assert.equal(focusDist.value, focus);
      assert.equal(G.player.group.rotation.y, 0);
    }
  }
  assert.equal(finished, 1);
  assert.deepEqual(labels, [['Emberhollow', 'West Gate']]);
}
console.log(`Intro checks passed for ${INTRO.length} voice lines, ${INTRO_CAPTIONS.length} captions, audio seeking and the west gate camera.`);

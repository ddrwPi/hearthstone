// Music, one-shots and environmental loops use the same unlocked Web Audio clock.
import { createEffects } from './effects.js';
import { createLoopPlayer } from './music.js';
import { G } from './state.js';

let ctx, sfxBus, musicBus, music, effects, outdoors, tavern, fountain;
const MUSIC_SCALE = 0.6;

function init() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
  catch { return; } // Keep title controls and the captioned opening usable without audio.
  const master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  sfxBus = ctx.createGain(); sfxBus.connect(master);
  musicBus = ctx.createGain(); musicBus.connect(master);
  applyVolumes();
  effects = createEffects(ctx, sfxBus);
  music = createLoopPlayer(ctx, musicBus, 'music');
  outdoors = createLoopPlayer(ctx, sfxBus, 'ambience');
  tavern = createLoopPlayer(ctx, sfxBus, 'ambience');
  fountain = createLoopPlayer(ctx, sfxBus, 'ambience');
}

function applyVolumes() {
  if (!ctx) return;
  sfxBus.gain.value = G.settings.sfx;
  musicBus.gain.value = G.settings.music * MUSIC_SCALE;
}

// Timed voice, effects and music share one clock.
// Seeking reschedules all remaining clips, including any already in progress.
function sequence(tracks, signal) {
  const clips = [], sources = [];
  let score;
  if (ctx && tracks.some(t => t.bus === 'music')) {
    // Film stems are mixed together. Match the effects path at default
    // slider positions while retaining independent music volume control.
    score = ctx.createGain();
    score.gain.value = 0.7 / (0.5 * MUSIC_SCALE);
    score.connect(musicBus);
  }
  let origin = null, fallback = null;
  function stop() {
    origin = fallback = null;
    for (const source of sources) { source.stop(); source.disconnect(); }
    sources.length = 0;
  }
  function schedule({ at, buffer, output }) {
    if (origin === null) return;
    const when = origin + at, offset = Math.max(0, ctx.currentTime - when);
    if (offset >= buffer.duration) return;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(output);
    source.start(Math.max(when, ctx.currentTime), offset);
    sources.push(source);
  }
  async function load({ at, url, bus }) {
    if (!ctx || !url) return;
    try {
      const response = await fetch(url, { signal });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      if (signal.aborted) return;
      const clip = { at, buffer, output: bus === 'music' ? score : sfxBus };
      clips.push(clip);
      schedule(clip); // a slow download can still join a running scene
    } catch (error) {
      if (!signal.aborted) console.warn('Could not load ' + url, error);
    }
  }
  function play(time) {
    stop();
    if (signal.aborted) return;
    if (ctx?.state === 'running') {
      origin = ctx.currentTime - time;
      clips.forEach(schedule);
    } else fallback = performance.now() / 1000 - time;
  }
  function position() {
    if (origin !== null) return ctx.currentTime - origin;
    return fallback !== null ? performance.now() / 1000 - fallback : 0;
  }
  // If the audio device is interrupted, keep the film moving. Rejoin at
  // the current frame when it returns instead of replaying stale dialogue.
  ctx?.addEventListener('statechange', () => {
    if (ctx.state === 'running' ? fallback !== null : origin !== null) play(position());
  }, { signal });
  signal.addEventListener('abort', () => { stop(); score?.disconnect(); }, { once: true });
  return { ready: Promise.all(tracks.map(load)), play, stop, get time() { return position(); } };
}

export const Audio = {
  init, sequence,
  sfx(name, options) { return effects?.(name, options, G.player?.pos); },
  sfxAt(name, k) { if (k > 0.02) Audio.sfx(name, { volume: Math.min(1, k) }); },
  music(name, level) { music?.(name, level); },
  ambience(bed, inn, water, level) {
    outdoors?.(bed, 0.25 * level);
    tavern?.(inn > 0 ? 'tavern' : null, inn * level);
    fountain?.(water > 0 ? 'fountain' : null, water * level);
  },
  setVolumes: applyVolumes,
  // Play a recorded clip (voice line, etc.). Returns the HTMLAudioElement or null.
  playFile(url, vol = 1) { try { const a = new window.Audio(url); a.volume = vol * G.settings.sfx; a.play().catch(() => {}); return a; } catch { return null; } },
};

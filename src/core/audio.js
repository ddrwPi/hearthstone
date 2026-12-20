// Music, one-shots and environmental loops use the same unlocked Web Audio clock.
import { createEffects } from './effects.js';
import { createLoopPlayer } from './music.js';
import { G } from './state.js';

let ctx, sfxBus, musicBus, music, effects, outdoors, tavern, fountain;

function init() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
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
  musicBus.gain.value = G.settings.music * 0.6;
}

export const Audio = {
  init,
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

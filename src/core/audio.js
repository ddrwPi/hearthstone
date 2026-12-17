// Procedural WebAudio: SFX synthesised on the fly + generative ambient music per area.
// Swap in recorded audio later via Audio.playFile(url) (e.g. ElevenLabs voice lines / music).
import { G } from './state.js';

let ctx = null, master, sfxBus, musicBus, reverb, sfxWet, musicWet; // the *Wet sends feed the reverb, each turned by its own slider
let noiseBuf = null;

function makeImpulse(seconds = 2.8, decay = 2.5) {
  const len = ctx.sampleRate * seconds, buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
  return buf;
}

function init() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  sfxBus = ctx.createGain(); sfxBus.connect(master);
  musicBus = ctx.createGain(); musicBus.connect(master);
  reverb = ctx.createConvolver(); reverb.buffer = makeImpulse();
  const rvGain = ctx.createGain(); rvGain.gain.value = 0.55; reverb.connect(rvGain); rvGain.connect(master);
  sfxWet = ctx.createGain(); sfxWet.connect(reverb); musicWet = ctx.createGain(); musicWet.connect(reverb);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  applyVolumes();
}

// The reverb sends follow the sliders too (at the default 0.7 / 0.5 they sit at 1, the mix as it always was; at 0, silence)
function applyVolumes() { if (!ctx) return; const s = G.settings; sfxBus.gain.value = s.sfx; sfxWet.gain.value = s.sfx / 0.7; musicBus.gain.value = s.music * 0.6; musicWet.gain.value = s.music / 0.5; }

let near = 1; // Audio.sfxAt: how loud a sound in the world is from where you stand
function env(g, t, a, peak, dur) { peak = Math.max(0.0002, peak * near); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }

function tone(freq, dur, { type = 'sine', vol = 0.3, slide = null, delay = 0, attack = 0.005, bus = sfxBus, wet = 0 } = {}) {
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  env(g, t, attack, vol, dur);
  o.connect(g); g.connect(bus); if (wet) { const w = ctx.createGain(); w.gain.value = wet; g.connect(w); w.connect(bus === musicBus ? musicWet : sfxWet); }
  o.start(t); o.stop(t + dur + 0.05);
}

function noise(dur, { freq = 1200, q = 1, type = 'bandpass', vol = 0.3, delay = 0, slide = null, attack = 0.003 } = {}) {
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (slide) f.frequency.exponentialRampToValueAtTime(slide, t + dur);
  const g = ctx.createGain(); env(g, t, attack, vol, dur);
  s.connect(f); f.connect(g); g.connect(sfxBus);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}

const SFX = {
  swing: () => noise(0.16, { freq: 900, slide: 3200, q: 0.8, vol: 0.25 }),
  hit: () => { noise(0.09, { freq: 500, q: 0.7, vol: 0.5, type: 'lowpass' }); tone(140, 0.12, { type: 'square', vol: 0.18, slide: 60 }); },
  crit: () => { noise(0.12, { freq: 700, vol: 0.5, type: 'lowpass' }); tone(220, 0.2, { type: 'square', vol: 0.2, slide: 70 }); tone(1320, 0.18, { type: 'triangle', vol: 0.12, wet: 0.4 }); },
  hurt: () => { tone(300, 0.18, { type: 'sawtooth', vol: 0.18, slide: 90 }); noise(0.1, { freq: 400, vol: 0.3, type: 'lowpass' }); },
  death: () => { tone(420, 0.5, { type: 'triangle', vol: 0.2, slide: 60 }); noise(0.4, { freq: 2000, slide: 200, vol: 0.2 }); },
  pickup: () => { tone(880, 0.08, { type: 'triangle', vol: 0.2 }); tone(1320, 0.12, { type: 'triangle', vol: 0.2, delay: 0.06 }); },
  coin: () => { tone(1568, 0.08, { type: 'square', vol: 0.08 }); tone(2093, 0.2, { type: 'square', vol: 0.08, delay: 0.07 }); },
  levelup: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, { type: 'triangle', vol: 0.18, delay: i * 0.08, wet: 0.6 })); },
  blip: () => tone(520 + Math.random() * 60, 0.035, { type: 'square', vol: 0.035 }),
  ui_move: () => tone(660, 0.04, { type: 'triangle', vol: 0.1 }),
  ui_ok: () => { tone(784, 0.06, { type: 'triangle', vol: 0.14 }); tone(1175, 0.1, { type: 'triangle', vol: 0.12, delay: 0.05 }); },
  ui_back: () => tone(440, 0.08, { type: 'triangle', vol: 0.12, slide: 330 }),
  chop: () => { noise(0.08, { freq: 300, vol: 0.5, type: 'lowpass' }); tone(110, 0.1, { type: 'triangle', vol: 0.3, slide: 70 }); },
  mine: () => { tone(1800, 0.15, { type: 'square', vol: 0.06 }); noise(0.06, { freq: 3000, vol: 0.3 }); },
  splash: () => noise(0.4, { freq: 1500, slide: 400, vol: 0.3, q: 0.5 }),
  step: () => noise(0.04, { freq: 260 + Math.random() * 80, vol: 0.06, type: 'lowpass' }),
  magic: () => { tone(400, 0.35, { type: 'sawtooth', vol: 0.08, slide: 1600, wet: 0.5 }); noise(0.3, { freq: 2500, slide: 6000, vol: 0.12 }); },
  heal: () => { [659, 880, 1319].forEach((f, i) => tone(f, 0.6, { type: 'sine', vol: 0.16, delay: i * 0.1, wet: 0.8 })); },
  dodge: () => noise(0.18, { freq: 1500, slide: 500, vol: 0.18 }),
  close: () => { tone(1760, 0.5, { type: 'triangle', vol: 0.12, slide: 880, wet: 0.7 }); noise(0.25, { freq: 4000, slide: 900, vol: 0.12 }); }, // a dodge with nothing to spare
  kindle: () => { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.7, { type: 'triangle', vol: 0.12, delay: i * 0.05, wet: 0.8 })); noise(0.6, { freq: 700, slide: 2600, vol: 0.1, attack: 0.1 }); }, // Kindle full
  beacon: () => { tone(70, 0.9, { type: 'sine', vol: 0.55, slide: 35 }); noise(0.9, { freq: 300, slide: 3400, vol: 0.35, attack: 0.02 }); tone(523, 0.9, { type: 'triangle', vol: 0.12, slide: 1046, delay: 0.05, wet: 0.8 }); },
  shing: () => { tone(2637, 0.35, { type: 'triangle', vol: 0.07, wet: 0.6 }); noise(0.12, { freq: 6000, vol: 0.06 }); }, // a blade flicked clean
  guard: () => { tone(660, 0.14, { type: 'square', vol: 0.06 }); noise(0.12, { freq: 3000, vol: 0.1 }); },
  answer: () => { tone(1320, 0.4, { type: 'triangle', vol: 0.16, wet: 0.6 }); noise(0.2, { freq: 900, slide: 4000, vol: 0.3 }); tone(120, 0.3, { type: 'square', vol: 0.16, slide: 50 }); },
  quest: () => { [587, 740, 880, 1175].forEach((f, i) => tone(f, 0.7, { type: 'triangle', vol: 0.14, delay: i * 0.11, wet: 0.7 })); },
  bond: () => { [784, 988, 1175].forEach((f, i) => tone(f, 0.5, { type: 'sine', vol: 0.16, delay: i * 0.09, wet: 0.8 })); },
  build: () => { for (let i = 0; i < 4; i++) { noise(0.07, { freq: 400, vol: 0.4, type: 'lowpass', delay: i * 0.13 }); tone(160, 0.08, { type: 'triangle', vol: 0.2, delay: i * 0.13 }); } },
  rift: () => { tone(80, 1.6, { type: 'sawtooth', vol: 0.15, slide: 40, attack: 0.3, wet: 0.6 }); noise(1.4, { freq: 300, slide: 3000, vol: 0.12, attack: 0.4 }); },
  system: () => { tone(1046, 0.09, { type: 'square', vol: 0.05 }); tone(1568, 0.16, { type: 'square', vol: 0.05, delay: 0.07, wet: 0.5 }); },
  bite: () => tone(900, 0.12, { type: 'square', vol: 0.12, slide: 1400 }),
  // The town (WORLD_PLAN.md §6, step 4b): played through Audio.sfxAt, softer with distance (systems/townlife.js)
  rumble: () => { tone(48, 1.8, { type: 'sine', vol: 0.5, slide: 30, attack: 0.15 }); noise(1.6, { freq: 160, vol: 0.45, type: 'lowpass', attack: 0.2 }); noise(0.5, { freq: 900, vol: 0.06, delay: 0.4 }); }, // a tremor
  clang: () => { tone(1180, 0.4, { type: 'square', vol: 0.045, wet: 0.35 }); tone(1770, 0.3, { type: 'triangle', vol: 0.05 }); noise(0.05, { freq: 3500, vol: 0.16 }); },
  bell: () => { tone(392, 2.4, { type: 'sine', vol: 0.12, wet: 0.7 }); tone(933, 1.6, { type: 'sine', vol: 0.045, wet: 0.7 }); tone(196, 2.6, { type: 'sine', vol: 0.06 }); },
  horn: () => { tone(330, 0.45, { type: 'triangle', vol: 0.1, attack: 0.05, wet: 0.4 }); tone(392, 0.9, { type: 'triangle', vol: 0.1, attack: 0.05, delay: 0.5, wet: 0.4 }); },
  murmur: () => { noise(1.8, { freq: 480, q: 0.7, vol: 0.07, attack: 0.5 }); noise(1.2, { freq: 900, q: 1.5, vol: 0.03, attack: 0.3, delay: 0.5 }); },
  clink: () => { tone(2400, 0.12, { type: 'triangle', vol: 0.04 }); tone(3100, 0.1, { type: 'triangle', vol: 0.03, delay: 0.06 }); },
  chirp: () => { tone(3300, 0.06, { type: 'sine', vol: 0.035, slide: 4300 }); tone(3700, 0.05, { type: 'sine', vol: 0.03, slide: 4600, delay: 0.1 }); },
  flutter: () => noise(0.35, { freq: 1900, q: 0.5, vol: 0.12, slide: 800 }),
  cluck: () => { tone(620, 0.07, { type: 'square', vol: 0.025, slide: 460 }); tone(580, 0.07, { type: 'square', vol: 0.025, slide: 430, delay: 0.13 }); },
  quack: () => { tone(430, 0.13, { type: 'sawtooth', vol: 0.025, slide: 300 }); tone(420, 0.13, { type: 'sawtooth', vol: 0.02, slide: 290, delay: 0.18 }); },
  slam: () => { tone(60, 0.6, { type: 'sine', vol: 0.6, slide: 30 }); noise(0.5, { freq: 200, vol: 0.5, type: 'lowpass' }); },
};

// ---------------- Generative music ----------------
const NOTE = (m) => 440 * Math.pow(2, (m - 69) / 12);
const TRACKS = {
  title: { root: 50, scale: [0, 2, 4, 7, 9, 11], tempo: 64, chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 7]], density: 0.45, pad: 0.07, lead: 'triangle' },
  town: { root: 62, scale: [0, 2, 4, 7, 9], tempo: 84, chords: [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [7, 11, 14]], density: 0.6, pad: 0.05, lead: 'triangle' },
  night: { root: 57, scale: [0, 2, 3, 7, 9], tempo: 62, chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [5, 8, 12], [-2, 2, 5]], density: 0.35, pad: 0.06, lead: 'sine' },
  forest: { root: 57, scale: [0, 2, 3, 5, 7, 9, 10], tempo: 72, chords: [[0, 3, 7], [-2, 2, 5], [5, 9, 12], [3, 7, 10]], density: 0.45, pad: 0.05, lead: 'triangle' },
  rift: { root: 49, scale: [0, 1, 3, 6, 7, 10], tempo: 58, chords: [[0, 6, 13], [1, 7, 10], [-2, 3, 6], [0, 3, 6]], density: 0.3, pad: 0.08, lead: 'sawtooth', drone: true },
  boss: { root: 45, scale: [0, 1, 3, 5, 7, 8], tempo: 132, chords: [[0, 3, 7], [1, 5, 8], [-2, 1, 5], [-4, 0, 3]], density: 0.85, pad: 0.06, lead: 'square', drone: true, drums: true },
};
let music = { name: null, timer: null, step: 0, next: 0, nodes: [] };

function playPad(track, chord, t, dur) {
  for (const iv of chord) {
    for (const det of [-6, 6]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.value = NOTE(track.root - 12 + iv); o.detune.value = det;
      f.type = 'lowpass'; f.frequency.value = 900;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(track.pad / chord.length, t + dur * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.connect(f); f.connect(g); g.connect(musicBus); const w = ctx.createGain(); w.gain.value = 0.6; g.connect(w); w.connect(musicWet);
      o.start(t); o.stop(t + dur + 0.1);
    }
  }
}
function pluck(track, midi, t, vol = 0.09, len = 0.9) {
  const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = track.lead; o.frequency.value = NOTE(midi);
  f.type = 'lowpass'; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(500, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(track.lead === 'square' || track.lead === 'sawtooth' ? vol * 0.45 : vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(f); f.connect(g); g.connect(musicBus); const w = ctx.createGain(); w.gain.value = 0.5; g.connect(w); w.connect(musicWet);
  o.start(t); o.stop(t + len + 0.05);
}
function drum(t, kind) {
  if (kind === 'k') { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15); env(g, t, 0.002, 0.35, 0.18); o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.2); }
  else { const s = ctx.createBufferSource(); s.buffer = noiseBuf; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = kind === 'h' ? 7000 : 1800; const g = ctx.createGain(); env(g, t, 0.001, kind === 'h' ? 0.05 : 0.18, kind === 'h' ? 0.04 : 0.14); s.connect(f); f.connect(g); g.connect(musicBus); s.start(t); s.stop(t + 0.2); }
}

function schedule() {
  const track = TRACKS[music.name]; if (!track) return;
  const beat = 60 / track.tempo / 2; // eighth notes
  while (music.next < ctx.currentTime + 0.25) {
    const t = music.next, s = music.step;
    const bar = Math.floor(s / 8), chord = track.chords[bar % track.chords.length];
    if (s % 8 === 0) {
      playPad(track, chord, t, beat * 8.4);
      pluck(track, track.root - 24 + chord[0], t, 0.12, beat * 6);
      if (track.drone) pluck({ ...track, lead: 'sine' }, track.root - 24, t, 0.1, beat * 8);
    }
    if (Math.random() < track.density * (s % 2 === 0 ? 1 : 0.5)) {
      const deg = track.scale[Math.floor(Math.random() * track.scale.length)];
      const oct = Math.random() < 0.3 ? 12 : 0;
      pluck(track, track.root + deg + oct, t, 0.07);
    }
    if (track.drums) { if (s % 4 === 0) drum(t, 'k'); if (s % 4 === 2) drum(t, 's'); drum(t, 'h'); }
    music.step++; music.next += beat;
  }
}

export const Audio = {
  init,
  sfx(name) { if (!ctx || !SFX[name]) return; try { SFX[name](); } catch (e) { /* ignore */ } },
  sfxAt(name, k) { if (!ctx || !SFX[name] || k <= 0.02) return; near = Math.min(1, k); try { SFX[name](); } catch (e) { /* ignore */ } near = 1; },
  music(name) {
    if (!ctx || music.name === name) return;
    music.name = name; music.step = 0; music.next = ctx.currentTime + 0.1;
    if (music.timer) clearInterval(music.timer);
    if (name) music.timer = setInterval(schedule, 60);
  },
  setVolumes: applyVolumes,
  // Play a recorded clip (voice line, etc.). Returns the HTMLAudioElement or null.
  playFile(url, vol = 1) { try { const a = new window.Audio(url); a.volume = vol * G.settings.sfx; a.play().catch(() => {}); return a; } catch { return null; } },
};

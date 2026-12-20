// Each bank is one local, gapless MP3. Its index lists pairs of millisecond
// offsets and lengths, including alternate takes of frequently repeated sounds.
import { SFX_BANKS } from '../data/sfx_index.js';

// Gains relative to the combat effects. Frequent sounds sit below dialogue.
const levels = {
  ui_move: 0.26, ui_ok: 0.43, ui_back: 0.36, ui_error: 0.39, blip: 0.105,
  pickup: 0.47, coin: 0.48, dice: 0.67, save: 0.53, equip: 0.55, system: 0.43,
  levelup: 0.72, skillup: 0.55, quest: 0.63, bond: 0.52,
  step: 0.19, step_wood: 0.17, step_grass: 0.21, step_dirt: 0.21, skid: 0.32,
  bell: 0.68, clang: 0.49, horn: 0.6, clink: 0.32, pond: 0.3, flutter: 0.38,
  chirp: 0.31, cluck: 0.38, pigeon: 0.38, rooster: 0.32, chick: 0.29, quack: 0.39, crow: 0.38,
  build: 0.68, mine: 0.58, heal: 0.58, kindle: 0.65, beacon: 0.7, rift: 0.7,
  magic: 0.56, slam: 0.74, rumble: 0.75,
};

async function load(ctx, bank) {
  bank.retry = Infinity;
  try {
    const response = await fetch('./sfx/' + bank.name + '.mp3');
    if (!response.ok) throw new Error('HTTP ' + response.status);
    bank.buffer = await ctx.decodeAudioData(await response.arrayBuffer());
  } catch (error) {
    bank.retry = ctx.currentTime + 15;
    console.warn('Could not load effects bank ' + bank.name, error);
  }
}

// The gesture that unlocks audio can also be the first button press. Decode
// the menu bank alongside the sprites, without opening a playback device.
let menuBank;
export function preloadInterface() {
  if (menuBank || !window.OfflineAudioContext) return;
  let decoder;
  try { decoder = new OfflineAudioContext(1, 1, 48000); }
  catch { return; } // Use the playback context on the first gesture instead.
  menuBank = { name: 'interface' };
  load(decoder, menuBank);
}

export function createEffects(ctx, output) {
  const clips = new Map();
  let voices = 0, reactions = 0, lastReaction = -Infinity;
  for (const [name, index] of Object.entries(SFX_BANKS)) {
    const bank = name === 'interface' && menuBank ? menuBank : { name };
    for (const [id, takes] of Object.entries(index)) clips.set(id, { bank, takes, next: 0, last: -Infinity });
    if (!bank.buffer && bank.retry !== Infinity) load(ctx, bank);
  }

  return (name, { rate = 1, volume = 1, position, releasable = false } = {}, listener) => {
    const clip = clips.get(name);
    if (!clip || volume <= 0) return;
    volume *= levels[name] ?? 1;
    const now = ctx.currentTime;
    // A sweep can hit a whole pack in one frame. Keep room for the player's
    // next action and play a representative impact instead of a wall of hits.
    if (now - clip.last < 0.055 || voices >= 14) return;
    if (name.startsWith('foe_') && (name.endsWith('_hurt') || name.endsWith('_death'))) {
      if (now - lastReaction > 0.055) { lastReaction = now; reactions = 0; }
      if (++reactions > 3) return;
      volume /= Math.sqrt(reactions);
    }
    clip.last = now;
    let pan = 0;
    if (listener && position) {
      const dx = position.x - listener.x, distance = Math.hypot(dx, position.z - listener.z);
      volume /= 1 + Math.max(0, distance - 3) * 0.12;
      pan = Math.max(-0.55, Math.min(0.55, dx / 9));
    }
    const { bank, takes, next } = clip;
    // Never replay a late download over a different frame of the fight.
    if (!bank.buffer) {
      if (now >= bank.retry) load(ctx, bank);
      return;
    }
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = bank.buffer;
    source.playbackRate.value = rate;
    gain.gain.value = volume;
    source.connect(gain);
    const panner = pan && ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (panner) { panner.pan.value = pan; gain.connect(panner); panner.connect(output); }
    else gain.connect(output);
    source.onended = () => { voices--; source.disconnect(); gain.disconnect(); panner?.disconnect(); };
    source.start(now, takes[next] / 1000, takes[next + 1] / 1000);
    voices++;
    clip.next = (next + 2) % takes.length;
    // Release just this cast, even if the same skill is already playing again.
    if (releasable) return () => {
      const t = ctx.currentTime;
      gain.gain.setTargetAtTime(0, t, 0.005);
      source.stop(t + 0.03);
    };
  };
}

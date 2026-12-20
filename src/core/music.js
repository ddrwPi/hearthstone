// Recorded loops use the same unlocked AudioContext as the effects. Only the two most
// recent cues stay decoded, so returning from a conversation or a fight is cheap.
export function createLoopPlayer(ctx, output, folder) {
  const mix = ctx.createGain();
  mix.connect(output);
  const cache = new Map();
  let current = null, wanted = null, pending = null, level = 1, retryAt = Infinity;

  function fadeOut(seconds) {
    if (!current) return;
    const { source, gain, start, clip } = current, now = ctx.currentTime;
    // Continue the phrase on a quick return instead of repeating its first few notes.
    clip.offset = (now - start + seconds) % source.buffer.duration;
    const volume = gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(volume, now);
    gain.linearRampToValueAtTime(0, now + seconds);
    source.stop(now + seconds);
    current = null;
  }

  async function switchTo(name, signal) {
    let clip = cache.get(name);
    if (!clip) {
      const response = await fetch(`./${folder}/${name}.mp3`, { signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      if (signal.aborted) return; // decodeAudioData itself can't be cancelled
      clip = { buffer, offset: 0 };
    }
    cache.delete(name);
    cache.set(name, clip);
    if (cache.size > 2) cache.delete(cache.keys().next().value);

    // Keep the outgoing cue alive until the next one is ready, even on a slow connection.
    const seconds = name === 'battle' || name === 'boss' ? 0.42 : 1.25;
    fadeOut(seconds);
    const source = ctx.createBufferSource(), fader = ctx.createGain(), now = ctx.currentTime;
    source.buffer = clip.buffer;
    source.loop = true;
    source.connect(fader);
    fader.connect(mix);
    fader.gain.setValueAtTime(0, now);
    fader.gain.linearRampToValueAtTime(1, now + seconds);
    source.onended = () => { source.disconnect(); fader.disconnect(); };
    source.start(now, clip.offset);
    current = { name, source, clip, start: now - clip.offset, gain: fader.gain };
  }

  return (name, volume = 1) => {
    if (level !== volume) {
      mix.gain.setTargetAtTime(volume, ctx.currentTime, volume < level ? 0.08 : 0.45);
      level = volume;
    }
    if (name === wanted && ctx.currentTime < retryAt) return;
    wanted = name;
    retryAt = Infinity;
    pending?.abort();
    if (!name) return fadeOut(0.22);
    if (current?.name === name) return;
    pending = new AbortController();
    const { signal } = pending;
    switchTo(name, signal).catch((error) => {
      if (signal.aborted) return;
      console.warn(`Could not load ${folder} "${name}"`, error);
      retryAt = ctx.currentTime + 15;
      fadeOut(0.8); // don't leave combat playing over a quiet scene
    });
  };
}

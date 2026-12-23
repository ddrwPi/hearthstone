// The film plays between character creation and the first controllable scene.
import { G } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { INTRO } from '../data/story.js';
import { INTRO_CAPTIONS } from '../data/introCaptions.js';
import { VO_INDEX } from '../data/vo_index.js';
import { createIntroRenderer } from '../art/intro.js';
import { el } from './dom.js';

const STARTS = [0.30, 6.69, 12.75, 19.75, 31.75, 39, 46.25];
const DURATION = 54, FPS = 24, LAST_CAPTION_END = INTRO_CAPTIONS.at(-1)[1];

export function playIntro(done, enterGate) {
  // Give the title player's 220 ms fade time to finish even on a warm cache.
  Audio.music(null);
  const titleFade = new Promise(resolve => setTimeout(resolve, 250));
  const session = new AbortController(), { signal } = session;
  const overlay = el('div', 'intro waiting'), film = el('div', 'intro-film');
  const canvas = el('canvas'), line = el('div', 'line', 'Loading…');
  canvas.width = G.touch ? 1280 : 1920;
  canvas.height = canvas.width * 9 / 16;
  canvas.setAttribute('aria-hidden', 'true');
  line.setAttribute('role', 'status');
  line.setAttribute('aria-live', 'polite');
  film.append(canvas, line);
  overlay.append(film, el('div', 'skip', G.touch ? 'TAP TO CONTINUE' : 'CLICK / E TO CONTINUE · ESC TO SKIP'));
  if (G.touch) {
    const skip = el('button', 'btn ghost skipbtn', 'Skip');
    skip.addEventListener('click', (e) => { e.stopPropagation(); finish(); }, { signal });
    overlay.append(skip);
  }
  G.ui.root.append(overlay);

  const tracks = INTRO.map((text, i) => ({ at: STARTS[i], url: VO_INDEX[`narrator:${text}`] }));
  tracks.push({ at: 0, url: 'intro/fx.mp3' }, { at: 0, url: 'intro/score.mp3', bus: 'music' });
  const sound = Audio.sequence(tracks, signal);
  let renderer, ready = false, illustrated = false;
  let time = 0, index = 0, lastFrame = -1, raf;
  let entering = false, dissolveAt;

  function textOnly(error) {
    illustrated = false;
    film.classList.remove('illustrated');
    renderer?.dispose();
    renderer = null;
    console.warn('Intro art unavailable', error);
  }
  async function prepare() {
    try {
      renderer = createIntroRenderer(canvas);
      await renderer.ready;
      if (signal.aborted) return;
      illustrated = true;
      film.classList.add('illustrated');
    } catch (error) {
      if (!signal.aborted) textOnly(error);
    }
  }

  function finish() {
    if (signal.aborted) return;
    session.abort();
    clearTimeout(timeout);
    cancelAnimationFrame(raf);
    renderer?.dispose();
    if (entering) overlay.remove();
    else {
      overlay.style.opacity = 0;
      setTimeout(() => overlay.remove(), 1200);
    }
    done();
  }

  function tick() {
    time = sound.time;
    // Load the live street under the last cel. Give the renderer a full frame
    // before dissolving, even if building the town took longer than expected.
    if (entering) {
      dissolveAt ??= Math.max(LAST_CAPTION_END, time);
      const k = Math.max(0, Math.min(1, (time - dissolveAt) / (DURATION - LAST_CAPTION_END)));
      // Let the highlights spread as focus passes to the live fire bowls.
      canvas.style.filter = `blur(${k * 5}px) brightness(${1 + k * 0.35})`;
      overlay.style.opacity = 1 - k * k * (3 - 2 * k);
      if (k >= 1) return finish();
    } else if (illustrated && time >= 52.5) {
      entering = true;
      overlay.classList.add('arriving');
      enterGate();
    } else if (time >= DURATION) return finish();
    while (time >= STARTS[index + 1]) index++;
    const frame = Math.floor(time * FPS);
    if (frame !== lastFrame) {
      lastFrame = frame;
      if (illustrated) {
        try { renderer.draw(Math.min(frame, DURATION * FPS - 1) / FPS); }
        catch (error) { textOnly(error); }
      }
      const caption = INTRO_CAPTIONS.find(([from, to]) => from <= time && time < to);
      const text = caption?.[2] ?? '';
      if (line.textContent !== text) line.textContent = text;
    }
    raf = requestAnimationFrame(tick);
  }

  function play() {
    if (!ready || document.hidden || signal.aborted) return;
    cancelAnimationFrame(raf);
    sound.play(time);
    tick();
  }
  function advance() {
    if (++index >= INTRO.length) return finish();
    time = STARTS[index] - 0.1;
    play();
  }
  overlay.addEventListener('click', advance, { signal });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Escape') finish();
    else if (['KeyE', 'Enter', 'Space'].includes(e.code)) {
      e.preventDefault();
      advance();
    }
  }, { signal });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      sound.stop();
    } else play();
  }, { signal });

  function start() {
    if (ready || signal.aborted) return;
    ready = true;
    clearTimeout(timeout);
    overlay.classList.remove('waiting');
    play();
  }
  // A lost request mustn't hold a new save on the loading screen.
  const timeout = setTimeout(start, 8000);
  Promise.all([titleFade, prepare(), sound.ready]).then(start);
}

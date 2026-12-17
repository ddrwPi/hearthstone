// Touch play for phones. A stick that appears under the left thumb and is not drawn at rest, an arc of
// buttons under the right thumb (the HUD's own art and item slots become three of them), a menu button,
// tap-anywhere to advance talk, and a pinch to zoom.
//
// None of it exists on a desktop: `detect()` turns it on only for a touchscreen device (or `?touch=1`, to try
// the phone layout with a mouse; `?touch=0` forces it off), and every rule of the phone layout in ui.css sits
// under `html.touch`. A laptop with a touchscreen switches over the first time the screen is touched.
import * as THREE from 'three';
import { G } from '../core/state.js';
import { Input } from '../core/input.js';
import { el, esc } from './dom.js';

const R = 50;          // px the knob travels for a full walk
const R_RUN = 66;      // past this the walk becomes a run
const R_MAX = 78;      // past this the base follows the thumb
const DEAD = 0.2;      // of R
const HOLD = 0.24;     // s a held attack button waits before it starts repeating
const ZOOM = [0.6, 1.35];

const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON = {
  sword: svg('M19.5 4.5 8.2 15.8M5.6 13.4l5 5M6.9 17.1 4 20M19.5 4.5l-.7 3.3M19.5 4.5l-3.3.7'),
  dash: svg('M5 6l6 6-6 6M13 6l6 6-6 6'),
  menu: svg('M4 7h16M4 12h16M4 17h16'),
  lamp: svg('M9 4h6M12 2v2M8 6h8l-1 12H9L8 6zM10 10h4M9 21h6'),
};

const param = new URLSearchParams(location.search).get('touch');
const forced = param === '1';
let ui = null, root = null, stickEl = null, knob = null, main = null, mainLabel = null, bubble = null, lamp = null;
let stick = null;              // { id, ox, oy } while a thumb is on it
const pinch = new Map();       // other fingers on the open view: id -> [x, y]
let pinch0 = null;             // { d, zoom } when two of them are down
let atkHeld = false, atkT = 0, mode = '', label = '', live = false, used = false;

const ours = (e) => forced || e.pointerType === 'touch' || e.pointerType === 'pen';
const isLive = () => G.started && !G.paused && !G.cutscene && !!G.player && G.player.state !== 'dead' && !G.game.transitioning && !G.game.busyFlow;

function setStick(dx, dy) {
  const d = Math.hypot(dx, dy), m = d / R, s = Input.stick;
  if (m < DEAD) { s.active = false; s.sprint = false; } else { s.x = dx / d; s.z = dy / d; s.active = true; s.sprint = d > R_RUN; }
  knob.style.transform = `translate(${dx}px, ${dy}px)`;
  stickEl.classList.toggle('run', s.active && s.sprint);
}
function placeStick() { stickEl.style.transform = `translate(${stick.ox}px, ${stick.oy}px)`; }
function dropStick() {
  stick = null; const s = Input.stick; s.active = false; s.sprint = false;
  if (stickEl) { stickEl.classList.remove('on', 'run'); stickEl.style.transform = ''; knob.style.transform = ''; }
}
function dropAll() { dropStick(); pinch.clear(); pinch0 = null; atkHeld = false; root?.querySelectorAll('.down').forEach((b) => b.classList.remove('down')); }

function onDown(e) {
  if (!G.touch) { if (e.pointerType !== 'touch') return; Touch.enable(); }
  if (!ours(e)) return;
  Input.touched();
  if (!ui || !G.started) return; // the title, the creator and the opening are plain taps
  const t = e.target;
  if (ui.panels.fishing) { ui.panels.fishPress(); return; }                              // tap anywhere to reel
  if (ui.dialogue.active) { if (!t.closest?.('.dlg')) ui.dialogue.advance(); return; }   // tap anywhere to read on
  if (!live || t.tagName !== 'CANVAS') return;                                           // buttons answer for themselves
  if (!stick && pinch.size === 0 && e.clientX < window.innerWidth * 0.5) {
    stick = { id: e.pointerId, ox: e.clientX, oy: e.clientY };
    if (!used) { used = true; stickEl.classList.remove('ghost'); }
    stickEl.classList.add('on'); placeStick(); setStick(0, 0);
    return;
  }
  pinch.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinch.size === 2) { const [a, b] = [...pinch.values()]; pinch0 = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, zoom: G.engine.zoom }; }
}
function onMove(e) {
  if (stick && e.pointerId === stick.id) {
    let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const d = Math.hypot(dx, dy);
    if (d > R_MAX) { const k = (d - R_MAX) / d; stick.ox += dx * k; stick.oy += dy * k; dx -= dx * k; dy -= dy * k; placeStick(); }
    setStick(dx, dy);
  } else if (pinch.has(e.pointerId)) {
    pinch.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch0 && pinch.size === 2) { const [a, b] = [...pinch.values()]; G.engine.zoom = THREE.MathUtils.clamp(pinch0.zoom * pinch0.d / (Math.hypot(a[0] - b[0], a[1] - b[1]) || 1), ZOOM[0], ZOOM[1]); }
  }
}
function onUp(e) {
  if (stick && e.pointerId === stick.id) dropStick();
  if (pinch.delete(e.pointerId)) pinch0 = null;
}

// A round button that presses a game action. `hold` is told when the finger goes down and comes up.
function wire(b, action, hold = null) {
  b.addEventListener('pointerdown', (e) => {
    if (!G.touch || !ours(e)) return;
    e.preventDefault(); Input.touched();
    if (!live) return;
    b.classList.add('down'); Input.press(typeof action === 'function' ? action() : action); hold?.(true);
  });
  const up = () => { b.classList.remove('down'); hold?.(false); };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
}

function build() {
  if (root || !ui) return;
  const { slots, status, quest, prompt } = ui.els;
  root = el('div', 'tc off');
  stickEl = el('div', 'tc-stick ghost', '<i class="base"></i><i class="knob"></i>'); knob = stickEl.querySelector('.knob');
  main = el('div', 'tc-btn main', `<span class="ico">${ICON.sword}</span><span class="lbl"></span>`); mainLabel = main.querySelector('.lbl');
  const dodge = el('div', 'tc-btn dodge', ICON.dash);
  const menu = el('button', 'tc-menu', ICON.menu); menu.setAttribute('aria-label', 'Menu');
  lamp = el('div', 'tc-btn lamp hide', ICON.lamp); // Bram's lantern: there only while you carry it, out of doors
  root.append(stickEl, main, dodge, lamp, menu); ui.root.appendChild(root);

  wire(main, () => (mode === 'use' ? 'interact' : 'attack'), (on) => { atkHeld = on && mode !== 'use'; atkT = 0; });
  wire(dodge, 'dodge'); wire(lamp, 'lantern');
  ['skill1', 'skill2', 'item'].forEach((a, i) => wire(slots[i], a));
  wire(ui.els.sig, 'signature'); // Kindled: spend it on the Calling's signature
  wire(prompt, 'interact'); bubble = prompt; // the bubble over whatever you are facing can be tapped too
  menu.addEventListener('click', () => { if (G.started && !G.cutscene && !ui.dialogue.active && !ui.panels.open) ui.menu.toggle(); });
  status.addEventListener('click', () => { if (G.touch && live) ui.menu.show(0); });
  quest.addEventListener('click', () => { if (G.touch && live) ui.menu.show(5); });
  document.documentElement.classList.add('tc-idle');
}

export const Touch = {
  // Before the engine is made: decide whether this is a touch device.
  detect() {
    const coarse = navigator.maxTouchPoints > 0 && window.matchMedia?.('(pointer: coarse)').matches;
    if (forced || (param !== '0' && coarse)) { G.touch = true; document.documentElement.classList.add('touch'); }
    window.addEventListener('pointerdown', onDown, { passive: false });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp);
    window.addEventListener('blur', dropAll);
    document.addEventListener('visibilitychange', () => { if (document.hidden) dropAll(); });
    // Keep the browser's own gestures (the made-up mouse click after a tap, long-press menus, page zoom) off the play area.
    const play = (e) => G.touch && (e.target.tagName === 'CANVAS' || e.target.closest?.('.tc, .hud-actions, .prompt'));
    document.addEventListener('touchstart', (e) => { if (play(e)) e.preventDefault(); }, { passive: false });
    document.addEventListener('contextmenu', (e) => { if (G.touch && e.target.tagName !== 'INPUT') e.preventDefault(); });
    document.addEventListener('gesturestart', (e) => { if (G.touch) e.preventDefault(); });
  },
  // After the UI exists.
  install(u) { ui = u; if (G.touch) build(); },
  // A touchscreen laptop: the first touch brings the controls up.
  enable() {
    if (G.touch || param === '0') return;
    G.touch = true; document.documentElement.classList.add('touch'); build(); G.engine?.resize();
  },
  // Each frame, before the game reads input.
  frame(dt) {
    if (!root) return;
    const was = live; live = isLive();
    if (was !== live) { root.classList.toggle('off', !live); document.documentElement.classList.toggle('tc-idle', !live); if (!live) { atkHeld = false; root.querySelectorAll('.down').forEach((b) => b.classList.remove('down')); } }
    bubble.style.pointerEvents = live && G.game.focus ? 'auto' : 'none'; // unseen, it must not swallow a thumb
    if (!live) return;
    const lampOn = !!G.save?.inv?.some((i) => i.id === 'bram_lantern') && !G.world?.def.indoor;
    if (lampOn === lamp.classList.contains('hide')) lamp.classList.toggle('hide', !lampOn);
    lamp.classList.toggle('lit', !!G.lantern);
    // The big button is Attack, and becomes Talk / Enter / Gather when you face something and nothing hostile is close.
    const f = G.game.focus, m = f && !G.player.nearestEnemy(7) ? 'use' : 'atk', l = m === 'use' ? f.label : '';
    if (m !== mode || l !== label) {
      mode = m; label = l; main.classList.toggle('use', m === 'use'); mainLabel.innerHTML = esc(l); mainLabel.classList.toggle('long', l.length > 7);
      if (m === 'use') atkHeld = false;
    }
    if (atkHeld) { atkT += dt; if (atkT > HOLD) Input.press('attack'); } // hold to keep the combo going
  },
};

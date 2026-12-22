// One strip for mouse, keys and touch. When the bag is wider than the strip,
// keep the current slots in place until the selection would disappear.
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { ITEMS } from '../data/items.js';
import { Bonds } from '../systems/bonds.js';
import { giftStacks, hotbarStart, nextGift } from '../systems/hotbar.js';
import { el, iconImg } from './dom.js';

const arrow = '<svg viewBox="0 0 16 24" aria-hidden="true"><path d="m5 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

export function createHotbar(hud) {
  const root = el('div', 'hotbar');
  root.hidden = true;
  const away = el('button', 'held-gift', '<span></span><kbd>Esc</kbd>Put away');
  const tray = el('div', 'hotbar-tray frame nodia');
  tray.setAttribute('role', 'group');
  tray.setAttribute('aria-label', 'Hold an item to give');
  const slots = el('div', 'hotbar-slots');
  const prev = el('button', 'hotbar-prev', arrow), next = el('button', 'hotbar-next', arrow);
  prev.setAttribute('aria-label', 'Hold previous item');
  next.setAttribute('aria-label', 'Hold next item');
  tray.append(prev, slots, next);
  root.append(away, tray);
  hud.append(root);

  let save, stacks = [], start = 0, capacity = 0, dirty = true, resized = true, held, touch;
  for (const event of ['inv', 'equip']) Events.on(event, () => { dirty = true; });
  window.addEventListener('resize', () => { resized = true; });

  function live() {
    return G.started && !G.paused && !G.cutscene && G.player && G.player.state !== 'dead' && !G.game.transitioning && !G.game.busyFlow
      && !G.ui.menu.open && !G.ui.panels.open && !G.ui.dialogue.active;
  }

  function update() {
    if (!live()) { root.hidden = true; return; }
    if (save !== G.save) { save = G.save; start = 0; dirty = true; }
    if (resized || touch !== G.touch) {
      touch = G.touch; resized = false;
      capacity = Number(getComputedStyle(root).getPropertyValue('--slots'));
      dirty = true;
    }
    if (!dirty && held === Bonds.held) { root.hidden = !stacks.length; return; }
    if (dirty) stacks = giftStacks();
    held = Bonds.held;
    root.hidden = !stacks.length;
    const index = stacks.findIndex((s) => s.id === held);
    const first = hotbarStart(start, stacks.length, index, capacity);
    if (dirty || start !== first) {
      dirty = false; start = first;
      prev.hidden = next.hidden = stacks.length <= capacity;
      slots.replaceChildren(...stacks.slice(start, start + capacity).map(({ id, n }, i) => {
        const name = ITEMS[id].name;
        const button = el('button', 'hotbar-slot', `<kbd>${i + 1}</kbd>${iconImg(id)}<span>${n}</span>`);
        button.dataset.item = id;
        button.title = name;
        button.setAttribute('aria-label', `${name}, ${n} in bag`);
        button.setAttribute('aria-keyshortcuts', String(i + 1));
        return button;
      }));
    }
    for (const button of slots.children) button.setAttribute('aria-pressed', String(button.dataset.item === held));
    away.hidden = !held;
    if (held) away.firstChild.textContent = ITEMS[held].name;
  }

  function select(id) {
    if (!live()) return;
    if (id === Bonds.held) { Bonds.putAway(); Audio.sfx('ui_back'); }
    else if (Bonds.hold(id)) Audio.sfx('ui_move');
    else return;
    // An interaction can arrive before the next frame. Use the item the player just selected.
    if (G.game.focus?.type === 'npc') G.game.focus = G.game.findFocus();
    update();
  }
  function step(direction) {
    update();
    const id = nextGift(stacks, Bonds.held, direction);
    if (id && id !== Bonds.held) select(id);
  }

  function activate(button) {
    button.blur();
    if (button === away) select(Bonds.held);
    else if (button.dataset.item) select(button.dataset.item);
    else step(button === prev ? -1 : 1);
  }
  let drag = null, handled = false;
  root.addEventListener('pointerdown', (e) => {
    if (drag || e.button !== 0) return;
    handled = false;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, button: e.target.closest('button') };
    root.setPointerCapture(e.pointerId);
  });
  root.addEventListener('lostpointercapture', (e) => { if (drag?.id === e.pointerId) drag = null; });
  root.addEventListener('pointerup', (e) => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, button = drag.button;
    drag = null;
    // A second thumb can select an item while the first steers the stick.
    // Browsers don't consistently send a click for that second touch.
    handled = true;
    if (Math.abs(dx) > Math.max(22, Math.abs(dy))) step(dx < 0 ? 1 : -1);
    else if (button?.isConnected && Math.hypot(dx, dy) < 22) activate(button);
  });
  root.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (button && (!handled || !e.detail)) activate(button);
  });

  // Mouse detents are discrete. A trackpad can send dozens of smaller events per gesture.
  let last = -Infinity, accumulated = 0, direction = 0;
  window.addEventListener('wheel', (e) => {
    if (!live() || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('.hud-quest')) return;
    const delta = e.deltaY || e.deltaX;
    if (!delta) return;
    if (e.shiftKey) {
      G.engine.zoom = Math.max(0.7, Math.min(1.35, G.engine.zoom + Math.sign(delta) * 0.08));
      return;
    }
    const first = e.timeStamp - last > 180 || direction !== Math.sign(delta);
    direction = Math.sign(delta); last = e.timeStamp;
    accumulated += Math.abs(delta);
    if (!first && !e.deltaMode && accumulated < 50) return;
    accumulated = 0;
    step(direction);
  }, { passive: true });

  function onKey(e) {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !live()) return false;
    if (e.code === 'Escape' && Bonds.held) { select(Bonds.held); return true; }
    if (!/^Digit[1-8]$/.test(e.code)) return false;
    update();
    const button = slots.children[Number(e.code.at(-1)) - 1];
    if (button) select(button.dataset.item);
    return true;
  }
  return { update, onKey };
}

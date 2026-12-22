// Keyboard + mouse input with action mapping. Touch (src/ui/touch.js) feeds the same actions through
// `stick` and `press`, so the rest of the game never asks which device is in use.
const down = new Set();
const pressed = new Set();
let mouseDown = false, mousePressed = false;
const stick = { x: 0, z: 0, active: false, sprint: false }; // the on-screen stick; idle unless a finger is on it
const tapped = new Set();                                   // actions pressed by an on-screen button this frame
let touchAt = -1e9;                                         // when the screen was last touched

const MAP = {
  up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  sprint: ['ShiftLeft', 'ShiftRight'], attack: ['KeyJ'], dodge: ['Space'], skill1: ['KeyK'], skill2: ['KeyL'],
  interact: ['KeyE', 'Enter'], item: ['KeyQ'], menu: ['Tab', 'KeyI'], pause: ['Escape'], map: ['KeyM'], lantern: ['KeyR'],
  ember: ['KeyH'], // a friend's ember, once the Hearth has answered in a guardian's fight (systems/runs.js)
  signature: [], // no key of its own: K and L together on a keyboard, the Kindle circle on a phone
};

window.addEventListener('keydown', (e) => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (!down.has(e.code)) pressed.add(e.code);
  down.add(e.code);
});
window.addEventListener('keyup', (e) => down.delete(e.code));
window.addEventListener('blur', () => down.clear());
window.addEventListener('mousedown', (e) => {
  if (Input.fromTouch()) return; // the mouse event a browser makes up after a tap is not a click
  if (e.button === 0 && e.target.matches?.('#game canvas')) { mouseDown = true; mousePressed = true; }
});
window.addEventListener('mouseup', () => { mouseDown = false; });

export const Input = {
  isDown(action) { return MAP[action].some((k) => down.has(k)) || (action === 'attack' && mouseDown) || (action === 'sprint' && stick.active && stick.sprint); },
  pressed(action) { return MAP[action].some((k) => pressed.has(k)) || (action === 'attack' && mousePressed) || tapped.has(action); },
  consume(action) { for (const k of MAP[action]) pressed.delete(k); if (action === 'attack') mousePressed = false; tapped.delete(action); },
  axis() {
    let x = 0, z = 0;
    if (this.isDown('left')) x -= 1; if (this.isDown('right')) x += 1;
    if (this.isDown('up')) z -= 1; if (this.isDown('down')) z += 1;
    if (x === 0 && z === 0 && stick.active) return { x: stick.x, z: stick.z, active: true, stick: true };
    const l = Math.hypot(x, z) || 1; return { x: x / l, z: z / l, active: x !== 0 || z !== 0 };
  },
  endFrame() { pressed.clear(); mousePressed = false; tapped.clear(); },
  // The stick is left alone here: a thumb still resting on it after a menu closes should keep walking.
  clear() { pressed.clear(); down.clear(); mouseDown = false; mousePressed = false; tapped.clear(); },
  // --- touch
  stick,
  press(action) { tapped.add(action); },
  touched() { touchAt = performance.now(); },
  fromTouch() { return performance.now() - touchAt < 800; },
};

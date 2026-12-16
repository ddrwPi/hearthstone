// Global game state + tiny event bus. Modules read `G` at runtime to avoid import cycles.
export const G = {
  engine: null,      // renderer / scene / camera / composer
  world: null,       // current World instance
  player: null,      // Player entity
  entities: [],      // active non-player entities (npcs, enemies, pickups, projectiles)
  ui: null,          // UI root controller
  paused: false,     // gameplay frozen (menus, dialogue)
  hitstop: 0,        // seconds of frame-freeze for impact juice
  slowT: 0,          // real seconds of slow motion left (a close dodge, the last foe falling); see slowmo()
  slowScale: 1,      // how fast the game runs meanwhile
  shake: 0,          // camera shake intensity
  elapsed: 0,        // real seconds since start
  started: false,
  touch: false,      // played by touch: on-screen controls and the phone layout are on (src/ui/touch.js)
  settings: { dof: true, bloom: true, music: 0.5, sfx: 0.7, quality: 'high', slowmo: true },
  save: null,        // persistent data (see systems/save.js)
};

// A moment of slow motion: the game runs at `scale` for `secs` real seconds. Off in Settings, it does nothing.
export function slowmo(secs, scale = 0.3) {
  if (!G.settings.slowmo) return;
  G.slowT = Math.max(G.slowT, secs); G.slowScale = Math.min(G.slowT > secs ? G.slowScale : 1, scale);
}

const listeners = new Map();
export const Events = {
  on(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); return () => listeners.get(type).delete(fn); },
  emit(type, data) { const s = listeners.get(type); if (s) for (const fn of [...s]) fn(data); },
};

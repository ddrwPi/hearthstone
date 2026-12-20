// Gates: the dungeons entered through the arches of the Gate Chamber. A gate is open to anyone of its rank or above,
// once a day: clear every creature inside and a chest and a way out appear; the gate then stays shut until morning.
// Leaving early (or falling) leaves it open, and everything inside comes back.
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { ITEMS } from '../data/items.js';
import { GATE_TIERS } from '../data/gates.js';
import { Inv } from './inventory.js';
import { RANKS } from './stats.js';

export const Gates = {
  done: null, // the world whose gate has been cleared, so it is only announced once
  record() {
    const r = (G.save.gates ||= { day: 0, cleared: {}, clears: {} }), day = G.save.time.day;
    if (r.day !== day) { r.day = day; r.cleared = {}; }
    return r;
  },
  // 'locked' (rank too low), 'closed' (cleared today) or 'open'
  state(id) {
    if (RANKS.indexOf(G.save.rank) < RANKS.indexOf(GATE_TIERS[id].rank)) return 'locked';
    return this.record().cleared[id] ? 'closed' : 'open';
  },
  foes(t) { const n = {}; for (const [k, c] of [...t.rooms.flat(), ...t.adds, [t.boss[0], 1]]) n[k] = (n[k] || 0) + c; return n; },
  update() {
    const W = G.world, id = W?.def.gate;
    if (!id || this.done === W || G.entities.some((e) => e.kind === 'enemy' && !e.dead)) return;
    this.done = W;
    const r = this.record(); r.cleared[id] = true; r.clears[id] = (r.clears[id] || 0) + 1;
    Events.emit('gate_clear', { id, rank: GATE_TIERS[id].rank, first: r.clears[id] === 1 });
    W.revealHidden(); Audio.sfx('quest');
    G.ui?.banner(`${GATE_TIERS[id].name} cleared`, 'The guardian has fallen. A chest and a way out have appeared.');
  },
  // Opening the chest the guardian leaves behind.
  loot(it) {
    const t = GATE_TIERS[G.world.def.gate], W = G.world;
    W.interactables.splice(W.interactables.indexOf(it), 1);
    G.save.gold += t.gold; for (const [k, n] of Object.entries(t.loot)) Inv.give(k, n);
    Events.emit('gold', t.gold); Events.emit('stats'); Audio.sfx('coin');
    return [`${t.gold} gold`, ...Object.entries(t.loot).map(([k, n]) => `${n} ${ITEMS[k].name}`)];
  },
};

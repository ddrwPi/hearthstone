// Keepsakes (HOUSE_PLAN.md §5): notices when one has been earned and puts it in the house. What they are, their
// words and what earns each are in data/keepsakes.js; where each stands is in world/interiors.js.
import { G, Events } from '../core/state.js';
import { KEEPSAKES, KEEP_TOAST, keepHas } from '../data/keepsakes.js';

// Anything that can earn one. Each is told after the save has changed, so `check` only has to look.
const TELLS = ['hosted', 'flag', 'rank', 'trial_clear', 'gate_clear', 'appraise', 'adopt'];

export const Keeps = {
  init() {
    for (const ev of TELLS) Events.on(ev, () => this.check());
    Events.on('catch', (d) => { if (d?.id === 'koi') this.give(['koi_board']); }); // the save keeps no count of fish, so the catch itself gives it
  },
  // Everything earned and not yet in the house. Also run when a map loads, for a save from before keepsakes.
  check() { if (G.save?.home) this.give(Object.keys(KEEPSAKES).filter((id) => KEEPSAKES[id].earned?.(G.save))); },
  give(ids) {
    const s = G.save, h = s?.home; if (!h) return;
    const fresh = ids.filter((id) => KEEPSAKES[id] && !keepHas(s, id)); if (!fresh.length) return;
    h.keeps.push(...fresh);
    const placed = fresh.filter((id) => h.level >= KEEPSAKES[id].tier);
    if (placed.length) (h.day ||= {}).keep = true; // the System mentions it in the morning (data/hearth.js)
    if (fresh.length > 2) return Events.emit('toast', { text: KEEP_TOAST.many(placed.length, fresh.length - placed.length), kind: 'quest' });
    for (const id of fresh) { const k = KEEPSAKES[id]; Events.emit('toast', { text: (h.level >= k.tier ? KEEP_TOAST.now : h.level < 1 ? KEEP_TOAST.ruin : KEEP_TOAST.small)(k.name), kind: 'quest' }); }
  },
  // What a guest brings the first time they come: played at the table before they go (systems/supper.js).
  gift(id) { const k = Object.values(KEEPSAKES).find((x) => x.from === id); return k && !G.save.home.hosted[id] ? k.gift : []; },
};

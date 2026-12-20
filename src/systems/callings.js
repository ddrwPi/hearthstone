// The Calling you wear: its rank, the lessons that gate it, the forks you chose and the passives they give.
// Saved as save.calling = { id, of: { ember: { rank, xp, forks: { rift_slash: ['long_cut', 'rending'] } } } }.
// Data is in data/callings.js; HERO_PLAN.md §3 is the design.
import { G, Events } from '../core/state.js';
import { CALLINGS, FORKS, rankXp, MAX_RANK } from '../data/callings.js';
import { ARTS, derived, hasPerk } from './stats.js';
import { CombatHooks } from './combat.js';
import { Time } from './time.js';
import { Kindle } from './kindle.js';

// A save from before Callings starts in Ember at a rank matched to its level (never past 5), keeping every Art
// it had; a new save starts at rank 1.
export function callingDefaults(s) {
  if (!s.calling?.id) {
    const rank = Math.max(1, Math.min(5, s.level || 1));
    s.calling = { id: 'ember', of: { ember: { rank, xp: 0, forks: {} } } };
  }
  for (const id of Object.keys(s.calling.of)) { const c = s.calling.of[id]; c.forks ||= {}; c.xp ||= 0; }
  syncArts(s);
}
// Every Art the Calling's rank has reached is known.
function syncArts(s) {
  const C = s.calling, st = C.of[C.id], def = CALLINGS[C.id];
  for (const [id, r] of Object.entries(def.arts || {})) if (st.rank >= r && !s.unlockedArts.includes(id)) s.unlockedArts.push(id);
}

export const Callings = {
  cur() { const C = G.save.calling; return { id: C.id, def: CALLINGS[C.id], st: C.of[C.id] }; },
  rank() { return this.cur().st.rank; },
  mastered() { return this.rank() >= MAX_RANK; },
  color() { return this.cur().def.color; },
  // The lesson standing in the way of the next rank, if there is one and it is not yet met.
  gate() {
    const { def, st } = this.cur(), g = def.gates?.[st.rank + 1];
    return g && (G.save.home?.level || 0) < g.home ? g : null;
  },
  has(passive) { const { def, st } = this.cur(); const p = def.passives?.find((x) => x.id === passive); return !!p && st.rank >= p.rank; },
  // Arts that belong to the Calling you wear, or to no Calling (Hearth Ward, Cyclone): only these go in a slot.
  usable(art) { const a = ARTS[art]; return !!a && (!a.calling || a.calling === this.cur().id); },

  // ------------------------------------------------ forks
  picks(art) { return this.cur().st.forks[art] || []; },
  fork(art, tier) { return this.picks(art)[tier] || null; },
  hasFork(opt) { const f = this.cur().st.forks; for (const k in f) if (f[k].includes(opt)) return true; return false; },
  points() { const { st } = this.cur(); let spent = 0; for (const k in st.forks) spent += st.forks[k].filter(Boolean).length; return Math.max(0, st.rank - 1 - spent); },
  // A new choice can be made anywhere; changing one already made needs your hearth (atHearth).
  canPick(art, tier, opt, atHearth = false) {
    if (!FORKS[art] || !G.save.unlockedArts.includes(art) || !this.usable(art)) return false;
    const cur = this.fork(art, tier);
    if (cur === opt) return false;
    if (tier > 0 && !this.fork(art, tier - 1)) return false;
    if (cur) return atHearth;
    return this.points() > 0;
  },
  pick(art, tier, opt, atHearth = false) {
    if (!this.canPick(art, tier, opt, atHearth)) return false;
    const st = this.cur().st, arr = (st.forks[art] ||= []); arr[tier] = opt;
    Events.emit('stats'); return true;
  },

  // ------------------------------------------------ effective cost and wait, with forks
  rp(art) { const k = hasPerk('thrift') ? 0.85 : 1, a = ARTS[art]; if (art === 'ember_bolt' && this.hasFork('quick_hand')) return Math.round(6 * k); if (art === 'ember_riposte' && this.hasFork('quick_guard')) return Math.round(9 * k); return Math.round(a.rp * k); }, // Thrift: Arcana 3 (stats.js PERKS)
  cd(art) { const k = hasPerk('quick_study') ? 0.85 : 1, a = ARTS[art]; if (art === 'ember_bolt' && this.hasFork('quick_hand')) return a.cd / 2 * k; if (art === 'ember_riposte' && this.hasFork('quick_guard')) return a.cd / 2 * k; return a.cd * k; }, // Quick study: Arcana 6

  // ------------------------------------------------ growth
  gain(n) {
    const s = G.save; if (!s?.calling) return;
    const { id, def, st } = this.cur();
    if (st.rank >= MAX_RANK) return;
    if (Time.weekday() === def.day) n *= 1.5; // the Calling's own day
    st.xp += n;
    while (st.rank < MAX_RANK && st.xp >= rankXp(st.rank)) {
      const g = this.gate();
      if (g) { st.xp = rankXp(st.rank); if (!s.flags['calling_gate_' + id + (st.rank + 1)]) { s.flags['calling_gate_' + id + (st.rank + 1)] = true; Events.emit('system', `${def.name} rank ${st.rank + 1} needs a lesson. ${g.text}`); } return; }
      st.xp -= rankXp(st.rank); st.rank++;
      this.onRank(id, def, st.rank);
    }
  },
  onRank(id, def, rank) {
    const s = G.save;
    G.ui?.banner(`${def.name.toUpperCase()} RANK ${rank}`, rank >= MAX_RANK ? `${def.signature.name} comes into its full form` : 'A point to spend on an Art');
    for (const [art, r] of Object.entries(def.arts)) if (r === rank && !s.unlockedArts.includes(art)) {
      s.unlockedArts.push(art); if (!s.arts[1]) s.arts[1] = art;
      Events.emit('system', `New Art: ${ARTS[art].name}. Set it in a slot from the Calling menu.`);
    }
    for (const p of def.passives) if (p.rank === rank) Events.emit('toast', { text: `${p.name}: ${p.desc}`, kind: 'skill', skill: p.id });
    Events.emit('calling_rank', { id, rank }); Events.emit('stats');
  },
  // A gate met since (the house was raised): let the held XP through.
  recheck() { if (G.save?.calling) this.gain(0); },
};

// What the Ember Calling gives for a fight (Kindle's events are in kindle.js).
Events.on('landed', ({ art, finisher, training }) => { if (!G.save?.calling) return; Callings.gain(training ? 0.25 : finisher ? 3 : 1); });
Events.on('kill', (d) => {
  if (!G.save?.calling || d.kind === 'dummy') return;
  Callings.gain(4);
  if (Callings.has('banked_coals')) { G.save.rp = Math.min(derived().maxRp, G.save.rp + 5); Events.emit('stats'); }
});
Events.on('build', (d) => { if (d?.id === 'house') Callings.recheck(); });

// Unbroken: 2% per clean blow, up to 10%.
CombatHooks.dmgMult = () => (G.save?.calling && Callings.has('unbroken') ? 1 + 0.02 * Math.min(5, Kindle.clean) : 1);

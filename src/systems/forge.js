// The forge and the still (HOOK_PLAN.md §5.1 and §7.4; step 6): steps made with the person who owns them.
// Garrick forges your next blade while you work the bellows, and a clean heat stays in the blade as attack. He
// also makes tools, which add to what a stump or a rock gives. Lio teaches a tonic by making a run of it with you.
//
// Saved as save.forge: { heat: { itemId: bonus }, tools: { axe, pick }, still: steps learned }.
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { Inv } from './inventory.js';
import { heartsOf, RANKS, skillXP } from './stats.js';
import { ITEMS } from '../data/items.js';
import { WEAPON_STEPS, HEAT_BONUS, REHEAT, TOOL_STEPS, STILL_STEPS, FORGE_TEXT as T } from '../data/forge.js';
import { BELLOWS } from '../data/errands.js';

const book = () => { const f = (G.save.forge ||= {}); f.heat ||= {}; f.tools ||= { axe: 0, pick: 0 }; f.still ||= 0; return f; };
const play = (lines, done) => G.ui.dialogue.play(lines, done);
const owns = (id) => G.save.equip.weapon === id || Inv.count(id) > 0 || (G.save.home.chest || []).some((q) => q.id === id);
const rankOk = (r) => !r || RANKS.indexOf(G.save.rank) >= RANKS.indexOf(r);

export const Forge = {
  // What stands between you and a step: [] if nothing does.
  lacks(step, who) {
    const out = [];
    if (step.hearts && heartsOf(who) < step.hearts) out.push(T.need.hearts(who === 'garrick' ? 'Garrick' : 'Lio', step.hearts));
    if (!rankOk(step.rank)) out.push(T.need.rank(step.rank));
    for (const [k, n] of Object.entries(step.req || {})) if (Inv.count(k) < n) out.push(`${n - Inv.count(k)} more ${ITEMS[k].name}`);
    if ((step.gold || 0) > G.save.gold) out.push(`${step.gold - G.save.gold} more gold`);
    return out;
  },
  pay(step) { Inv.removeAll(step.req || {}); G.save.gold -= step.gold || 0; Events.emit('stats'); },

  // ---- Blades
  // The step you stand on: the furthest you have forged, whatever you have parted with since (book().best). A blade
  // sold cannot be forged a second time, and the ladder never goes back to a step with no recipe.
  step() { let k = 0; WEAPON_STEPS.forEach((w, i) => { if (owns(w.id)) k = i; }); const f = book(); f.best = Math.max(f.best || 0, k, G.save.flags?.garrick_test ? 1 : 0); return f.best; }, // Garrick's test is step 1, sword or no sword
  // Your only forged blade is not to be sold, shipped, given away or broken up: Garrick will not make it twice.
  lastBlade(id) { return WEAPON_STEPS.some((w) => w.id === id) && WEAPON_STEPS.reduce((n, w) => n + (G.save.equip.weapon === w.id ? 1 : 0) + Inv.count(w.id) + (G.save.home.chest || []).filter((q) => q.id === w.id).reduce((a, q) => a + q.n, 0), 0) <= 1; },
  nextBlade() { return WEAPON_STEPS[this.step() + 1] || null; },
  heat(id = G.save.equip.weapon) { return G.save.forge?.heat?.[id] || 0; },
  forgeBlade() {
    const w = this.nextBlade(); if (!w || !w.req || this.lacks(w, 'garrick').length) return false;
    this.pay(w);
    play(T.go, () => setTimeout(() => G.errands.bellows((hits) => {
      const bonus = HEAT_BONUS[hits] || 0, s = G.save, was = s.equip.weapon;
      book().heat[w.id] = bonus; skillXP('crafting', 8);
      if (WEAPON_STEPS.some((x) => x.id === was)) { s.equip.weapon = w.id; Inv.give(was, 1, true); Events.emit('equip', 'weapon'); } else Inv.give(w.id, 1); // a sword in hand is swapped for the new one; a staff in hand is left
      Audio.sfx('trade_forge', { volume: 0.75 }); Events.emit('stats'); Events.emit('forged', { id: w.id, bonus });
      play([...T.done(ITEMS[w.id].name, bonus), ['system', `Forged: ${ITEMS[w.id].name}${bonus ? `, heat +${bonus} ATK` : ''}.`]]);
    }), 60));
    return true;
  },
  canReheat() { const id = WEAPON_STEPS[this.step()]?.id; return !!id && owns(id) && this.step() >= 2 && this.heat(id) < 2 && Inv.hasAll(REHEAT); },
  reheat() {
    if (!this.canReheat()) return false;
    const id = WEAPON_STEPS[this.step()].id; Inv.removeAll(REHEAT);
    play(T.go, () => setTimeout(() => G.errands.bellows((hits) => {
      const bonus = HEAT_BONUS[hits] || 0, was = this.heat(id), better = bonus > was;
      if (better) book().heat[id] = bonus; Events.emit('stats');
      play(T.reheated(Math.max(bonus, was), better));
    }), 60));
    return true;
  },

  // ---- Tools
  tool(kind) { return G.save.forge?.tools?.[kind] || 0; },
  nextTool(kind) { return TOOL_STEPS[kind].steps[this.tool(kind)] || null; },
  makeTool(kind) {
    const t = this.nextTool(kind); if (!t || this.lacks(t, 'garrick').length) return false;
    this.pay(t); book().tools[kind]++; Audio.sfx('trade_forge', { volume: 0.75 }); skillXP('crafting', 4);
    play([...T.tool(t.name), ['system', `${t.name}: ${t.what}`]]); return true;
  },
  // Added to what a stump or a rock gives (game.js gather): `sfx` is the resource's own sound, chop or mine.
  yieldBonus(sfx) { return sfx === 'chop' ? this.tool('axe') : sfx === 'mine' ? this.tool('pick') : 0; },

  // ---- The still
  still() { return G.save.forge?.still || 0; },
  nextTonic() { return STILL_STEPS[this.still()] || null; },
  knows(n) { return this.still() >= n; },
  brew() {
    const t = this.nextTonic(); if (!t || this.lacks(t, 'lio').length) return false;
    this.pay(t);
    play(T.stillGo, () => setTimeout(() => G.ui.panels.startTiming({ title: 'The still', hint: 'when the drip runs clear', rounds: BELLOWS.rounds, difficulty: 1.0, sound: 'trade_drip' }, (hits) => {
      const n = t.yield + Math.floor(hits / 2); book().still++; Inv.give(t.id, n); skillXP('crafting', 6); Audio.sfx('trade_brew', { volume: 0.75 }); Events.emit('brewed', { id: t.id });
      play([...T.stillDone(ITEMS[t.id].name, n), ['system', `Learned: ${ITEMS[t.id].name}. It can be brewed at your Workbench.`]]);
    }), 60));
    return true;
  },
};

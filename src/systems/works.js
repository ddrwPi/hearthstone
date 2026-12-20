// Town works and the Hearth Fund (data/works.js). Kept in save.works: { done: { id: day }, fund: payments made }.
// Not in save.town: that holds districts, and they are counted (data/rank.js).
import { G, Events } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { Inv } from './inventory.js';
import { addPower, RANKS } from './stats.js';
import { WORKS, FUND, WORKS_RANK, WORKS_TEXT as T } from '../data/works.js';

const book = () => { const w = (G.save.works ||= {}); w.done ||= {}; w.fund ||= 0; return w; };

export const Works = {
  open() { return RANKS.indexOf(G.save.rank) >= RANKS.indexOf(WORKS_RANK); },
  has(id) { return !!G.save?.works?.done?.[id]; },
  affords(cost) { const { gold = 0, ...mats } = cost; return G.save.gold >= gold && Inv.hasAll(mats); },
  pay(id) {
    const w = WORKS[id]; if (!w || this.has(id) || !this.open() || !this.affords(w.cost)) return false;
    const { gold = 0, ...mats } = w.cost; G.save.gold -= gold; Inv.removeAll(mats);
    book().done[id] = G.save.time.day; addPower(w.power);
    Audio.sfx('build'); Events.emit('gold', -gold); Events.emit('system', T.paid(w.name)); Events.emit('work', { id }); Events.emit('stats');
    return true;
  },
  fundCost() { return FUND.base + FUND.step * (G.save?.works?.fund || 0); },
  fund() {
    const gold = this.fundCost(); if (!this.open() || G.save.gold < gold) return false;
    G.save.gold -= gold; const b = book(); b.fund++; addPower(FUND.power);
    Audio.sfx('coin'); Events.emit('gold', -gold); Events.emit('system', T.funded(b.fund, FUND.power)); Events.emit('stats');
    return true;
  },
};

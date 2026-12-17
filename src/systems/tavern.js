// The Grand Tavern: the dice table and the barkeep's rumour of the day.
import { G } from '../core/state.js';
import { ITEMS, SHOPS } from '../data/items.js';
import { Trials } from './trials.js';
import { Scenes } from './scenes.js';

const d6 = () => 1 + Math.floor(Math.random() * 6);

// Three Embers. Both sides roll three dice, keep what they like and roll the rest once. The higher total wins; three
// of a kind beats any total (and a higher three beats a lower); a tie goes to the house. A win pays the stake again.
export const Dice = {
  stakes: [10, 50, 100],
  record() { return (G.save.dice ||= { played: 0, won: 0, net: 0 }); },
  roll3: () => [d6(), d6(), d6()],
  reroll: (dice, hold) => dice.map((v, i) => (hold[i] ? v : d6())),
  // The house keeps fours and better, and any pair.
  house() { const a = this.roll3(); return this.reroll(a, a.map((v) => v >= 4 || a.filter((q) => q === v).length > 1)); },
  triple: (d) => d[0] === d[1] && d[1] === d[2],
  score(d) { return this.triple(d) ? 100 + d[0] : d[0] + d[1] + d[2]; },
  // The stake has already been taken; a win returns it doubled.
  settle(stake, mine, theirs) {
    const win = this.score(mine) > this.score(theirs), r = this.record();
    r.played++; if (win) { r.won++; r.net += stake; G.save.gold += stake * 2; } else r.net -= stake;
    return win;
  },
};

// One rumour a day, and every one of them true: each points at something the town really does. On a day a town scene
// is set, the rumour is that.
export function rumour() {
  const tip = Scenes.pointer(); if (tip) return tip; // something happening in town today (systems/scenes.js)
  const day = G.save.time.day, next = Trials.open().find((t) => t.id > Trials.record().best);
  const cart = SHOPS.pedlar.stock(day + 1).map((id) => ITEMS[id].name).join(', ');
  const pool = [
    `The pedlar was loading the cart for tomorrow: ${cart}. Cheaper than the shops, as always.`,
    'The pale koi in the pond only rise after dark. Nobody has landed one at noon, whatever they tell you.',
    'Wisps carry the rift-scarred sort of relic. The appraiser charges double for those, and they are worth it more often than not.',
    'Hounds carry old things in their teeth more often than motes do. Look before you sell the fangs.',
    'The salvage bench gives back about half of what a thing took to make. Better than a trader will do you for scrap.',
    'Rain waters a garden for you. A sensible farmer sleeps in on a wet morning.',
    next ? `Nobody from this town has rung the gong for the ${next.name} and walked out the winner. ${next.gold} gold says you will not either.` : 'They say somebody cleared every trial in the ring. They say it was you. I say the next round is still not free.',
    'The assessor will not promote anybody at her desk any more. It is the crystal under the Bureau or nothing.',
  ];
  return pool[(day * 3) % pool.length];
}

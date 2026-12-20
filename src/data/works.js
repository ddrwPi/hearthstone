// Town works and the Hearth Fund: what gold is for once the house, the districts and the forge are paid for. A
// work is paid once and changes one thing for good; the fund can be paid into for ever, a little dearer each time.
// Paid at the Bureau's board, on its second tab, from Rank E (systems/works.js). Every name, sum and line here is a
// first guess for Drew.
export const WORKS_RANK = 'E';
export const WORKS = {
  board: { name: 'A longer board', cost: { gold: 2000, wood: 30 }, what: 'A third notice in every column, every morning.', power: 8 },
  pitch: { name: 'A pitch for the pedlar', cost: { gold: 1500, wood: 20, stone: 20 }, what: 'The pedlar brings six things a day, not four.', power: 8 },
  litter: { name: 'A litter for the Hospital', cost: { gold: 2500, wood: 10, herb: 10 }, what: 'A fall costs you two hours, not four.', power: 8 },
};
// The fund: the nth payment costs base + step * (payments made), and each adds `power` to your Hearth Power.
export const FUND = { base: 500, step: 100, power: 3, name: 'The Hearth Fund', what: 'Firewood, lamp oil and bread for whoever in town is short this week.' };
export const WORKS_TEXT = {
  tab: 'Town works',
  sub: 'The town takes subscriptions from registered Ascendants. A work is paid for once, and it stays.',
  notYet: (rank) => `The clerk's note: subscriptions are taken from Rank ${rank} and above.`,
  worksHead: 'Works', fundHead: 'The fund', done: 'Paid for',
  paid: (name) => `${name}: paid for. The town will have it by morning.`,
  funded: (n, p) => `The Hearth Fund thanks you. Payments made: ${n}. Hearth Power +${p}.`,
};

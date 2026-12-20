// Rank as the Bureau keeps it (HOOK_PLAN.md §3, step 1). Two numbers stand against each other: the Assay rank is
// what you are allowed, Hearth Power is what you have built. Everything here is about the first.
//
// - STIPEND: gold paid each Star-day morning, by rank, in a week you cleared at least one contract. One rule, on
//   purpose: about what one contract from your own column pays, so it is worth having and never worth sleeping for.
// - RULES: what a rank allows, one row each, as the petition page shows them. `at(rank index)` gives the wording
//   for where you stand; `lifts` is the rank at which the row next changes for the better.
// - PETITIONS: one page for each rank above F. A petition asks for proofs, one from each part of the game. A proof
//   is `test(save, tally)` returning [have, need]; it pays the petition's `gold` and `power` (Deeds) on the day it
//   is first met. `mark` is the line already ticked when the page opens.
//   Lines are text only and are placeholders for Drew.
import { Land } from '../systems/land.js';

export const STIPEND_DAY = 'Star';
export const STIPEND = { F: 100, E: 250, D: 400, C: 600, B: 800, A: 1000, S: 1300 };
export const STIPEND_NEEDS = 1; // contracts cleared in the week for the stipend to be paid

// Things an F-rank is not licensed to sell, in any shop or through the Shipping Bin.
export const LICENSED_GOODS = { chaos_shard: 'E' };
// Bond points at which someone will put their name beside yours (a talk is 15; a heart is 100).
export const VOUCH = 30;

const hearts = (s, n) => Object.values(s.bonds || {}).filter((b) => (b.pts || 0) >= n * 100).length;
const vouches = (s) => Object.values(s.bonds || {}).filter((b) => (b.pts || 0) >= VOUCH).length;
const districts = (s) => Object.values(s.town || {}).filter(Boolean).length;
const held = (s) => (s.land ? Land.counts(s).held : 0);

export const PETITIONS = {
  E: {
    gold: 40, power: 4,
    intro: 'Mira has opened a folder with your name on it. Five lines, each wanting a proof she can file.',
    proofs: [
      { id: 'mark', title: 'A Mark', text: 'Mark confirmed by the crystal.', mark: true, test: (s) => [s.quests.completed.includes('q_register') ? 1 : 0, 1] },
      { id: 'roof', title: 'A roof', text: 'Mend the house into a cottage.', test: (s) => [Math.min(1, s.home.level), 1] },
      { id: 'table', title: 'A table', text: 'Three people who will vouch for you: those who came to raise your roof, or anyone you have talked to on more than one day.', test: (s) => [vouches(s), 3] },
      { id: 'field', title: 'A field', text: 'A first harvest from your own beds, or a first meal cooked at your hearth.', test: (s, t) => [(t.harvest || 0) + (t.cook || 0) > 0 || s.skills.cooking.lv > 1 ? 1 : 0, 1] },
      { id: 'steel', title: 'Steel', text: "Pass Garrick's test at the post in his yard.", test: (s) => [s.flags.garrick_test || s.quests.completed.includes('q_faces') ? 1 : 0, 1] },
      { id: 'deed', title: 'A deed', text: 'Close the Crimson Rift.', test: (s) => [s.flags.warden_defeated ? 1 : 0, 1] },
    ],
  },
  D: {
    gold: 100, power: 8,
    intro: 'The next folder is thicker. Mira has started it before anyone asked her to.',
    proofs: [
      { id: 'roof', title: 'A roof', text: 'Raise the cottage into a Timber House.', test: (s) => [Math.min(2, s.home.level), 2] },
      { id: 'table', title: 'A table', text: 'Two friends at three hearts.', test: (s) => [hearts(s, 3), 2] },
      { id: 'supper', title: 'A supper', text: 'Sit two guests down at your own table on the same evening.', test: (s, t) => [t.supper2 ? 1 : 0, 1] },
      { id: 'street', title: 'A street', text: 'Pay for the works on one shut district and see it reopened.', test: (s) => [districts(s), 1] },
      { id: 'land', title: 'Land', text: 'Hold the Whisperwood: its hearth lit, its names read, its rift closed.', test: (s) => [Land.state('forest', s) === 'held' ? 1 : 0, 1] },
      { id: 'steel', title: 'Steel', text: 'Clear the E-Rank Gate with a mark of C or better.', test: (s) => (['S', 'A', 'B', 'C'].includes(s.grades?.gate_e?.best) ? [1, 1] : [0, 1]) },
      { id: 'upset', title: 'An upset', text: "Clear the week's open notice from the column above your own.", test: (s, t) => [Math.min(1, t.upset || 0), 1] },
    ],
  },
  C: {
    gold: 200, power: 12,
    intro: 'A third folder. Mira says nothing about it and files it under your name.',
    proofs: [
      { id: 'roof', title: 'A roof', text: 'Raise the house into Hearth Manor.', test: (s) => [Math.min(3, s.home.level), 3] },
      { id: 'table', title: 'A table', text: 'Four friends at five hearts.', test: (s) => [hearts(s, 5), 4] },
      { id: 'street', title: 'Streets', text: 'Four districts reopened.', test: (s) => [districts(s), 4] },
      { id: 'land', title: 'Land', text: 'Hold two parts of the land.', test: (s) => [held(s), 2] },
      { id: 'ring', title: 'The ring', text: 'Clear three trials in the ring.', test: (s) => [Math.min(3, s.trials?.best || 0), 3] },
      { id: 'steel', title: 'Steel', text: 'Clear the D-Rank Gate.', test: (s) => [Math.min(1, s.gates?.clears?.gate_d || 0), 1] },
    ],
  },
};

// The columns of the Bureau Bounty Board that have notices. A rank may take work from its own column and below.
export const BOARD_COLUMNS = ['F', 'E', 'D', 'C'];
export const BOARD_PER_COLUMN = 2;

export const RULES = [
  { id: 'wood', name: 'Licence past the tree line', lifts: ['E'],
    at: (i) => (i >= 1 ? 'The Whisperwood and the Deepwood.' : 'None. You may walk into the Whisperwood, but not on the Bureau\'s account.') },
  { id: 'board', name: 'The bounty board', lifts: ['E', 'D', 'C'],
    at: (i) => (i >= 3 ? 'Every posted column.' : i >= 1 ? `Columns F to ${'FEDC'[i]}.` : 'The F column only: carrying and fetching.') },
  { id: 'stipend', name: 'Stipend, each Star-day', lifts: ['E', 'D', 'C', 'B', 'A', 'S'],
    at: (i) => `${STIPEND['FEDCBAS'[i]]} gold, in a week you clear a contract.` },
  { id: 'shards', name: 'Selling chaos shards', lifts: ['E'],
    at: (i) => (i >= 1 ? 'Licensed. Any shop will take them.' : 'Not licensed. No shop will take them, nor the Shipping Bin.') },
  { id: 'gates', name: 'The Gate Quarter and the gates', lifts: ['E', 'D', 'C', 'B'],
    at: (i) => (i >= 1 ? `Open, and the gates up to Rank ${'FEDCBBB'[i]}.` : 'Shut.') },
];

export const RANK_TEXT = {
  // The first time an F-rank steps under the trees, and each day after.
  woodFirst: 'A Bureau notice is nailed to the first oak: NO LICENCE IS HELD BELOW RANK E. WHAT AN F-RANK DOES PAST THIS TREE, THE BUREAU DID NOT ASK FOR AND WILL NOT PAY FOR.',
  woodAgain: 'Unlicensed past the tree line (Rank F).',
  stipendPaid: (g, r) => `Star-day. Stipend paid at the Rank ${r} rate: ${g} gold.`,
  stipendNone: 'Star-day. No stipend this week: the Bureau pays it in a week you clear a contract.',
  proof: (rank, title, gold) => `Petition for Rank ${rank}: "${title}" is filed. +${gold} gold.`,
  proofs: (rank, n, gold) => `Petition for Rank ${rank}: ${n} proofs filed. +${gold} gold.`,
  complete: (rank) => `The petition for Rank ${rank} is complete.`,
  noSale: 'Chaos shards: not licensed below Rank E.',
  // Reporting the rift closed with lines of the petition still blank.
  hearingWaits: (missing) => [
    ['narrator', 'Mira has your folder open. She turns it round so you can read it.'],
    ['narrator', `${missing.length > 1 ? 'Lines are' : 'One line is'} still blank: ${missing.join(', ')}.`],
    ['narrator', 'She cannot take a petition with blanks to the crystal. Fill them, then come back.'],
  ],
};

// What someone on the roll says, once, the first time they see you after your letter has passed theirs
// (data/team.js ROLL). Placeholders for Drew.
export const PASSED = {
  abe: 'Off the bottom line already. Good. Leaves more room for me.',
  hollis: 'Up a tier! I have held that bottom line down a long while. Somebody had to get off it.',
  lio: 'So I am under you on the stone now. Do not let it go to your head.',
  jessamy: 'You have passed me on the roll. I am deciding how I feel about that.',
  hale: 'Your name is over mine. Enjoy the view.',
  percy: 'I read the roll this morning. Twice.',
  rhea: 'Above me. Fine. You are buying.',
};

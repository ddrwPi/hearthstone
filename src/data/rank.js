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
    intro: "Your petition is the Bureau's checklist for promotion. Mira checks off each task as you finish it.",
    proofs: [
      { id: 'mark', title: 'A Mark', text: 'Register with Mira at the Bureau.', mark: true, test: (s) => [s.quests.completed.includes('q_register') ? 1 : 0, 1] },
      { id: 'roof', title: 'A roof', text: 'Repair your cottage at the Home Board.', hint: 'Meet Tobin, gather 10 Timber and 5 Fieldstone, then sleep before raising the roof.', test: (s) => [Math.min(1, s.home.level), 1] },
      { id: 'table', title: 'A table', text: 'Get three neighbours to vouch for you.', hint: 'Talk to three people in your Bonds tab on two different days. Those who helped with the roof need just one chat.', test: (s) => [vouches(s), 3] },
      { id: 'field', title: 'A field', text: 'Harvest a crop or cook a meal.', hint: 'Use the Home Board to build Garden Beds for crops or a Hearth Kitchen to cook at home.', test: (s, t) => [(t.harvest || 0) + (t.cook || 0) > 0 || s.skills.cooking.lv > 1 ? 1 : 0, 1] },
      { id: 'steel', title: 'Steel', text: "Pass Garrick's test at the training post.", hint: 'Finish three full combos on the post in the forge yard.', test: (s) => [s.flags.garrick_test || s.quests.completed.includes('q_faces') ? 1 : 0, 1] },
      { id: 'deed', title: 'A deed', text: 'Close the Crimson Rift.', hint: 'Follow the story into the north-west of the Whisperwood.', test: (s) => [s.flags.warden_defeated ? 1 : 0, 1] },
    ],
  },
  D: {
    gold: 100, power: 8,
    intro: "Mira files each task automatically. Choose the Whisperwood on Bram's map at home to check its hearth, rift and names.",
    proofs: [
      { id: 'roof', title: 'A roof', text: 'Upgrade your cottage to a Timber House.', hint: 'Bring 30 Timber, 20 Fieldstone, 3 Iron Ore and 600 gold to the Home Board in your yard.', test: (s) => [Math.min(2, s.home.level), 2] },
      { id: 'table', title: 'A table', text: 'Reach three hearts with two friends.', hint: 'Talk to them daily and give gifts they like. Check Menu → Bonds for hearts and gift preferences.', test: (s) => [hearts(s, 3), 2] },
      { id: 'supper', title: 'A supper', text: 'Serve supper to two guests on the same evening.', hint: 'Invite friends with three hearts before 6 PM. Serve the same dish to everyone, yourself included, at your table between 6 and 9 PM.', test: (s, t) => [t.supper2 ? 1 : 0, 1] },
      { id: 'street', title: 'A street', text: 'Reopen one district.', hint: 'Check the gate west of Vane Forge for the cost of reopening the Artisan District. Districts reopened during the story count too.', test: (s) => [districts(s), 1] },
      { id: 'land', title: 'Land', text: 'Hold the Whisperwood.', hint: "Light the Camp Hearth, defeat the Wild Rift guardian and read the Merrow doorpost. Raise Bram's Lantern from “What Bram Kept” to read the stone by the ford.", test: (s) => [Land.state('forest', s) === 'held' ? 1 : 0, 1] },
      { id: 'steel', title: 'Steel', text: 'Clear the E-Rank Gate with a mark of C or better.', hint: 'Enter the Gate Chamber north-east of the plaza. To improve your mark, dodge hits, finish quickly and use fewer items and embers.', test: (s) => (['S', 'A', 'B', 'C'].includes(s.grades?.gate_e?.best) ? [1, 1] : [0, 1]) },
      { id: 'upset', title: 'An upset', text: 'Complete a contract from one rank above yours.', hint: 'At the Bureau Bounty Board, take the contract marked “Open to any rank this week” and collect its reward.', test: (s, t) => [Math.min(1, t.upset || 0), 1] },
    ],
  },
  C: {
    gold: 200, power: 12,
    intro: 'You can start this checklist before your Rank D hearing. The D-Rank Gate opens once you hold Rank D.',
    proofs: [
      { id: 'roof', title: 'A roof', text: 'Upgrade your Timber House to Hearth Manor.', hint: 'Bring 60 Timber, 40 Fieldstone, 10 Iron Ore, 3 Chaos Shards and 2,000 gold to the Home Board in your yard.', test: (s) => [Math.min(3, s.home.level), 3] },
      { id: 'table', title: 'A table', text: 'Reach five hearts with four friends.', hint: 'Check Menu → Bonds for hearts and favourite gifts. Talk daily and invite friends with three hearts to supper.', test: (s) => [hearts(s, 5), 4] },
      { id: 'street', title: 'Streets', text: 'Reopen four districts.', hint: 'At each closed district gate, check which materials to bring and pay for the works. Districts reopened during the story count too.', test: (s) => [districts(s), 4] },
      { id: 'land', title: 'Land', text: "Hold two areas on Bram's map.", hint: "Try Millwater, south of the Whisperwood. Light the Mill Hearth, defeat the island rift guardian and raise Bram's Lantern to read the Millstone in the south-west.", test: (s) => [held(s), 2] },
      { id: 'ring', title: 'The ring', text: 'Clear the first three trials in order.', hint: 'Strike the Trial Gong east of the Combat Academy. Choose the next trial after each win until you beat the Trial of Thorns.', test: (s) => [Math.min(3, s.trials?.best || 0), 3] },
      { id: 'steel', title: 'Steel', text: 'Clear the D-Rank Gate.', hint: 'At Rank D, enter the Gate Chamber north-east of the plaza. Take the D-Rank arch and defeat every enemy inside.', test: (s) => [Math.min(1, s.gates?.clears?.gate_d || 0), 1] },
    ],
  },
};

// The columns of the Bureau Bounty Board that have notices. A rank may take work from its own column and below.
export const BOARD_COLUMNS = ['F', 'E', 'D', 'C'];
export const BOARD_PER_COLUMN = 2;

export const RULES = [
  { id: 'wood', name: 'Licence past the tree line', lifts: ['E'],
    at: (i) => (i >= 1 ? 'The Whisperwood, Millwater and the Deepwood.' : 'None. You may walk into the Whisperwood and Millwater at your own risk.') },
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
    ['mira', "Here's your petition for Rank E. I've marked what you still need to do before your hearing."],
    ...missing.map((p) => ['system', p.text]),
    ['system', 'Open Menu → Rank for the full checklist. Mira files each proof automatically.'],
  ],
};

// What someone on the roll says, once, the first time they see you after your letter has passed theirs
// (data/team.js ROLL). Placeholders for Drew.
export const PASSED = {
  abe: 'Off the bottom line already. Good. Leaves more room for me.',
  hollis: "Up a rank already! Looks like I've got the bottom row to myself.",
  lio: "You outrank me now. I still get to tell you when to stay in bed.",
  jessamy: "You've passed me on the roll. Give me a minute to be pleased for you.",
  hale: 'Your name is over mine. Enjoy the view.',
  percy: 'I read the roll this morning. Twice.',
  rhea: "You outrank me now? Fine. You're buying.",
};

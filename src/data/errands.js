// Requests and contracts that are not errands (HOOK_PLAN.md §6, step 3). The words. A request's voiced offer and
// thanks stay in data/story.js and are played whole; what is here is text only, and placeholders for Drew.
//
// The four rules a task must pass: a person and a reason; a verb that is not "bring N" (an errand may stand only
// if it ends in a conversation, a choice or a secret); a change you can see; a cost or a choice.

// ---- The three requests
export const ERRAND_TEXT = {
  // Lio: she picks, you keep the dark off her
  moonAccept: [
    ['player', "Why don't we go together? You can pick the flowers while I keep watch."],
    ['lio', "You'd come with me? I think I could manage that."],
    ['lio', "Meet me at the west gate after six this evening, before I lose my nerve."],
  ],
  moonDecline: [['lio', "I understand. I don't fancy going into those woods at night either."]],
  moonGo: [
    ['lio', "I've been here since five. I brought a lantern, then I went back for another one. Just in case."],
    ['lio', "The moonpetals grow by the water in the south-west. We only need two, and they open after sundown."],
    ['lio', "Stay close, will you? I know I brought two lanterns, but I'd rather we shared the light."],
    ['system', 'Lio walks with you. Take her to the moonpetal beds in the south-west of the wood.'],
  ],
  moonKneel: ["They're open! Keep the monsters back while I pick one.", "I'll get this one. Watch my back!"],
  moonPicked: (n) => (n >= 2 ? "That's both of them. Can we go home now? Quickly?" : "Got one! There's another on the far bank."),
  moonTooEarly: "They're still closed. We'll have to wait until sundown.",
  moonLeft: 'Lio went home when the day turned. She will be at the west gate again after six.',
  moonHome: [['narrator', 'She does not let go of the lantern until she is under the first street lamp.']],

  // Garrick: you dug it, you work it
  oreAccept: [['garrick', "Good. Don't bring me sand."]],
  oreDecline: [['garrick', "Then I'll get it from the Bureau, at Bureau prices."]],
  oreBellows: [
    ['garrick', "Where are you going? You dug up the ore. You can help me work it."],
    ['garrick', "I'll take the hammer. You work the bellows when the iron turns the right colour."],
    ['garrick', "Get the timing wrong and we'll be making nails instead of a blade."],
  ],
  oreAgain: [['garrick', "The fire's still hot. Take the bellows and watch the colour of the iron."]],
  oreAfter: (hits, of) => (hits >= of
    ? [['garrick', "You didn't miss a single beat."], ['garrick', "I had a lad on these bellows for three winters and he never got the hang of it."]]
    : hits >= of - 1
      ? [['garrick', "I'd sell that blade, but I wouldn't put my name on it."], ['garrick', "You listen, though. Most don't."]]
      : [['garrick', "We'll call that practice."], ['garrick', "I can still make nails out of it. We always need nails."]]),

  // Tobin: cook it; he will find his own way to the table
  turnipAccept: [
    ['tobin', "Once you've pulled up those turnips, how about you cook supper at your place?"],
    ['tobin', "Set a place for me after six. I'll find my way there."],
    ['tobin', "I used to know that walk well enough to do it in the dark."],
  ],
  turnipDecline: [['tobin', "Suit yourself. The garden will still be there when you're ready."]],
};

export const MOON_SPOTS = ['moon_a', 'moon_b']; // waypoints on the forest map, by the moonpetal beds
export const BELLOWS = { rounds: 4, difficulty: 1.15 };

// ---- Contracts: the Bureau Bounty Board's notices, by column (HOOK_PLAN.md §3.2 and §6).
//   rank    the column. A rank takes work from its own column and below; one notice a week from the column
//           above is open to anyone, and clearing it is an upset.
//   verb    what you do. Two notices in a column are never the same verb.
//   to      a delivery goes to this person, not to the board: `why` is their reason, `thanks` what they say.
//   named   a foe with a name, waiting at `at` on `map` once the notice is taken: { kind, lvl, name, at: [x, z] }.
//   by      to be done before this hour, the day it is taken.     dry   lost if you take a draught or a bite.
export const CONTRACTS = [
  { rank: 'F', verb: 'carry', text: 'Two fish for Maddy at the inn', type: 'deliver', target: '#fish', count: 2, gold: 90, xp: 25, to: 'maddy',
    why: "Maddy needs two more fish for Hearth-day supper at the inn.", thanks: "Both fish and not a scale on my floor! Come by for supper one evening. I'll save you a plate." },
  { rank: 'F', verb: 'haul', text: 'Six Timber for Hollis', type: 'deliver', target: 'wood', count: 6, gold: 70, xp: 20, to: 'hollis',
    why: "The porter's handcart has a split shaft.", thanks: "That's enough for a new shaft and a spare. I'll be able to haul twice as much and complain just as loudly." },
  { rank: 'F', verb: 'lay', text: 'Four Fieldstone for Garrick', type: 'deliver', target: 'stone', count: 4, gold: 60, xp: 20, to: 'garrick',
    why: 'Garrick needs to rebuild the forge hearth before it cracks.', thanks: "You picked out the flat ones. That'll save me an afternoon with a chisel." },
  { rank: 'F', verb: 'gather', text: 'Three Mendleaf for Lio', type: 'deliver', target: 'herb', count: 3, gold: 80, xp: 25, to: 'lio',
    why: 'The still is down to stalks.', thanks: "Oh, thank goodness. I was about to start steeping the stalks. Don't tell anyone I said that." },
  { rank: 'F', verb: 'grow', text: 'Two Turnips for Tobin', type: 'deliver', target: 'turnip', count: 2, gold: 150, xp: 25, to: 'tobin',
    why: 'He has promised the Soakers a stew and has eaten his own.', thanks: "Home-grown. You can tell by the dirt. Shop ones come clean, and I don't trust 'em." },

  { rank: 'E', verb: 'hunt', text: 'Put down the Hedge-jumper', type: 'named', target: 'hedge_jumper', count: 1, gold: 240, xp: 80,
    named: { kind: 'mote', lvl: 4, name: 'Hedge-jumper', map: 'forest', at: [52, 27] }, why: 'A mote that has learned the west road. It has been at the Whitlocks\' hens.' },
  { rank: 'E', verb: 'cull', text: 'Cull five Chaos Motes before dark', type: 'kill', target: 'mote', count: 5, gold: 200, xp: 60, by: 20,
    why: 'The lamplighters will not go as far as the west gate until the road is quiet.' },
  { rank: 'E', verb: 'uproot', text: 'Uproot three Thornlings and take no draught', type: 'kill', target: 'thorn', count: 3, gold: 260, xp: 80, dry: true,
    why: 'The Bureau is trialling an unsupplied patrol. It wants to know if it can be done.' },
  { rank: 'E', verb: 'carry', text: 'Three Iron Ore for Garrick', type: 'deliver', target: 'iron_ore', count: 3, gold: 200, xp: 40, to: 'garrick',
    why: 'A hunter has paid Garrick for a blade, but the forge is out of iron.', thanks: "There's enough iron here for a blade and a good start on the next one." },
  { rank: 'E', verb: 'track', text: 'Put down Greyback', type: 'named', target: 'greyback', count: 1, gold: 300, xp: 110,
    named: { kind: 'hound', lvl: 5, name: 'Greyback', map: 'forest', at: [33, 21] }, why: 'An old hound that leads the others to the camp at night.' },

  { rank: 'D', verb: 'drive', text: 'Drive off six Rift Hounds before dark', type: 'kill', target: 'hound', count: 6, gold: 400, xp: 140, by: 20,
    why: 'The charcoal-burners want to light their stacks tonight.' },
  { rank: 'D', verb: 'hunt', text: 'Put down the Lamplighter', type: 'named', target: 'lamplighter', count: 1, gold: 460, xp: 170,
    named: { kind: 'wisp', lvl: 7, name: 'The Lamplighter', map: 'forest', at: [51, 9] }, why: 'A wisp that leads travellers off the knoll path.' },
  { rank: 'D', verb: 'clear', text: 'Clear the E-Rank Gate and take no draught', type: 'gate_clear', target: 'gate_e', count: 1, gold: 420, xp: 150, dry: true,
    why: 'A wager between two wardens. The Bureau has agreed to settle it.' },

  { rank: 'C', verb: 'scatter', text: 'Scatter eight Rift Wisps before dark', type: 'kill', target: 'wisp', count: 8, gold: 640, xp: 240, by: 20,
    why: 'The Deepwood road has had no wagon through it in a month.' },
  { rank: 'C', verb: 'clear', text: 'Clear the D-Rank Gate', type: 'gate_clear', target: 'gate_d', count: 1, gold: 560, xp: 200,
    why: 'The chamber wardens are a clearance behind their quota.' },
  { rank: 'C', verb: 'hunt', text: 'Put down the Bellwether', type: 'named', target: 'bellwether', count: 1, gold: 700, xp: 260,
    named: { kind: 'hound', lvl: 9, name: 'The Bellwether', map: 'forest', at: [18, 15] }, why: 'Where it goes, the pack goes.' },
];

export const CONTRACT_TEXT = {
  upset: 'An upset: a notice from the column above yours, cleared.',
  failedDark: 'Contract lost: it was to be done before dark.',
  paidLate: 'A hunt you finished and did not claim was paid at the board this morning.',
  tooLate: 'Too late today',
  failedDry: 'Contract lost: it was to be done without a draught.',
  named: (name) => `${name} is somewhere in the Whisperwood.`,
  delivered: (g) => `Delivered. +${g}g`,
};
export const UPSET_POWER = 6;

// Requests and contracts that are not errands (HOOK_PLAN.md §6, step 3). The words. A request's voiced offer and
// thanks stay in data/story.js and are played whole; what is here is text only, and placeholders for Drew.
//
// The four rules a task must pass: a person and a reason; a verb that is not "bring N" (an errand may stand only
// if it ends in a conversation, a choice or a secret); a change you can see; a cost or a choice.
//
// How a description is written (story/README.md, "Rules for descriptions"; `npm run check:text`): say straight what
// is wrong and for whom, in words the player already has, with nothing left to be guessed. A notice's `why` is one
// sentence of 16 words or fewer. No figure of speech and no joke: those go in what people say (`thanks`).

// ---- The three requests
export const ERRAND_TEXT = {
  // Lio: she picks, you keep the dark off her
  moonAccept: [
    ['player', "Why don't we go together? You can pick the flowers while I keep watch."],
    ['lio', "You'd come with me? I think I could manage that."],
    ['lio', "I'll wait at the west gate from six till ten each evening."],
  ],
  moonDecline: [['lio', "I understand. I don't fancy going into those woods at night either."]],
  moonGo: [
    ['lio', "I brought a lantern. Then I went back for a spare. Just in case."],
    ['lio', "The moonpetals grow just south of the ruined house, up the steps west of camp."],
    ['lio', "Stay close, will you? I know I brought two lanterns, but I'd rather we shared the light."],
    ['system', 'From 7 PM, take Lio to both flower beds. Defeat the monsters while she picks.'],
  ],
  moonKneel: ["They're open! Keep the monsters back while I pick one.", "I'll get this one. Watch my back!"],
  moonPicked: (n) => (n >= 2 ? "That's both of them. Can we go home now? Quickly?" : "Got one! Let's try the other patch by the ruins."),
  moonTooEarly: "They're still closed. They'll open at seven.",
  moonLeft: 'Lio went home. Meet her at the west gate again from 6 PM to 10 PM.',
  moonReunited: [['narrator', 'Lio is safe at the gate, both Moonpetals still tucked in her bag.']],
  moonHome: [['narrator', 'She does not let go of the lantern until she is under the first street lamp.']],

  // Garrick: you dug it, you work it
  oreAccept: [['garrick', "Good. Try the veins up on Burners' Knoll. Look for the steps north of the road."]],
  oreDecline: [['garrick', "All right. I'll make what I've got last a bit longer."]],
  oreBellows: [
    ['garrick', "Got a minute? Since you brought the ore, you might as well help me work it."],
    ['garrick', "I'll take the hammer. You work the bellows when the iron turns the right colour."],
    ['garrick', "Get the timing wrong and we'll be making nails instead of a blade."],
    ['system', 'Work the bellows when the moving marker is inside the highlighted band.'],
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
    ['tobin', "Leave me a seat. I'll come at six, but I have to go by nine."],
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
//           Its `why` says what kind of foe it is, by the name the game shows, and the harm it does.
//   by      to be done before this hour, the day it is taken.     dry   lost if you consume any item.
//   where   a route to the target, shown both before and after accepting.
const gateRoute = 'Enter the Gate Chamber north-east of the plaza. Defeat every foe beyond the arch.';
export const CONTRACTS = [
  { rank: 'F', verb: 'carry', text: 'Bring Maddy 2 fish', type: 'deliver', target: '#fish', count: 2, gold: 90, xp: 25, to: 'maddy',
    where: 'Fish from the dock south-west of the plaza. Any two uncooked fish count.',
    why: "Maddy needs two more fish for Hearth-day supper at the inn.", thanks: "Both fish and not a scale on my floor! Come by for supper one evening. I'll save you a plate." },
  { rank: 'F', verb: 'haul', text: 'Bring Hollis 6 Timber', type: 'deliver', target: 'wood', count: 6, gold: 70, xp: 20, to: 'hollis',
    where: 'Chop Old Stumps near your homestead or buy Timber at Vane Forge west of the plaza.',
    why: "Hollis's handcart has a broken shaft, and he needs timber to mend it.", thanks: "That's enough for a new shaft and a spare. I'll be able to haul twice as much and complain just as loudly." },
  { rank: 'F', verb: 'lay', text: 'Bring Garrick 4 Fieldstone', type: 'deliver', target: 'stone', count: 4, gold: 60, xp: 20, to: 'garrick',
    where: 'Mine Rocks south of your cottage or buy Fieldstone at Vane Forge west of the plaza.',
    why: 'Garrick needs to rebuild the forge hearth before it cracks.', thanks: "You picked out the flat ones. That'll save me an afternoon with a chisel." },
  { rank: 'F', verb: 'gather', text: 'Bring Lio 3 Mendleaf', type: 'deliver', target: 'herb', count: 3, gold: 80, xp: 25, to: 'lio',
    where: 'Pick Mendleaf in the Whisperwood or buy it at Fen Apothecary south-west of the plaza.',
    why: 'Lio has run out of Mendleaf for her medicines.', thanks: "Oh, thank goodness. I was down to my last handful. Now I can finish the batch." },
  { rank: 'F', verb: 'grow', text: 'Bring Tobin 2 Turnips', type: 'deliver', target: 'turnip', count: 2, gold: 150, xp: 25, to: 'tobin',
    where: 'Use stored Turnips or harvest ripe ones from your Garden Beds. New seeds take 3 days.',
    why: 'Tobin promised his friends a stew, then ate his own turnips.', thanks: "There's my stew sorted. I'd better get these in the pot before I eat them raw again." },

  { rank: 'E', verb: 'hunt', text: 'Defeat the Hedge-jumper', type: 'named', target: 'hedge_jumper', count: 1, gold: 240, xp: 80,
    where: 'Take the west road into the Whisperwood. Look just south of the path before the bridge.',
    named: { kind: 'mote', lvl: 4, name: 'Hedge-jumper', map: 'forest', at: [52, 27] }, why: "A Chaos Mote that keeps killing the Whitlocks' hens." },
  { rank: 'E', verb: 'cull', text: 'Defeat 5 Chaos Motes', type: 'kill', target: 'mote', count: 5, gold: 200, xp: 60, by: 20,
    where: 'Follow the west road into the Whisperwood. Hunt near the entrance and north of the fishing pond.',
    why: "The lamplighters won't light the west road until the motes are gone." },
  { rank: 'E', verb: 'uproot', text: 'Defeat 3 Thornlings', type: 'kill', target: 'thorn', count: 3, gold: 260, xp: 80, dry: true,
    where: 'Search the Whisperwood near the Merrow house and south of the fishing pond.',
    why: 'The Bureau wants to know if a patrol can manage without supplies.' },
  { rank: 'E', verb: 'carry', text: 'Bring Garrick 3 Iron Ore', type: 'deliver', target: 'iron_ore', count: 3, gold: 200, xp: 40, to: 'garrick',
    where: "Climb the stairs in the north-east Whisperwood. Mine the Ore Veins on Burners' Knoll.",
    why: 'A hunter has paid Garrick for a blade, but the forge is out of iron.', thanks: "There's enough iron here for a blade and a good start on the next one." },
  { rank: 'E', verb: 'track', text: 'Defeat Greyback', type: 'named', target: 'greyback', count: 1, gold: 300, xp: 110,
    where: 'Cross the Whisperwood bridge from town, then follow the west bank north.',
    named: { kind: 'hound', lvl: 5, name: 'Greyback', map: 'forest', at: [33, 21] }, why: 'An old Rift Hound that leads its pack on raids against the charcoal camp.' },

  { rank: 'D', verb: 'drive', text: 'Defeat 6 Rift Hounds', type: 'kill', target: 'hound', count: 6, gold: 400, xp: 140, by: 20,
    where: "Hunt on Burners' Knoll and west of the Whisperwood bridge. Leave the wood and return for more.",
    why: 'The charcoal-burners need the hounds gone before they can work tonight.' },
  { rank: 'D', verb: 'hunt', text: 'Defeat the Lamplighter', type: 'named', target: 'lamplighter', count: 1, gold: 460, xp: 170,
    where: "In the Whisperwood, turn north before the bridge. Climb the stairs towards Burners' Knoll.",
    named: { kind: 'wisp', lvl: 7, name: 'The Lamplighter', map: 'forest', at: [51, 9] }, why: 'A Rift Wisp that lures travellers off the path and gets them lost.' },
  { rank: 'D', verb: 'clear', text: 'Clear the E-Rank Gate', type: 'gate_clear', target: 'gate_e', count: 1, gold: 420, xp: 150, dry: true,
    where: gateRoute,
    why: 'Two Bureau officers have bet on whether this can be done.' },

  { rank: 'C', verb: 'scatter', text: 'Defeat 8 Rift Wisps', type: 'kill', target: 'wisp', count: 8, gold: 640, xp: 240, by: 20,
    where: 'Hunt in the D-Rank Gate or south-west Deepwood. Wisps return when you re-enter the wood.',
    why: 'No wagon has got through the Deepwood road in a month.' },
  { rank: 'C', verb: 'clear', text: 'Clear the D-Rank Gate', type: 'gate_clear', target: 'gate_d', count: 1, gold: 560, xp: 200,
    where: gateRoute,
    why: 'The Bureau is behind on clearing this gate and wants help.' },
  { rank: 'C', verb: 'hunt', text: 'Defeat the Bellwether', type: 'named', target: 'bellwether', count: 1, gold: 700, xp: 260,
    where: 'Cross the Whisperwood bridge and follow the north-west path towards the Crimson Hollow.',
    named: { kind: 'hound', lvl: 9, name: 'The Bellwether', map: 'forest', at: [18, 15] }, why: 'A Rift Hound that the rest of the pack follows everywhere.' },
];

const deadline = (h) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
export const CONTRACT_TEXT = {
  // Today's notices are copied into the save. Read new directions for existing contracts without changing their terms.
  notice: (b) => CONTRACTS.find((c) => c.type === b.type && c.target === b.target && c.count === b.count && c.to === b.to) || b,
  upset: 'An upset: a notice from the column above yours, cleared.',
  timed: (h) => `Finish before ${deadline(h)}`,
  failedDark: (h) => `Contract lost. You missed the ${deadline(h)} deadline.`,
  paidLate: 'The board paid you this morning for a contract you finished yesterday.',
  tooLate: 'Past the deadline',
  failedDry: 'Contract lost. You used food, drink or medicine before finishing.',
  dry: 'No food, drink or medicine until you finish',
  claim: 'Claim your pay at the Bounty Board north-west of the plaza fountain.',
  board: 'Accept, finish today, then claim here. Deliveries go to the person named.',
  delivered: (g) => `Delivered. +${g}g`,
};
export const UPSET_POWER = 6;

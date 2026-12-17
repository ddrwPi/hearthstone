// The team (WORLD_PLAN.md §7, "Who can join you", "The team", "How they get stronger"; step 4f). Who can fight
// beside you, how, and what they say about it. Every number, move and line here is mine and a placeholder for Drew.
//
// A fighter walks with you like any friend (systems/outings.js, data/outings.js COMPANY) and, unlike them, comes
// into gates, rifts and the Deepwood with you and fights (systems/team.js).
//
// - `joins(save)`: from when she can be asked to fight. Jessamy at 3 hearts; Rhea once you have closed the
//   Deepwood's wild rift side by side (flag rhea_rift).
// - `hp`, `atk`: what she has, as a share of yours (Footing: she follows your level). Times her Steadiness.
// - `reach`: how far her weapon carries. `speed`: how fast she closes. `swing`: seconds between blows.
// - `moves`: her three, the first from the day she joins, the second at 5 hearts, the third at 7.
//   `every`: seconds before she can use it again.
// - `grey`: Grey-marked, so she needs the shared meal after a day's fighting (Steadiness).
export const TEAM = {
  jessamy: {
    role: 'Halberd', rank: 'D', grey: true, hp: 0.75, atk: 0.42, reach: 2.0, speed: 3.4, swing: 1.15, holds: true,
    joins: (s) => (s.bonds?.jessamy?.pts || 0) >= 300,
    moves: [
      { id: 'hold', name: 'Hold the Line', hearts: 0, every: 11, desc: 'Plants the halberd and calls the foes near you onto her for a few seconds.' },
      { id: 'sweep', name: 'Halberd Sweep', hearts: 5, every: 8, desc: 'A wide swing that strikes everything round her.' },
      { id: 'brace', name: 'Brace', hearts: 7, every: 16, desc: 'Takes half harm for a while, and stands between you and what is coming.' },
    ],
    breakthrough: 'She stops waiting to be told.',
  },
  rhea: {
    role: 'Lance', rank: 'C', grey: true, hp: 0.6, atk: 0.55, reach: 2.3, speed: 4.4, swing: 0.95,
    joins: (s) => !!s.flags?.rhea_rift,
    moves: [
      { id: 'lunge', name: 'Long Lunge', hearts: 0, every: 6, desc: 'Closes four paces in a blink and drives the lance through.' },
      { id: 'pin', name: 'Pin', hearts: 5, every: 10, desc: 'Pins a foe where it stands for a moment.' },
      { id: 'mark', name: "Hunter's Mark", hearts: 7, every: 14, desc: 'Marks the strongest foe; it takes more from both of you.' },
    ],
    breakthrough: 'Fighting beside someone, not in front of them.',
  },
};

// Orders: what she does in a fight. Given by talking to her while she is with you.
export const ORDERS = {
  close: { label: 'Stay close', range: 5, leash: 4, desc: 'Fights what comes near you, and stays near you.' },
  back: { label: 'Hold back', range: 2.6, leash: 2.5, desc: 'Keeps behind you and only fights what reaches you.' },
  all: { label: 'Go all in', range: 10, leash: 12, desc: 'Goes after anything she can see.' },
};

// Steadiness (§7): embers out of five, each something she has. Home and work are true of her or not; friends come
// with her hearts; a seat at your table, from a supper she came to in the last week.
export const STEADY = { home: { jessamy: true, rhea: false }, work: { jessamy: true, rhea: true }, friendHearts: [4, 7], tableDays: 7 };
// What Steadiness does: her power is POWER[0] with no embers, up to POWER[1] with five. Tired: times TIRED.
export const POWER = [0.6, 1.0], TIRED = 0.75;
// Rest: a fall puts her out of the fighting till the day after tomorrow.
export const REST_DAYS = 2;

// What she says. `join`: the first time she can fight beside you (a toast and a line). `order`: taking an order.
// `fall`: going down. `grumble`: the next time you talk, after a fall. `tired`: asked out, the day after a fight
// with no supper. `move`: shouted as she uses a move, by move id. `meal`: at your table after a day's fighting.
export const TEAM_LINES = {
  jessamy: {
    join: "Regulation four-twelve: a warden may accompany a registered Ascendant beyond the arch. I looked it up. I'm coming.",
    order: { close: 'At your shoulder.', back: 'Behind you. Understood.', all: 'Permission to be thorough? Thank you.' },
    fall: "I'm down. That's... noted. Carry on.",
    grumble: "I was carried home by a carter. A carter. There's no form for how that felt.",
    tired: "I'm fit for duty. I'm not fit for duty. Agathe says I didn't eat. Tomorrow.",
    move: { hold: 'To me! Eyes on me!', sweep: 'Clear!', brace: 'Behind me. Now.' },
    meal: "Mealtime is eighteen hundred. I am exactly on time. That is not eagerness.",
  },
  rhea: {
    join: "Fine. You keep up. I'll say that once. Half of every bounty, and you count it.",
    order: { close: "Close. Fine. Don't trip on me.", back: "Hold back? ...All right. All right.", all: 'Finally.' },
    fall: 'Took too much. Again. Go on, I\'ll mend.',
    grumble: "Write it down: I took too much. I'll read it next time. I won't listen, but I'll read it.",
    tired: "Not today. I'm... thin. Like I've been wrung. I'll eat. Ask me tomorrow.",
    move: { lunge: 'Mine!', pin: 'Hold still.', mark: 'That one. Both of us.' },
    meal: "It's about the food. It's only about the food. Pass the bread.",
  },
};

// The roll (§7, "The roll of Ascendants"): the stele in the plaza as a list. Fixed letters, because crystals do
// not move; yours does. `when` gates a name by the story (`flag`, or the chapter); names that are reveal words
// before their chapter stay off. `kind`: companion, rival or visitor.
export const ROLL = [
  { id: 'sable', name: 'Sable', rank: 'A', kind: 'rival', when: { met: 'sable' } },
  { id: 'calloway', name: 'Ysra Calloway', rank: 'A', kind: 'rival', when: { ch: 2 } },
  { id: 'rhea', name: 'Rhea Voss', rank: 'C', kind: 'companion', when: { flag: 'rhea_met' } }, // on the roll once you have met her at the rift
  { id: 'tamsin', name: 'Tamsin Garrow', rank: 'C', kind: 'rival', placeholder: true },
  { id: 'bren', name: 'Bren Otley', rank: 'C', kind: 'rival', placeholder: true },
  { id: 'hale', name: 'Brannock Hale', rank: 'D', kind: 'rival' },
  { id: 'jessamy', name: 'Jessamy Thorpe', rank: 'D', kind: 'companion' },
  { id: 'percy', name: 'Percy Lyle', rank: 'D', kind: 'visitor', when: { flag: 'coach_arrived' } },
  { id: 'corwen', name: 'Corwen Asher', rank: 'D', kind: 'rival', placeholder: true },
  { id: 'lio', name: 'Lio', rank: 'E', kind: 'rival' },
  { id: 'nim', name: 'Nim Fairlie', rank: 'E', kind: 'rival', placeholder: true },
  { id: 'abe', name: 'Abe Whitlock', rank: 'F', kind: 'rival' },
  { id: 'hollis', name: 'Hollis Brand', rank: 'F', kind: 'rival' },
];
// Rivals who run the gates themselves: some mornings one of them has cleared a gate before you (the Gate Board says
// so). `gates` are gate ids they take on.
export const RIVAL_RUNS = { tamsin: 0.18, bren: 0.12, corwen: 0.1, rhea: 0.15 };

// Meeting Rhea (story/love_interests.md, Arc I): at the Deepwood's wild rift, both after it. She would have fed it
// and collected; you close it. Placeholders for Drew.
export const RHEA_MEET = {
  first: [
    ['rhea', "Stop. Downwind, and quiet. That tear's mine."],
    ['rhea', "Three days I've tracked what comes out of it. The Bureau pays by the head. Leave it open a week and it's a living."],
    ['rhea', "You're the one with the funny Mark. ...Fine. Stand there. Don't touch anything."],
  ],
  again: [['rhea', "Still here. Still mine. Go and pick berries."]],
  rises: "That's the big one. Fine. Left side's yours.",
  closed: [
    ['rhea', "You closed it."],
    ['rhea', "You closed it. That was a season's pay coming out of there, and you shut the door on it."],
    ['rhea', "...No bounty for closing. Nobody pays for closing. I'd have fed it and collected."],
    ['rhea', "You kept up, though. Nobody keeps up."],
    ['rhea', "I lodge at the inn. Mornings I'm out here. If you want someone at your side who hits hard and counts the money, ask."],
  ],
};

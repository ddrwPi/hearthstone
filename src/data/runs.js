// A run at a rift or a gate (HOOK_PLAN.md §3.4, §5.2 and §8; step 4): the Crimson Rift's islands, embers, the
// grade a clearance earns, what you carried in, and what a fall teaches. Every line is text and a placeholder.

// ---- The Crimson Rift's islands. Each is sealed from the next while anything on it lives: a foe belongs to the
// island whose band its spawn point is in (`from` < z <= `to`), and `z` is where the veil hangs.
export const RIFT_ISLANDS = [
  { name: 'The first island', from: 29.6, to: 99, z: 29.6 },
  { name: 'The second island', from: 22.6, to: 29.6, z: 22.6 },
  { name: 'The third island', from: 16.9, to: 22.6, z: 16.9 },
];
// Packs and veils use the same spawn bands, even where the islands almost touch.
export const islandPacks = (foes) => RIFT_ISLANDS.map(({ from, to }) => foes.filter((e) => e.home.y > from && e.home.y <= to));
export const RIFT_TEXT = {
  held: 'The rift holds. Something on this island still lives.',
  cleared: (name) => `${name} is quiet. The veil thins.`,
};

// ---- Embers: one for each friend, once a fight, when the Hearth answers. `kind` by person; anyone else takes
// the next of the three in turn.
export const EMBER_KINDS = {
  guard: { name: 'Guard', desc: 'Harm halved for six seconds.', color: '#8ab8ff' },
  wind: { name: 'Second wind', desc: 'A third of your HP and RP back.', color: '#9ae09a' },
  burst: { name: 'Burst', desc: 'Hearthfire strikes everything near you.', color: '#ffb050' },
};
export const EMBER_OF = { mira: 'guard', hollis: 'guard', jessamy: 'guard', tobin: 'wind', lio: 'wind', maddy: 'wind', nell: 'wind', garrick: 'burst', sable: 'burst', rhea: 'burst', wren: 'burst' };
export const EMBER_MAX = 5;
export const EMBER_TEXT = {
  lit: (n, touch) => `The Hearth answers. ${n} ${n > 1 ? 'embers' : 'ember'}: ${touch ? 'tap one' : 'press H'} to call a friend's.`,
  used: (who, kind) => `${who}'s ember: ${kind}.`,
  none: 'No ember answers. The Hearth knows only the friends you have made.',
};

// ---- Grades: a clearance starts at 100 and loses for every blow taken, every draught and every ember called,
// and for time over par. Sable marks it.
export const GRADES = [['S', 92], ['A', 80], ['B', 66], ['C', 50], ['D', 34], ['E', 18], ['F', 0]];
export const GRADE_COST = { hit: 7, draught: 5, ember: 3, perTenSecondsOver: 1, maxTime: 20 };
export const PAR = { rift: 240, gate: 75 }; // seconds: the Crimson Rift; a gate, for each of its rooms and its guardian
export const GRADE_LINES = {
  S: 'Nothing to mark. I looked.', A: 'Clean. You wasted one step. I counted.', B: 'You were hit when you did not need to be. Otherwise, yes.',
  C: 'It is closed. That is the whole of what I can say for it.', D: 'You won by having more blood than it had patience.',
  E: 'I have seen that done worse. Once.', F: 'You are alive. Do not confuse that with a clearance.',
};
export const GRADE_TEXT = {
  mark: (g) => `Sable's mark on the clearance: ${g}.`,
  best: (g) => `Best mark ${g}`,
};

// ---- What you carried in: read out at the rift's edge, so the town's half of the fight is on screen.
export const PREP_TEXT = {
  head: 'Before you step through, the Hearth takes stock.',
  fed: ['A meal eaten today', 'No meal eaten today'], rested: ['A night under your own roof', 'No night under a roof'],
  edge: ['An edge on your blade', 'A blade nobody has looked at'], tonics: (n) => (n ? `${n} ${n > 1 ? 'draughts' : 'draught'} carried` : 'No draughts carried'),
  embers: (n) => (n ? `${n} ${n > 1 ? 'friends' : 'friend'} to answer` : 'No friend to answer'),
};

// ---- A fall: an afternoon lost, and one thing learned about what beat you (said once each, in order).
export const TELLS = {
  warden: ["When its arm goes back wide, that is the sweep. Step in behind it, not away.", "The rings on the ground are where it comes down. Move once. People die moving twice.", "Stay close. The Warden calls its motes when you give it room.", "Past half, it is faster, not stronger. Count its beats again."],
  mote: ["It crouches before it hops. Be somewhere else when it lands."],
  hound: ["It shows you its side before it lunges. Dodge across it, not back."],
  thorn: ["It cannot shoot and turn. Come at it from where it is not looking."],
  wisp: ["It only fires while it is still. Make it move."],
  cragback: ["Step out of the ring. Go back in just after the stomp."],
};
export const FALL_TEXT = {
  tellFrom: (line) => `And somebody left word for you. I wrote it down: "${line}"`,
  system: 'Host incapacitated. An afternoon lost. HP partially restored. The Hearth kept you alive.',
  help: (pct) => `The Hearth holds a little more here: harm −${pct}%.`,
};
export const HELP_STEP = 0.1, HELP_MAX = 0.4; // with the Hearth's help on: harm taken less by this for each fall in the same place

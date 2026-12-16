// Callings: the Keepers' ways, which only the Hearthmark can learn (HERO_PLAN.md §2–3). You wear one at a time.
// A Calling ranks 1–10 by doing its kind of thing; Arts come at ranks 1, 3, 5 and 8, passives at 2, 4, 6 and 9,
// and the signature (spent from a full Kindle) is there from the start and comes into its full form at 10.
// Every Art upgrades twice, and each upgrade is a fork between two; one point per rank pays for them.
// Only Ember is playable today. The others are listed so the panel can say there is more to learn.

export const CALLINGS = {
  ember: {
    name: 'Ember', title: 'the Watch', keeper: 'Dame Elswyth Hollis', day: 'Ember',
    color: '#ff8a2a', glow: 0xff8a2a, pal: { core: 0xfff4cc, mid: 0xff8a2a, edge: 0xd4201a },
    weapon: 'Sword', // and a small shield, once the garb is drawn (HERO_PLAN.md §5)
    desc: 'The way of the watch-fire: hold a line and set what comes at it burning. Your house keeps the Ember seal, so this one was yours before you knew it had a name.',
    grows: 'Grows when you land blows, above all finishers, when you dodge close, and when foes fall to you.',
    // Ranks 4 and 8 are lessons. Ember's teacher is your own hearth: the fire has to be big enough to learn from.
    gates: { 4: { home: 1, text: 'Mend the house to a cottage: the fire has to be big enough to learn from.' }, 8: { home: 2, text: 'Raise the house to a Timber House: a bigger hearth, a longer watch.' } },
    arts: { rift_slash: 1, ember_bolt: 3, watch_fire: 5, ember_riposte: 8 },
    passives: [
      { rank: 2, id: 'kindled_edge', name: 'Kindled Edge', desc: 'The third blow of your combo sets a foe alight.' },
      { rank: 4, id: 'unbroken', name: 'Unbroken', desc: 'Each blow you land without being hit adds 2% damage, up to 10%. A hit you take ends it.' },
      { rank: 6, id: 'banked_coals', name: 'Banked Coals', desc: 'Each foe that falls to you gives back 5 RP.' },
      { rank: 9, id: 'ember_heart', name: 'Ember Heart', desc: 'Kindle fills a quarter faster and drains more slowly.' },
    ],
    signature: {
      id: 'beacon', name: 'Beacon',
      desc: 'Spend a full Kindle: fire goes up around you, throwing back and burning every foe near you, and a ring of it burns where you stood.',
      mastered: 'Mastered at rank 10: wider and hotter, it heals you by 15%, and you keep a little of the Kindle.',
    },
  },
  root: { name: 'Root', title: "the Herb-wife's", keeper: 'Mother Bryony', teacher: 'lio', color: '#7ac060', locked: 'Lio knows something of this. Not yet.' },
  gale: { name: 'Gale', title: "the Weather-reader's", keeper: 'Aldwin Skylark', teacher: 'sable', color: '#cfe6ee', locked: 'Sable moves like someone who learned this. Not yet.' },
  sun: { name: 'Sun', title: 'the Dawn', keeper: 'Solenne of Sunsford', teacher: 'garrick', color: '#f0c050', locked: 'Garrick has stood near it. Not yet.' },
  moon: { name: 'Moon', title: "the Lamplighter's", keeper: 'Ilse the Lamplighter', teacher: 'tobin', color: '#a8c4f0', locked: 'Tobin keeps a lantern for someone. Not yet.' },
  star: { name: 'Star', title: '', keeper: 'Seren', color: '#d8c8ff', locked: 'Nobody knows this one.' },
  hearth: { name: 'Hearth', title: 'the Host', keeper: 'Aurel', teacher: 'mira', color: '#ffc24a', locked: 'The Mark’s own way. Far off yet.' },
};
export const PLAYABLE = ['ember'];

// Two forks per Art. Each option: id, name, what it does. Tier 2 needs a choice made at tier 1.
export const FORKS = {
  rift_slash: [
    [{ id: 'long_cut', name: 'Long Cut', desc: 'The dash runs 40% further.' },
     { id: 'searing_path', name: 'Searing Path', desc: 'The ground you cross burns for 2 seconds.' }],
    [{ id: 'double_back', name: 'Double Back', desc: 'Once, within a second of landing, dash again for nothing.' },
     { id: 'rending', name: 'Rending', desc: '+45% damage, and it finds the weak place more often.' }],
  ],
  ember_bolt: [
    [{ id: 'split', name: 'Split', desc: 'Three smaller bolts in a fan, each at 55%.' },
     { id: 'brand', name: 'Brand', desc: 'Where it bursts, the ground burns for 2.5 seconds.' }],
    [{ id: 'quick_hand', name: 'Quick Hand', desc: 'Half the wait between bolts, and 6 RP instead of 8.' },
     { id: 'heavy_coal', name: 'Heavy Coal', desc: 'A bigger, slower bolt: +60% damage, and it throws foes back.' }],
  ],
  watch_fire: [
    [{ id: 'wide_fire', name: 'Wide Fire', desc: 'The fire spreads 40% wider.' },
     { id: 'long_watch', name: 'Long Watch', desc: 'It burns for 8 seconds instead of 5.' }],
    [{ id: 'warm_hearth', name: 'Warm Hearth', desc: 'Standing in it heals you 2% a second.' },
     { id: 'flare', name: 'Flare', desc: 'It goes up hard as you plant it: a heavy blow to every foe inside.' }],
  ],
  ember_riposte: [
    [{ id: 'long_guard', name: 'Long Guard', desc: 'You hold the guard for a second instead of six tenths.' },
     { id: 'quick_guard', name: 'Quick Guard', desc: 'Half the wait, and 9 RP instead of 14.' }],
    [{ id: 'wide_answer', name: 'Wide Answer', desc: 'The answer cuts all the way round you.' },
     { id: 'full_kindle', name: 'Full Kindle', desc: 'An answered blow fills your Kindle.' }],
  ],
};

// XP for each rank: rank r needs rankXp(r) to reach r + 1. Ten ranks take a long while on purpose.
export const rankXp = (r) => Math.floor(40 * Math.pow(r, 1.5));
export const MAX_RANK = 10;

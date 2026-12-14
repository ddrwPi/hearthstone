// Chapter 1 — "Ashes and Hearth". Scenes are arrays of [speaker, text] or {choice}/{fx} objects.
export const INTRO = [
  'Ten years ago, the sky over Aurelith cracked like glass.',
  'From the wound poured Chaos — and with it, the Rifts.',
  'Monsters walked the roads. But so did something else: power.',
  'Men and women Awakened with Marks of impossible strength. The Bureau of Ascendancy measured them, and ranked them — S down to F.',
  'Rank became everything. Station. Wealth. Worth.',
  'You Awakened three days ago. Your Mark matches nothing in any registry.',
  'The Bureau has sent you to Emberhollow, a frontier village at the edge of the Whisperwood, for assessment.',
];

export const SCENES = {
  assessment: [
    ['mira', 'Welcome to the Emberhollow branch of the Bureau of Ascendancy. You must be {name}, the transfer from the capital.'],
    ['mira', 'Standard procedure: place your hand on the Assay Crystal. It reads the strength of your Mark and assigns your rank.'],
    ['narrator', 'The crystal glows... flickers... then dims to a dull, ashen grey.'],
    { fx: 'flash' },
    ['mira', 'Rank... F.'],
    ['mira', 'I\'m sorry. The crystal is never wrong. Officially.'],
    ['mira', 'F-rank Awakened are granted a homestead and a modest stipend. Yours is east of the plaza. It\'s, um. Rustic.'],
    ['player', '(The lowest rank there is.)'],
    { fx: 'sfx:system' },
    ['system', '...Host confirmed. HEARTHMARK awakening.'],
    ['system', 'The Assay measures what you are. The Hearth measures what you build.'],
    ['system', 'Bond with others. Raise your home. Endure. Your power will follow.'],
    ['mira', '...{name}? Are you alright? You went pale.'],
    ['mira', 'Get some rest. And — welcome to Emberhollow.'],
  ],
  tremor_brief: [
    ['mira', 'You\'ve met everyone? Good. Emberhollow is small. People here look out for each other.'],
    { fx: 'shake' },
    ['narrator', 'The ground shudders. Somewhere to the west, birds burst from the trees.'],
    ['mira', 'Another tremor... the third this week. Something is stirring in the Whisperwood.'],
    ['mira', 'Protocol says I report it and wait for a C-rank team from the capital. That takes weeks.'],
    ['mira', 'I can\'t order an F-rank into the woods. But if someone happened to take a walk, and thin out the Chaos Motes near the road...'],
    ['player', 'I\'ll go.'],
    ['mira', 'I didn\'t hear that. Take these. And come back in one piece.'],
  ],
  sable_meet: [
    ['narrator', 'A wound in the air, ringed with violet fire. The Crimson Rift.'],
    ['sable', 'Stop there.'],
    ['sable', 'F-rank. I can smell it on you. Turn around.'],
    { choice: [
      { label: 'I\'m closing this rift.', then: [['sable', 'Rifts don\'t close. They\'re fed, or they\'re starved. You\'d be food.'], ['player', 'Then I\'ll be very hard to chew.'], ['sable', '...Hm. Fine. Die interestingly.']] },
      { label: 'Who are you?', then: [['sable', 'Sable. A-rank. Here on the Council\'s business, which is none of yours.'], ['sable', 'Go in if you must. I won\'t drag your body out.']] },
    ] },
    ['system', 'Rift detected. The Hearth stirs. Something inside remembers you.'],
  ],
  warden_defeated: [
    ['narrator', 'The Warden collapses. The rift\'s heart pulses once — and the light turns gold.'],
    ['system', 'Hearthmark resonance: ANCHOR. The rift remembers home... and lets go.'],
    { fx: 'flash' },
    ['narrator', 'With a sound like a held breath released, the Crimson Rift seals itself.'],
    ['sable', '...That\'s not possible.'],
    ['sable', 'Rifts don\'t close. I\'ve watched S-ranks pour everything into one and only make it angrier.'],
    ['sable', 'What ARE you, F-rank?'],
    ['player', 'Tired, mostly.'],
    ['sable', 'Report to your assessor. Tell her the rift is gone. And don\'t tell anyone how.'],
  ],
  rank_up: [
    ['mira', '{name}! The tremors stopped an hour ago. The whole forest went quiet. Was that—'],
    ['player', 'The rift is closed.'],
    ['mira', 'Closed? Rifts don\'t — ...Put your hand on the crystal. Now. Please.'],
    { fx: 'flash' },
    ['narrator', 'The Assay Crystal flares, and settles on a pale, stubborn blue.'],
    ['mira', 'Rank E. It moved. Crystals don\'t MOVE, {name}.'],
    ['mira', 'I\'m filing this. Carefully. Very, very carefully.'],
    ['system', 'Rank increased: E. Hearth Resonance deepened.'],
    ['narrator', 'Far away, in the capital of Aurelith, a crystal in the Council chamber flickers for the first time in ten years.'],
    ['system', 'CHAPTER 1 — ASHES AND HEARTH — COMPLETE. The world is yours to live in. Chapter 2 awaits.'],
  ],
  faces_done: [
    ['system', 'Three new bonds formed. The Hearth grows warmer.'],
    ['system', 'Tip: Talk to people daily and give gifts they love. Bonds raise your Hearth Resonance — and your power.'],
  ],
  home_done: [
    ['system', 'The homestead stands again. The Hearth has a place to burn.'],
    ['system', 'Your house unlocks facilities: Workbench, Kitchen, Garden beds and more. Use the Home Board to build.'],
  ],
  moon_offer: [
    ['lio', 'Um, {name}? Could I ask a favour? I need two Moonpetals for a remedy.'],
    ['lio', 'They bloom in the Whisperwood, but only at night. I\'m... not great in the dark.'],
  ],
  moon_done: [['lio', 'Moonpetals! Both of them! You\'re wonderful. Here — tonics, fresh from the still.']],
  ore_offer: [
    ['garrick', 'Rift-season means hunters need blades. I\'m short on ore. Five Iron Ore, from the rocks in the Whisperwood.'],
    ['garrick', 'Bring \'em and I\'ll pay fair. Fairer than the Bureau.'],
  ],
  ore_done: [['garrick', 'Good ore. Heavy. You picked the right veins. Here\'s your coin. And a vest I had lying about.']],
  turnip_offer: [
    ['tobin', 'You\'ve a garden now, eh? Grow me three turnips. Nothing tastes like home-grown.'],
    ['tobin', 'Buy seeds from my shop, plant \'em in a garden bed, water each morning. Three days. Easy.'],
  ],
  turnip_done: [['tobin', 'Now THAT is a turnip. Here — honey, eggs and flour. Make yourself a honey cake. Mira loves \'em, by the by.']],
};

// Quest definitions. Objective types: talk, have, build, kill, reach, flag, harvest.
export const QUESTS = {
  q_register: {
    title: 'A Mark Without a Name', kind: 'main', desc: 'Report to the Bureau of Ascendancy on the north terrace of Emberhollow for assessment.',
    objectives: [{ type: 'talk', target: 'mira', scene: 'assessment', text: 'Speak with the assessor at the Bureau' }],
    rewards: { power: 5 }, next: ['q_home', 'q_faces'],
  },
  q_home: {
    title: 'Hearth and Home', kind: 'main', desc: 'Your homestead lies east of the plaza. Gather Timber (stumps, logs) and Fieldstone (rocks), then use the Home Board to repair the house.',
    objectives: [
      { type: 'have', target: 'wood', count: 10, text: 'Gather Timber' },
      { type: 'have', target: 'stone', count: 5, text: 'Gather Fieldstone' },
      { type: 'build', target: 'house', text: 'Repair the house at the Home Board' },
    ],
    rewards: { xp: 80, gold: 100, power: 10 }, endScene: 'home_done',
  },
  q_faces: {
    title: 'Faces of Emberhollow', kind: 'main', desc: 'Introduce yourself to the villagers: Garrick the smith, Lio the herbalist and Old Tobin the provisioner.',
    objectives: [
      { type: 'talk', target: 'garrick', text: 'Meet Garrick at the forge (west)' },
      { type: 'talk', target: 'lio', text: 'Meet Lio at the apothecary (south-west)' },
      { type: 'talk', target: 'tobin', text: 'Meet Tobin at the provisions store (east)' },
    ],
    turnIn: { npc: 'mira', scene: 'tremor_brief' }, endScene: 'faces_done',
    rewards: { gold: 200, xp: 40, items: { potion: 2 }, power: 10 }, next: ['q_tremor'],
  },
  q_tremor: {
    title: 'Whispers in the Wood', kind: 'main', desc: 'Something stirs in the Whisperwood, west of town. Thin out the Chaos Motes near the road.',
    objectives: [{ type: 'kill', target: 'mote', count: 6, text: 'Defeat Chaos Motes in the Whisperwood' }],
    rewards: { xp: 150, gold: 150, items: { potion: 2 } }, next: ['q_rift'],
  },
  q_rift: {
    title: 'The Crimson Rift', kind: 'main', desc: 'The Motes all flee toward the forest\'s heart. Find the source of the tremors — and end it.',
    objectives: [
      { type: 'reach', target: 'rift_gate', scene: 'sable_meet', text: 'Find the source deep in the Whisperwood (north-west)' },
      { type: 'flag', target: 'warden_defeated', text: 'Defeat what guards the rift' },
    ],
    turnIn: { npc: 'mira', scene: 'rank_up' },
    rewards: { xp: 400, gold: 600, power: 30, rank: 'E', flag: 'ch1_done' },
  },
  // Side quests (offered by NPCs once `requires` is met)
  sq_moon: {
    title: 'Moonlight Remedy', kind: 'side', giver: 'lio', requires: 'q_faces', offerScene: 'moon_offer', desc: 'Lio needs 2 Moonpetals. They bloom in the Whisperwood at night.',
    objectives: [{ type: 'have', target: 'moonpetal', count: 2, text: 'Collect Moonpetals', consume: true }],
    turnIn: { npc: 'lio', scene: 'moon_done' }, rewards: { items: { ether: 2 }, gold: 150, bond: { lio: 80 } },
  },
  sq_ore: {
    title: 'Ore for the Forge', kind: 'side', giver: 'garrick', requires: 'q_tremor', offerScene: 'ore_offer', desc: 'Garrick wants 5 Iron Ore from the ore rocks in the Whisperwood.',
    objectives: [{ type: 'have', target: 'iron_ore', count: 5, text: 'Mine Iron Ore', consume: true }],
    turnIn: { npc: 'garrick', scene: 'ore_done' }, rewards: { gold: 400, items: { leather_vest: 1 }, bond: { garrick: 80 } },
  },
  sq_turnip: {
    title: 'Seeds of Hope', kind: 'side', giver: 'tobin', requires: 'q_home', offerScene: 'turnip_offer', desc: 'Grow and harvest 3 turnips in your garden beds, then bring them to Tobin.',
    objectives: [{ type: 'have', target: 'turnip', count: 3, text: 'Harvest turnips', consume: true }],
    turnIn: { npc: 'tobin', scene: 'turnip_done' }, rewards: { gold: 300, items: { honey: 1, egg: 1, flour: 1 }, bond: { tobin: 80 } },
  },
};

// Daily bounties on the Bureau board.
export const BOUNTIES = [
  { text: 'Cull 5 Chaos Motes', type: 'kill', target: 'mote', count: 5, gold: 180, xp: 60 },
  { text: 'Drive off 3 Rift Hounds', type: 'kill', target: 'hound', count: 3, gold: 260, xp: 90 },
  { text: 'Uproot 3 Thornlings', type: 'kill', target: 'thorn', count: 3, gold: 220, xp: 80 },
  { text: 'Deliver 8 Timber', type: 'deliver', target: 'wood', count: 8, gold: 140, xp: 30 },
  { text: 'Deliver 3 Iron Ore', type: 'deliver', target: 'iron_ore', count: 3, gold: 200, xp: 40 },
  { text: 'Deliver 4 Mendleaf', type: 'deliver', target: 'herb', count: 4, gold: 120, xp: 30 },
  { text: 'Deliver 2 fish of any kind', type: 'deliver', target: '#fish', count: 2, gold: 110, xp: 30 },
];

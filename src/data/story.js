// Chapter 1 — "Ashes and Hearth". Scenes are arrays of [speaker, text] or {choice}/{fx} objects.
// Chapter 2's scenes after its opening are in data/ch2.js and are part of SCENES.
import { SCENES2 } from './ch2.js';
import { FAVOURS, FAVOUR_SCENES } from './favours.js'; // step 4e: favours from people (WORLD_PLAN.md §6)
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
  // ---- The Ember Knight's Name (story/side_stories.md; WORLD_PLAN.md step 3). Every line is a placeholder for Drew.
  knight_rubbing: [
    ['narrator', 'The founding records are a stack of ledgers tied with tape gone brown. Between two pages of the first one, folded small, is a rubbing of a plaque in soft pencil.'],
    ['narrator', 'Half the letters have worn through the paper: D·ME ·L···TH H·LL··, WHO K·PT THE ·IRE.'],
    ['narrator', 'Under it, a clerk has written: "Copied from the knight\'s stone before the luck-touching ruins it entirely. Her road runs west into the old wood, to her Stand."'],
  ],
  knight_song: [
    ['hollis', "You went all the way out to her Stand? On your own? Under those trees?"],
    ['hollis', "...Elswyth. Elswyth. Huh. It sits in the mouth like it's been there before."],
    ['hollis', "Here. That's the verse Calder hasn't got. My grandmother used to sing it doing the washing:"],
    ['hollis', "♪ Her brother kept the fire, and his son, and his son, / and every son was named for her, till no one knew for whom. ♪"],
    ['hollis', "I always thought that was a sad bit about the washing."],
    ['hollis', "If it's her road, there'll be her things. Old garrison things come up out of the gates now and then. Rusty. Mira's appraiser looks at them."],
  ],
  knight_garrick: (sv) => [
    ['garrick', "Put it down. Gently. It's older than both of us added together."],
    ['narrator', 'He turns the sabre to the window. Two marks on the tang: a hammer over an anvil, and a shield with a flame on it.'],
    ['garrick', "Hammer and anvil's this forge. My forge. Before it was mine, before it was anybody's I know. And the shield's whoever owned it."],
    ['garrick', sv?.land?.areas?.deepwood?.remnant ? "Same shield as the one cut into the wall at that Stand, you said. And on a dog's collar. Well." : "Same shield as the one cut into the wall at that Stand, you said. Well."],
    ['garrick', "Leave it with me. And go and tell Hollis to stop rubbing that plaque. I'll need something to cut into."],
  ],
  knight_done: [
    ['narrator', 'Hollis walks you over to the knight\'s statue without a word. The plaque under her feet is new brass, still bright from Garrick\'s file.'],
    ['narrator', 'DAME ELSWYTH HOLLIS, WHO KEPT THE FIRE.'],
    ['hollis', "Hollis. Not Hollin's. Hers. Every first son, named for a knight, and nobody remembered which knight."],
    ['hollis', "My dad was named for her. And his dad. All of us carrying her about and not knowing it."],
    ['narrator', 'He wipes his face with the back of his hand.'],
    ['hollis', "It's the wind. Lovely day for it. Wind, I mean."],
    ['hollis', "Thank you. Folk keep saying you're good at finding things. You found my name."],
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

  // ---------------------------------------------------------------- Chapter 2 (CHAPTER2_PLAN.md). Text only.
  // The System is "still clinical, worried about temperatures" (story/mysteries.md). These three scenes say
  // nothing of who the Warden was or what the house keeps: that is the lantern's to tell, later in the chapter.
  ch2_open: [
    ['system', 'CHAPTER 2 — EMBERS IN THE WALL.'],
    ['system', 'Reading taken at dawn. Temperature across the settlement: falling. Rate: slow. Cause: not established.'],
    ['narrator', 'A note has been pushed under the door, in a hand that apologises as it goes. Mira wants to see you. "At once" is underlined twice.'],
  ],
  ch2_letter: [
    ['mira', "{name}. Good. Sit. No, don't sit, there's a ledger on it. Standing is fine. Standing is better."],
    ['mira', "A letter came up from the regional office in the night. By rider. They don't send riders. They send the coach, and they send it late."],
    ['narrator', 'She holds it out by one corner, the way you hold something you would like to have been addressed to somebody else.'],
    ['mira', "I filed your re-assessment. Rank E, one rift closed, cause under review. I thought that was careful. I thought nobody read those."],
    ['mira', "Somebody read it. The High Assessor is coming to audit this office. Corvina Lisle. In person. On the Gale-day coach."],
    ['mira', "She doesn't travel. She has people who travel. There is a form for requesting her, and I have never once seen it approved."],
    { choice: [
      { label: 'Is this my fault?', then: [['mira', "Yes. No. It's the crystal's fault, and you can't audit a crystal, so it's going to be me."], ['mira', "That came out wrong. I'd file it the same way again. I want that said before she gets here and I stop being able to say it."]] },
      { label: 'What does an audit mean?', then: [['mira', "She reads every ledger I have kept since I was posted here. Then she puts your hand on the crystal herself, and watches what it does."], ['mira', "And I'd file it the same way again. I want that said before she gets here and I stop being able to say it."]] },
    ] },
    ['mira', "One more thing. She audits the resettlement as well. Every homestead on my books, and yours is the only one anybody has done a thing with. She will want to see the house."],
    ['mira', "All of it. I signed that house over to you with four walls missing and a note that said \"habitable\". If there is anything else about it I ought to know, I would like to know by Gale-day."],
    ['mira', "Tobin knew old Bram better than anyone. Ask him. He'll talk for an hour, and some of it will be about the house."],
  ],
  // What Tobin says of the house depends on whether you have mended it: the ruin has no hatch to be stuck.
  ch2_hatch: (s) => {
    const mended = (s.home?.level || 0) >= 1;
    return [
      ['tobin', "An Assessor. A High one. Hmph. When I was a lad we'd the one clerk, and he was drunk, and the town ran lovely."],
      ['tobin', mended ? "What's to know about Bram's house? It leaked. You saw to that. The soil's good. The chimney draws from the north, so mind your eyes in a north wind."
        : "What's to know about Bram's house? It leaks. Still does, I see. The soil's good. The chimney draws from the north, when there's a fire to draw."],
      ['player', mended ? 'There is a hatch in the floor, by the west wall. It will not open.' : 'Is there anything under that floor?'],
      ['narrator', 'Tobin stops with a sack of seed halfway to the shelf.'],
      ['tobin', "The cellar. Aye. I'd forgot the cellar."],
      ['tobin', mended ? "It's not you, it's the floor. That frame went out of true the wet year, the year after he went. Boards swelled up tight as a drum. You could hitch an ox to that ring and not shift it."
        : "There's a hatch under them leaves, by the west wall. Not that you'll shift it. The frame went out of true the wet year, the year after he went, and the boards swelled up tight as a drum."],
      ['tobin', "Raise the house. A proper timber frame, square and true, and them boards will sit back where they belong. It'll lift with one hand."],
      ['tobin', "He kept things down there. Never said what. He'd go down of an evening and come up quiet, and I never asked."],
      ['tobin', "Forty years of chess, and I never asked. Go on with you. I've seed to shelve."],
    ];
  },
  ...SCENES2,
  ...FAVOUR_SCENES,
};

// The chapters after the first, and when each may open: once `after` is set and day `day` has come (the story
// clock, src/systems/chapters.js). `scene` plays on waking that morning; `start` are the quests it begins.
export const CHAPTERS = {
  2: { title: 'Embers in the Wall', after: 'ch1_done', day: 8, scene: 'ch2_open', start: ['q2_word'] },
};

// Quest definitions. Objective types: talk, have, build, kill, reach, flag, and home ({ level }: the house is at
// that level or above). `reach` takes a trigger's name, or `map:<id>` for standing in a map. A quest marked
// `seq` shows and counts its objectives one at a time, in order. A scene named here may be a list of lines or
// (save) => list. `opens: { ch, days?, weekday?, after?, gap? }` starts a quest by the story clock (chapters.js),
// and `wake` names a scene played on the morning it starts. An objective's `ready: (save) => bool` holds it back
// (not shown, not counted) until it passes. `trial_clear` with target '*' is any trial cleared.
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
  // ---- Chapter 2 (CHAPTER2_PLAN.md §4)
  q2_word: {
    title: 'Word from the Capital', kind: 'main', seq: true, desc: 'A note under your door: Mira wants to see you at the Bureau, at once. "At once" is underlined twice.',
    objectives: [
      { type: 'talk', target: 'mira', scene: 'ch2_letter', text: 'See Mira at the Bureau' },
      { type: 'talk', target: 'tobin', scene: 'ch2_hatch', text: "Ask Tobin about Bram's house" },
    ],
    rewards: { xp: 60 }, next: ['q2_kept'],
  },
  // Whenever you like: it waits on the house, not the calendar. The night is staged by systems/story2.js; telling
  // Tobin takes the lantern off you until the next morning (`ready` holds an objective back until its test passes).
  q2_kept: {
    title: 'What Bram Kept', kind: 'main', seq: true, opens: { ch: 2, after: 'q2_word' }, desc: 'Bram kept something under the floor of your house. The hatch is stuck until the house stands on a true frame.',
    objectives: [
      { type: 'home', level: 2, text: 'Raise the house to a Timber House (Home Board)' },
      { type: 'reach', target: 'map:cellar', text: 'Open the hatch by the west wall and go down' },
      { type: 'flag', target: 'bram_known', text: 'Take down the lantern in the cellar' },
      { type: 'talk', target: 'tobin', scene: 'ch2_tell', text: 'Take the lantern to Tobin' },
      { type: 'talk', target: 'tobin', scene: 'ch2_back', text: 'Find Tobin in the morning', ready: (s) => s.time.day > (s.ch2?.porch ?? Infinity) },
    ],
    rewards: { xp: 150, items: { bram_lantern: 1 }, flag: 'lantern_returned' },
  },
  // The first Gale-day after the chapter's first morning. The coach waits at the stop until you come to meet it.
  q2_coach: {
    title: 'The Gale-day Coach', kind: 'main', seq: true, opens: { ch: 2, days: 1, weekday: 'Gale' }, wake: 'coach_wake', desc: 'The High Assessor comes in on the Gale-day coach, by the east road past Tobin\'s.',
    objectives: [
      { type: 'flag', target: 'coach_arrived', text: "Meet the coach at the east road, past Tobin's" },
      { type: 'talk', target: 'mira', scene: 'ch2_audit', text: 'Go to the Bureau terrace for the audit' },
    ],
    rewards: { xp: 120, flag: 'reassayed' },
  },
  // One a day from the coach on (`gap` days after the quest named in `after` was finished).
  q2_lessons: {
    title: 'Lessons Have Begun', kind: 'main', seq: true, opens: { ch: 2, days: 5, after: 'q2_coach', gap: 1 }, wake: 'lessons_wake', desc: 'Commander Calloway has opened the Combat Academy, and wants to see you fight.',
    objectives: [
      { type: 'talk', target: 'calloway', scene: 'ch2_academy', text: 'See Commander Calloway in the Combat District' },
      { type: 'trial_clear', target: '*', text: 'Clear a trial in the ring while she watches' },
      { type: 'talk', target: 'calloway', scene: 'ch2_after_bout', text: 'Hear what the Commander thought' },
      { type: 'talk', target: 'garrick', scene: 'ch2_garrick_no', text: 'Ask Garrick what he told her' },
    ],
    rewards: { xp: 150, gold: 200 },
  },
  q2_price: {
    title: 'A Fair Price', kind: 'main', opens: { ch: 2, days: 6, after: 'q2_coach', gap: 2 }, wake: 'price_wake', desc: 'A Guildmaster has come to town with the Auction House licence, and he has asked after you by name.',
    objectives: [{ type: 'talk', target: 'gaunt', scene: 'ch2_offer', text: 'Call on the Guildmaster at the Auction House (Market District)' }],
    rewards: { xp: 80, flag: 'gaunt_offer' },
  },
  q2_cold: {
    title: 'Cold Spots', kind: 'main', seq: true, opens: { ch: 2, days: 7, after: 'q2_coach', gap: 3 }, wake: 'cold_wake', desc: 'Fires are going out across town by themselves, and there is frost in the plaza, out of season.',
    objectives: [
      { type: 'reach', target: 'coldspot', text: 'Stand in one of the cold spots in the plaza' },
      { type: 'flag', target: 'pit_seen', text: 'In the morning, see what has happened at the Festival Grounds' },
    ],
    rewards: { xp: 120 },
  },
  q2_grate: {
    title: 'An Empty Grate', kind: 'main', opens: { ch: 2, days: 10, after: 'q2_cold', gap: 3 }, wake: 'grate_wake', desc: "The ward on the Enchanter's Tower has cracked, and whoever lives there has come out.",
    objectives: [{ type: 'talk', target: 'thessaly', scene: 'ch2_grate', text: 'Speak to the woman from the tower, at the Artisan gate', ready: (s) => (s.inv || []).some((i) => i.id === 'bram_lantern') }],
    rewards: { xp: 300, power: 20, flag: 'ch2_done' },
  },
  // Side quests (offered by NPCs once `requires` is met)
  sq_knight: {
    title: "The Ember Knight's Name", kind: 'side', seq: true, desc: "The knight's plaque in the plaza is blank. Hollis wants to know whose name was on it, and why every first son in his family is called Hollis.",
    objectives: [
      { type: 'flag', target: 'knight_rubbing', text: 'Look for the plaque in the founding records at the Library' },
      { type: 'flag', target: 'knight_tree', text: "Follow the knight's road west into the Deepwood, to her Stand" },
      { type: 'talk', target: 'hollis', scene: 'knight_song', text: 'Tell Hollis the name the tree said' },
      { type: 'have', target: 'old_guard_sabre', count: 1, text: 'Find something of hers: have an old relic appraised' },
      { type: 'talk', target: 'garrick', scene: 'knight_garrick', text: 'Show the sabre to Garrick' },
      { type: 'talk', target: 'hollis', scene: 'knight_done', text: 'Garrick is recutting the plaque. Go and see it with Hollis tomorrow', ready: (s) => !!s.flags?.knight_cut_day && s.time.day > s.flags.knight_cut_day },
    ],
    rewards: { xp: 220, power: 30, flag: 'plaque_restored', bond: { hollis: 150 } },
  },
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
  ...FAVOURS, // kind 'favour', offered when their `offerIf` holds (data/favours.js)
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

// Chapter 1 — "Ashes and Hearth". Scenes are arrays of [speaker, text] or {choice}/{fx} objects.
// Chapter 2's scenes after its opening are in data/ch2.js and are part of SCENES.
import { SCENES2 } from './ch2.js';
import { FAVOURS, FAVOUR_SCENES } from './favours.js'; // step 4e: favours from people (WORLD_PLAN.md §6)
import { CH1 } from './ch1.js';
import { ERRAND_TEXT } from './errands.js'; // the requests' own words (HOOK_PLAN.md §6); text only // the new beats of Chapter 1 (HOOK_PLAN.md §4); text only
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
  // Chapter 1's new shape (HOOK_PLAN.md §4). The voiced scenes above and below stay as they were recorded, in
  // their own arrays (tools/build_vo_index.mjs reads those), and are played whole inside these, with text before
  // and after. The System's third line at the assay (assessment[11]) is left out there and said at the first fire.
  ch1_assay: (s) => [...CH1.assayBefore, ...SCENES.assessment.slice(0, 11), ...SCENES.assessment.slice(12), ...CH1.assayAfter(() => { if (s?.flags) s.flags.east_known = true; })],
  ch1_tremor: () => [...SCENES.tremor_brief, ...CH1.wrenMissing],
  ch1_hearing: () => [...CH1.hearingBefore, ...SCENES.rank_up.slice(1, 7), ...CH1.hearingMid, ...SCENES.rank_up.slice(7), ...CH1.hearingAfter],
  moon_go: ERRAND_TEXT.moonGo, ore_bring: () => [...SCENES.ore_done, ...ERRAND_TEXT.oreBellows], // the voiced thanks, then the bellows
  ch1_ruin: CH1.ruin, ch1_garrick: CH1.garrick, ch1_edge: CH1.edge, ch1_lio: CH1.lio, ch1_root_wake: CH1.rootWake, ch1_report: CH1.report,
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
    ['hollis', "Elswyth... I know that name. Where have I heard it before?"],
    ['hollis', "That's it! My grandmother used to sing about her while she did the washing. I remember the verse Calder's missing."],
    ['hollis', "♪ Her brother kept the fire, and his son, and his son, / and every son was named for her, till no one knew for whom. ♪"],
    ['hollis', "I always thought that was a sad bit about the washing."],
    ['hollis', "Old garrison weapons turn up in the gates sometimes. If you find an old relic, take it to the appraiser."],
  ],
  knight_garrick: (sv) => [
    ['garrick', "Put it down. Gently. It's older than both of us added together."],
    ['narrator', 'He turns the sabre to the window. Two marks on the tang: a hammer over an anvil, and a shield with a flame on it.'],
    ['garrick', "This forge was using that hammer and anvil mark long before my time. The shield belonged to the sabre's owner."],
    ['garrick', sv?.land?.areas?.deepwood?.remnant ? "You saw this shield on the wall at her Stand and on a dog's collar, too?" : "You said you saw this same shield carved into the wall at her Stand?"],
    ['garrick', "Leave it with me. Tell Hollis to stop rubbing that plaque before there's nothing left to engrave."],
  ],
  knight_done: [
    ['narrator', 'Hollis walks you over to the knight\'s statue without a word. The plaque under her feet is new brass, still bright from Garrick\'s file.'],
    ['narrator', 'DAME ELSWYTH HOLLIS, WHO KEPT THE FIRE.'],
    ['hollis', "Hollis. That's where my name comes from. Every eldest son in our family was named after her."],
    ['hollis', "My dad, his dad, all the way back. We kept her name and forgot who she was."],
    ['narrator', 'He wipes his face with the back of his hand.'],
    ['hollis', "It's just the wind getting in my eyes."],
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
    ['narrator', 'A note has been pushed under your door. Mira wants to see you at the Bureau.'],
    ['narrator', '"At once" is underlined twice.'],
  ],
  ch2_letter: (s) => [
    ['mira', "{name}, I'm glad you're here. Have a seat. Oh, let me move that ledger first."],
    ['mira', 'The regional office sent a rider with a letter last night. They never send riders.'],
    ['narrator', 'She holds it out by one corner.'],
    ['mira', 'I filed your re-assessment. Rank E, one rift closed, cause under review.'],
    ['mira', 'I chose those words carefully, even though I was sure no one ever read those reports.'],
    ['mira', s?.ch1?.riftDay != null && s.time.day - s.ch1.riftDay > 21 // long after the hearing, an answer could have come
      ? "It isn't an answer to my report. It never mentions my report. Somebody in the capital was already watching."
      : "This can't be an answer. Answers take weeks. Somebody in the capital knew before I wrote."],
    ['mira', 'Corvina Lisle is coming. The High Assessor herself, to audit this office.'],
    ['mira', 'Her wagon\'s a day or two behind the rider.'],
    { choice: [
      { label: 'Is this my fault?', then: [['mira', "Yes. No. It's the crystal's fault. You can't audit a crystal, so it's going to be me."], ['mira', "I'd file it the same way again. I want that said before she gets here."]] },
      { label: 'What does an audit mean?', then: [['mira', 'She reads every ledger I have kept here. Then she puts your hand on the crystal herself.'], ['mira', "I'd file it the same way again. I want that said before she gets here."]] },
    ] },
    ['mira', 'One more thing. She audits the resettlement too. Yours is the only house on its list this year.'],
    ['mira', 'She will want to see the house. I signed it over with four walls missing and a note saying "habitable".'],
    ['mira', 'If there is anything else about that house, I would like to know before she does.'],
    ['mira', 'Tobin knew old Bram better than anyone. Ask him about the house.'],
  ],
  // What Tobin says of the house depends on whether you have mended it: the ruin has no hatch to be stuck.
  ch2_hatch: (s) => {
    const mended = (s.home?.level || 0) >= 1, framed = (s.home?.level || 0) >= 2; // already a Timber House: the hatch is free and nobody has tried it
    return [
      ['tobin', 'A High Assessor. Hmph. When I was a lad we had one clerk, and he was drunk.'],
      ['tobin', 'The town ran just fine.'],
      ['tobin', mended ? "What do you want to know about Bram's house? The roof used to leak, but you've fixed that."
        : "What do you want to know about Bram's house? The roof leaked, and I see it still does."],
      ['player', framed ? 'There is a hatch in the floor, by the west wall. I never got it open.' : mended ? 'There is a hatch in the floor, by the west wall. It will not open.' : 'Is there anything under that floor?'],
      ['narrator', 'Tobin stops with a sack of seed halfway to the shelf.'],
      ['tobin', "Oh, the cellar! I'd forgotten all about it."],
      ...(framed ? [['tobin', 'The year after Bram left, we had so much rain the frame warped and jammed the hatch shut.'],
        ['tobin', "You've straightened the frame since then. Have you tried lifting the ring again?"]]
        : mended ? [['tobin', "The rain warped the frame the year after Bram left."],
        ['tobin', 'The boards swelled up so much an ox couldn\'t have pulled that hatch open.']]
        : [['tobin', "There's a hatch under those leaves by the west wall. You'll have a hard time opening it."],
          ['tobin', 'The year after Bram left, the rain warped the frame and the boards swelled up.']]),
      ['tobin', "Bram never told me what he kept down there. Some evenings he'd go down and come back up very quiet."],
      ['tobin', 'Forty years of chess, and I never asked.'],
      ['tobin', framed ? 'Go home and try that ring again. It will lift with one hand now.' : "Raise the house on a proper timber frame. Then that hatch will lift with one hand."],
    ];
  },
  ...SCENES2,
  ...FAVOUR_SCENES,
};

// Where the story stops for now: the closing flag of the last chapter that is built, and what the tracker and the
// journal say after it, so nobody waits for a morning that will not come. Move `after` on when Chapter 3 is built.
export const STORY_RESTS = { after: 'ch2_done', tracker: 'The story rests here until Chapter 3 is written', journal: 'The story rests here until Chapter 3 is written. The board, the gates, the land and the town carry on.' };

// The chapters after the first, and when each may open: the morning after `after` is set and `ready` holds
// (src/systems/chapters.js). `day`, if given, is an earliest day as well. `scene` plays on waking that morning; `start` are the quests it begins.
export const CHAPTERS = {
  // `ready` is the deed it waits for (HOOK_PLAN.md §11, choice D): a little done at your new rank. `waits` is the
  // tracker's line until then. A save from before this rule that is already past day 8 is let through.
  2: { title: 'Embers in the Wall', after: 'ch1_done', scene: 'ch2_open', start: ['q2_word'], waits: CH1.ch2Waits,
    ready: (s) => (s.rankbook?.tally?.col_E || 0) >= 1 || (s.gates?.clears?.gate_e || 0) >= 1 || (!s.ch1 && s.time.day >= 8) },
};

// Quest definitions. Objective types: talk, have, build, kill, reach, flag, and home ({ level }: the house is at
// that level or above). `reach` takes a trigger's name, or `map:<id>` for standing in a map. A quest marked
// `seq` shows and counts its objectives one at a time, in order. A scene named here may be a list of lines or
// (save) => list. `opens: { ch, days?, after?, gap? }` starts a quest by the story clock (chapters.js): the morning
// after the quests in `after` are done. `wake` names a scene played on the morning it starts. An objective's `ready: (save) => bool` holds it back
// (not shown, not counted) until it passes. `trial_clear` with target '*' is any trial cleared.
export const QUESTS = {
  // Chapter 1 (HOOK_PLAN.md §4 and §11). A beat unlocks by what you have done, never by the date: `opens` with
  // only `after` starts a quest the morning after those quests are done, and `tease` is the tracker's line for it
  // while it is a night away. No quest here is a count of things to kill or bring.
  q_register: {
    title: 'A Mark Without a Name', kind: 'main', desc: 'Report to the Bureau of Ascendancy on the north terrace of Emberhollow for assessment.',
    objectives: [{ type: 'talk', target: 'mira', scene: 'ch1_assay', text: 'Speak with the assessor at the Bureau' }],
    rewards: { power: 5 }, next: ['q_home', 'q_faces'],
  },
  q_home: {
    title: 'Hearth and Home', kind: 'main', seq: true, desc: 'Your homestead lies east of the plaza. Somebody is standing at its gate. Stack Timber (stumps, logs) and Fieldstone (rocks), and the neighbours will come to raise the roof the next morning.',
    objectives: [
      { type: 'talk', target: 'tobin', scene: 'ch1_ruin', text: 'See the homestead, east of the plaza' },
      { type: 'have', target: 'wood', count: 10, text: 'Stack Timber' },
      { type: 'have', target: 'stone', count: 5, text: 'Stack Fieldstone' },
      { type: 'build', target: 'house', text: 'Sleep, then raise the roof at the Home Board', ready: (s) => (s.home?.level || 0) >= 1 || (s.ch1?.stacked != null && s.time.day > s.ch1.stacked) },
    ],
    rewards: { xp: 80, gold: 40, power: 10 }, // gold from the story is kept small: the stipend, contracts and the garden carry income (HOOK_PLAN.md §7.5)
  },
  q_faces: {
    title: 'Faces of Emberhollow', kind: 'main',
    desc: 'The smith watched you fight at his door and has an opinion about it. The herbalist has an opinion about everybody.',
    objectives: [
      { type: 'talk', target: 'garrick', scene: 'ch1_garrick', text: 'See Garrick at the forge (west)' },
      { type: 'flag', target: 'garrick_test', text: "Garrick's post: three clean finishing blows", ready: (s) => !!s.flags.garrick_met },
      { type: 'talk', target: 'garrick', scene: 'ch1_edge', text: 'Take the sword back to Garrick', ready: (s) => !!s.flags.garrick_test },
      { type: 'talk', target: 'lio', scene: 'ch1_lio', text: 'See Lio at the apothecary (south-west)' },
    ],
    endScene: 'faces_done',
    rewards: { gold: 80, xp: 40, items: { potion: 2 }, power: 10 },
  },
  q_tremor: {
    title: 'Whispers in the Wood', kind: 'main', seq: true, opens: { ch: 1, after: ['q_home', 'q_faces'] }, wake: 'ch1_root_wake', tease: CH1.tease.q_tremor,
    desc: (s) => (s.quests?.active?.q_tremor?.done?.[0] ? 'Wren went into the Whisperwood at first light and has not come back. She marks her way with white cloth. Find her and walk her home before dark.' : 'Mira has sent for you, and it will not wait. Something is wrong at the edge of the wood.'),
    objectives: [
      { type: 'talk', target: 'mira', scene: 'ch1_tremor', text: 'Mira wants you at the Bureau' },
      { type: 'reach', target: 'wren_stake', text: 'Follow the white cloth into the Whisperwood (west)' },
      { type: 'flag', target: 'wren_found', text: 'Find Wren' },
      { type: 'flag', target: 'wren_home', text: 'Walk Wren back to the west gate' },
    ],
    endScene: 'ch1_report', next: ['q_rift'],
    rewards: { xp: 150, gold: 80, items: { potion: 2 } },
  },
  q_rift: {
    title: 'The Crimson Rift', kind: 'main',
    desc: 'The answer to Mira\'s report is weeks away. The source of the tremors is north-west, in the Whisperwood. Find it, and end it.',
    objectives: [
      { type: 'reach', target: 'rift_gate', scene: 'sable_meet', text: 'Find the source deep in the Whisperwood (north-west)' },
      { type: 'flag', target: 'warden_defeated', text: 'Defeat what guards the rift' },
    ],
    turnIn: { npc: 'mira', scene: 'ch1_hearing' },
    rewards: { xp: 400, gold: 300, power: 30, rank: 'E', flag: 'ch1_done' },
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
  // From here each beat opens the morning after the one before it is done (HOOK_PLAN.md §11, choice E): a night
  // between two beats, never a date. `tease` is the tracker's line while a beat is a night away.
  // The wagon waits at the stop until you come to meet it.
  q2_coach: {
    title: 'The High Assessor', kind: 'main', seq: true, opens: { ch: 2, after: 'q2_word' }, wake: 'coach_wake', tease: 'A wagon on the east road', desc: 'The High Assessor\'s wagon comes in this morning, by the east road past Tobin\'s.',
    objectives: [
      { type: 'flag', target: 'coach_arrived', text: "Meet the wagon at the east road, past Tobin's" },
      { type: 'talk', target: 'mira', scene: 'ch2_audit', text: 'Go to the Bureau terrace for the audit' },
    ],
    rewards: { xp: 120, flag: 'reassayed' },
  },
  q2_lessons: {
    title: 'Lessons Have Begun', kind: 'main', seq: true, opens: { ch: 2, after: 'q2_coach' }, wake: 'lessons_wake', tease: 'News from the Combat District', desc: 'Commander Calloway has opened the Combat Academy, and wants to see you fight.',
    objectives: [
      { type: 'talk', target: 'calloway', scene: 'ch2_academy', text: 'See Commander Calloway in the Combat District' },
      { type: 'trial_clear', target: '*', text: 'Clear a trial in the ring while she watches' },
      { type: 'talk', target: 'calloway', scene: 'ch2_after_bout', text: 'Hear what the Commander thought' },
      { type: 'talk', target: 'garrick', scene: 'ch2_garrick_no', text: 'Ask Garrick what he told her' },
    ],
    rewards: { xp: 150, gold: 200 },
  },
  q2_price: {
    title: 'A Fair Price', kind: 'main', opens: { ch: 2, after: 'q2_lessons' }, wake: 'price_wake', tease: 'A carriage on the east road', desc: 'A Guildmaster has come to town with the Auction House licence, and he has asked after you by name.',
    objectives: [{ type: 'talk', target: 'gaunt', scene: 'ch2_offer', text: 'Call on the Guildmaster at the Auction House (Market District)' }],
    rewards: { xp: 80, flag: 'gaunt_offer' },
  },
  q2_cold: {
    title: 'Cold Spots', kind: 'main', seq: true, opens: { ch: 2, after: 'q2_price' }, wake: 'cold_wake', tease: 'A cold night', desc: 'Fires are going out across town by themselves, and there is frost in the plaza, out of season.',
    objectives: [
      { type: 'reach', target: 'coldspot', text: 'Stand in one of the cold spots in the plaza' },
      { type: 'flag', target: 'pit_seen', text: 'Sleep. In the morning, walk down to the Festival Grounds' },
    ],
    rewards: { xp: 120 },
  },
  q2_grate: {
    title: 'An Empty Grate', kind: 'main', opens: { ch: 2, after: 'q2_cold' }, wake: 'grate_wake', tease: 'A crack in the night', desc: "The ward on the Enchanter's Tower has cracked, and whoever lives there has come out.",
    objectives: [{ type: 'talk', target: 'thessaly', scene: 'ch2_grate', text: 'Speak to the woman from the tower, at the Artisan gate', ready: (s) => !!s.flags?.lantern_returned && (s.inv || []).some((i) => i.id === 'bram_lantern') }],
    rewards: { xp: 300, power: 20, flag: 'ch2_done' }, next: ['sq_ward'],
  },
  // What Thessaly offered as Chapter 2 closed: her first lesson (systems/story2.js `talkOver`, systems/team.js).
  sq_ward: {
    title: "Thessaly's First Lesson", kind: 'side', desc: 'Thessaly says your fire can cover somebody else as well as you. Ask a friend to walk with you, then go and find her.',
    objectives: [{ type: 'flag', target: 'ward_wide', text: 'Bring a companion to Thessaly' }],
    rewards: { xp: 120 },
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
  // The three requests (HOOK_PLAN.md §6). Each keeps its voiced offer and thanks, and ends in something done with
  // its giver instead of a hand-over: `accept` and `decline` are the giver's own words (text; data/errands.js).
  sq_moon: {
    title: 'Moonlight Remedy', kind: 'side', seq: true, giver: 'lio', requires: 'q_faces', offerScene: 'moon_offer', accept: ERRAND_TEXT.moonAccept, decline: ERRAND_TEXT.moonDecline,
    desc: 'Lio needs two Moonpetals. They only open after dark, so she wants someone to guard her while she picks them in the Whisperwood.',
    objectives: [
      { type: 'talk', target: 'lio', scene: 'moon_go', text: 'Meet Lio at the west gate after six in the evening', ready: (s) => { const h = Math.floor(s.time.min / 60) % 24; return h >= 18 && h < 23; } },
      { type: 'beat', target: 'moon_pick', count: 2, text: 'Protect Lio while she picks Moonpetals in the south-west of the wood' },
      { type: 'beat', target: 'moon_home', text: 'Walk Lio back to the west gate' },
    ],
    endScene: 'moon_done', rewards: { items: { ether: 2 }, gold: 80, bond: { lio: 80 } },
  },
  sq_ore: {
    title: 'Ore for the Forge', kind: 'side', seq: true, giver: 'garrick', requires: 'q_tremor', offerScene: 'ore_offer', accept: ERRAND_TEXT.oreAccept, decline: ERRAND_TEXT.oreDecline,
    desc: 'Bring Garrick five pieces of Iron Ore from the Whisperwood, then help him work the bellows.',
    objectives: [
      { type: 'have', target: 'iron_ore', count: 5, text: 'Mine Iron Ore in the Whisperwood', consume: true },
      { type: 'talk', target: 'garrick', scene: 'ore_bring', text: 'Bring the ore to Garrick' },
      { type: 'beat', target: 'forge_worked', text: "Work the bellows at Garrick's forge" },
    ],
    rewards: { gold: 180, items: { leather_vest: 1 }, bond: { garrick: 80 } },
  },
  sq_turnip: {
    title: 'Seeds of Hope', kind: 'side', seq: true, giver: 'tobin', requires: 'q_home', offerScene: 'turnip_offer', accept: ERRAND_TEXT.turnipAccept, decline: ERRAND_TEXT.turnipDecline,
    desc: 'Grow three turnips in your own beds, cook a meal at your own hearth, and set a second place at supper. Tobin will find his own way to the table.',
    objectives: [
      { type: 'harvest', target: 'turnip', count: 3, text: 'Grow and harvest turnips' },
      { type: 'cook', target: '*', text: 'Cook a meal at your own hearth' },
      { type: 'beat', target: 'tobin_supper', text: 'Serve supper after six, with a portion for Tobin' },
    ],
    endScene: 'turnip_done', rewards: { gold: 120, items: { honey: 1, egg: 1, flour: 1 }, bond: { tobin: 80 } },
  },
  ...FAVOURS, // kind 'favour', offered when their `offerIf` holds (data/favours.js)
};

// Daily bounties on the Bureau board.
// The Bureau Bounty Board's notices are in data/errands.js (CONTRACTS).

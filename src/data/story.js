// Chapter 1 — "Ashes and Hearth". Scenes are arrays of [speaker, text] or {choice}/{fx} objects.
// Chapter 2's scenes after its opening are in data/ch2.js and are part of SCENES.
import { SCENES2 } from './ch2.js';
import { FAVOURS, FAVOUR_SCENES, relicHint } from './favours.js'; // step 4e: favours from people (WORLD_PLAN.md §6)
import { CH1, TEST_BLOWS } from './ch1.js';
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
    ['narrator', 'Mira slips you two patrol reports. Someone has circled the last sightings of Chaos Motes.'],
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
  moon_go: (s) => s?.quests?.active?.sq_moon?.done[1] ? ERRAND_TEXT.moonReunited : ERRAND_TEXT.moonGo,
  ore_bring: () => [...SCENES.ore_done, ...ERRAND_TEXT.oreBellows], // the voiced thanks, then the bellows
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
    ['player', "I heard a name at the Oldest Tree. Elswyth. Does that mean anything to you?"],
    ['hollis', "You went all the way out to her Stand? Under those trees?"],
    ['hollis', "Elswyth... I know that name. Where have I heard it before?"],
    ['hollis', "That's it! My grandmother used to sing about her while she did the washing. I remember the verse Calder's missing."],
    ['hollis', "♪ Her brother kept the fire, and his son, and his son, / and every son was named for her, till no one knew for whom. ♪"],
    ['hollis', "All these years I thought that line was about my dad."],
    ['hollis', "Old garrison weapons turn up in the gates sometimes. If you find a relic, have it appraised. A family crest would prove we've got the right name."],
  ],
  knight_garrick: (sv) => [
    ['garrick', "Put it down. Gently. It's older than both of us added together."],
    ['narrator', 'He turns the sabre to the window. Two marks on the tang: a hammer over an anvil, and a shield with a flame on it.'],
    ['garrick', "This forge was using that hammer and anvil mark long before my time. The shield belonged to the sabre's owner."],
    ['garrick', "I know that crest. It's carved into the wall at her Stand."],
    ...(sv?.land?.areas?.deepwood?.remnant ? [['player', "It was on the dog's collar, too."]] : []),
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
    ['mira', 'She\'ll want to see the house. I wrote "habitable" on the form when half the roof was missing.'],
    ['mira', 'If there is anything else about that house, I would like to know before she does.'],
    ['mira', 'Tobin knew old Bram better than anyone. Ask him about the house.'],
  ],
  // What Tobin says of the house depends on whether you have mended it: the ruin has no hatch to be stuck.
  ch2_hatch: (s) => {
    const mended = (s.home?.level || 0) >= 1, framed = (s.home?.level || 0) >= 2; // already a Timber House: the hatch is free and nobody has tried it
    return [
      ['player', "The High Assessor's coming. Mira wants to know if there's anything unusual about Bram's house."],
      ['tobin', 'A High Assessor. Hmph. When I was a lad we had one clerk, and he was drunk.'],
      ['tobin', 'The town ran just fine.'],
      ['tobin', mended ? "Unusual? Well, it used to rain indoors, but you've seen to that."
        : "Does it count that it rains indoors?"],
      ['player', framed ? 'What about the hatch by the west wall? What\'s down there?' : mended ? 'There\'s a hatch by the west wall. I can\'t get it open.' : 'Is there anything under that floor?'],
      ['narrator', 'Tobin stops with a sack of seed halfway to the shelf.'],
      ['tobin', "Oh, the cellar! I'd forgotten all about it."],
      ...(framed ? [['tobin', 'The year after Bram left, we had so much rain the frame warped and jammed the hatch shut.'],
        ['tobin', "That new timber frame of yours should've freed it."]]
        : mended ? [['tobin', "The rain warped the frame the year after Bram left."],
        ['tobin', 'The boards swelled up so much an ox couldn\'t have pulled that hatch open.']]
        : [['tobin', "There's a hatch under those leaves by the west wall. You'll have a hard time opening it."],
          ['tobin', 'The year after Bram left, the rain warped the frame and the boards swelled up.']]),
      ['tobin', "Bram never told me what he kept down there. Some evenings he'd go down and come back up very quiet."],
      ['tobin', 'Forty years of chess, and I never asked.'],
      ['tobin', framed ? 'Go home and lift the iron ring. Mind your footing on the ladder.' : "Raise the house on a proper timber frame. Then that hatch will lift with one hand."],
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
// until it passes. `hint(save)` overrides the next instruction (including during a wait); return null to use
// the objective text. `npc` adds directions for interactions other than talk. `trial_clear` with '*' is any trial.
// `desc` is what the journal says under the title: what to do, where and why, said straight, in one or two short
// sentences (22 words a sentence at most, 32 in all), in words the player already has. No figure of speech and
// nothing left to be guessed: character and jokes belong in the scenes. Rules: story/README.md, "Rules for descriptions";
// `npm run check:text` holds every `desc` here and every `why` on the board to the lengths.
function stored(s, id) {
  return s.home?.chest?.some((i) => i.id === id) && !s.inv?.some((i) => i.id === id);
}

function roofHint(s) {
  if (s.ch1?.stacked == null || s.time.day <= s.ch1.stacked) return 'Sleep on the bedroll inside your ruined cottage';
  const held = (id) => (s.inv || []).reduce((n, item) => n + (item.id === id ? item.n : 0), 0);
  const need = [[10 - held('wood'), 'Timber'], [5 - held('stone'), 'Fieldstone']].filter(([n]) => n > 0);
  return need.length ? `Bring ${need.map(([n, name]) => `${n} more ${name}`).join(' and ')} to your Home Board` : null;
}

export const QUESTS = {
  // Chapter 1 (HOOK_PLAN.md §4 and §11). A beat unlocks by what you have done, never by the date: `opens` with
  // only `after` starts a quest the morning after those quests are done, and `tease` is the tracker's line for it
  // while it is a night away. No quest here is a count of things to kill or bring.
  q_register: {
    title: 'A Mark Without a Name', kind: 'main', desc: 'Climb the stairs north of the plaza. Mira is outside the Bureau to assess your Mark.',
    objectives: [{ type: 'talk', target: 'mira', scene: 'ch1_assay', text: 'Talk to Mira about your Mark' }],
    rewards: { power: 5 }, next: ['q_home', 'q_faces'],
  },
  q_home: {
    title: 'Hearth and Home', kind: 'main', seq: true,
    desc: (s) => s.ch1?.stacked != null && s.time.day > s.ch1.stacked
      ? 'The neighbours are ready to help. Bring 10 Timber and 5 Fieldstone to the Home Board outside your cottage.'
      : 'Your cottage needs a roof. Gather 10 Timber and 5 Fieldstone, then sleep so the neighbours can help you build it.',
    objectives: [
      { type: 'talk', target: 'tobin', scene: 'ch1_ruin', text: 'Meet Tobin at the Homestead gate southeast of the fountain' },
      { type: 'have', target: 'wood', count: 10, text: 'Gather Timber from stumps south of your cottage' },
      { type: 'have', target: 'stone', count: 5, text: 'Gather Fieldstone from rocks south of your cottage' },
      { type: 'build', target: 'house', text: 'Build the Mended Cottage at the Home Board by your letterbox', hint: roofHint,
        ready: (s) => (s.home?.level || 0) >= 1 || (s.ch1?.stacked != null && s.time.day > s.ch1.stacked) },
    ],
    rewards: { xp: 80, gold: 40, power: 10 }, // gold from the story is kept small: the stipend, contracts and the garden carry income (HOOK_PLAN.md §7.5)
  },
  q_faces: {
    title: 'Faces of Emberhollow', kind: 'main',
    desc: 'Garrick wants to test your sword at the forge. Stop by the apothecary near the pond to meet Lio, the herbalist.',
    objectives: [
      { type: 'talk', target: 'garrick', scene: 'ch1_garrick', text: 'Introduce yourself to Garrick' },
      { type: 'flag', target: 'garrick_test', text: 'Land three combo finishers on the forge post', ready: (s) => !!s.flags.garrick_met,
        hint: (s) => `Attack three times in a row. Land the third hit on the post by the forge (${s.ch1?.blows || 0}/${TEST_BLOWS})` },
      { type: 'talk', target: 'garrick', scene: 'ch1_edge', text: 'Take your sword back to Garrick', ready: (s) => !!s.flags.garrick_test },
      { type: 'talk', target: 'lio', scene: 'ch1_lio', text: 'Introduce yourself to Lio' },
    ],
    endScene: 'faces_done',
    rewards: { gold: 80, xp: 40, items: { potion: 2 }, power: 10 },
  },
  q_tremor: {
    title: 'Whispers in the Wood', kind: 'main', seq: true, opens: { ch: 1, after: ['q_home', 'q_faces'] }, wake: 'ch1_root_wake', tease: CH1.tease.q_tremor,
    desc: (s) => {
      if (!s.quests?.active?.q_tremor?.done?.[0]) return 'Mira needs you at the Bureau right away. Something is wrong at the edge of the wood.';
      if (s.time?.min >= 20 * 60) return 'You can still bring Wren home tonight. Get back to town before you pass out at 2 AM.';
      return 'Wren went into the Whisperwood this morning. Bring her home before 8 PM for a bonus.';
    },
    objectives: [
      { type: 'talk', target: 'mira', scene: 'ch1_tremor', text: 'Ask Mira about the tremors' },
      { type: 'reach', target: 'wren_stake', text: 'Leave by the west gate and follow the white cloth toward the bridge' },
      { type: 'flag', target: 'wren_found', text: 'Cross the bridge west, then look south of the road for Wren by a log',
        hint: (s) => s.ch1?.wren === 'seen' ? 'Defeat the Chaos Motes around Wren' : null },
      { type: 'flag', target: 'wren_home', text: 'Walk Wren east across the bridge and back into town' },
    ],
    endScene: 'ch1_report', next: ['q_rift'],
    rewards: { xp: 150, gold: 80, items: { potion: 2 } },
  },
  q_rift: {
    title: 'The Crimson Rift', kind: 'main',
    desc: (s) => s.quests?.active?.q_rift?.done?.[1]
      ? "The rift is closed. For your hearing, Mira needs a complete petition, the Bureau's checklist for Rank E."
      : 'Leave town through the west gate. Cross the Whisperwood bridge and take the north fork to find the source of the tremors.',
    objectives: [
      { type: 'reach', target: 'rift_gate', scene: 'sable_meet', text: 'Find the Crimson Rift in the north-west of the Whisperwood' },
      { type: 'flag', target: 'warden_defeated', text: 'Defeat the Rift Warden',
        hint: (s) => s.map === 'rift' ? null : 'Enter the Crimson Rift and defeat the Rift Warden' },
    ],
    turnIn: { npc: 'mira', scene: 'ch1_hearing' },
    rewards: { xp: 400, gold: 300, power: 30, rank: 'E', flag: 'ch1_done' },
  },
  // ---- Chapter 2 (CHAPTER2_PLAN.md §4)
  q2_word: {
    title: 'Word from the Capital', kind: 'main', seq: true,
    desc: (s) => s.quests?.active?.q2_word?.done?.[0]
      ? "The High Assessor wants to inspect your home. Tobin may know what Bram left in the house."
      : 'Mira left an urgent note under your door. Find out what happened at the Bureau.',
    objectives: [
      { type: 'talk', target: 'mira', scene: 'ch2_letter', text: 'Ask Mira about her note' },
      { type: 'talk', target: 'tobin', scene: 'ch2_hatch', text: "Ask Tobin about Bram's house" },
    ],
    rewards: { xp: 60 }, next: ['q2_kept'],
  },
  // Whenever you like: it waits on the house, not the calendar. The night is staged by systems/story2.js; telling
  // Tobin takes the lantern off you until the next morning (`ready` holds an objective back until its test passes).
  q2_kept: {
    title: 'What Bram Kept', kind: 'main', seq: true, opens: { ch: 2, after: 'q2_word' },
    desc: (s) => {
      if (s.flags?.tobin_told) return "Tobin asked to keep Bram's Lantern overnight. Talk to him again the next day to get it back.";
      if (s.flags?.bram_known) return "Bram left a message for Tobin in the lantern. Take it to Tobin and tell him what you heard.";
      return 'Bram hid something in your cellar. The hatch on the ground floor opens once you upgrade to a Timber House.';
    },
    objectives: [
      { type: 'home', level: 2, text: 'Upgrade to a Timber House at your Home Board' },
      { type: 'reach', target: 'map:cellar', text: 'Go down the Cellar Hatch by the west wall of your home' },
      { type: 'flag', target: 'bram_known', text: "Lift the Old Lantern from the cellar's north wall" },
      { type: 'talk', target: 'tobin', scene: 'ch2_tell', text: 'Tell Tobin what you learned from the lantern',
        ready: (s) => !stored(s, 'bram_lantern'),
        hint: (s) => stored(s, 'bram_lantern') ? "Fetch Bram's Lantern from your Storage Chest at home" : null },
      { type: 'talk', target: 'tobin', scene: 'ch2_back', text: "Get Bram's Lantern back from Tobin",
        ready: (s) => s.time.day > (s.ch2?.porch ?? Infinity),
        hint: (s) => s.time.day === s.ch2?.porch ? 'Sleep, then ask Tobin for the lantern' : null },
    ],
    rewards: { xp: 150, items: { bram_lantern: 1 }, flag: 'lantern_returned' },
  },
  // From here each beat opens the morning after the one before it is done (HOOK_PLAN.md §11, choice E): a night
  // between two beats, never a date. `tease` is the tracker's line while a beat is a night away.
  // The wagon waits at the stop until you come to meet it.
  q2_coach: {
    title: 'The High Assessor', kind: 'main', seq: true, opens: { ch: 2, after: 'q2_word' }, wake: 'coach_wake', tease: 'A wagon on the east road',
    desc: "Meet the High Assessor on the east road past Tobin's Provisions. Then talk to Mira on the Bureau terrace for the audit.",
    objectives: [
      { type: 'flag', target: 'coach_arrived', text: "Walk east past Tobin's shop to the Wagon Stop" },
      { type: 'talk', target: 'mira', scene: 'ch2_audit', text: 'Talk to Mira about the audit' },
    ],
    rewards: { xp: 120, flag: 'reassayed' },
  },
  q2_lessons: {
    title: 'Lessons Have Begun', kind: 'main', seq: true, opens: { ch: 2, after: 'q2_coach' }, wake: 'lessons_wake', tease: 'News from the Combat District',
    desc: "Commander Calloway wants to see you fight. Follow the east road past Tobin's shop, then turn north into the Combat District.",
    objectives: [
      { type: 'talk', target: 'calloway', scene: 'ch2_academy', text: 'Meet Commander Calloway' },
      { type: 'trial_clear', target: '*', text: 'Strike the Trial Gong east of the Academy and win any trial' },
      { type: 'talk', target: 'calloway', scene: 'ch2_after_bout', text: 'Tell Calloway about your trial' },
      { type: 'talk', target: 'garrick', scene: 'ch2_garrick_no', text: "Ask Garrick about Calloway's teaching offer" },
    ],
    rewards: { xp: 150, gold: 200 },
  },
  q2_price: {
    title: 'A Fair Price', kind: 'main', opens: { ch: 2, after: 'q2_lessons' }, wake: 'price_wake', tease: 'A carriage on the east road',
    desc: 'Gaunt has an offer for you. He usually waits outside the Auction House from 9 AM to noon and 2 to 6 PM.',
    objectives: [{ type: 'talk', target: 'gaunt', scene: 'ch2_offer', text: 'Talk to Gaunt about his offer' }],
    rewards: { xp: 80, flag: 'gaunt_offer' },
  },
  q2_cold: {
    title: 'Cold Spots', kind: 'main', seq: true, opens: { ch: 2, after: 'q2_price' }, wake: 'cold_wake', tease: 'A cold night',
    desc: (s) => {
      if (!s.quests?.active?.q2_cold?.done?.[0]) return 'Fires are going out across town. Step onto a patch of frost near the plaza fountain to investigate.';
      if (!s.flags?.grounds_sank) return 'The frost has reached the plaza. Sleep until morning to see what happens next.';
      return 'A crash woke the town before dawn. Follow the road south from the plaza to the Leisure District gate by the Festival Grounds.';
    },
    objectives: [
      { type: 'reach', target: 'coldspot', text: 'Step onto the frost north-west of the plaza fountain' },
      { type: 'flag', target: 'pit_seen', text: 'Walk south from the plaza to the Leisure District gate',
        hint: (s) => s.flags?.grounds_sank ? null : 'Sleep, then follow the south road to the Leisure District gate' },
    ],
    rewards: { xp: 120 },
  },
  q2_grate: {
    title: 'An Empty Grate', kind: 'main', opens: { ch: 2, after: 'q2_cold' }, wake: 'grate_wake', tease: 'A crack in the night',
    desc: (s) => s.flags?.lantern_returned
      ? "Tobin has returned Bram's Lantern. Show it to Thessaly to learn what happened to the ward."
      : "Thessaly needs to see Bram's Lantern. Finish “What Bram Kept” first.",
    objectives: [{ type: 'talk', target: 'thessaly', scene: 'ch2_grate', text: "Show Bram's Lantern to Thessaly",
      ready: (s) => !!s.flags?.lantern_returned && (s.inv || []).some((i) => i.id === 'bram_lantern'),
      hint: (s) => {
        if (s.flags?.lantern_returned) return (s.inv || []).some((i) => i.id === 'bram_lantern') ? null : "Fetch Bram's Lantern from your Storage Chest at home";
        if (s.flags?.tobin_told) return s.time.day === s.ch2?.porch ? 'Sleep, then collect the lantern from Tobin' : "Get Bram's Lantern back from Tobin";
        if (stored(s, 'bram_lantern')) return "Fetch Bram's Lantern from your Storage Chest at home";
        if (s.flags?.bram_known) return "Talk to Tobin about Bram's Lantern first";
        return 'Finish "What Bram Kept" in your Journal first';
      } }],
    rewards: { xp: 300, power: 20, flag: 'ch2_done' }, next: ['sq_ward'],
  },
  // What Thessaly offered as Chapter 2 closed: her first lesson (systems/story2.js `talkOver`, systems/team.js).
  sq_ward: {
    title: "Thessaly's First Lesson", kind: 'side',
    desc: 'Thessaly can teach you to shield a friend. Ask a teammate or a friend with at least three hearts to walk with you, then visit her together.',
    objectives: [{ type: 'flag', target: 'ward_wide', npc: 'thessaly', text: 'Talk to Thessaly before your companion goes home',
      hint: (s) => {
        if (!s.company?.id || s.company.day !== s.time.day) return 'Choose "Walk out with me?" or "Come out with me?" in conversation';
        if (s.company.story) return 'Finish your escort first, then ask a friend to walk with you';
        return null;
      } }],
    rewards: { xp: 120 },
  },
  // Picked up on entering Millwater. The island can be reached along either bank.
  sq_mill: {
    title: 'The Stalled Mill', kind: 'side', seq: true, local: 'millwater',
    desc: 'A rift has stopped the mill in Millwater, south of the Whisperwood. Reach the island by the west bridge or the east ford.',
    objectives: [
      { type: 'rift_closed', target: 'millwater', text: "Defeat Grindstone at the rift on Millwater's south island" },
      { type: 'beat', target: 'mill_started', text: 'Inspect the Mill Wheel from the north bridge and pull the logs free' },
    ],
    rewards: { xp: 75, items: { flour: 1, wood: 2 } },
  },
  // Side quests (offered by NPCs once `requires` is met)
  sq_knight: {
    title: "The Ember Knight's Name", kind: 'side', seq: true,
    desc: (s) => {
      const done = s.quests?.active?.sq_knight?.done;
      if (done?.[3]) return "Garrick can use the crest on the Old Guard Sabre to restore the knight's name to the plaque.";
      if (done?.[2]) return "Hollis needs proof of the knight's name. Take a relic to the Appraisal Office through the Artisan District gate beside Vane Forge.";
      if (done?.[1]) return "The Oldest Tree remembers the knight's name. Hollis will want to hear it.";
      if (done?.[0]) return "The knight's road runs west through the Whisperwood into the Deepwood. Find the Oldest Tree near the ruins in the north-west.";
      return "Help Hollis identify the knight on the blank plaque. Start at the Arcane Library in the Gardens and Sanctuary, south-west of the plaza.";
    },
    objectives: [
      { type: 'flag', target: 'knight_rubbing', text: "Read the Founding Records on the Arcane Library's right-hand table",
        hint: (s) => s.town?.gardens ? null : 'Reopen the Gardens and Sanctuary at the gate south-west of the plaza' },
      { type: 'flag', target: 'knight_tree', text: 'Listen to the Oldest Tree in the north-west of the Deepwood',
        hint: (s) => s.rank === 'F' ? 'Earn Rank E to enter the Deepwood. See Menu → Rank' : null },
      { type: 'talk', target: 'hollis', scene: 'knight_song', text: 'Tell Hollis the name you heard at the tree' },
      { type: 'have', target: 'old_guard_sabre', count: 1, text: 'Have a relic appraised at the Appraisal Desk in the Artisan District',
        hint: (s) => s.home?.chest?.some((i) => i.id === 'old_guard_sabre') ? 'Fetch the Old Guard Sabre from your Storage Chest at home' : relicHint(s) },
      { type: 'talk', target: 'garrick', scene: 'knight_garrick', text: 'Give the Old Guard Sabre to Garrick',
        ready: (s) => !stored(s, 'old_guard_sabre'),
        hint: (s) => stored(s, 'old_guard_sabre') ? 'Fetch the Old Guard Sabre from your Storage Chest at home' : null },
      { type: 'talk', target: 'hollis', scene: 'knight_done', text: 'Talk to Hollis to see the new plaque',
        ready: (s) => !!s.flags?.knight_cut_day && s.time.day > s.flags.knight_cut_day,
        hint: (s) => s.time.day === s.flags?.knight_cut_day ? 'Sleep, then talk to Hollis about the new plaque' : null },
    ],
    rewards: { xp: 220, power: 30, flag: 'plaque_restored', bond: { hollis: 150 } },
  },
  // The three requests (HOOK_PLAN.md §6). Each keeps its voiced offer and thanks, and ends in something done with
  // its giver instead of a hand-over: `accept` and `decline` are the giver's own words (text; data/errands.js).
  sq_moon: {
    title: 'Moonlight Remedy', kind: 'side', seq: true, giver: 'lio', requires: 'q_faces', offerScene: 'moon_offer', accept: ERRAND_TEXT.moonAccept, decline: ERRAND_TEXT.moonDecline,
    desc: 'Lio needs two Moonpetals for a remedy. In the Whisperwood, climb the steps west of the camp to the ruined house.',
    objectives: [
      { type: 'talk', target: 'lio', scene: 'moon_go', text: "Meet Lio at Emberhollow's west gate from 6 PM to 10 PM", ready: (s) => { const h = Math.floor(s.time.min / 60) % 24; return h >= 18 && h < 22; },
        hint: (s) => {
          if (s.time.min >= 22 * 60) return "Meet Lio tomorrow at Emberhollow's west gate from 6 PM to 10 PM";
          if (s.quests?.active?.sq_moon?.done[1]) return 'Both flowers are safe. Talk to Lio at the west gate from 6 PM to 10 PM';
          return s.time.min >= 18 * 60 ? 'Talk to Lio before 10 PM' : null;
        } },
      { type: 'beat', target: 'moon_pick', count: 2, text: 'Guard Lio at both flower beds south of the ruined house from 7 PM',
        hint: (s) => {
          const picked = s.errands?.moonDone;
          if (picked?.length !== 1) return null;
          const side = picked[0] === 'moon_a' ? 'east' : 'west';
          return `Guard Lio at the ${side} flower bed south of the ruins from 7 PM`;
        } },
      { type: 'beat', target: 'moon_home', text: 'Walk Lio east out of the Whisperwood into Emberhollow' },
    ],
    endScene: 'moon_done', rewards: { items: { ether: 2 }, gold: 80, bond: { lio: 80 } },
  },
  sq_ore: {
    title: 'Ore for the Forge', kind: 'side', seq: true, giver: 'garrick', requires: 'q_tremor', offerScene: 'ore_offer', accept: ERRAND_TEXT.oreAccept, decline: ERRAND_TEXT.oreDecline,
    desc: 'Garrick needs five pieces of Iron Ore for his forge. Enter the Whisperwood from town and take the first path north up the steps.',
    objectives: [
      { type: 'have', target: 'iron_ore', count: 5, text: 'Mine Iron Ore on the north-east hill in the Whisperwood', consume: true },
      { type: 'talk', target: 'garrick', scene: 'ore_bring', text: 'Bring 5 Iron Ore to Garrick' },
      { type: 'beat', target: 'forge_worked', npc: 'garrick', text: 'Talk to Garrick again to work the bellows' },
    ],
    rewards: { gold: 180, items: { leather_vest: 1 }, bond: { garrick: 80 } },
  },
  sq_turnip: {
    title: 'Seeds of Hope', kind: 'side', seq: true, giver: 'tobin', requires: 'q_home', offerScene: 'turnip_offer', accept: ERRAND_TEXT.turnipAccept, decline: ERRAND_TEXT.turnipDecline,
    desc: 'Harvest three beds of turnips for Tobin, then cook at home and leave him a seat. Serve one portion of the same dish per person, including yourself.',
    objectives: [
      { type: 'harvest', target: 'turnip', count: 3, countLabel: 'harvested', text: 'Harvest turnips from your Garden Beds', hint: (s) => {
        if (!s.home?.built?.garden) return 'Build Garden Beds at the Home Board to grow turnips';
        const beds = s.home.beds?.filter((b) => b.crop === 'turnip') || [];
        if (beds.some((b) => b.days >= 3)) return null;
        if (beds.length) return 'Water your turnips daily for 3 days, then harvest them';
        if (s.inv?.some((i) => i.id === 'turnip_seed')) return 'Plant Turnip Seeds in your Garden Beds and water them daily';
        if (s.home.chest?.some((i) => i.id === 'turnip_seed')) return 'Fetch Turnip Seeds from your Storage Chest at home';
        if (s.ch2?.porch === s.time.day) return s.town?.gardens ? 'Buy Turnip Seeds at the Botanical Greenhouse in the Gardens' : "Buy Turnip Seeds tomorrow at Tobin's Provisions east of the plaza";
        return "Buy Turnip Seeds at Tobin's Provisions east of the plaza";
      } },
      { type: 'cook', target: '*', text: 'Cook any dish at the hearth inside your house',
        hint: (s) => s.home?.built?.kitchen ? null : 'Build a Hearth Kitchen at the Home Board to cook supper' },
      { type: 'beat', target: 'tobin_supper', text: 'Serve Tobin at your table indoors from 6 PM to 9 PM', hint: (s) => {
        const plan = s.home?.supper, guests = plan?.guests || [];
        const full = !guests.includes('tobin') && guests.length >= s.home?.level + 1;
        if (plan?.served || full || s.time.min >= 21 * 60) return 'Leave a seat for Tobin tomorrow and serve supper from 6 PM to 9 PM';
        if (s.time.min >= 18 * 60 && !guests.includes('tobin') && s.map?.startsWith('home_')) return 'Step outside, then go back in to seat Tobin before 9 PM';
        return null;
      } },
    ],
    endScene: 'turnip_done', rewards: { gold: 120, items: { honey: 1, egg: 1, flour: 1 }, bond: { tobin: 80 } },
  },
  ...FAVOURS, // kind 'favour', offered when their `offerIf` holds (data/favours.js)
};

// Daily bounties on the Bureau board.
// The Bureau Bounty Board's notices are in data/errands.js (CONTRACTS).

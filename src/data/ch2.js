// Chapter 2, "Embers in the Wall" (CHAPTER2_PLAN.md): the scenes after the opening, and the words of the places it
// adds. Text only, none of it voiced. No imports. Scenes are lists of lines, or (save) => list.
//
// Lines are written to the weight of the recorded Chapter 1 lines: one idea to a box, under sixteen words where it
// can be and never over twenty-two, plain words, and the last line of a scene says where to go next.
//
// What Chapter 2 may say (story/mysteries.md): Keepers; the Warden was Bram; the house keeps the Ember seal; the
// cat is Soot; Thessaly asked for you to be sent here. What it must not: who took the stone, the stone's name, the
// Hearthroll, the Cinderling, Isolde's or Edmund's names.

// How many days the town has been going cold: 0 before the first cold night (and after Chapter 3 ends it), then
// 1 on that day, 2 the next, and so on up to COLD_MAX, where it stays: the cold stops deepening and holds until
// the story ends it. Read by the maps (cold spots), the tavern and systems/story2.js.
export const COLD_MAX = 6;
export const coldLevel = (s) => (s?.ch2?.cold == null || s.flags?.ch3_done ? 0 : Math.min(COLD_MAX, s.time.day - s.ch2.cold + 1));

// The Ember-day drill at the Academy (systems/story2.js): the hours it runs, what it costs and what it gives.
export const DRILL = { from: 7, until: 12, minutes: 120, skills: ['endurance', 'athletics'], xp: 8, bond: 15 };

const season = (s) => ['Spring', 'Summer', 'Autumn', 'Winter'][Math.floor((s.time.day - 1) / 30) % 4]; // as time.js has it
const core = (s) => s.home?.core === 'hearth' ? 'hearth' : s.home?.core === 'blade' ? 'blade' : 'carried';

export const SCENES2 = {
  // ---------------------------------------------------------------- What Bram Kept (§6)
  cellar_open: [
    ['narrator', 'The boards have settled back in their frame. The hatch lifts with one hand.'],
    ['narrator', 'Cold air comes up, smelling of stone and old smoke. A ladder goes down into the dark.'],
  ],
  lantern_lift: [
    ['narrator', 'You lift the lantern off its hook. It is heavier than it looks, and cold.'],
    ['narrator', 'The handle warms in your palm. A flame catches on the wick.'],
    ['system', "Object identified: a Keeper's lantern. It holds a record."],
    ['system', 'Playing record.'],
  ],
  // Bram's last night, in pieces between the staged steps (systems/story2.js).
  night_1: [
    ['narrator', "Bram's house, on Highfire night, ten years ago. The roof is whole, and the fire is lit."],
    ['narrator', 'A chessboard lies open on the table. A young black cat sleeps on the arm of the chair.'],
  ],
  night_2: [['bram', "There. That should keep the fire going till morning."]],
  night_3: [
    ['narrator', 'He holds his hand over a piece for a long while. Then he moves a knight.'],
    ['bram', 'Your move, Tobin Reed. Take all week.'],
  ],
  night_4: [
    ['narrator', 'Midnight. The light in the window turns violet. The fire sinks, and there is no wind.'],
    ['narrator', 'Bram stands and looks at the window for a long time.'],
    ['bram', "...So that's how it is."],
  ],
  // He takes the game down with him: it is found in the cellar, in its box, ten years on (CH2_TEXT.chessTake).
  night_box: [['narrator', 'He shuts the game in its box, board and pieces, with the slip of moves in the lid.']],
  night_5: [['narrator', 'He takes it down through the hatch. The cat opens one eye and watches where he went.']],
  night_6: [
    ['narrator', 'He comes up with a storm lantern, lit from the old one below.'],
    ['bram', "Mind the house, puss. I'll not be long."],
    ['narrator', 'The cat does not move. She knows a lie when she hears one.'],
  ],
  night_7: [['narrator', 'He goes out. He does not shut the door behind him.']],
  night_8: [['narrator', 'Hours pass. The fire burns down to embers.']],
  night_9: [['narrator', 'By winter, snow blows through the open door and settles on the floorboards.']],
  night_10: [
    ['narrator', 'One night a branch comes down through the roof.'],
    ['narrator', 'The cat goes out through the hole, and does not come back.'],
  ],
  // The present: his last words, which the Warden's Core changes (story/main_story.md:60).
  night_end: (s) => [
    ['narrator', 'The cellar. The lantern is still in your hand. The flame leans toward you.'],
    ['narrator', 'Somebody speaks out of it, close, the way people talk across a fire.'],
    ['bram', "I don't know who you are, but I'm glad someone's living in my house again."],
    ['bram', 'Mind the roof. Feed the cat. Tell Tobin he never once beat me fair.'],
    ...{
      hearth: [['bram', 'And you brought me home. I felt you do it.'], ['bram', "It's warm down here, for the first time in ten years. Thank you."]],
      blade: [['bram', "You made a sword of what was left of me. That's all right."], ['bram', 'Swing it for something worth keeping.']],
      carried: [['bram', "Still deciding what to do with my Core? Somewhere warm would suit me."], ['bram', "No hurry. I'm good at waiting."]],
    }[core(s)],
    ['narrator', 'The flame settles. It does not go out.'],
    ['system', 'Record ends. Holder identified: Bram Oakes, Keeper of this house.'],
    ['system', 'The Warden of the Crimson Rift and the Keeper of this house were one person. Status: released.'],
    ['system', 'This house keeps the Ember seal. It has no Keeper. It has a Host.'],
    ['system', 'The record holds one message. It is for Tobin Reed.'],
  ],
  // Telling Tobin: you choose how to begin.
  ch2_tell: [
    ['narrator', 'Tobin looks up and sees what you are carrying. The seed scoop stops in his hand.'],
    { choice: [
      { label: 'Say it plainly', then: [
        ['player', "Tobin. Bram didn't wander off. He went into the wood the night the sky broke."],
        ['player', 'He held the rift shut for ten years. He was the Warden.'],
        ['narrator', 'Tobin puts the scoop down, very carefully.']] },
      { label: 'Show him the lantern', then: [
        ['narrator', 'You stand the lantern on the counter. The flame leans toward him.'],
        ['tobin', "That's the Oakes lantern. It belonged to Bram's mother, and to her mother before her."],
        ['player', 'It showed me the night he went.']] },
      { label: 'Give him the message first', then: [
        ['player', 'He left you a message. "Tell Tobin he never once beat me fair."'],
        ['narrator', 'For a long moment Tobin does not move at all.'],
        ['tobin', '...The old devil.']] },
    ] },
    ['tobin', "Tell me everything. Take it slowly, mind. I'm an old man."],
    ['narrator', "You tell him what the lantern showed you, right down to Bram's last move on the chessboard."],
    ['tobin', 'For ten years I\'ve played Marten on my porch every Hearth-day.'],
    ['tobin', 'And Bram was out in the wood, holding the sky shut with his hands.'],
    ['tobin', 'I told anyone who\'d listen that he\'d just wandered off.'],
    ['tobin', 'And he left me a game to finish. It\'s still my move.'],
    ['tobin', "I'm closing the shop for the day. I think I'll sit out on the bench for a while."],
    ['tobin', 'Could you leave the lantern with me until tomorrow morning?'],
    ['player', "Of course. I'll come back for it."],
  ],
  // Tobin's day on his porch: a few quiet lines if you sit with him. Who has been by depends on the hour.
  porch: (s) => {
    const h = Math.floor(s.time.min / 60) % 24;
    const by = h < 12 ? ['tobin', "Bram used to come by before I opened up. Said the tea was better before the customers got at it."]
      : h < 15 ? ['tobin', "We'd start a game at noon. Sometimes we'd still be here when the lamps came on."]
        : h < 18 ? ['tobin', "About this time of day he'd start claiming the sun was in his eyes. Whichever side we sat on."]
          : ['tobin', "We used to play by this lantern. You could always tell when he was losing. He'd turn the wick down."];
    return [
      ['narrator', 'Tobin is on the bench by his door, the lantern on his knees. He moves up. You sit.'],
      by,
      ['tobin', [
        'He liked his tea black and his chess slow. Drove me spare.',
        "Forty years. You'd think I'd have run out of things to say to the man. I haven't.",
      ][s.time.day % 2]],
      ['narrator', 'You sit a while longer. Neither of you says anything, and that is all right.'],
    ];
  },
  ch2_back: [
    ['tobin', "I've opened the shop again. Had to. Abe was down to his last sack of seed."],
    ['tobin', 'Here. Take it back.'],
    ['narrator', 'He holds out the lantern. The flame burns as brightly as when you left it.'],
    ['tobin', "A lantern's for carrying. He'd box my ears if I kept it on a shelf."],
    ['tobin', "That black cat you see around the old cottages was Bram's."],
    ['tobin', "Her name's Soot. He named her for the state of his hearth rug."],
    ['tobin', "She always did like to sleep by that fire. Leave her a spot, will you?"],
    ['tobin', "That lantern spoke to you. I reckon you and Bram have something in common."],
    ['tobin', "When you find out what it is, will you tell me?"],
    ['tobin', "I'm too old to be the last to know twice."],
    ['player', 'I will.'],
    ['tobin', "Good. Now buy something. I've a business to run."],
  ],

  // ---------------------------------------------------------------- The High Assessor (§4)
  coach_wake: [
    ['narrator', "East of Tobin's, the fence across the old cart road is down. The wagon stop has been swept."],
    ['narrator', "The High Assessor's wagon is due this morning."],
  ],
  coach_arrive_1: [
    ['narrator', 'The wagon comes in along the east road an hour late. The driver says that is early.'],
    ['coachman', "Emberhollow! End of the line. Mind the step. It's the only one I've got."],
  ],
  coach_arrive_2: [
    ['percy', 'Thank you, driver. As a D-rank Ascendant of House Lyle, I must observe that your step is—'],
    ['percy', 'Is that a goose? Why is it looking at me?'],
    ['narrator', 'It is a hen. It belongs to Tobin.'],
  ],
  coach_arrive_3: [
    ['calloway', 'Lyle, get the bags.'],
    ['percy', 'Commander.'],
  ],
  coach_arrive_4: [
    ['lisle', 'You must be the one with the unusual Mark.'],
    ['lisle', 'I am Corvina Lisle, the High Assessor. I have read your file. It was brief.'],
    ['lisle', "Assessor Ashdown's report took considerably longer."],
    { choice: [
      { label: 'Welcome to Emberhollow.', then: [['lisle', 'Thank you. I trust the Bureau has its records ready for me.']] },
      { label: 'Mira did nothing wrong.', then: [['lisle', 'Then her ledgers will say so. That is what ledgers are for.']] },
    ] },
    ['calloway', 'I\'m Commander Ysra Calloway. The Council has put me in charge of the Combat Academy.'],
    ['calloway', 'Your trial ring has been run by volunteers and a gong. That ends soon.'],
    ['calloway', 'Lyle is your partner while the High Assessor is in town.'],
    ['calloway', 'Partner means he goes where you go and writes down what you do.'],
    ['percy', 'In a spirit of fellowship! Mostly fellowship.'],
    ['narrator', 'Percy shakes your hand with great formality. His glove is very clean.'],
    ['lisle', 'Meet me on the Bureau terrace. I want to see the crystal read your Mark for myself.'],
  ],
  ch2_audit: (s) => [
    ['narrator', 'Lisle has taken a second desk on the terrace, and every ledger Mira owns.'],
    ['lisle', "Assessor Ashdown. Your re-assessment of this Ascendant reads: 'Rank E, one rift closed, cause under review.'"],
    ['mira', 'Yes, High Assessor.'],
    ['lisle', 'Under review by whom?'],
    ['mira', '...Me.'],
    ['lisle', 'Then we shall review it together. {name}, put your marked hand on the crystal, please.'],
    { fx: 'flash' },
    ['narrator', `The crystal flickers, then settles. Rank ${s.rank}.`],
    ['lisle', 'Lift your hand. Now put it back.'],
    ['narrator', 'The reading holds. Lisle waits a full minute before she writes it down.'],
    ['lisle', `The crystal reads ${s.rank}. Yet this Ascendant closed a rift that S-ranks can only feed.`],
    ['lisle', 'One of those is wrong, and crystals are not wrong. I am logging a fault.'],
    ['mira', 'A fault in the crystal?'],
    ['lisle', 'In the record, Assessor. At present it\'s your responsibility. If I sign it, it becomes mine.'],
    ['lisle', "You may continue filing proofs, but this Ascendant's rank will stay the same until we resolve the fault."],
    ['percy', 'High Assessor, if I may, as an Ascendant of House Lyle—'],
    ['lisle', 'You may not. Lyle, you will accompany this Ascendant and report to me every Star-day.'],
    ['lisle', 'Assessor Ashdown, your ledgers are in order. That is not a compliment. It is a finding.'],
    ['system', `Re-assay recorded: ${s.rank}. A fault is logged against the record. Cause: not established.`],
    ['mira', "She isn't cruel, you know. That's the worst of it. She's right about nearly everything."],
  ],

  // ---------------------------------------------------------------- Lessons Have Begun
  // Played before the quest starts, so a district still shut is about to be opened (systems/story2.js).
  lessons_wake: (s) => [
    ['narrator', 'In the night somebody hung a red banner over the door of the Combat Academy.'],
    ...(!s.town?.combat ? [['narrator', 'The Combat District gate stands open. A notice is nailed to it: WORKS PAID BY THE COUNCIL. OPEN BY ORDER.']] : []),
    ['narrator', 'There is a note on your gate, in block capitals: THE RING. TODAY. CALLOWAY.'],
  ],
  ch2_academy: [
    ['calloway', "You came. Good. I don't send for people twice."],
    ['calloway', "As of today, the Academy runs the trial ring and pays out the prize money."],
    ['calloway', "Any registered Ascendant can train here on Ember-day. That includes you."],
    ['calloway', 'The Council wants to know how this town trains its Ascendants.'],
    ['calloway', "You closed a rift at Rank F. I'd like to see how much of that was luck."],
    { choice: [
      { label: "It wasn't luck.", then: [['calloway', 'Then show me.']] },
      { label: 'Why does the Council care?', then: [['calloway', "The Council cares about anything it didn't predict. I care whether you keep your guard up."]] },
    ] },
    ['calloway', "Pick a trial and show me what you can do. I'll be at the stakes."],
  ],
  ch2_after_bout: [
    ['calloway', 'Hm.'],
    ['calloway', "You drop your shoulder before you dodge. An experienced fighter will see it coming. Work on that."],
    ['calloway', "You earned that win. I'll make sure it goes in my report."],
    ['calloway', 'I need a second instructor. I asked Garrick Vane, the smith. I hear he fought at Kestrel Ford.'],
    ['calloway', 'You\'ll have to ask him what he said. I\'m not repeating it.'],
  ],
  ch2_garrick_no: [
    ['garrick', 'The commander came into my forge in her good cloak and asked me to teach at the Academy.'],
    ['garrick', 'I said no.'],
    ['garrick', "She asked why. I said I've buried enough people I taught to swing a sword."],
    ['garrick', "She said she has too. Then she bought a whetstone she didn't need, and left."],
    ['garrick', 'She\'s a decent woman. My answer\'s still no.'],
  ],

  // ---------------------------------------------------------------- A Fair Price
  price_wake: (s) => [
    ['narrator', 'Before dawn a carriage came in by the east road, black and gold.'],
    ['narrator', 'The crest on its door has been painted over.'],
    ...(!s.town?.market ? [['narrator', 'The Market District gate is open. A card on it reads: WORKS PAID FOR BY A FRIEND OF THE TOWN.']] : []),
    ['narrator', 'By breakfast everyone knows the new owner of the Auction House has been asking for you by name.'],
  ],
  ch2_offer: [
    ['gaunt', "There you are, my friend! I'd know you anywhere."],
    ['gaunt', 'Marcellus Gaunt, Guildmaster of the Gilded Compact. The Auction House is mine now, licence and all.'],
    ['gaunt', 'I make my living spotting what others overlook. The Bureau took one look at your rank and missed something very valuable.'],
    ['gaunt', "Let me get straight to the point. I'd like to buy your Mark."],
    ['player', 'My Mark?'],
    ['gaunt', 'Just the Mark, of course. You\'d keep your hand.'],
    ['gaunt', "You'd be rid of the Bureau, the audits, the High Assessor's little book. And you'd be rich. Name a figure."],
    { choice: [
      { label: 'No.', then: [['gaunt', "Of course not. Nobody says yes the first day, friend. It's the second day that's interesting."]] },
      { label: 'How much?', then: [
        ['gaunt', "Ten thousand gold. I'll make it twenty if we shake hands today."],
        ['player', "I was curious. My Mark isn't for sale."],
        ['gaunt', "Then at least you know what you're turning down."]] },
    ] },
    ['gaunt', 'No offence taken. I shall buy other things in the meantime. Finds, shards, odds and ends.'],
    ['gaunt', 'I pay a fifth more than anyone else in the valley. And I remember who sells me what.'],
    ['gaunt', "Do stop by the Auction House, even if it's only to see what your finds are worth."],
  ],

  // ---------------------------------------------------------------- Cold Spots
  cold_wake: (s) => [
    ['system', 'Overnight readings. Hearth fires in the settlement: thirty-one. Burning at dawn: twenty-four.'],
    ['system', 'Seven went out between midnight and two. No wind. No rain. Cause: not established.'],
    ['narrator', 'At midnight the fire in the Grand Tavern went out in front of a room full of people.'],
    ['narrator', 'It would not light again. Wren is telling anybody who stops.'],
    ['narrator', 'In the plaza the air is wrong in places. Your breath shows there, and the cobbles are white with frost.'],
    ['narrator', season(s) === 'Winter' ? 'It is not winter frost. It lies in rings, and the sun does not melt it.' : `In ${season(s).toLowerCase()}. In the sun.`],
    ['system', 'Reading in those patches: below freezing. Rune Power does not return while the Host stands in one.'],
  ],
  sank_wake: [
    ['system', 'Overnight readings. Fires burning at dawn: nineteen.'],
    ['system', 'The fountain in the plaza. Flow: recorded. Warmth: not recorded.'],
    { fx: 'shake' },
    ['narrator', 'Just before dawn there was a sound under the town, like a cellar door slamming, very deep down.'],
    ['narrator', 'People came out in their nightclothes. Then they went south, toward the Festival Grounds.'],
  ],
  pit_1: [
    ['narrator', 'Where the Festival Grounds were, there is a hole. The flagstones went down in one piece.'],
    ['narrator', 'Over it the air has torn. It is the colour of the Crimson Rift, and it turns the same way.'],
    ['narrator', 'It is smaller. It is inside the town.'],
    ['system', 'Rift detected within the settlement. Classification: none on file. Temperature at its edge: the lowest recorded.'],
  ],
  pit_2: [
    ['lisle', 'Nobody goes near it. Nobody touches it. Nobody feeds it anything until I say so.'],
    ['percy', 'Feeds it, High Assessor?'],
    ['lisle', 'Rifts are fed or starved, Lyle. A young rift that is starved spreads. One that is fed stays put.'],
    ['lisle', 'The capital has kept rifts in check that way for ten years.'],
    ['lisle', 'The Leisure District is closed by my order, effective immediately. That includes the tavern, the theatre and the grounds.'],
    ['lisle', 'Everyone inside is to leave at once.'],
    ['player', 'And then you feed it?'],
    ['lisle', 'Then I write to the Council, and the Council sends what a rift eats.'],
    ['lisle', 'You may think it cruel. My duty is to keep this town safe.'],
  ],
  pit_3: [
    ['gaunt', "Terrible thing. Terrible. Friend, a word, since we're all standing here."],
    ['gaunt', "These things go where there's something warm to feed on, they say. A Mark like yours, for instance."],
    ['gaunt', "I could have that Mark removed for you. I'm told the procedure is practically painless."],
    ['gaunt', 'Then what reason would the rift have to come after you? I\'d give it some thought, and soon.'],
    ['narrator', "Somebody is nailing Lisle's order to a post by the rope. The hammer is very loud."],
  ],

  // ---------------------------------------------------------------- An Empty Grate
  grate_wake: [
    { fx: 'shake' },
    ['narrator', 'A tremor in the night, sharp, like a dropped plate.'],
    ['narrator', "By morning there is news. The chalk on the door of the Enchanter's Tower has cracked, top to bottom."],
    ['narrator', 'Whoever lives there has come out. She is standing at the Artisan gate with her arms folded.'],
  ],
  // Without the lantern she will not talk. Where it is decides what she says.
  thessaly_no: (s) => (s.flags?.bram_known && !s.flags.lantern_returned && (s.inv || []).some((i) => i.id === 'bram_lantern') ? [ // taken down, and Tobin not told
    ['thessaly', "That is Bram's lantern. Does Tobin Reed know?"],
    ['thessaly', 'He played chess with Bram for forty years. He deserves to hear this first.'],
    ['thessaly', 'Take it to him. Then come back.'],
  ] : s.flags?.tobin_told && !s.flags.lantern_returned ? [ // on Tobin's bench, that day or after
    ['thessaly', "Give me a moment. I haven't been outside in a while."],
    ['thessaly', "Bram's lantern is on Tobin Reed's porch, I hear. Good. Let him have his day."],
    ['thessaly', "Come back when it's in your hand."],
  ] : [
    ['thessaly', "Whatever you're selling, I'm not interested."],
    ['thessaly', "You live in Bram Oakes's house, and you come to me with empty hands."],
    ['thessaly', s.flags?.lantern_returned ? 'Go home and fetch Bram\'s lantern before we talk.' : 'Go home and look under your floor. Bring me what you find.'],
  ]),
  ch2_grate: [
    ['narrator', 'At the sight of the lantern, the old woman reaches out. Her hand stops just short of the glass.'],
    ['thessaly', "That's Bram's."],
    ['thessaly', "Ten years that chimney has been cold. I told myself he'd gone east, like a sensible man."],
    ['thessaly', 'Let me see it. On second thought, you keep it. That lantern chose you for a reason.'],
    ['player', "You knew Bram?"],
    ['thessaly', "Thessaly Wynd. I knew him well enough to know he'd have liked you."],
    ['thessaly', 'I argued with that man on his porch for twenty years. He was a Keeper.'],
    ['player', "The lantern called him that. What did he keep?"],
    ['thessaly', 'Every old town has a hearth that holds the town together.'],
    ['thessaly', 'Someone has to stay and tend that fire. That person is the Keeper.'],
    ['thessaly', 'Bram kept this one. His mother kept it before him, and hers before her.'],
    ['thessaly', 'Then the sky broke. Bram walked into the wood and held the worst of it shut with his own hands.'],
    ['thessaly', 'Until you came along and let him go.'],
    ['player', 'The Warden.'],
    ['thessaly', 'Yes. Your rift was a door, and he was the one holding it.'],
    ['narrator', 'Mira has come down from the Bureau at a run. She stops short and stares at Thessaly.'],
    ['thessaly', "Ashdown. You have your mother's way of standing. Don't. It makes my knees ache."],
    ['thessaly', 'This belonged to your mother. Half of it burned, and before you ask, I\'m not discussing the fire.'],
    ['narrator', 'She hands Mira a book with a scorched spine.'],
    ['mira', "I know that handwriting. It's my mother's."],
    ['thessaly', 'It is. Read it later, somewhere nobody is watching. Not at the Bureau.'],
    { fx: 'music:frost' },
    ['thessaly', 'As for the cold, your High Assessor thinks feeding the rift will stop it spreading.'],
    ['thessaly', "What's under those grounds is an empty grate. Somebody took the stone out of it."],
    ['player', 'Would feeding the rift buy us time?'],
    ['thessaly', "No, you fool. We've got to put that stone back."],
    ['player', 'Where do we find it?'],
    ['thessaly', "I'm not discussing that in the street."],
    ['thessaly', "But you ought to know why you're here, {name}. I'm the one who sent for you."],
    ['player', "You knew about my Mark?"],
    ['thessaly', "I didn't even know your name. Years ago I asked a friend in the capital for a favour."],
    ['thessaly', 'I asked them to send me anyone the crystals couldn\'t read. I never expected to live long enough to meet you.'],
    ['thessaly', 'Your fire can protect other people too. Bring a companion and I\'ll show you how.'],
    ['thessaly', 'Come to the tower when you are ready to be told things you will not like.'],
    ['system', 'Hearth temperature falling. Cause: absence.'],
    ['system', 'CHAPTER 2 — EMBERS IN THE WALL — COMPLETE.'],
    ['system', 'The story rests here for now. The town is yours to live in.'],
  ],
  // Thessaly's first lesson (story/side_stories.md, "Thessaly's Lessons": Ward), the day you bring somebody to her.
  // `friend` is their first name. What it does is in systems/team.js: the ward covers whoever fights beside you.
  ward_lesson: (friend) => [
    ['thessaly', `Good, you brought a friend. ${friend}, stand on the rug by the teapot.`],
    ['thessaly', "Let's see your ward. Try to cover the teapot."],
    ['narrator', 'You call the fire up. It closes round you, as it always does. The teapot stays cold.'],
    ['thessaly', "If I throw this book, you'll be fine. What about my teapot?"],
    ['narrator', 'You reach for the teapot as she throws the book. Your ward flares around the pot. The book bounces off.'],
    ['thessaly', `There. Now widen the ward until it covers ${friend} too.`],
    ['narrator', `The light widens until ${friend} is standing in it. It holds.`],
    ['thessaly', "Hm. Bram took a year to manage that. Don't tell Tobin Reed I said so."],
    ['thessaly', 'That is one lesson. The next can wait until this town has a fire in its grate.'],
  ],
};

// ---------------------------------------------------------------- The words of the places
export const CH2_TEXT = {
  // The hatch in the Cottage, once Chapter 2 has begun: Tobin's answer.
  hatchCottage: [
    'The hatch by the west wall, with its iron ring. It will not move.',
    "Tobin says the frame of the house went crooked and pinched it shut.",
    'Raise a Timber House at the Home Board, and the boards will sit true again.',
  ],
  ladder: { name: 'Ladder', label: 'Climb up' },
  hearthFoot: (s) => [
    'The chimney comes down through the cellar and stands on a ring of stones, far older than the house.',
    'They are black on the inside. A fire burned in them for a very long time.',
    s.home?.core === 'hearth' ? 'The stones are warm to the hand. Above them, through the floor, something beats slowly.' : 'The old stories say the town was founded round a watch-fire. This is where it was.',
  ],
  post: [
    'An oak post holds up the floor. Names are cut into it, one under another, in different hands.',
    'The last is cut deep and square: BRAM OAKES. Below it the wood is bare.',
  ],
  shelves: [
    'Jars gone black, and a seed rack with every pocket empty.',
    'The labels are in a square hand: TURNIP. BEAN. TURNIP (BETTER).',
    'Somebody meant to come back for the spring planting.',
  ],
  trunk: [
    'A trunk. In it are a pipe, a scarf folded square, and a felt hat with a soft brim.',
    'A pale line of dust marks where his coat hung beside it.',
  ],
  lanternHook: [
    'An old lantern hangs on an iron hook beside the stones. It is dark, and thick with ten years of dust.',
  ],
  niche: ['The niche where the lantern hung. A candle stub burns in it now.', 'You do not remember lighting it.'],
  chessTake: [
    'A chessboard in its box. Folded in the lid is a slip of paper.',
    'A game is written out move by move, in two hands. It stops halfway.',
    'The last line is in the square hand: Your move, T. You take the box with you.',
  ],
  chessHome: [
    "Bram's chessboard, on a little table by his chair. The game is as he left it.",
    "It is Tobin's move. You have not touched the pieces.",
  ],
  hook: ["Bram's lantern, on its peg by the door. You carry it out, and hang it here when you come in.", 'It has not gone out once.'],
  // The wagon stop and the halls.
  coach: ['The capital wagon, dusty to the windows. The driver is asleep on the box, his hat over his face.'],
  eastPost: ['EAST ROAD. The wagon for the capital comes in this way on Gale-days.', 'Beyond the post the road goes on into the trees.'],
  academySign: (s) => s.flags?.academy_open ? 'COMBAT ACADEMY. Lessons have begun. Ember-day drills for all registered Ascendants, by order of Commander Calloway.' : 'COMBAT ACADEMY. Lessons have not begun. The yard and the trial ring are open to registered Ascendants.',
  academyShut: 'COMBAT ACADEMY. The door is locked. Lessons have not begun.',
  auctionSign: (s) => s.flags?.gaunt_arrived ? 'AUCTION HOUSE. Licensed by the Bureau. Open eight till six. Friends welcome.' : 'AUCTION HOUSE. A notice on the door: no sales until the hall has its licence.',
  auctionShut: 'AUCTION HOUSE. The doors are chained. No sales until the hall has its licence.',
  storeShut: 'A card in the store window, in a shaky hand: CLOSED TODAY. Tobin is on the bench by his door.',
  fountainDead: ['You drink from the old fountain. The water is cold, and it is only water.', 'Nothing happens. For the first time since you came, nothing happens at all.'],
  coldSpot: ['A patch of air where your breath smokes and the cobbles are white with frost.', 'Standing in it, you feel your strength stop coming back.'],
  order: ['BY ORDER OF THE HIGH ASSESSOR. The Leisure District is closed. Nobody is to approach the Festival Grounds. Signed: C. Lisle.'], // one line: it is a sign's text (world/maps.js)
  leisureShut: ["LEISURE DISTRICT. Roped off, with the High Assessor's order nailed to the post.", 'Beyond the gate the air shimmers. It is cold enough to see your breath.'],
  tavernCold: ['The hearth is dead. Somebody has laid a new fire in it three times, by the look of it.', 'Three times it has gone out.'],
  wardLearned: [['system', 'Hearth Ward widened. It now covers a companion who fights beside you.']],
  // The Ember-day drill: her offer, your no, the two hours, and one thing she tells you each week.
  drillOffer: [['calloway', "Ember-day. The line formed at seven. There's a gap in it your size."]],
  drillNo: [['calloway', 'All right. Come back next Ember-day if you want to train.']],
  drillAfter: (percy) => [
    ['narrator', 'Two hours of footwork in the yard, in a line, to her count. Nobody talks.'],
    ['narrator', percy ? 'Jessamy does every form once, correctly. Percy does every form twice.' : 'Jessamy does every form once, correctly.'],
  ],
  drillWord: [
    'Your guard drops when you breathe out. Breathe between blows, not during them.',
    'You watch the blade. Watch the shoulder. The blade goes where the shoulder sends it.',
    'After a bout, check behind you. Out in the woods there might be a second attacker.',
    'Better. Your feet stayed under you today. Keep them there.',
  ],
  drillDone: ['system', 'Drill done. Endurance and Athletics improved.'],
  forgeFire: ['The forge fire, banked high. Of every fire in town, this is the one that will not go out.', 'Garrick says it would not dare.'],
};

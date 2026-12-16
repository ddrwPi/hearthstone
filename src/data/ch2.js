// Chapter 2, "Embers in the Wall" (CHAPTER2_PLAN.md): the scenes after the opening, and the words of the places it
// adds. Text only, none of it voiced. No imports. Scenes are lists of lines, or (save) => list.
//
// What Chapter 2 may say (story/mysteries.md): Keepers; the Warden was Bram; the house keeps the Ember seal; the
// cat is Soot; Thessaly asked for you to be sent here. What it must not: who took the stone, the stone's name, the
// Hearthroll, the Cinderling, Isolde's or Edmund's names.

// How many days the town has been going cold: 0 before the first cold night (and after Chapter 3 ends it), then
// 1 on that day, 2 the next, and so on. Read by the maps (cold spots), the tavern and systems/story2.js.
export const coldLevel = (s) => (s?.ch2?.cold == null || s.flags?.ch3_done ? 0 : s.time.day - s.ch2.cold + 1);

const season = (s) => ['Spring', 'Summer', 'Autumn', 'Winter'][Math.floor((s.time.day - 1) / 30) % 4]; // as time.js has it
const core = (s) => s.home?.core === 'hearth' ? 'hearth' : s.home?.core === 'blade' ? 'blade' : 'carried';

export const SCENES2 = {
  // ---------------------------------------------------------------- What Bram Kept (§6)
  cellar_open: [
    ['narrator', 'The boards have settled back in their frame. The hatch lifts with one hand, on a breath of cold air that smells of stone and old smoke.'],
    ['narrator', 'A ladder goes down into the dark.'],
  ],
  lantern_lift: [
    ['narrator', 'You lift the lantern off its hook. It is heavier than it looks, and cold.'],
    ['narrator', 'Then it is not cold. A flame stands up in it from nothing, small and steady, and the cellar fills with warm light.'],
    ['system', "Object identified: a Keeper's lantern. It holds a record."],
    ['system', 'Playing record.'],
  ],
  // Bram's last night, in pieces between the staged steps (systems/story2.js).
  night_1: [
    ['narrator', "Bram's house, ten winters ago. The roof is whole, and the fire is lit."],
    ['narrator', 'There is a game set out on the table, and a black cat, younger, asleep on the arm of the chair.'],
  ],
  night_2: [['bram', "There. That'll see the night."]],
  night_3: [
    ['narrator', 'He studies the board a long while, his hand over a piece, and moves a knight.'],
    ['bram', 'Your move, Tobin Reed. Take all week.'],
  ],
  night_4: [
    ['narrator', 'Midnight. The light in the window turns violet. The fire gutters, though there is no wind.'],
    ['narrator', 'Bram stands and looks at the window for a long time.'],
    ['bram', "...So that's how it is."],
  ],
  night_5: [['narrator', 'He goes down through the hatch. The cat opens one eye and watches the place where he went.']],
  night_6: [
    ['narrator', 'He comes up with a storm lantern, lit from the old one below.'],
    ['bram', "Mind the house, puss. I'll not be long."],
    ['narrator', 'The cat does not move. She knows a lie when she hears one.'],
  ],
  night_7: [['narrator', 'He goes out. He does not shut the door behind him.']],
  night_8: [['narrator', 'The room stays. The fire burns down, and nobody comes to feed it.']],
  night_9: [['narrator', 'Snow comes in at the open door and lies on the boards, and nobody sweeps it.']],
  night_10: [['narrator', 'One night a branch comes down through the roof. The cat goes out through the hole, and does not come back.']],
  // The present: his last words, which the Warden's Core changes (story/main_story.md:60).
  night_end: (s) => [
    ['narrator', 'The cellar. The lantern in your hand. The flame in it leans toward you, and somebody speaks out of it, close, the way people talk across a fire.'],
    ['bram', "Whoever you are, you've got my house. Good. It wants a body in it."],
    ['bram', 'Mind the roof. Feed the cat. Tell Tobin he never once beat me fair.'],
    ...{
      hearth: [['bram', "And you brought me home. I felt you do it. It's warm down here for the first time in ten years. Thank you."]],
      blade: [['bram', "You made a sword of what was left of me. That's all right. Swing it for something worth keeping."]],
      carried: [['bram', "You've still got me in your pocket. Put me somewhere warm, when you've made your mind up. No hurry. I'm good at waiting."]],
    }[core(s)],
    ['narrator', 'The flame settles. It does not go out.'],
    ['system', 'Record ends. Holder identified: Bram Oakes, Keeper of this house.'],
    ['system', 'The Warden of the Crimson Rift and the Keeper of this house were one person. Status: released.'],
    ['system', 'This house keeps the Ember seal. It has no Keeper. It has a Host.'],
  ],
  // Telling Tobin: you choose how to begin.
  ch2_tell: [
    ['narrator', 'Tobin looks up from the counter and sees what you are carrying, and the seed scoop stops in his hand.'],
    { choice: [
      { label: 'Say it plainly', then: [
        ['player', "Tobin. Bram didn't wander off. He went into the wood the night the sky broke, and he held the rift shut for ten years. He was the Warden."],
        ['narrator', 'Tobin puts the scoop down, very carefully, as if it might go off.']] },
      { label: 'Show him the lantern', then: [
        ['narrator', 'You stand the lantern on the counter. The flame in it leans toward him.'],
        ['tobin', "That's his. That's the Oakes lantern. His mother had it, and hers before."],
        ['player', 'It showed me the night he went.']] },
      { label: 'Give him the message first', then: [
        ['player', 'He left you a message. He said: tell Tobin he never once beat me fair.'],
        ['narrator', 'For a long moment Tobin does not move at all.'],
        ['tobin', '...The old devil.']] },
    ] },
    ['tobin', "Tell me. All of it. Slow, mind. I'm old."],
    ['narrator', "You tell him. He doesn't interrupt once, which you would not have believed."],
    ['tobin', 'Ten years. Ten years I sat at that board on Hearth-days with Marten, and Bram was out in the wood holding the sky shut with his hands.'],
    ['tobin', 'And I said he wandered off. I said it to anybody who would stand still.'],
    ['tobin', 'He left it on my move. Course he did.'],
    ['tobin', "I'm shutting the shop. Don't argue. I'll be on my bench with this, if anybody wants me. Most won't. That's all right."],
    ['tobin', 'Leave it with me today. Just today. Come for it in the morning.'],
  ],
  // Tobin's day on his porch: a few quiet lines if you sit with him. Who has been by depends on the hour.
  porch: (s) => {
    const h = Math.floor(s.time.min / 60) % 24;
    const by = h < 12 ? ['tobin', "Folk keep walking past slow. Wren's been by four times. She hasn't said a word. That's how I know it's bad."]
      : h < 15 ? ['tobin', "Garrick came. Stood there like a post a quarter of an hour. Didn't say a word. Best thing anybody's said all day."]
        : h < 18 ? ['tobin', 'Lio brought soup. Said it was for me. She put it down next to the lantern, mind, not next to me.']
          : ['tobin', "Mira cried. Then she said sorry for crying. Then she cried about saying sorry. I gave her a turnip. It helped, a bit."];
    return [
      ['narrator', 'Tobin is on the bench by his door with the lantern on his knees. He moves up to make room. You sit.'],
      by,
      ['tobin', [
        "He liked his tea black and his chess slow. He'd sit with his hand over a piece a quarter of an hour, then not move it. Drove me spare.",
        "Forty years. You'd think I'd have run out of things to say to the man. I haven't.",
      ][s.time.day % 2]],
      ['narrator', 'You sit a while longer. Neither of you says anything, and that is all right.'],
    ];
  },
  ch2_back: [
    ['tobin', "Morning. Shop's open. I'm told life goes on. I'm told that a lot."],
    ['tobin', 'Here. Take it back.'],
    ['narrator', 'He holds out the lantern. The flame in it has not gone down in the night.'],
    ['tobin', "A lantern's for carrying. He'd box my ears if I kept it on a shelf to look pretty."],
    ['tobin', "And that cat. The black one that's sat on the sill of the empty cottage ten years being fed like the Queen of the Coast. That's his cat. Her name's Soot. He named her for the state of his hearth rug."],
    ['tobin', "She'll come home now there's somebody in it. She's been waiting for somebody worth the bother."],
    ['tobin', "One more thing. Whatever it is you've got, that he had. When you find out what it is, you tell me. All of it. I'm too old to be the last to know twice."],
    ['player', 'I will.'],
    ['tobin', "Good. Now buy something. I've a business to run."],
  ],

  // ---------------------------------------------------------------- The Gale-day Coach (§4)
  coach_wake: [
    ['narrator', "Gale-day. East of Tobin's, the fence across the old cart road is down and the coach stop has been swept. The capital's coach is due this morning."],
  ],
  coach_arrive_1: [
    ['narrator', 'The Gale-day coach comes in along the east road an hour late, which the coachman says is early.'],
    ['coachman', "Emberhollow! End of the line. Mind the step. It's the only one I've got."],
  ],
  coach_arrive_2: [
    ['percy', 'Thank you, coachman. As a D-rank Ascendant of House Lyle, I am obliged to observe that your step is— is that a goose? Why is it looking at me?'],
    ['narrator', 'It is a hen. It belongs to Tobin.'],
  ],
  coach_arrive_3: [
    ['calloway', 'Lyle. Bags.'],
    ['percy', 'Commander.'],
  ],
  coach_arrive_4: [
    ['lisle', 'You will be the one with the Mark.'],
    ['lisle', "Corvina Lisle, High Assessor. I have read your file, which is short, and Assessor Ashdown's report, which is not."],
    { choice: [
      { label: 'Welcome to Emberhollow.', then: [['lisle', 'Thank you. I am not here to be welcomed. I am here to count.']] },
      { label: 'Mira did nothing wrong.', then: [['lisle', 'Then her ledgers will say so. That is what ledgers are for.']] },
    ] },
    ['lisle', 'I will be at the Bureau within the hour. You will oblige me by being there too. Bring nothing. Your hand will do.'],
    ['calloway', 'Ysra Calloway. Commander, Combat Academy, by order of the Council. Your trial ring has been run by volunteers and a gong. That ends soon.'],
    ['calloway', "Lyle is your partner while the High Assessor is in town. Partner means he goes where you go and writes down what you do."],
    ['percy', 'In a spirit of fellowship! Mostly fellowship.'],
    ['narrator', 'Percy shakes your hand with great formality. His glove is very clean.'],
  ],
  ch2_audit: (s) => [
    ['narrator', "Lisle has taken a second desk on the terrace, and every ledger Mira owns. They are stacked by year, the oldest at the bottom, which Lisle seems to take personally."],
    ['lisle', "Assessor Ashdown. Your re-assessment of this Host reads: 'Rank E, one rift closed, cause under review.'"],
    ['mira', 'Yes, High Assessor.'],
    ['lisle', 'Under review by whom?'],
    ['mira', '...Me.'],
    ['lisle', 'Then let us review it. Your hand on the crystal, please. The other hand. Thank you.'],
    { fx: 'flash' },
    ['narrator', "The crystal on Mira's desk glows, flickers, and settles on the same pale, stubborn blue as before."],
    ['lisle', `${s.rank}. Again.`],
    ['narrator', `Again it says ${s.rank}. Lisle watches the crystal, not you. Then she writes for some time.`],
    ['lisle', `The crystal reads ${s.rank}. The Host closed a rift that S-ranks feed and cannot shut. One of those statements is wrong, and crystals are not wrong. I am logging a fault.`],
    ['mira', 'A fault in the crystal?'],
    ['lisle', 'A fault in the record, Assessor. Yours. Mine, if I sign it. I have not decided whose.'],
    ['percy', 'High Assessor, if I may, as an Ascendant of House Lyle—'],
    ['lisle', 'You may not. Lyle, you will accompany this Host and report to me every Star-day.'],
    ['lisle', 'Assessor Ashdown, your ledgers are in order. That is not a compliment. It is a finding. Good day.'],
    ['system', `Re-assay recorded: ${s.rank}. A fault has been logged against the record. Cause: not established.`],
    ['mira', "She isn't cruel, you know. That's the worst of it. She's right about nearly everything."],
  ],

  // ---------------------------------------------------------------- Lessons Have Begun
  // Played before the quest starts, so a district still shut is about to be opened (systems/story2.js).
  lessons_wake: (s) => [
    ['narrator', 'Somebody has hung a red banner over the door of the Combat Academy in the night.'],
    ...(!s.town?.combat ? [['narrator', 'The Combat District gate stands open this morning, with a notice nailed to it: WORKS PAID BY THE COUNCIL. OPEN BY ORDER.']] : []),
  ],
  ch2_academy: [
    ['calloway', "You came. Good. I don't send for people twice."],
    ['calloway', "From today the trial ring is the Academy's: the gong, the stakes, the purse. Lessons on Ember-day for anybody registered. You're registered."],
    ['calloway', "The Council sent me to find out what this town is training. You closed a rift at E. I'd like to see what that looks like when it isn't an accident."],
    { choice: [
      { label: "It wasn't an accident.", then: [['calloway', 'Then show me.']] },
      { label: 'Why does the Council care?', then: [['calloway', "The Council cares about anything it didn't predict. I care whether you keep your guard up."]] },
    ] },
    ['calloway', "One trial. Any you like. I'll be at the stakes."],
  ],
  ch2_after_bout: [
    ['calloway', 'Hm.'],
    ['calloway', "You drop your shoulder before you dodge. Everybody does. Most of them don't live to fix it. You will."],
    ['calloway', "That was earned. I don't say that to Lyle."],
    ['calloway', 'I need a second instructor. The smith, Vane. Kestrel Ford, they tell me. I mean to ask him.'],
    ['calloway', "Don't look at me like that. I know what he'll say. I'm asking anyway."],
  ],
  ch2_garrick_no: [
    ['garrick', 'Commander came by. Stood in my forge in her good cloak and asked me to teach.'],
    ['garrick', 'I said no.'],
    ['garrick', "She asked why. I said I've buried enough people I taught to swing a sword. She said she has too. Then she bought a whetstone she didn't need and left."],
    ['garrick', '...Decent woman. Still no.'],
  ],

  // ---------------------------------------------------------------- A Fair Price
  price_wake: (s) => [
    ['narrator', 'Before dawn a carriage came in by the east road, black and gold, with a crest on its door that somebody has painted over.'],
    ...(!s.town?.market ? [['narrator', "The Market District gate is open this morning. A card on it says the works have been paid for \"by a friend of the town\"."]] : []),
  ],
  ch2_offer: [
    ['gaunt', "There you are. Friend! I'd know you anywhere. Marcellus Gaunt, Guildmaster of the Gilded Compact. The Auction House is mine now, licence and all."],
    ['gaunt', "You'll wonder why a man like me comes to a town like this. I go where things are valuable before anybody else has noticed. And here I am. And here you are."],
    ['gaunt', "I'll be plain, because plain is a kindness. I'd like to buy your Mark."],
    ['player', 'My Mark.'],
    ['gaunt', "Not the hand. Heavens. The Mark. There are ways. You'd be rid of the Bureau, the audits, the High Assessor's little book. And you'd be rich. Name a figure."],
    { choice: [
      { label: 'No.', then: [['gaunt', "Of course not. Not today. Nobody says yes the first day, friend. It's the second day that's interesting."]] },
      { label: 'How much?', then: [
        ['gaunt', "Ten thousand gold. That's an opening, not an offer. Twenty. You see? It's a conversation."],
        ['player', 'No.'],
        ['gaunt', 'There it is. Good. A person should know their own price before they sell.']] },
    ] },
    ['gaunt', 'No offence taken. None at all. I shall buy other things in the meantime: finds, shards, oddments. I pay a fifth over anybody in the valley, and I remember who sells me what. A man should remember his friends.'],
    ['gaunt', "Your birthday is... no, don't tell me. I'll find out. I always do."],
  ],

  // ---------------------------------------------------------------- Cold Spots
  cold_wake: (s) => [
    ['system', 'Overnight readings. Hearth fires recorded in the settlement: thirty-one. Burning at dawn: twenty-four.'],
    ['system', 'Seven went out between midnight and two. No wind. No rain. Cause: not established.'],
    ['narrator', 'Last night was the full moon. Wren will tell anybody who stops that the fire in the Grand Tavern went out by itself at midnight, with the room full, and would not light again.'],
    ['narrator', `Out in the plaza the air is wrong in places: patches where your breath shows and the cobbles are white with frost. ${season(s) === 'Winter' ? 'Not winter frost: it is in a ring, and it does not melt where the sun is on it.' : `In ${season(s).toLowerCase()}. In the sun.`}`],
    ['system', 'Reading in those patches: below freezing. Host is advised that Rune Power does not return while standing in one.'],
  ],
  sank_wake: [
    ['system', 'Overnight readings. Fires burning at dawn: nineteen. The fountain in the plaza: flow recorded. Warmth: not recorded.'],
    { fx: 'shake' },
    ['narrator', 'Just before dawn there was a sound under the town like a cellar door slamming, very deep down. People came out in their nightclothes, and then they went south, toward the Festival Grounds.'],
  ],
  pit_1: [
    ['narrator', 'Where the Festival Grounds were there is a hole, oval, the size of the fairs that were held on it. The flagstones went down in one piece.'],
    ['narrator', 'Over it, the height of a house, the air has torn. It is the colour of the Crimson Rift and turns the same way, slowly. It is smaller. It is inside the town.'],
    ['system', 'Rift detected within the settlement. Classification: none on file. Temperature at its edge: the lowest recorded.'],
  ],
  pit_2: [
    ['lisle', 'Nobody goes near it. Nobody touches it. Nobody feeds it anything until I say so.'],
    ['percy', 'Feeds it, High Assessor?'],
    ['lisle', 'Rifts are fed or starved, Lyle. A young rift that is starved spreads. One that is fed stays where it is. The capital has done that arithmetic for ten years.'],
    ['lisle', 'By my order the Leisure District is closed from this hour. The tavern, the theatre, the grounds. Anybody inside will be out by noon.'],
    ['player', 'And then you feed it?'],
    ['lisle', 'And then I write to the Council, and the Council sends what a rift eats. That is not cruelty. That is how a town is kept.'],
  ],
  pit_3: [
    ['gaunt', "Terrible thing. Terrible. Friend, a word, since we're all standing here."],
    ['gaunt', "These things go where there's something to feed on, they say. Something warm. A Mark like yours, for instance."],
    ['gaunt', "I only mention it. There's a simple procedure. Painless, very nearly. And the rift would have nothing to come for. Think about it. No hurry. Well. Some hurry."],
    ['narrator', "Somebody is nailing Lisle's order to a post by the rope. The hammer is very loud."],
  ],

  // ---------------------------------------------------------------- An Empty Grate
  grate_wake: [
    { fx: 'shake' },
    ['narrator', "A tremor in the night, sharp, like a dropped plate. By morning there is news, and for once Wren did not start it: the chalk on the door of the Enchanter's Tower has cracked from top to bottom."],
    ['narrator', 'Whoever lives there has come out. She is standing at the Artisan gate with her arms folded, looking at the town as if it owes her money.'],
  ],
  // Without the lantern she will not talk. Where it is decides what she says.
  thessaly_no: (s) => (s.ch2?.porch === s.time.day ? [
    ['thessaly', "Don't. I'm busy being outside."],
    ['thessaly', "...Bram's lantern is on Tobin Reed's porch, I hear. Good. Let him have his day. Come back when it's in your hand."],
  ] : [
    ['thessaly', "No. Whatever you're selling. Go away."],
    ['thessaly', "You live in Bram Oakes's house, and you come to me with empty hands. Go home. Look under your floor. Then come back."],
  ]),
  ch2_grate: [
    ['narrator', 'She sees the lantern before she sees you. Her face does something complicated, and then stops doing it.'],
    ['thessaly', "That's Bram's."],
    ['thessaly', "Ten years I've walked past that house telling myself he'd gone east like a sensible man. Give it here. No. Keep it. It went to you. It knows what it's doing better than either of us."],
    ['thessaly', "Thessaly Wynd. I am not a mentor. I am a very old woman who is tired of watching fools hit rifts with swords."],
    ['thessaly', 'I argued with that man on his porch for twenty years. He was a Keeper. Do you know what that is? No. Of course not. Nobody does any more. That is rather the problem.'],
    ['thessaly', 'Every old town has a fire at the heart of it. Not a fire. A hearth. A thing that holds. Somebody keeps it: lives with it, feeds it, stays. That is a Keeper. Bram kept this one, and his mother before him, and hers.'],
    ['thessaly', 'Then the sky broke, and Bram walked into the wood with a lantern and held the worst of it shut with his own hands, until you came along and let him go.'],
    ['player', 'The Warden.'],
    ['thessaly', 'Yes. Your rift was a door, and he was the one holding it.'],
    ['narrator', 'Mira has come down from the Bureau at a run. She stops short and looks at Thessaly as though she has seen her face in a picture somewhere.'],
    ['thessaly', "Ashdown. You have your mother's way of standing. Don't. It makes my knees ache."],
    ['thessaly', "Here. This was hers. Half of it. The other half burned, and I have no wish to talk about the fire."],
    ['narrator', 'She hands Mira a book with a scorched spine. Mira holds it the way you hold a thing that might still be hot.'],
    ['mira', "This is her hand. This is my mother's hand."],
    ['thessaly', 'It is. Read it later. Read it somewhere nobody is watching. Not at the Bureau.'],
    ['thessaly', 'Now. The cold. Your High Assessor thinks there is a wound in this town, and she means to feed it.'],
    ['thessaly', "It's not a wound, you fool. It's an empty grate. Somebody took the stone out of it."],
    ['player', 'What stone?'],
    ['thessaly', 'Not here. Not today. I have said more words this morning than in the last three years, and I am going to sit down.'],
    ['thessaly', 'One more thing, since you will pester me otherwise. Years ago I asked a friend in the capital to send me anybody the crystals could not read. I expected to be dead first. You were quicker.'],
    ['thessaly', 'Come to the tower when you are ready to be told things you will not like. There is a way to make that fire of yours cover more than you. I will teach it when there is somebody beside you worth covering.'],
    ['system', 'Hearth temperature falling. Cause: absence.'],
    ['system', 'CHAPTER 2 — EMBERS IN THE WALL — COMPLETE.'],
  ],
};

// ---------------------------------------------------------------- The words of the places
export const CH2_TEXT = {
  // The hatch in the Cottage, once Chapter 2 has begun: Tobin's answer, in two lines.
  hatchCottage: [
    "The hatch by the west wall, with its iron ring. Tobin says the frame of the house went out of true the wet year, and pinched it shut.",
    'Raise the house on a proper timber frame and the boards will sit back where they belong. The Home Board lists a Timber House.',
  ],
  ladder: { name: 'Ladder', label: 'Climb up' },
  hearthFoot: (s) => [
    'The chimney comes down through the cellar and stands on a ring of stones much older than the house. They are black on the inside, as if a fire burned in them for a very long time.',
    s.home?.core === 'hearth' ? 'The stones are warm to the hand. Above them, through the floor, something beats, slow, like a heart asleep.' : 'The town was founded round a watch-fire, the old stories say. This is where it was.',
  ],
  post: [
    'An oak post holding up the floor. Names are cut into it one under another, in different hands. The oldest have worn nearly smooth.',
    'The last is cut deep and square: BRAM OAKES. Below it the wood is bare, with room for more.',
  ],
  shelves: [
    'Shelves of jars gone black, and a seed rack with every pocket empty and labelled in a square hand: TURNIP. BEAN. TURNIP (BETTER).',
    'Somebody meant to come back for the spring planting.',
  ],
  trunk: [
    "A trunk. In it, a pipe with no tobacco, a scarf folded square, and a felt hat with the brim gone soft.",
    'Tobin said Bram took his coat and left his hat. This is the hat.',
  ],
  lanternHook: [
    'An old lantern hangs on an iron hook in a niche beside the stones, dark and furred with ten years of dust.',
  ],
  niche: ['The niche where the lantern hung. A candle stub burns in it now. You do not remember lighting it.'],
  chessTake: [
    'A chessboard in its box, the pieces in their slots. Folded in the lid, a slip of paper: a game written out move by move in two hands, and stopped halfway.',
    'The last line is in the square hand: Your move, T. You take it with you.',
  ],
  chessHome: [
    "Bram's chessboard, set out on a little table by his chair, the game as he left it. It is Tobin's move.",
    'You have not touched the pieces. It does not feel like your game.',
  ],
  hook: ["Bram's lantern, on a peg by the door. You take it with you when you go out, and hang it here when you come in.", 'It has not gone out once.'],
  // The coach stop and the halls.
  coach: ['The capital coach, dusty to the windows. The coachman is asleep on the box with his hat over his face.'],
  eastPost: ['EAST ROAD. The coach for the capital comes in this way on Gale-days. Beyond the post the road goes on into the trees.'],
  academySign: (s) => s.flags?.academy_open ? 'COMBAT ACADEMY. Lessons have begun. Ember-day drills for all registered Ascendants, by order of Commander Calloway.' : 'COMBAT ACADEMY. Lessons have not begun; the yard and the trial ring are open to registered Ascendants.',
  academyShut: 'COMBAT ACADEMY. The door is locked. Lessons have not begun.',
  auctionSign: (s) => s.flags?.gaunt_arrived ? 'AUCTION HOUSE. Licensed by the Bureau. Open eight till six. Friends welcome.' : 'AUCTION HOUSE. A notice on the door: no sales until the hall has its licence.',
  auctionShut: 'AUCTION HOUSE. The doors are chained. No sales until the hall has its licence.',
  storeShut: 'A card in the window of the provisions store, in a shaky hand: CLOSED TODAY. Tobin is on the bench by his door.',
  fountainDead: ['You drink from the old fountain. The water is cold, and it is only water.', 'Nothing happens. For the first time since you came, nothing happens at all.'],
  coldSpot: ['A patch of air where your breath smokes and the cobbles are white with frost. Standing in it, you feel your strength stop coming back, the way a tide stops.'],
  order: ['BY ORDER OF THE HIGH ASSESSOR. The Leisure District is closed until further notice. Nobody is to approach the Festival Grounds. Signed: C. Lisle.'],
  leisureShut: ['LEISURE DISTRICT. Roped off, with the High Assessor\'s order nailed to the post: closed until further notice.', 'Beyond the gate the air shimmers, and it is cold enough to see your breath.'],
  tavernCold: ['The hearth is dead. Somebody has laid a new fire in it three times, by the look of it, and three times it has gone out.'],
  forgeFire: ['The forge fire, banked high. Of every fire in town, this is the one that will not go out. Garrick says it would not dare.'],
};

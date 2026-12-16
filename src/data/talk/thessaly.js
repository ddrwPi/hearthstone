// Thessaly Wynd, 72, the Enchanter. Out of her tower from the morning the ward cracks; until the last scene of
// Chapter 2 is played her conversation is the quest's (systems/story2.js), so every line here waits for ch2_done.
// Bondable, kin only. She argued about Keepers with Bram on his porch for twenty years and now argues with Tobin.
// Her week (story/townsfolk.md): Moon-day nights on her roof watching the sky, Hearth-day in the Arcane Library
// arguing with the books, Star-day evenings at the Sanctuary, alone.
// Not in Chapter 2: the lens, her list, Mira's mother's name, who took the stone, or what it was. She may say the
// crystals were "cut from something older", and that she asked for you to be sent here.
// Voice: sharp-tongued, throws things, grudging love. "I am not a mentor." She hears only big news.
// Format and rules: TALK_SYSTEM.md §6 and §13. Ids are permanent once shipped; change the words, never the id.
const DONE = { 'flag.ch2_done': true };

export default {
  id: 'thessaly',
  gossipDelay: 3, // days before news reaches them (TALK_SYSTEM.md §9)
  gossipMinSize: 3, // hears only big news (TALK_SYSTEM.md §9)
  temper: { bright: 1, fine: 5, low: 2, busy: 2 }, // the morning mood's leanings (systems/life.js, TALK_SYSTEM.md §9)

  beats: [
    { id: 'thessaly_not_mentor', gate: DONE,
      say: "You again. I said come when you're ready to be told things you won't like. Are you? No. Sit anyway.",
      more: ["I'll say this once. You don't fight it, and you don't feed it. A grate wants a fire. That is all you're getting today.",
        "And don't call me teacher. I am not a mentor. I am a woman with a teapot and a great deal of regret."],
      bark: "I am not a mentor." },
    { id: 'thessaly_lesson', gate: { ...DONE, 'npc.hearts': '>=1' },
      say: "The lesson keeps until there's somebody beside you worth covering. Don't bring me the Lyle boy and tell me he counts.",
      more: ["...Well. He might. Eventually. Feed him first.",
        "Your fire covers you. It can cover more. Most people who could do that are dead. I'd like you not to be."],
      bark: "Somebody worth covering." },
    { id: 'thessaly_porch', gate: { ...DONE, 'npc.hearts': '>=1' },
      say: "Bram's porch had one good chair, and he sat in it. Twenty years I argued with that man from the step.",
      more: ["He thought keeping was a job. I thought it was a tragedy. We were both right, which made it a very long argument.",
        "He made terrible tea. I drank it anyway. Don't make me say anything else nice about him."],
      bark: "One good chair. His." },
    { id: 'thessaly_crystals', gate: { ...DONE, 'npc.hearts': '>=2' },
      say: "The crystal at the Bureau flickered when it read you, I hear. Good. It remembers.",
      more: ["They were cut from something older, all of them. Something that measured a different thing. Don't ask me what. You'll find out, and you won't like it.",
        "Your High Assessor thinks the crystals are fair. They are. They are perfectly fair at measuring the wrong thing."],
      bark: "It remembers." },
    { id: 'thessaly_mira', gate: { ...DONE, 'npc.hearts': '>=2' },
      say: "Ashdown hasn't slept, I'm told. Good. Some books you oughtn't sleep through.",
      more: ["Bring her tea. She'll take it too sweet. Let her.",
        "She'll come to you with questions. Don't answer them. You'd be wrong, and she'd write it down."],
      bark: "Some books you don't sleep through." },
    { id: 'thessaly_asked', gate: { ...DONE, 'npc.hearts': '>=3' },
      say: "My friend in the capital owed me a favour. You're the favour. Dreadful handwriting, my friend. They read mine well enough.",
      more: ["I burn their letters once I've read them. It takes a week to read them. It saves answering.",
        "Don't go looking for my friend. You'll meet them when they're ready. They're even slower than I am."],
      bark: "Dreadful handwriting." },
  ],

  react: [
    // Supper at the house (systems/supper.js). She hears only big news, so this plays only when she was a guest.
    { id: 'thessaly_react_supper_came', when: { ...DONE, 'npc.knows.supper': 'saw' }, cooldown: 6,
      say: "Your table wobbles. Your soup was adequate. I'd come again, if asked. I'm not asking to be asked." },
  ],

  situational: [
    { id: 'thessaly_moonday', when: { ...DONE, 'time.weekday': 'Moon' },
      say: "Moon-day. Tonight I'll be on my roof, watching the sky. Don't ask what for. It's always there. That's the trouble with it." },
    { id: 'thessaly_hearthday', when: { ...DONE, 'time.weekday': 'Hearth' },
      say: "Hearth-day. I'll be in the Library later, arguing with the books. The books are losing." },
    { id: 'thessaly_starday', when: { ...DONE, 'time.weekday': 'Star' },
      say: "Star-day. I go to the Sanctuary of an evening. Alone. That is the entire arrangement." },
    { id: 'thessaly_cold', when: { ...DONE, 'quest.q2_cold': 'done', 'flag.ch3_done': '!' },
      say: "Everyone in this town is cold, and you're standing in it like a kettle. Don't look so pleased. It isn't a compliment. It's a symptom." },
    { id: 'thessaly_open_door', when: { ...DONE, 'place.spot': 'artisan_out' },
      say: "My door's open. That doesn't mean come in. It means the ward's broken. Two different things." },
    { id: 'thessaly_rain', when: { ...DONE, 'time.weather': 'rain' },
      say: "Rain. Good. Everybody looks at their feet in the rain. Nobody looks at towers." },
    { id: 'thessaly_rusty', when: { ...DONE, 'you.weapon': 'rusty_sword' },
      say: "That sword is a crime against iron. Go and see Vane before it falls apart in a rift and takes you with it." },
    { id: 'thessaly_hurt', when: { ...DONE, 'you.hpPct': '<0.35' },
      say: "You're bleeding on my step. Go away and come back unbleeding." },
  ],

  greet: [
    { id: 'thessaly_greet_away', when: { ...DONE, 'npc.awayDays': '>=5' },
      say: "Days. I'd assumed you were dead. I'd started on something rude to say at the funeral." },
    { id: 'thessaly_greet_early', when: { ...DONE, 'time.hour': '<8' },
      say: "It's barely morning. I haven't thrown anything yet. Don't make me start early." },
    { id: 'thessaly_greet_late', when: { ...DONE, 'time.hour': '>=21' },
      say: "It's late. Old women sleep. Old women also lie about sleeping. What is it?" },
    { id: 'thessaly_greet_again_1', when: { ...DONE, 'npc.saidToday': true }, cooldown: 2, say: "Again? I've run out of things to throw." },
    { id: 'thessaly_greet_again_2', when: { ...DONE, 'npc.saidToday': true }, cooldown: 2, say: "You're back. I'm not surprised. I'm disappointed. They're close cousins." },
    // Today's mood (TALK_SYSTEM.md §9). Weight 0.5 lets the away, early, late and "again" greetings win when they apply.
    { id: 'thessaly_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...DONE }, say: "Oh, it's you. Sit. I'm in a tolerable mood and I'd like to waste it on somebody." },
    { id: 'thessaly_greet_bright_2', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...DONE }, say: "I've thrown nothing today. It's a record. Don't spoil it." },
    { id: 'thessaly_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, when: { ...DONE }, say: "You. I'm not fit company today. That's never stopped you. Sit." },
    { id: 'thessaly_greet_low_2', mood: 'low', weight: 0.5, cooldown: 3, when: { ...DONE }, say: "Hm. The pot's cold and so am I. Talk if you must." },
    { id: 'thessaly_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...DONE }, say: "Don't touch that. Or that. I'm in the middle of something older than you. Talk at my back." },
    { id: 'thessaly_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...DONE }, say: "Busy. Books. Say it, and I'll answer when they let me." },
    { id: 'thessaly_greet_rain_1', when: { ...DONE, 'time.weather': 'rain' }, weight: 0.8, cooldown: 3, say: "Wet. Of course you are. Under the step. Not the whole step. That end." },
    { id: 'thessaly_greet_rain_2', when: { ...DONE, 'time.weather': 'rain' }, weight: 0.8, cooldown: 3, say: "You've walked through rain to be shouted at. I respect the commitment." },
  ],

  smalltalk: [
    { id: 'thessaly_heart0_1', when: { ...DONE, 'npc.hearts': [0, 1] }, say: "Don't stand there. Stand there. ...No, there. Better. Now go away." },
    { id: 'thessaly_heart0_2', when: { ...DONE, 'npc.hearts': [0, 1] }, say: "If you're going to visit, bring tea. Mendleaf. Not the dust they sell as mendleaf in the capital." },
    { id: 'thessaly_heart0_3', when: { ...DONE, 'npc.hearts': [0, 1] }, say: "Everyone in this town hits things. Hit fewer things. Think more. You'll live longer, and I'll have fewer funerals not to go to." },
    { id: 'thessaly_heart2_1', when: { ...DONE, 'npc.hearts': [2, 3] }, say: "You keep coming round. I'd hoped the novelty would wear off. For you, I mean. Not for me." },
    { id: 'thessaly_heart2_2', when: { ...DONE, 'npc.hearts': [2, 3] }, say: "Tobin Reed came up to argue with me about his grandmother's stories. He's wrong about everything in exactly the way Bram was. It's very restful." },
    { id: 'thessaly_heart4_1', when: { ...DONE, 'npc.hearts': '>=4' }, say: "I chalked that ward on my door to keep the world out. It worked for ten years. That's the trouble with things that work." },
    { id: 'thessaly_heart4_2', when: { ...DONE, 'npc.hearts': '>=4' }, say: "I'll say this once. I'm glad it was you who got Bram's house. Now forget I spoke." },
    { id: 'thessaly_low_1', mood: 'low', when: { ...DONE }, say: "I dreamed of Bram's porch. The good chair was empty, and I still wouldn't sit in it.",
      more: ["Don't look at me like that. Old women are allowed one bad day a week. I'm using mine."] },
  ],

  topicNames: { bram: 'Bram' },

  about: {
    tobin: [{ id: 'thessaly_about_tobin', when: DONE, say: "Tobin Reed. His grandmother told him the truth and he called it a fairy tale. He should have listened. So should I, to mine." }],
    mira: [{ id: 'thessaly_about_mira', when: DONE, say: "Ashdown apologises to furniture. Somebody should apologise to her." }],
    garrick: [{ id: 'thessaly_about_garrick', when: DONE, say: "The smith's is the one honest fire on that lane. Tell him I said so and I'll deny it." }],
    lio: [{ id: 'thessaly_about_lio', when: DONE, say: "The herbalist steeps her tea too long. She'll learn, or I'll die. Either way I'm drinking it." }],
    percy: [{ id: 'thessaly_about_percy', when: DONE, say: "Lyle. A puppy in a cloak. Somebody has told that boy his whole life he isn't enough. Somebody wants a book thrown at them. Not him. Feed him." }],
    lisle: [{ id: 'thessaly_about_lisle', when: DONE, say: "Corvina Lisle. Clever, honest, and wrong about a measuring stick. I'll not throw anything at her. Yet." }],
    calloway: [{ id: 'thessaly_about_calloway', when: DONE, say: "An A-rank who reads her daughter's letters twice. She'll do." }],
    gaunt: [{ id: 'thessaly_about_gaunt', when: DONE, say: "Marcellus Gaunt. I know the kind. They put a price on a thing so they never have to find out what it's worth." }],
    sable: [{ id: 'thessaly_about_sable', when: DONE, say: "The girl on the gate is thinner than she ought to be, and not in the body. Tell her to drink her tea while it's hot. She'll know what I mean." }],
    bram: [{ id: 'thessaly_about_bram', when: DONE, say: "Bram Oakes. Widower, Keeper, bad tea, worse chess. He held this town for forty years and the sky for ten, and nobody thanked him. I should have. I was busy being right." }],
  },

  barks: [
    { id: 'thessaly_bark_go', when: DONE, say: "Go away." },
    { id: 'thessaly_bark_fool', when: DONE, say: "Fool. Well. Come here, fool." },
    { id: 'thessaly_bark_tea', when: DONE, say: "Bring tea, or don't come." },
    { id: 'thessaly_bark_hit', when: DONE, say: "Stop hitting things." },
  ],
};

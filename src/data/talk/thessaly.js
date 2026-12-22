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
      say: "I warned you that you wouldn't like what I had to say about that rift. Sit down and hear me out.",
      more: [
        ["What should I do about the rift?", "First we find the missing stone. Then we can light the fire under the grounds again. Until then, keep that sword of yours out of the rift."],
        ["Does this make you my teacher?", "One lesson on wards. That was the deal. I draw the line at marking homework."],
      ],
      bark: "I am not a mentor." },
    { id: 'thessaly_lesson', gate: { ...DONE, 'npc.hearts': '>=1', 'flag.ward_wide': '!' },
      say: "Bring someone who fights beside you and I'll show you how to protect them. Preferably someone who can stand still for five minutes.",
      more: [
        ["Who should I bring to the lesson?", "Pick someone you trust. If you spend the whole lesson watching your own back, you'll learn nothing."],
        ["What will we be learning?", "That fire of yours can protect others as well as you. Most people who knew how to do that are dead. I'd prefer you stayed alive."],
      ],
      bark: "Bring a companion for the lesson." },
    { id: 'thessaly_porch', gate: { ...DONE, 'npc.hearts': '>=1' },
      say: "Bram's porch had one good chair, and he sat in it. Twenty years I argued with that man from the step.",
      more: [
        ["What did you argue with Bram about?", "Bram said tending the hearth was his job. I kept telling him the town was asking too much of one man."],
        ["Why keep going back?", "Bram made terrible tea. I went back for a cup every week. Make of that what you will."],
      ],
      bark: "Bram always took the good chair." },
    { id: 'thessaly_crystals', gate: { ...DONE, 'npc.hearts': '>=2' },
      say: "The crystal at the Bureau flickered when it read you, I hear. Good. It remembers.",
      more: [
        ["What does the crystal remember?", "They cut those crystals from something much older. You won't like finding out what it used to measure."],
        ["Is Lisle wrong to trust it?", "Your High Assessor thinks the crystals are fair. They are. They are perfectly fair at measuring the wrong thing."],
      ],
      bark: "So your crystal flickered." },
    { id: 'thessaly_mira', gate: { ...DONE, 'npc.hearts': '>=2' },
      say: "Ashdown's been up all night reading her mother's book. I wondered how long she'd last before she opened it.",
      more: [
        ["Can I do anything for Mira?", "Take Ashdown some tea when she's reading. She'll put far too much honey in it. Let her."],
        ["What if she asks me about the book?", "If Ashdown asks you about the book, admit you don't know. She writes down everything you tell her."],
      ],
      bark: "Some books you don't sleep through." },
    { id: 'thessaly_asked', gate: { ...DONE, 'npc.hearts': '>=3' },
      say: "I asked a friend in the capital to send me anyone the crystals couldn't read. That's how you ended up here.",
      more: [
        ["Still in touch with your friend?", "My friend's handwriting is dreadful. I spend a week deciphering each letter, then burn it."],
        ["Could I meet them?", "Leave my friend in the capital alone. You'll meet when they're ready, which at this rate may take a while."],
      ],
      bark: "Still deciphering that letter." },
  ],

  react: [
    // Supper at the house (systems/supper.js). She hears only big news, so this plays only when she was a guest.
    { id: 'thessaly_react_supper_came', when: { ...DONE, 'npc.knows.supper': 'saw' }, cooldown: 6,
      say: "Your table wobbles. Supper was decent, though. I'd come again if you asked." },
  ],

  situational: [
    { id: 'thessaly_moonday', when: { ...DONE, 'time.weekday': 'Moon' },
      say: "Moon-day. Tonight I'll be on my roof, watching the sky. Don't ask what for. It's always there. That's the trouble with it." },
    { id: 'thessaly_hearthday', when: { ...DONE, 'time.weekday': 'Hearth' },
      say: "I spend Hearth-days in the Library correcting the books. Somebody has to." },
    { id: 'thessaly_starday', when: { ...DONE, 'time.weekday': 'Star' },
      say: "I like a quiet evening at the Sanctuary on Star-days. You can visit me some other time." },
    { id: 'thessaly_cold', when: { ...DONE, 'quest.q2_cold': 'done', 'flag.ch3_done': '!' },
      say: "Everyone in town is shivering, and you're giving off heat like a kettle on the boil. That's a symptom, in case you thought I was paying you a compliment." },
    { id: 'thessaly_open_door', when: { ...DONE, 'place.spot': 'artisan_out' },
      say: "My tower door's open because the ward broke. You still have to knock." },
    { id: 'thessaly_rain', when: { ...DONE, 'time.weather': 'rain' },
      say: "Rain. Good. Everybody looks at their feet in the rain. Nobody looks at towers." },
    { id: 'thessaly_rusty', when: { ...DONE, 'you.weapon': 'rusty_sword' },
      say: "That sword is a crime against iron. See Vane before it falls apart in a rift and takes you with it." },
    { id: 'thessaly_hurt', when: { ...DONE, 'you.hpPct': '<0.35' },
      say: "You're bleeding. Go and find a healer before you get any worse." },
  ],

  greet: [
    { id: 'thessaly_greet_away', when: { ...DONE, 'npc.awayDays': '>=5' },
      say: "You've been gone for days. I thought you were dead. I'd already started writing something rude to say at the funeral." },
    { id: 'thessaly_greet_early', when: { ...DONE, 'time.hour': '<8' },
      say: "It's barely morning. I haven't thrown anything yet. Don't make me start early." },
    { id: 'thessaly_greet_late', when: { ...DONE, 'time.hour': '>=21' },
      say: "It's late. Old women sleep. Old women also lie about sleeping. What is it?" },
    { id: 'thessaly_greet_again_1', when: { ...DONE, 'npc.saidToday': true }, cooldown: 2, say: "Again? I've run out of things to throw." },
    { id: 'thessaly_greet_again_2', when: { ...DONE, 'npc.saidToday': true }, cooldown: 2, say: "Back already? I thought I'd bought myself an hour at least." },
    // Today's mood (TALK_SYSTEM.md §9). Weight 0.5 lets the away, early, late and "again" greetings win when they apply.
    { id: 'thessaly_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...DONE }, say: "Oh, it's you. Sit. I'm in a tolerable mood and I'd like to waste it on somebody." },
    { id: 'thessaly_greet_bright_2', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...DONE }, say: "I've thrown nothing today. It's a record. Don't spoil it." },
    { id: 'thessaly_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, when: { ...DONE }, say: "You. I'm not fit company today. That's never stopped you. Sit." },
    { id: 'thessaly_greet_low_2', mood: 'low', weight: 0.5, cooldown: 3, when: { ...DONE }, say: "Hm. The pot's cold and so am I. Talk if you must." },
    { id: 'thessaly_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...DONE }, say: "Don't touch that. Or that. I'm working on something older than you. I can hear you without turning round." },
    { id: 'thessaly_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...DONE }, say: "I'm busy reading. Say what you've got to say and I'll answer when I get to the end of the page." },
    { id: 'thessaly_greet_rain_1', when: { ...DONE, 'time.weather': 'rain' }, weight: 0.8, cooldown: 3, say: "You're soaked. Find somewhere dry before you start sneezing on me." },
    { id: 'thessaly_greet_rain_2', when: { ...DONE, 'time.weather': 'rain' }, weight: 0.8, cooldown: 3, say: "You've walked through rain to be shouted at. I respect the commitment." },
  ],

  smalltalk: [
    { id: 'thessaly_heart0_1', when: { ...DONE, 'npc.hearts': [0, 1] }, say: "You're standing in my light. A bit to the left... Much better. Now go away." },
    { id: 'thessaly_heart0_2', when: { ...DONE, 'npc.hearts': [0, 1] }, say: "If you're going to visit, bring tea. Mendleaf. Not the dust they sell as mendleaf in the capital." },
    { id: 'thessaly_heart0_3', when: { ...DONE, 'npc.hearts': [0, 1] }, say: "Everyone in this town reaches for a sword first. Try using your head for a change. I'd rather you lived to annoy me another day." },
    { id: 'thessaly_heart2_1', when: { ...DONE, 'npc.hearts': [2, 3] }, say: "You keep coming round. I'd hoped the novelty would wear off. For you, I mean. Not for me." },
    { id: 'thessaly_heart2_2', when: { ...DONE, 'npc.hearts': [2, 3] }, say: "Tobin Reed came up to argue about his grandmother's stories. He's wrong in exactly the way Bram was. It's very restful." },
    { id: 'thessaly_heart4_1', when: { ...DONE, 'npc.hearts': '>=4' }, say: "I chalked that ward on my door to keep the world out. It worked for ten years. That's the trouble." },
    { id: 'thessaly_heart4_2', when: { ...DONE, 'npc.hearts': '>=4' }, say: "I'll say this once. I'm glad it was you who got Bram's house. Now forget I spoke." },
    { id: 'thessaly_low_1', mood: 'low', when: { ...DONE }, say: "I dreamed of Bram's porch. The good chair was empty, and I still wouldn't sit in it.",
      more: [
        ["You miss Bram, don't you?", "I miss the old fool. I think I'm entitled to one bad day for that."],
      ] },
  ],

  topicNames: { bram: 'Bram' },

  about: {
    tobin: [{ id: 'thessaly_about_tobin', when: DONE, say: "Tobin Reed. His grandmother told him the truth and he called it a fairy tale. He should have listened. So should I." }],
    mira: [{ id: 'thessaly_about_mira', when: DONE, say: "Ashdown apologises to furniture. Somebody should apologise to her." }],
    garrick: [{ id: 'thessaly_about_garrick', when: DONE, say: "Vane's the only smith on that lane whose fire I'd trust. Tell him I said so and I'll deny it." }],
    lio: [{ id: 'thessaly_about_lio', when: DONE, say: "The herbalist steeps her tea too long. She'll learn, or I'll die. Either way I'm drinking it." }],
    percy: [{ id: 'thessaly_about_percy', when: DONE, say: "Lyle. A puppy in a cloak. Somebody has told that boy all his life he isn't enough. Feed him." }],
    lisle: [{ id: 'thessaly_about_lisle', when: DONE, say: "Corvina Lisle. Clever, honest, and wrong about a measuring stick. I'll not throw anything at her. Yet." }],
    calloway: [{ id: 'thessaly_about_calloway', when: DONE, say: "An A-rank who reads her daughter's letters twice. She'll do." }],
    gaunt: [{ id: 'thessaly_about_gaunt', when: DONE, say: "Gaunt offered to buy two of my books. Didn't even open them before he named a price." }],
    sable: [{ id: 'thessaly_about_sable', when: DONE, say: "That girl at the gate's wearing herself thin, and a good meal won't fix it. Remind her to drink her tea." }],
    bram: [{ id: 'thessaly_about_bram', when: DONE, say: "Bram Oakes was a Keeper. Terrible at tea, worse at chess. He looked after this town for forty years and held up the sky for ten. I never thanked him." }],
  },

  barks: [
    { id: 'thessaly_bark_go', when: DONE, say: "Go away." },
    { id: 'thessaly_bark_fool', when: DONE, say: "Fool. Well. Come here, fool." },
    { id: 'thessaly_bark_tea', when: DONE, say: "Bring tea, or don't come." },
    { id: 'thessaly_bark_hit', when: DONE, say: "Stop hitting things." },
  ],
};

// High Assessor Corvina Lisle, 52, Unmarked: came on the Gale-day coach to audit Mira, re-assayed you (E again)
// and logged a fault "in the record". A second desk on the Bureau terrace; lodges at the inn; luncheon at the
// fountain from twelve to one. After the grounds sink she closes the Leisure District and means to write to the
// Council so the rift can be "fed". Not bondable (no hearts). She speaks as v_lisle.
// Voice: precise, fair, wrong for decent reasons. A miller's daughter the Assay made into someone: "The crystal
// does not care who your mother was. That is the entire point of it." (story/characters.md)
// Every line is gated to Chapter 2 or later (she names people the lint keeps back until then).
// Format and rules: TALK_SYSTEM.md §6 and §13. Ids are permanent once shipped; change the words, never the id.
const CH2 = { 'story.chapter': '>=2' };

export default {
  id: 'lisle',
  gossipDelay: 2, // days before news reaches them (TALK_SYSTEM.md §9)
  temper: { bright: 0, fine: 7, low: 1, busy: 3 }, // the morning mood's leanings (systems/life.js, TALK_SYSTEM.md §9)

  beats: [
    { id: 'lisle_fault', gate: { ...CH2, 'flag.reassayed': true, 'npc.talks': '>=1' },
      say: "You'll want to know what “a fault in the record” means. It means one of us is wrong, and I don't yet know which. I find that very uncomfortable.",
      more: ["If the crystal is right, you didn't close that rift. If you closed it, the crystal is wrong. Crystals are not wrong. You see my difficulty.",
        "I don't sign what I can't stand behind, so I haven't signed it. Assessor Ashdown thinks that's ominous. It's only careful."],
      bark: "One of us is wrong." },
    { id: 'lisle_miller', gate: { ...CH2, 'flag.reassayed': true, 'npc.talks': '>=3' },
      say: "My father was a miller. Before the Sundering, a miller's daughter became a miller's wife. Then the crystal came, and it didn't care.",
      more: ["The crystal does not care who your mother was. That is the entire point of it. I said so to the Council the day I was sworn.",
        "So you'll forgive me if I trust it a little further than you'd like."],
      bark: "It didn't care. That's the point." },
    { id: 'lisle_arithmetic', gate: { ...CH2, 'quest.q2_cold': 'done' },
      say: "I know what's being said. That I mean to feed the town to it. I mean to feed it what keeps it in its place, and keep the town.",
      more: ["The capital has done this arithmetic for ten years. A starved rift spreads. I have seen the maps. I've seen the villages that aren't on them any more.",
        "If there were another answer, Assessor Ashdown would have found it in a footnote. She's looked. I've watched her look."],
      bark: "Arithmetic. Not cruelty." },
    { id: 'lisle_grate', gate: { 'flag.ch2_done': true },
      say: "The woman from the tower called it “an empty grate”. That isn't in any classification I know. I've written it down anyway.",
      more: ["She has no rank, no post and a great many opinions. I recognise the type. I was the type.",
        "I have held my letter to the Council back a week. On no evidence. I want that on the record, since I keep the record."],
      bark: "An empty grate. Noted." },
  ],

  react: [
    { id: 'lisle_react_bram', when: { ...CH2, 'npc.knows.bram': ['saw', 'heard'] }, once: true,
      say: "The Warden had a name. Bram Oakes, householder, of this parish. There is no column for that. I've ruled one." },
    { id: 'lisle_react_trial', when: { ...CH2, 'npc.knows.trial': ['saw', 'heard'], 'you.rank': 'E' }, cooldown: 10,
      say: "The Commander tells me you fought well, at E. I've noted it. I seem to keep noting it." },
    { id: 'lisle_react_find', when: { ...CH2, 'npc.knows.find': ['saw', 'heard'], 'quest.q2_price': ['active', 'done'] }, cooldown: 10,
      say: "An appraised find. Declared, I hope. The Guildmaster pays well, I'm told. Declare it anyway." },
    { id: 'lisle_react_gate', when: { ...CH2, 'npc.knows.gate': ['saw', 'heard'], 'you.rank': 'E' }, cooldown: 10,
      say: "A gate cleared at E. Another line in a column that won't add up." },
  ],

  situational: [
    { id: 'lisle_luncheon', when: { ...CH2, 'time.hour': 12, 'place.spot': 'fountain_side' },
      say: "Twelve to one, I take my luncheon here. So does Assessor Ashdown. We have agreed not to discuss work. We have not agreed what else to discuss." },
    { id: 'lisle_starday', when: { ...CH2, 'time.weekday': 'Star', 'time.hour': '<18' },
      say: "Star-day. Lyle reports at four. His reports are punctual. That is all I will say about them." },
    { id: 'lisle_galeday', when: { ...CH2, 'time.weekday': 'Gale' },
      say: "Gale-day. The coach takes my reports east. I read each one a last time before it goes. I have never changed a word. I read them anyway." },
    { id: 'lisle_cold', when: { ...CH2, 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "Fires recorded in this settlement: thirty-one. Burning at dawn: fewer each day. I have a column for it. I'd prefer not to need one." },
    { id: 'lisle_rain', when: { ...CH2, 'time.weather': 'rain' },
      say: "Rain. My ledgers stay dry. That is the only thing about rain I have ever had an opinion on." },
    { id: 'lisle_evening', when: { ...CH2, 'time.hour': '>=18' },
      say: "After six I am not the High Assessor. I am a lodger at Mother Agathe's who has been told to finish her soup." },
  ],

  greet: [
    { id: 'lisle_greet_first', when: { ...CH2, 'npc.met': '!' }, say: "Good day. Lisle. We met at the coach. You'll have noticed I don't forget." },
    { id: 'lisle_greet_late', when: { ...CH2, 'time.hour': '>=21' }, say: "It is after hours. I am still precise after hours. Go on." },
    { id: 'lisle_greet_again', when: { ...CH2, 'npc.saidToday': true }, cooldown: 2, say: "Again. Is there something further for the record?" },
    // Today's mood (TALK_SYSTEM.md §9). Weight 0.5 lets the first, late and "again" greetings win. She has no bright days.
    { id: 'lisle_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Good day. Forgive me if I'm brief. I'm not at my most exact today." },
    { id: 'lisle_greet_low_2', mood: 'low', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Yes. Go on. You have most of my attention, which is less than usual." },
    { id: 'lisle_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "One moment. I'm totalling a column. ...Four hundred and six. Go on." },
    { id: 'lisle_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Plainly and quickly, please. I have six ledgers open and I intend to close them all before supper." },
  ],

  smalltalk: [
    { id: 'lisle_chat_fair', when: CH2, say: "I measure things because measuring is fair. Nobody has yet shown me a fairer thing. I keep looking." },
    { id: 'lisle_chat_footnotes', when: CH2, say: "Assessor Ashdown keeps ten years of ledgers in perfect order and a great deal of herself in the footnotes. I read the footnotes." },
    { id: 'lisle_chat_punctual', when: CH2, say: "Your partner reports every Star-day at four. At five to four he is outside my door. He is the most punctual young man I have ever been sent. I told him so. He went quite pink." },
    { id: 'lisle_chat_licence', when: { ...CH2, 'quest.q2_price': ['active', 'done'] }, say: "The Guildmaster's licence is in order. I checked it three times. I would have liked to find something wrong with it. That isn't a reason. I know it isn't." },
    { id: 'lisle_low_1', mood: 'low', when: { ...CH2 }, say: "I made an error today. In a sum. A small one. I found it within the hour, and I have been unsettled ever since.",
      more: ["It isn't the error. Errors are ordinary. It's that I very nearly didn't find it."] },
  ],

  about: {
    mira: [{ id: 'lisle_about_mira', when: CH2, say: "Ashdown's are the best-kept ledgers on the frontier. She thinks I came to find fault. I came to find out." }],
    percy: [{ id: 'lisle_about_percy', when: CH2, say: "Lyle tries very hard. I've had clerks who tried less and did more. I'd take Lyle." }],
    calloway: [{ id: 'lisle_about_calloway', when: CH2, say: "The Commander and I disagree on nearly everything and respect each other entirely. It saves a great deal of time." }],
    tobin: [{ id: 'lisle_about_tobin', when: CH2, say: "The shopkeeper's flour is honest weight. I can tell by lifting it. My father was a miller. I told Mr Reed so, and he gave me a turnip." }],
    gaunt: [{ id: 'lisle_about_gaunt', when: { ...CH2, 'quest.q2_price': ['active', 'done'] }, say: "Mr Gaunt wished me happy birthday. I have told nobody in this town my birthday. It is in my file. I should like to know who has been reading my file." }],
    thessaly: [{ id: 'lisle_about_thessaly', when: { 'flag.ch2_done': true }, say: "Miss Wynd and I have exchanged eleven words. Nine of them were hers." }],
  },

  barks: [
    { id: 'lisle_bark_noted', when: CH2, say: "Noted." },
    { id: 'lisle_bark_luncheon', when: { ...CH2, 'time.hour': 12 }, say: "Twelve o'clock. Luncheon." },
    { id: 'lisle_bark_rope', when: { 'quest.q2_cold': 'done', 'flag.ch3_done': '!' }, say: "Behind the rope, please." },
  ],
};

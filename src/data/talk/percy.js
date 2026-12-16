// Percy Lyle, 19, D-rank of House Lyle: your "partner", sent on the Gale-day coach to watch you and report to the
// High Assessor every Star-day. Bondable from the day he comes (hearts 0 to 4 matter; his heart events wait for
// the talk system's step 6). Chapter 2: the coach, the Academy, the Guildmaster, the rope at the pit, Soot.
// His week (story/townsfolk.md): Ember-day drills, Gale-day letters home rewritten six times, Hearth-day
// "inspections", Star-day at the Bureau hoping for a promotion. He idolises Sable, is afraid of horses, can't swim,
// and is at war with Tobin over turnips and with Soot over everything. Never let him learn (or hint that he knows)
// how he came by his rank.
// Voice: pompous, nervous, kind underneath; quotes the Ascendant Code. "As a D-rank Ascendant of House Lyle, I am
// obliged to— is that a goose?"
// Every line is gated to Chapter 2 or later (he names people the lint keeps back until then).
// Format and rules: TALK_SYSTEM.md §6 and §13. Ids are permanent once shipped; change the words, never the id.
const CH2 = { 'story.chapter': '>=2' };
const ACADEMY = ['active', 'done']; // quest.q2_lessons: the Academy has opened
const GAUNT = ['active', 'done']; // quest.q2_price: the Guildmaster has come
const COLD = ['active', 'done']; // quest.q2_cold: the fires have started going out

export default {
  id: 'percy',
  gossipDelay: 2, // days before news reaches them (TALK_SYSTEM.md §9)
  temper: { bright: 4, fine: 3, low: 1, busy: 2 }, // the morning mood's leanings (systems/life.js, TALK_SYSTEM.md §9)

  beats: [
    { id: 'percy_partner', gate: { ...CH2, 'npc.met': true },
      say: "As your appointed partner I must ask for a record of your movements. Daily. In ink.",
      more: ["Pencil is acceptable on Star-days. The Code is silent on pencil. I've taken the silence as permission.",
        "Article Four of the Ascendant Code: an Ascendant observed is an Ascendant improved. You're welcome."],
      bark: "In ink, please." },
    { id: 'percy_horses', gate: { ...CH2, 'npc.hearts': '>=1' },
      say: "About the coach. I wasn't afraid of the horses. I sat facing backwards in order to observe the road behind us. For bandits.",
      more: ["There were no bandits. Which, I would argue, proves the method.",
        "...They're very large. Horses. Nobody tells you how large. And their eyes are on the sides. They can see you from both ends."],
      bark: "Facing backwards. For bandits." },
    { id: 'percy_academy', gate: { ...CH2, 'quest.q2_lessons': 'done' },
      say: "The Commander made me demonstrate the Third Form to the Academy. The Academy was Kit Whitlock. He clapped.",
      more: ["Kit has asked to be my squire. I've explained that squires are an outdated institution. I've said he can carry my gloves.",
        "The Commander says my footwork is “a matter for prayer”. I've decided to take that as encouragement."],
      bark: "Kit clapped!" },
    { id: 'percy_guildmaster', opens: { flag: 'gaunt_arrived', days: 1 }, closes: { days: 3 }, when: CH2,
      say: "The Guildmaster knew my birthday. And my mother's. And my brother's. He said he “likes to keep up with House Lyle”. I said that was very civil of him. Then I felt as though I'd been weighed.",
      more: ["He's asked after you, I hear. By name. I've written to the High Assessor about it. In ink. Underlined.",
        "Article Nine: an Ascendant's Mark belongs to the realm. It is not, it turns out, specific about who in the realm."],
      missed: "A Guildmaster's opened the Auction House while you were off. He knew my birthday. I've never told him my birthday. I tell everyone. Not him.",
      bark: "I felt weighed." },
    { id: 'percy_rope', gate: { 'quest.q2_cold': 'done', 'flag.ch3_done': '!' },
      say: "The High Assessor has posted me at the rope by the pit. To look authoritative. I've been looking authoritative for six hours. It's harder than it sounds.",
      more: ["It's very cold at the rope. And the thing over the pit makes a sound like somebody holding their breath. I'm not afraid of it. I'm keeping it under observation.",
        "If it moves I'm to shout. I've practised shouting. Quietly, so as not to alarm anyone."],
      bark: "Looking authoritative." },
    { id: 'percy_soot', gate: { ...CH2, 'flag.lantern_returned': true },
      say: "That black cat. Bram's cat. Soot, I'm told. She hates me. I've brought her fish every day since the coach. She eats the fish and hates me.",
      more: ["Today she let me within a yard. Then she bit my boot. I'm counting it as progress.",
        "Tobin says she only bites people she respects. Tobin also says turnips are a food. I don't trust Tobin."],
      bark: "She bit my boot. Progress." },
    { id: 'percy_sable', gate: { ...CH2, 'npc.hearts': '>=2' },
      say: "Sable. On the west gate. You know her? Of course you know her. Does she ever mention me? Not that she should. Not that I'd want her to. Has she?",
      more: ["She's the youngest A-rank in the history of the Spire. I wrote my school essay on her. I got a B. The examiner said it was “more of a letter”.",
        "Yesterday she said “no, Lyle”. Two words. To me. I've written them down."],
      bark: "Has she mentioned me?" },
    { id: 'percy_pond', gate: { ...CH2, 'npc.hearts': '>=2' },
      say: "Would you mind not mentioning the pond to anyone? I fell in. It's two feet deep. I know that now. I didn't know that at the time.",
      more: ["The Ascendant Code doesn't cover water. I've checked. Twice. Damply.",
        "Garrick fished me out by the collar without stopping walking. Then he said “elbow in”. I don't think that was about swimming."],
      bark: "It's two feet deep." },
    { id: 'percy_letter', gate: { ...CH2, 'npc.hearts': '>=3' },
      say: "I write to Mother every Gale-day. I've written this week's six times. The first said I'm doing well. The sixth says I'm doing well too, only smaller.",
      more: ["She's A-rank. My brother Aurelian is A-rank. I'm D. She writes back “noted”. Lately, “noted, P”. The P is new. I think the P is warm.",
        "Don't tell anyone I write six. Most people write one. Most people's mothers write back more than “noted”."],
      bark: "Six drafts. Smaller each time." },
    { id: 'percy_report', gate: { ...CH2, 'npc.hearts': '>=4' },
      say: "I've something to confess. My reports to the High Assessor. I've been leaving things out. Small things. The kind things you do. They don't seem to be what she's asking about.",
      more: ["She asked if my reports were complete. I said they were accurate. She looked at me for a very long time and said “that will do, Lyle”.",
        "Article Twelve: an Ascendant shall report truly. It says nothing about reporting everything. I checked very carefully. Very, very carefully."],
      bark: "Accurate. Not complete." },
    { id: 'percy_lid', gate: { 'flag.ch2_done': true },
      say: "The old woman from the tower threw a teapot lid at me. Not the teapot. The lid. I think she was being merciful.",
      more: ["I introduced myself as a D-rank Ascendant of House Lyle. She said “I'm so sorry”. I don't think she meant it as condolence. Or she did, and I don't know why.",
        "She called you a fool. She called me “the other one”. I'd like to be a fool. It sounds like a promotion."],
      bark: "Only the lid. Merciful." },
  ],

  react: [
    { id: 'percy_react_bram', when: { ...CH2, 'npc.knows.bram': ['saw', 'heard'] }, once: true,
      say: "I'm told the Warden you defeated was a person. A local person. With a cat. ...I've crossed out a paragraph in my report. I didn't know what to put instead. I've left a gap." },
    { id: 'percy_react_trial', when: { ...CH2, 'npc.knows.trial': ['saw', 'heard'] }, cooldown: 10,
      say: "I saw your bout. Unorthodox. Effective. Unorthodox. I've written “effective” and crossed out “unorthodox” twice." },
    { id: 'percy_react_faint', when: { ...CH2, 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 7,
      say: "You were carried back! As your partner, I should have been the one carrying you. I'd have needed help. I'd have asked Hollis. But I'd have been in charge." },
    { id: 'percy_react_find', when: { ...CH2, 'npc.knows.find': ['saw', 'heard'] }, cooldown: 10,
      say: "An appraisal of note! I've put it in my report. Twice, by accident. The High Assessor will think you found two." },
    { id: 'percy_react_gate', when: { ...CH2, 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 10,
      say: "You went through a gate without your partner. Again. I'm not hurt. I'm recording it. Those are different things." },
    { id: 'percy_react_dice', when: { ...CH2, 'npc.knows.dice_win': ['saw', 'heard'] }, cooldown: 10,
      say: "Gambling! I'll have to report it. ...You won? How much? For the report." },
  ],

  situational: [
    { id: 'percy_ember', when: { ...CH2, 'time.weekday': 'Ember', 'quest.q2_lessons': ACADEMY },
      say: "Ember-day! Drills! I polished my boots for it. You don't drill in polished boots. I know that now." },
    { id: 'percy_gale', when: { ...CH2, 'time.weekday': 'Gale' },
      say: "Gale-day. I'm composing a letter. Don't speak to me. Speak to me after. Not too long after." },
    { id: 'percy_hearth', when: { ...CH2, 'time.weekday': 'Hearth' },
      say: "Hearth-day. I'm inspecting the town, for the report. So far: one bakery, sound. One forge, hostile. One turnip shop, do not approach." },
    { id: 'percy_star', when: { ...CH2, 'time.weekday': 'Star', 'time.hour': '<18' },
      say: "Star-day. I report to the High Assessor at four. If there's a promotion going, I intend to be standing near it." },
    { id: 'percy_rain', when: { ...CH2, 'time.weather': 'rain' },
      say: "Rain. My cloak is ceremonial. It is not, it turns out, waterproof. Those are separate qualities." },
    { id: 'percy_cold', when: { ...CH2, 'quest.q2_cold': COLD, 'flag.ch3_done': '!' },
      say: "It's very cold for spring. Is it always like this out west? No? Then I'd like to log a complaint. With whom, though?" },
    { id: 'percy_fountain', when: { ...CH2, 'place.spot': 'fountain_side' },
      say: "I'm told the fountain heals. I've tried it eleven times. I feel very well. I can't say if that's the fountain." },
    { id: 'percy_hurt', when: { ...CH2, 'you.hpPct': '<0.35' },
      say: "You're injured! Sit. No— I'll fetch someone. I'll fetch Lio. I'll fetch everyone." },
    { id: 'percy_order', when: { 'quest.q2_cold': 'done', 'flag.ch3_done': '!' },
      say: "The order says nobody is to approach the grounds. I'm nobody. I mean I'm somebody. I'm staying back, is what I mean." },
  ],

  greet: [
    { id: 'percy_greet_first', when: { ...CH2, 'npc.met': '!' },
      say: "My partner! We've met. At the coach. I was the one not looking at the horses. Percival Lyle. Percy. Ascendant. D. Hello." },
    { id: 'percy_greet_away', when: { ...CH2, 'npc.awayDays': '>=3' },
      say: "You've been gone days! My reports have been very short. The High Assessor said “succinct”. I don't think it was a compliment this time." },
    { id: 'percy_greet_early', when: { ...CH2, 'time.hour': '<8' },
      say: "Morning! I've been up since five, polishing. I don't know what. Everything." },
    { id: 'percy_greet_again_1', when: { ...CH2, 'npc.saidToday': true }, cooldown: 2, say: "Back again! Excellent. I'd only got as far as “subject seen at”." },
    { id: 'percy_greet_again_2', when: { ...CH2, 'npc.saidToday': true }, cooldown: 2, say: "Partner! Twice in a day. That's what I'd call a partnership." },
    // Today's mood (TALK_SYSTEM.md §9). Weight 0.5 lets the first, away, early and "again" greetings win when they apply.
    { id: 'percy_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Partner! Splendid day. I've done my boots, my buttons and my Article Four already." },
    { id: 'percy_greet_bright_2', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Partner! Kit Whitlock saluted me. Properly, with the right hand. I've been saluting things back all day." },
    { id: 'percy_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Oh. Hello, partner. Don't mind me. I'm composing myself. It's taking several drafts." },
    { id: 'percy_greet_low_2', mood: 'low', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Hello. I'm afraid I'm not very Lyle today. I'll be more Lyle tomorrow." },
    { id: 'percy_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Partner! Can't stop. Well, I can. I'm stopping. Briefly. Officially briefly." },
    { id: 'percy_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "One moment— I'm memorising Articles Nine to Fourteen. Go on. I'll recite them at you afterwards." },
    { id: 'percy_greet_rain_1', when: { ...CH2, 'time.weather': 'rain' }, weight: 0.8, cooldown: 3, say: "Partner! I'm not sheltering. I'm observing the rain from under this eave. It's very different." },
    { id: 'percy_greet_rain_2', when: { ...CH2, 'time.weather': 'rain' }, weight: 0.8, cooldown: 3, say: "Is it always this wet out west? Don't answer. I've already written “yes” in my report." },
  ],

  smalltalk: [
    { id: 'percy_heart0_1', when: { ...CH2, 'npc.hearts': [0, 1] }, say: "As a D-rank Ascendant of House Lyle I'm obliged to say good day. Good day. There. Obligations met." },
    { id: 'percy_heart0_2', when: { ...CH2, 'npc.hearts': [0, 1] }, say: "The Ascendant Code, Article One: rank is a duty, not a privilege. I've always found it rather a lot of both." },
    { id: 'percy_heart0_3', when: { ...CH2, 'npc.hearts': [0, 1], 'you.rank': 'E' }, say: "Is it true you're E? And you closed a rift? I'm D. I've closed a door. Firmly, mind." },
    { id: 'percy_heart2_1', when: { ...CH2, 'npc.hearts': [2, 3] }, say: "I think the frontier suits me. Nobody here has heard of House Lyle. It's very restful." },
    { id: 'percy_heart2_2', when: { ...CH2, 'npc.hearts': [2, 3] }, say: "Mother Agathe has started leaving me a second breakfast. She says I'm “peaky”. I've looked it up. It isn't a rank." },
    { id: 'percy_heart2_3', when: { ...CH2, 'npc.hearts': [2, 3] }, say: "Kit Whitlock asked me to teach him the sword. I said a stick first. He found a stick. Now I'm afraid of Kit Whitlock." },
    { id: 'percy_heart4_1', when: { ...CH2, 'npc.hearts': '>=4' }, say: "Can I tell you something? I don't think I'm very good. At this. Ascending. I think I'm very good at standing near people who are." },
    { id: 'percy_heart4_2', when: { ...CH2, 'npc.hearts': '>=4' }, say: "Mother says a Lyle is measured by his rank. I keep thinking: measured by whom? Then I stop, because it's a dreadful thought, and I've got drills." },
    { id: 'percy_chat_turnip', when: { ...CH2 }, say: "Tobin hid a turnip in my bread. I ate it. It was... fine. I'll never tell him. I'll take it to my grave." },
    { id: 'percy_chat_room7', when: { ...CH2 }, say: "The inn is very comfortable. I'm in Room 6. Room 7 is locked. I asked. Everyone went quiet. I've decided not to ask again, which is very mature of me." },
    { id: 'percy_low_1', mood: 'low', when: { ...CH2 }, say: "Do you ever stand up very straight all day and find, at the end of it, that nobody was looking?",
      more: ["Article One says rank is a duty. It doesn't say what to do on the days the duty doesn't notice you."] },
  ],

  topicNames: { soot: 'Soot' },

  about: {
    sable: [{ id: 'percy_about_sable', when: CH2, say: "Sable. Youngest A-rank in the history of the Spire. I won't hear a word against her. I've barely heard a word from her, either." }],
    calloway: [{ id: 'percy_about_calloway', when: CH2, say: "The Commander is the finest officer I have ever been shouted at by." }],
    lisle: [{ id: 'percy_about_lisle', when: CH2, say: "The High Assessor reads my reports with a pencil in her hand. She doesn't write anything. She just holds the pencil. It's the most frightening thing I've ever seen." }],
    tobin: [{ id: 'percy_about_tobin', when: CH2, say: "That man and I are at war. Over turnips. He's winning. He's seventy-four and I'm a trained Ascendant. It doesn't seem to matter." }],
    garrick: [{ id: 'percy_about_garrick', when: CH2, say: "The smith fixes my sword and tells me it was my fault. It usually was. He fixes it beautifully, though. Angrily and beautifully." }],
    mira: [{ id: 'percy_about_mira', when: CH2, say: "Assessor Ashdown apologised to me for the High Assessor. I said there was no need. She apologised for apologising. I've grown quite fond of her." }],
    lio: [{ id: 'percy_about_lio', when: CH2, say: "Miss Fen gave me a tea for nerves before drills. I asked what was in it. She said “honey, mostly”. It worked. I think it was the honey." }],
    gaunt: [{ id: 'percy_about_gaunt', when: { ...CH2, 'quest.q2_price': GAUNT }, say: "The Guildmaster is very friendly. Extremely friendly. I've never been so uneasy about friendliness." }],
    soot: [{ id: 'percy_about_soot', when: { ...CH2, 'flag.lantern_returned': true }, say: "The cat is my nemesis. Respectfully. I respect her a great deal. She does not respect me at all." }],
    thessaly: [{ id: 'percy_about_thessaly', when: { 'flag.ch2_done': true }, say: "She threw a teapot lid at me. I've kept it. I don't know why. It felt as though it was meant for somebody." }],
  },

  barks: [
    { id: 'percy_bark_code', when: CH2, say: "Article Four! Observed, improved!" },
    { id: 'percy_bark_goose', when: CH2, say: "Is that a goose? ...It's a hen. Fine." },
    { id: 'percy_bark_wait', when: CH2, say: "Partner! Wait for me!" },
    { id: 'percy_bark_sable', when: { ...CH2, 'time.hour': '>=16' }, say: "Is Sable on the gate tonight?" },
  ],
};

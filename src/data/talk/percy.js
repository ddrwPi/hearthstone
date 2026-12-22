// Percy Lyle, 19, D-rank of House Lyle: your "partner", sent on the capital wagon to watch you and report to the
// High Assessor every Star-day. Bondable from the day he comes (hearts 0 to 4 matter; his heart events wait for
// the talk system's step 6). Chapter 2: the wagon, the Academy, the Guildmaster, the rope at the pit, Soot.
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
      say: "As your appointed partner, I must ask you to keep a daily record of your movements. In ink, please.",
      more: [
        ["Can I keep the record in pencil?", "I'll accept pencil on Star-days. The Code says nothing about pencil, so I've taken that as permission."],
        ["What's the point of keeping a record?", "Article Four says an Ascendant under observation is bound to improve. I look forward to seeing the results."],
      ],
      bark: "In ink, please." },
    { id: 'percy_horses', gate: { ...CH2, 'npc.hearts': '>=1' },
      say: "I sat facing backwards on the wagon so I could watch for bandits. The horses had very little to do with it.",
      more: [
        ["See any bandits on the way?", "We made it all the way here without seeing a single bandit. I'd say my precautions worked."],
        ["Are you scared of horses, Percy?", "Nobody tells you quite how large horses are. And with an eye on each side of their heads, they can watch you even when you think you're safely behind them."],
      ],
      bark: "Horses are awfully big up close." },
    { id: 'percy_academy', gate: { ...CH2, 'quest.q2_lessons': 'done' },
      say: "The Commander made me demonstrate the Third Form at the Academy. My entire audience was Kit Whitlock. He clapped.",
      more: [
        ["What did Kit think of your form?", "Kit has asked to be my squire. I've explained that squires are an outdated institution. I've said he can carry my gloves."],
        ["What did Calloway make of your footwork?", "The Commander says my footwork is “a matter for prayer”. I've decided to take that as encouragement."],
      ],
      bark: "Kit clapped!" },
    { id: 'percy_guildmaster', opens: { flag: 'gaunt_arrived', days: 1 }, closes: { days: 3 }, when: CH2,
      say: "Gaunt knew my birthday and my mother's. He said he likes to keep up with House Lyle. I felt as if he were putting a price on me.",
      more: [
        ["Did Gaunt ask about me?", "He asked about you by name. Then he wanted to know who owns an Ascendant's Mark. I wrote to the High Assessor at once."],
        ["Who does own an Ascendant's Mark?", "Article Nine says an Ascendant's Mark belongs to the realm. It doesn't specify who, exactly, can claim it on the realm's behalf."],
      ],
      missed: "Gaunt knew my birthday when he opened the Auction House. I tell a lot of people, but I never told him.",
      bark: "How did Gaunt know my birthday?" },
    { id: 'percy_rope', gate: { 'quest.q2_cold': 'done', 'flag.ch3_done': '!' },
      say: "The High Assessor put me on guard at the pit and told me to look authoritative. Try holding that expression for six hours.",
      more: [
        ["What's it like guarding the pit?", "The rift makes a sort of wheezing noise, like somebody trying to breathe through a keyhole. I'm keeping it under observation. From here."],
        ["What's the plan if the rift moves?", "If it moves I'm to shout. I've been practising quietly, so as not to alarm anyone."],
      ],
      bark: "Looking authoritative." },
    { id: 'percy_soot', gate: { ...CH2, 'flag.lantern_returned': true },
      say: "That black cat. Soot, I'm told. I've brought her fish every day since the wagon. She eats the fish and hates me.",
      more: [
        ["Any luck making friends with Soot?", "Soot let me get within a yard of her today. Then she bit my boot. I'm counting it as progress."],
        ["Does Soot bite everyone?", "Tobin says she only bites people she respects. Tobin also says turnips are a food. I don't trust Tobin."],
      ],
      bark: "Soot's warming to me. I think." },
    { id: 'percy_sable', gate: { ...CH2, 'npc.hearts': '>=2' },
      say: "Does Sable ever mention me when you see her at the west gate? Just in passing, perhaps?",
      more: [
        ["Why the interest in Sable?", "She's the youngest A-rank the Spire ever had. I wrote my school essay on her. The examiner said “more of a letter”."],
        ["Have you spoken to Sable yourself?", "Yesterday Sable said, “No, Lyle.” Two words, addressed to me personally. I've written them down."],
      ],
      bark: "Has Sable mentioned me?" },
    { id: 'percy_pond', gate: { ...CH2, 'npc.hearts': '>=2' },
      say: "I fell in the pond. It's two feet deep, which I didn't know at the time. I'd appreciate your discretion.",
      more: [
        ["Did the Code help you out of the pond?", "I checked the Ascendant Code twice while my clothes were drying. There's nothing in it about water."],
        ["How'd you get out of the pond?", "Garrick hauled me out by the collar without breaking stride. Then he said, “Elbow in.” I don't think that was swimming advice."],
      ],
      bark: "The pond's only two feet deep." },
    { id: 'percy_letter', gate: { ...CH2, 'npc.hearts': '>=3' },
      say: "I write to Mother every Gale-day. It took six drafts this week. They all say I'm doing well, but the handwriting gets smaller each time.",
      more: [
        ["Does your mother write back?", "Oh, yes. Usually she writes “Noted.” Lately it's “Noted, P.” I think that's quite affectionate."],
        ["Why six drafts of one letter?", "Mother and my brother Aurelian are both A-rank. I'm D. I keep hoping I'll think of some news that'll get me a whole sentence in reply."],
      ],
      bark: "Six drafts. Smaller each time." },
    { id: 'percy_report', gate: { ...CH2, 'npc.hearts': '>=4' },
      say: "I have a confession to make. I leave out the kind things you do when I write my reports. The High Assessor never asks about those.",
      more: [
        ["Has Lisle noticed what you leave out?", "She asked if my reports were complete. I told her they were accurate. She looked at me for a long time, then said, “That will do, Lyle.”"],
        ["Does the Code let you leave things out?", "Article Twelve requires me to report truthfully. It says nothing about reporting everything. I checked very carefully."],
      ],
      bark: "Accurate. Not complete." },
    { id: 'percy_lid', gate: { 'flag.ch2_done': true },
      say: "The old woman from the tower threw a teapot lid at me. Not the teapot. The lid. I think that was mercy.",
      more: [
        ["What did you say to Thessaly?", "I introduced myself as a D-rank Ascendant of House Lyle. She said “I'm so sorry”. I don't know what she meant."],
        ["Thessaly called me a fool. How about you?", "She called me “the other one”. I'd quite like to be a fool. It sounds like a promotion."],
      ],
      bark: "At least she kept the teapot." },
  ],

  react: [
    { id: 'percy_react_bram', when: { ...CH2, 'npc.knows.bram': ['saw', 'heard'] }, once: true,
      say: "They tell me the Warden was a man who lived right here in town. He even had a cat. ...I've crossed out a paragraph in my report." },
    { id: 'percy_react_trial', when: { ...CH2, 'npc.knows.trial': ['saw', 'heard'] }, cooldown: 10,
      say: "I've written up your bout. I crossed out “unorthodox” twice and finally settled on “effective”." },
    { id: 'percy_react_faint', when: { ...CH2, 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 7,
      say: "You were carried back! As your partner, I should have carried you. I'd have needed Hollis. But I'd have been in charge." },
    { id: 'percy_react_find', when: { ...CH2, 'npc.knows.find': ['saw', 'heard'] }, cooldown: 10,
      say: "An appraisal of note! I've put it in my report. Twice, by accident. The High Assessor will think you found two." },
    { id: 'percy_react_gate', when: { ...CH2, 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 10,
      say: "I need to put that gate you cleared in my report. Could you draw me a little map? My last one came out looking like a turnip." },
    { id: 'percy_react_dice', when: { ...CH2, 'npc.knows.dice_win': ['saw', 'heard'] }, cooldown: 10,
      say: "I hear you've been winning at dice! How much did you win, exactly? For the report, of course." },
  ],

  situational: [
    { id: 'percy_ember', when: { ...CH2, 'time.weekday': 'Ember', 'quest.q2_lessons': ACADEMY },
      say: "Ember-day! Drills! I polished my boots for it. You don't drill in polished boots. I know that now." },
    { id: 'percy_gale', when: { ...CH2, 'time.weekday': 'Gale' },
      say: "I'm writing my Gale-day letter. Could we talk when I've finished? Preferably the moment I've finished." },
    { id: 'percy_hearth', when: { ...CH2, 'time.weekday': 'Hearth' },
      say: "Hearth-day. I'm inspecting the town, for the report. So far: one bakery, sound. One forge, hostile. One turnip shop, do not approach." },
    { id: 'percy_star', when: { ...CH2, 'time.weekday': 'Star', 'time.hour': '<18' },
      say: "Star-day. I report to the High Assessor at four. If there's a promotion going, I intend to be standing near it." },
    { id: 'percy_rain', when: { ...CH2, 'time.weather': 'rain' },
      say: "I always assumed a ceremonial cloak would keep the rain out. I'm soaked through to my shirt." },
    { id: 'percy_cold', when: { ...CH2, 'quest.q2_cold': COLD, 'flag.ch3_done': '!' },
      say: "I could see my breath in the plaza and I was warm again by the gate. How am I supposed to dress for that?" },
    { id: 'percy_fountain', when: { ...CH2, 'place.spot': 'fountain_side' },
      say: "I'm told the fountain heals. I've tried it eleven times. I feel very well. I can't say if that's the fountain." },
    { id: 'percy_hurt', when: { ...CH2, 'you.hpPct': '<0.35' },
      say: "You're hurt! Please get to a healer. I'd carry you myself if I thought I could manage it." },
    { id: 'percy_order', when: { 'quest.q2_cold': 'done', 'flag.ch3_done': '!' },
      say: "The order says nobody's to approach the grounds. I did check whether that included the officer on duty. It does." },
  ],

  greet: [
    { id: 'percy_greet_first', when: { ...CH2, 'npc.met': '!' },
      say: "Hello, partner! You can call me Percy. And before you ask, I know perfectly well what a hen looks like." },
    { id: 'percy_greet_away', when: { ...CH2, 'npc.awayDays': '>=3' },
      say: "You've been gone for days! The High Assessor described my reports as “succinct”. I don't think she meant it kindly." },
    { id: 'percy_greet_early', when: { ...CH2, 'time.hour': '<8' },
      say: "Good morning! I've been polishing my boots since five. When I ran out of boots, I started on the buttons." },
    { id: 'percy_greet_again_1', when: { ...CH2, 'npc.saidToday': true }, cooldown: 2, say: "Back already? Excellent. I hadn't even finished writing down where I last saw you." },
    { id: 'percy_greet_again_2', when: { ...CH2, 'npc.saidToday': true }, cooldown: 2, say: "Partner! Twice in a day. That's what I'd call a partnership." },
    // Today's mood (TALK_SYSTEM.md §9). Weight 0.5 lets the first, away, early and "again" greetings win when they apply.
    { id: 'percy_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Splendid day, partner! Boots polished, buttons gleaming, and I'm ahead on my report." },
    { id: 'percy_greet_bright_2', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Partner! Kit Whitlock saluted me. Properly, with the right hand. I've been saluting things back all day." },
    { id: 'percy_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Oh. Hello, partner. Don't mind me. I'm composing myself. It's taking several drafts." },
    { id: 'percy_greet_low_2', mood: 'low', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Hello, partner. I'm afraid I'm not quite living up to the Lyle name today. I'll try again tomorrow." },
    { id: 'percy_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Partner! I'm in a terrible hurry, but I can spare a moment. Officially, a very brief moment." },
    { id: 'percy_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "I'm trying to memorise Articles Nine to Fourteen. Go on, I'll recite them at you afterwards." },
    { id: 'percy_greet_rain_1', when: { ...CH2, 'time.weather': 'rain' }, weight: 0.8, cooldown: 3, say: "Come and share my bit of shelter, partner. I'm meant to be observing the weather, and I can see it perfectly well from here." },
    { id: 'percy_greet_rain_2', when: { ...CH2, 'time.weather': 'rain' }, weight: 0.8, cooldown: 3, say: "Is it always this wet out west? Don't answer. I've already written “yes” in my report." },
  ],

  smalltalk: [
    { id: 'percy_heart0_1', when: { ...CH2, 'npc.hearts': [0, 1] }, say: "As a D-rank Ascendant of House Lyle I'm obliged to say good day. Good day. There. Obligations met." },
    { id: 'percy_heart0_2', when: { ...CH2, 'npc.hearts': [0, 1] }, say: "The Ascendant Code, Article One: rank is a duty, not a privilege. I've always found it rather a lot of both." },
    { id: 'percy_heart0_3', when: { ...CH2, 'npc.hearts': [0, 1], 'you.rank': 'E' }, say: "Is it true you're E? And you closed a rift? I'm D. I've closed a door. Firmly, mind." },
    { id: 'percy_heart2_1', when: { ...CH2, 'npc.hearts': [2, 3] }, say: "I rather like it out here. Most people are perfectly happy to call me Percy and leave House Lyle out of it." },
    { id: 'percy_heart2_2', when: { ...CH2, 'npc.hearts': [2, 3] }, say: "Mother Agathe has started leaving me a second breakfast. She says I'm “peaky”. I've looked it up. It isn't a rank." },
    { id: 'percy_heart2_3', when: { ...CH2, 'npc.hearts': [2, 3] }, say: "Kit Whitlock asked me to teach him the sword. I said a stick first. He found one. Now I'm afraid of him." },
    { id: 'percy_heart4_1', when: { ...CH2, 'npc.hearts': '>=4' }, say: "Can I tell you something? I'm beginning to suspect my greatest talent as an Ascendant is standing next to somebody competent." },
    { id: 'percy_heart4_2', when: { ...CH2, 'npc.hearts': '>=4' }, say: "Mother says my rank tells her all she needs to know about me. Some days I wonder why I bother writing." },
    { id: 'percy_chat_turnip', when: { ...CH2 }, say: "Tobin hid a turnip in my bread. I ate it. It was... fine. I'll take that to my grave." },
    { id: 'percy_chat_room7', when: { ...CH2 }, say: "My cottage at the inn counts as Room 6. I asked why Room 7 was locked. Everyone went quiet. I've decided not to ask again." },
    { id: 'percy_low_1', mood: 'low', when: { ...CH2 }, say: "Do you ever stand up very straight all day and find, at the end of it, that nobody was looking?",
      more: [
        ["Feeling overlooked, Percy?", "Article One says rank is a duty. What are you supposed to do when nobody seems to need you?"],
      ] },
  ],

  topicNames: { soot: 'Soot' },

  about: {
    sable: [{ id: 'percy_about_sable', when: CH2, say: "Sable. Youngest A-rank the Spire ever had. I won't hear a word against her. I've barely heard a word from her." }],
    calloway: [{ id: 'percy_about_calloway', when: CH2, say: "The Commander is the finest officer who's ever shouted at me." }],
    lisle: [{ id: 'percy_about_lisle', when: CH2, say: "The High Assessor reads my reports with a pencil in her hand. She writes nothing. She just holds it. It's terrifying." }],
    tobin: [{ id: 'percy_about_tobin', when: CH2, say: "Tobin and I are at war over turnips. He's winning, and I'm supposed to be the one with combat training." }],
    garrick: [{ id: 'percy_about_garrick', when: CH2, say: "The smith fixes my sword and tells me it was my fault. It usually was. He fixes it angrily and beautifully." }],
    mira: [{ id: 'percy_about_mira', when: CH2, say: "Assessor Ashdown apologised to me for the High Assessor. Then she apologised for apologising. I've grown quite fond of her." }],
    lio: [{ id: 'percy_about_lio', when: CH2, say: "Miss Fen gave me a tea for nerves before drills. I asked what was in it. “Honey, mostly.” It worked." }],
    gaunt: [{ id: 'percy_about_gaunt', when: { ...CH2, 'quest.q2_price': GAUNT }, say: "The Guildmaster is very friendly. Extremely friendly. I've never been so uneasy about friendliness." }],
    soot: [{ id: 'percy_about_soot', when: { ...CH2, 'flag.lantern_returned': true }, say: "I bring Soot fish and she bites my boots. I have enormous respect for her. I fear it isn't mutual." }],
    thessaly: [{ id: 'percy_about_thessaly', when: { 'flag.ch2_done': true }, say: "I kept the teapot lid she threw at me. Silly, I know, but at least she noticed I was there." }],
  },

  barks: [
    { id: 'percy_bark_code', when: CH2, say: "Article Four! Observed, improved!" },
    { id: 'percy_bark_goose', when: CH2, say: "Is that a goose? ...It's a hen. Fine." },
    { id: 'percy_bark_wait', when: CH2, say: "Partner! Wait for me!" },
    { id: 'percy_bark_sable', when: { ...CH2, 'time.hour': '>=16' }, say: "Is Sable on the gate tonight?" },
  ],
};

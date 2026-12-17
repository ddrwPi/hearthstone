// Mother Agathe Penny, 63, innkeeper. Feeds everyone, asks nothing, remembers every guest's tea. Tobin's oldest
// friend; the tablecloth feud with Prue. Room 7 is never let: she keeps it for Ned, who walked the Whisperwood road
// on the night of the Sundering. Hearth-day tea with Lio (story/townsfolk.md). Not bondable. Speaks as v_agathe.
// Married (Ned): held back as a love interest (story/love_interests.md). Step 4e: every line is a placeholder for Drew.
export default {
  id: 'agathe',
  gossipDelay: 1,
  temper: { bright: 2, fine: 7, low: 1, busy: 3 },

  beats: [
    { id: 'agathe_room7', gate: { 'npc.talks': '>=5' },
      say: "You'll have heard about Room 7. Everyone has. It's made up every morning. That's all there is to say about it.",
      more: ["Clean sheets, a jug of water, the window open an inch. He liked it open an inch.",
        "No. I won't let it. Not for any money. Ask me about something else, love."],
      bark: "Made up every morning." },
  ],

  react: [
    { id: 'agathe_react_faint', when: { 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 7,
      say: "Carried home! And you didn't come to me for soup. I've a mind to bring it to you and stand there while you eat it." },
    { id: 'agathe_react_supper', when: { 'npc.knows.supper': ['saw', 'heard'] }, cooldown: 10,
      say: "I hear you've been feeding people. Good. A table's for filling. What did you give them? Was it enough?" },
  ],

  situational: [
    { id: 'agathe_ch2_coach', when: { 'flag.coach_arrived': true, 'flag.ch2_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "Two off the coach. The High Assessor thanks me for everything, and the boy folds his own sheets. I'll trust the boy first." },
    { id: 'agathe_ch2_gaunt', when: { 'flag.gaunt_arrived': true, 'flag.ch2_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "The Guildmaster tips. A silver piece under the plate, every meal. Nobody tips at my table who isn't paying for something else." },
    { id: 'agathe_ch2_cold', when: { 'flag.cold_began': true, 'flag.ch2_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "The kitchen fire went out at three this morning. Nobody touched it. I've kept that fire a long time. It has never once gone out on me." },
    { id: 'agathe_morning', when: { 'time.hour': '<10' },
      say: "Breakfast's done, beds are stripped, and I've three lodgers who think porridge is a punishment. It isn't. It's porridge." },
    { id: 'agathe_hearth', when: { 'time.weekday': 'Hearth', 'time.hour': '>=15' },
      say: "Hearth-day. The herbalist comes at four for tea, and I make her eat a slice of something. She thinks she's visiting me." },
    { id: 'agathe_rain', when: { 'time.weather': 'rain' },
      say: "Rain. Boots by the fire, the lot of you. I'm not mopping twice." },
    { id: 'agathe_evening', when: { 'time.hour': '>=18' },
      say: "Supper's on. Maddy's made the stew. If you haven't eaten, you're eating." },
  ],

  greet: [
    { id: 'agathe_greet_first', when: { 'npc.met': '!' }, say: "There you are. Mother Agathe, from the inn. You're thinner than you were when you came. Don't argue." },
    { id: 'agathe_greet_late', when: { 'time.hour': '>=20' }, say: "Out at this hour. Have you eaten? You haven't. I can tell." },
    { id: 'agathe_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back again, love? Something you forgot, or something you're not saying?" },
    { id: 'agathe_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Six rooms to turn and a chimney smoking. Walk with me." },
    { id: 'agathe_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Oh, it's you. Good. Sit a minute. I'm in a mood for company and not for talking." },
    { id: 'agathe_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Every room's full and nobody's complained. I may sing. Don't let me." },
  ],

  smalltalk: [
    { id: 'agathe_chat_sit', say: "Sit. You're hungry. Don't argue with me, I've had forty years' practice." },
    { id: 'agathe_chat_tea', say: "I know every guest's tea. Milk, no milk, honey, the one who wants it stewed black. I'll know yours by Gale-day." },
    { id: 'agathe_chat_tobin', say: "Tobin's my oldest friend and the stubbornest man alive. He won't see a doctor unless I march him there. So I march him." },
    { id: 'agathe_chat_tablecloth', say: "If anyone mentions a tablecloth to you, it was mine, it was always mine, and she knows it." },
    { id: 'agathe_chat_strays', say: "An inn's for strays. Folk who've nowhere, folk who've lost somewhere. I've a soft spot. Don't spread it about." },
    { id: 'agathe_chat_ned', when: { 'npc.talks': '>=7' }, say: "My Ned was a night watchman. He walked the Whisperwood road one night and the night didn't give him back. I set his place anyway. On Hearth-days." },
    { id: 'agathe_low_1', mood: 'low', say: "Some mornings I set too many cups out. Hands remember things the head's put away." },
  ],

  about: {
    tobin: [{ id: 'agathe_about_tobin', say: "Tobin? I knew him when he had hair. He knew me when I had patience. We've both lost a bit." }],
    maddy: [{ id: 'agathe_about_maddy', say: "Maddy runs my kitchen and won't be thanked. So I don't thank her. I just pay her more and say nothing." }],
    lio: [{ id: 'agathe_about_lio', say: "That herbalist feeds the whole town with remedies and forgets to feed herself. Hearth-days, I fix that." }],
  },
  topicNames: { maddy: 'Maddy Ashby' },

  barks: [
    { id: 'agathe_bark_eat', say: "Have you eaten?" },
    { id: 'agathe_bark_scarf', when: { 'time.season': ['Autumn', 'Winter'] }, say: "Scarf, love." },
  ],
};

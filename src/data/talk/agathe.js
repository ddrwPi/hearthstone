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
      say: "People keep asking why I make up Room 7 every morning when I never let anyone stay there.",
      more: [
        ["What's Room 7 like?", "A little room with a window over the road. I leave it open an inch and put fresh water by the bed. My Ned liked it that way."],
        ["Who's Ned?", "My husband. He went out on watch one night and never came back. If he comes home, I want him to find his room just as he left it."],
      ],
      bark: "Room 7's taken, love." },
  ],

  react: [
    { id: 'agathe_react_faint', when: { 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 7,
      say: "I heard they had to carry you home. I might just bring you some soup and stand there till you finish it." },
    { id: 'agathe_react_supper', when: { 'npc.knows.supper': ['saw', 'heard'] }, cooldown: 10,
      say: "I hear you've been having people over for supper. Good for you, love. Did you have enough to go round?",
      more: [["Everyone got a plate.", "Good. Keep a loaf handy for whoever comes knocking just as you sit down."]] },
  ],

  situational: [
    { id: 'agathe_ch2_coach', when: { 'flag.coach_arrived': true, 'flag.ch2_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "I've got two new guests from the wagon. The High Assessor thanks me for everything, but the boy folds his own sheets. I'd trust him first." },
    { id: 'agathe_ch2_gaunt', when: { 'flag.gaunt_arrived': true, 'flag.ch2_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "The Guildmaster leaves a silver piece under his plate after every meal. In my experience, a tip that big means someone's about to ask a favour." },
    { id: 'agathe_ch2_cold', when: { 'flag.cold_began': true, 'flag.ch2_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "The kitchen fire went out at three this morning. Nobody touched it. I've kept that fire a long time. It has never once gone out on me." },
    { id: 'agathe_morning', when: { 'time.hour': '<10' },
      say: "Breakfast's done, beds are stripped, and I've three lodgers who think porridge is a punishment. It isn't. It's porridge." },
    { id: 'agathe_hearth', when: { 'time.weekday': 'Hearth', 'time.hour': '>=15' },
      say: "Hearth-day. The herbalist comes at four for tea, and I make her eat a slice of something. She thinks she's visiting me." },
    { id: 'agathe_rain', when: { 'time.weather': 'rain' },
      say: "Leave those wet boots by the fire when you come in, love. I'm not mopping twice." },
    { id: 'agathe_evening', when: { 'time.hour': '>=18' },
      say: "Supper's on. Maddy's made the stew. If you haven't eaten, you're eating." },
  ],

  greet: [
    { id: 'agathe_greet_first', when: { 'npc.met': '!' }, say: "There you are, love. I'm Mother Agathe. I run the inn. I could swear you've lost weight since you got here." },
    { id: 'agathe_greet_late', when: { 'time.hour': '>=20' }, say: "What are you doing out at this hour? You haven't eaten yet, have you?" },
    { id: 'agathe_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back again, love? Something you forgot, or something you're not saying?" },
    { id: 'agathe_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Six rooms to turn and a chimney smoking. Walk with me." },
    { id: 'agathe_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Oh, good, it's you. Sit with me a minute, love. I'd like some company, even if I don't feel much like talking." },
    { id: 'agathe_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "All six rooms let and nobody's complained. I may sing. Don't let me." },
  ],

  smalltalk: [
    { id: 'agathe_chat_sit', say: "Sit down, love. I can tell when someone's hungry. I've had forty years of practice." },
    { id: 'agathe_chat_tea', say: "I remember how every guest takes their tea. One fellow likes it so strong it's almost black. I'll know how you take yours by Gale-day." },
    { id: 'agathe_chat_tobin', say: "Tobin's my oldest friend and the stubbornest man alive. He won't see a doctor unless I march him there. So I march him." },
    { id: 'agathe_chat_tablecloth', say: "If Prue ever asks you about my tablecloth, tell her it's been mine since before the sky broke. She knows it, too." },
    { id: 'agathe_chat_strays', say: "I've got a soft spot for anyone who needs a place to stay, especially if they've just lost theirs. Don't spread it about." },
    { id: 'agathe_chat_ned', when: { 'npc.talks': '>=7' }, say: "My Ned was a night watchman. One night he went out on the Whisperwood road and never came home. I still set a place for him on Hearth-days." },
    { id: 'agathe_low_1', mood: 'low', say: "I set out a second cup for Ned this morning. It's been ten years and I still catch myself doing it." },
  ],

  about: {
    tobin: [{ id: 'agathe_about_tobin', say: "Tobin? I knew him when he had hair. He knew me when I had patience. We've both lost a bit." }],
    maddy: [{ id: 'agathe_about_maddy', say: "Maddy runs my kitchen and won't be thanked. So I don't thank her. I just pay her more and say nothing." }],
    lio: [{ id: 'agathe_about_lio', say: "That herbalist looks after the whole town and forgets to feed herself. I make sure she eats when she comes for tea on Hearth-days." }],
  },
  topicNames: { maddy: 'Maddy Ashby' },

  barks: [
    { id: 'agathe_bark_eat', say: "Have you eaten?" },
    { id: 'agathe_bark_scarf', when: { 'time.season': ['Autumn', 'Winter'] }, say: "Scarf, love." },
  ],
};

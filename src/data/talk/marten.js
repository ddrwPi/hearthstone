// Marten Crane, 88, Pell's grandfather. The town bell-ringer as a boy and the last person alive who remembers the songs the
// fountain sang. A Soaker. Plays chess with Tobin and loses on purpose (story/townsfolk.md). "The Fountain Songs" (a verse
// a season, taught to Pell) is a side story; whether he hears the fountain sing is a canon fork, untouched here.
// Not bondable. Speaks as v_marten. Step 4e: every line is a placeholder for Drew.
export default {
  id: 'marten',
  gossipDelay: 3, // it reaches him eventually, through Pell, in the wrong order
  temper: { bright: 4, fine: 5, low: 2, busy: 0, rain: 'low' },

  beats: [
    { id: 'marten_fountain', gate: { 'npc.talks': '>=2' },
      say: "When I was a boy, the fountain used to sing. It sounded a bit like a happy kettle.",
      more: [
        ["What did the fountain sing?", "The fountain had a different tune for each season. Some mornings when I rang the bell, it'd ring back."],
        ["When did the fountain stop singing?", "One winter the fountain stopped singing. The grown-ups said it never had, but I was nine. I knew what I'd heard."],
      ],
      bark: "That fountain used to sing." },
    { id: 'marten_bell', gate: { 'npc.talks': '>=5' },
      say: "Sixty years ago I used to climb four hundred and twelve steps to ring the town bell. I counted every one. I couldn't manage the first one now.",
      more: [
        ["How loud was the bell up close?", "Loud enough to make my teeth rattle. But when Pell asked me that, what I remembered was how quiet the whole town went afterwards."],
      ],
      bark: "Four hundred and twelve steps!" },
    // ---- Chapter 2: the cold. He speaks of the fountain's warmth, not its songs (the canon fork above is untouched).
    { id: 'marten_ch2_cold', gate: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "Feel the stone round the fountain, dear. The water was always cold, but the stone used to be warm.",
      more: [
        ["How warm was the fountain stone?", "I've rested my hand on that rim every morning for eighty years. Always felt like there was a fire on the other side."],
        ["Has Pell felt the change in the stone?", "Pell thought it was just me feeling the cold in my old age. Well, I do feel it. But that stone's changed too."],
      ],
      bark: "Even the fountain's rim is cold." },
  ],

  react: [
    { id: 'marten_react_home', when: { 'npc.knows.home': ['saw', 'heard'] }, cooldown: 10,
      say: "It's good to see smoke coming out of that chimney again. That was a fine house in its day. I reckon it will be again." },
  ],

  situational: [
    { id: 'marten_hearth', when: { 'time.weekday': 'Hearth', 'time.hour': '>=14' },
      say: "Tobin and I play chess on Hearth-days. I generally lose. It's very good for him." },
    { id: 'marten_soakers', when: { 'time.weekday': 'Root' },
      say: "Root-day. The Soakers. Hot water, old men and a betting book. At my age that's an adventure." },
    { id: 'marten_rain', when: { 'time.weather': 'rain' },
      say: "Rain in my knees before it's in the sky. I'm better than a barometer. Cheaper, too." },
    { id: 'marten_morning', when: { 'time.hour': '<11' },
      say: "Pell made me breakfast. It was mostly burnt. I ate all of it. That's what grandfathers are for." },
  ],

  greet: [
    { id: 'marten_greet_first', when: { 'npc.met': '!' }, say: "Hello, dear. I'm Marten, Pell's grandfather. That's the only title I need. Sit with me if you've got a minute. I've got plenty." },
    { id: 'marten_greet_late', when: { 'time.hour': '>=18' }, say: "Getting on for my bedtime. Pell will come and fetch me. They worry." },
    { id: 'marten_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Did we talk earlier, dear? I think we did. It was nice. Let's do it again." },
    { id: 'marten_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "A good day! My knees have agreed to it. That's a rare thing." },
    { id: 'marten_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Oh, hello, dear. Sorry, I was a good sixty years away just then." },
  ],

  smalltalk: [
    { id: 'marten_chat_kettle', say: "Did I ever tell you how the fountain used to sing? It sounded like a happy kettle." },
    { id: 'marten_chat_pell', say: "Pell stayed behind to look after me when their parents went to the coast. They knew I'd say no, so they never asked." },
    { id: 'marten_chat_chess', say: "Tobin's getting better at chess. Some days it's quite easy to lose to him." },
    { id: 'marten_chat_hum', say: "Sometimes I hum the old tunes by the fountain, just to see if it'll join in." },
    { id: 'marten_chat_knight', when: { 'npc.talks': '>=4' }, say: "As a boy I read the name on the plaza plaque every day. It's worn away now, and I can't recall it. Pell drew what little I could remember." },
    { id: 'marten_low_1', mood: 'low', say: "Yesterday I forgot a verse I've known for eighty years. It came back by lunch. They always come back, so far." },
  ],

  about: {
    pell: [{ id: 'marten_about_pell', say: "Pell is the best thing in this town, and they don't know it, and I'm not going to tell them, because they'd be insufferable." }],
    tobin: [{ id: 'marten_about_tobin', say: "Tobin's a good lad. He's in his seventies, I know, but he'll still be a lad to me when he's ninety." }],
  },

  barks: [
    { id: 'marten_bark_hum', say: "Hm-hm, hm-hmm..." },
    { id: 'marten_bark_hello', say: "Hello, dear." },
  ],
};

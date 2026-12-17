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
      say: "It sang, you know. The fountain. When I was a boy. Not like a person. Like a kettle that was happy.",
      more: ["Every morning, a little tune. Different by the season. I rang the bell over it and it rang back.",
        "Then one winter it stopped, and the grown-ups said it never had. I was nine. I knew what I'd heard."],
      bark: "Like a happy kettle." },
    { id: 'marten_bell', gate: { 'npc.talks': '>=5' },
      say: "I rang the town bell sixty years ago. Four hundred and twelve steps up. I counted them every day. Couldn't do one now.",
      more: ["Pell asks me what it sounded like from up there. Like the whole town listening. That's what I tell them."],
      bark: "Four hundred and twelve." },
  ],

  react: [
    { id: 'marten_react_home', when: { 'npc.knows.home': ['saw', 'heard'] }, cooldown: 10,
      say: "There's smoke from that chimney again. I remember when there was always smoke from it. That was a good house. It'll be a good house." },
  ],

  situational: [
    { id: 'marten_hearth', when: { 'time.weekday': 'Hearth', 'time.hour': '>=14' },
      say: "Chess with Tobin this afternoon. I shall lose. I always lose. It's very good for him." },
    { id: 'marten_soakers', when: { 'time.weekday': 'Root' },
      say: "Root-day. The Soakers. Hot water, old men and a betting book. At my age that's an adventure." },
    { id: 'marten_rain', when: { 'time.weather': 'rain' },
      say: "Rain in my knees before it's in the sky. I'm better than a barometer. Cheaper, too." },
    { id: 'marten_morning', when: { 'time.hour': '<11' },
      say: "Pell made me breakfast. It was mostly burnt. I ate all of it. That's what grandfathers are for." },
  ],

  greet: [
    { id: 'marten_greet_first', when: { 'npc.met': '!' }, say: "Hello, hello. Marten. Pell's grandfather, which is the only title I want. Sit, if you've a minute. I've nothing but minutes." },
    { id: 'marten_greet_late', when: { 'time.hour': '>=18' }, say: "Getting on for my bedtime. Pell will come and fetch me. They worry." },
    { id: 'marten_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Did we talk this morning? I think we did. It was nice. Let's do it again." },
    { id: 'marten_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "A good day! My knees have agreed to it. That's a rare thing." },
    { id: 'marten_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Oh. Hello, dear. I was somewhere else. Somewhere sixty years ago. Hello." },
  ],

  smalltalk: [
    { id: 'marten_chat_kettle', say: "It didn't sing like a person. It sang like a kettle that was happy." },
    { id: 'marten_chat_pell', say: "Pell stayed when their mother and father went to the coast. For me. I didn't ask them to. I'd have said no. That's why they didn't ask me." },
    { id: 'marten_chat_chess', say: "Tobin thinks he's the better chess player. He is, now. Fifty years ago he wasn't. I let him have it." },
    { id: 'marten_chat_hum', say: "Sometimes I hum the old tunes by the fountain. Just in case. Water has a long memory." },
    { id: 'marten_chat_knight', when: { 'npc.talks': '>=4' }, say: "There used to be a name on the plaque in the plaza. I read it every day as a boy. Now it's gone, and so is the reading of it. Pell drew what I remembered." },
    { id: 'marten_low_1', mood: 'low', say: "I forgot a verse this morning. One I've known eighty years. It came back by lunch. It always comes back. So far." },
  ],

  about: {
    pell: [{ id: 'marten_about_pell', say: "Pell is the best thing in this town, and they don't know it, and I'm not going to tell them, because they'd be insufferable." }],
    tobin: [{ id: 'marten_about_tobin', say: "Tobin's a good lad. Seventy and a lad. He'll be a lad when he's ninety." }],
  },

  barks: [
    { id: 'marten_bark_hum', say: "Hm-hm, hm-hmm..." },
    { id: 'marten_bark_hello', say: "Hello, dear." },
  ],
};

// Guildmaster Marcellus Gaunt, 60, the Gilded Compact: came in his own black-and-gold carriage with the Auction
// House licence, offered gold for your Mark, and by the pit mentioned "a simple procedure". He buys finds and chaos
// shards at a fifth over shop price and remembers who sells him what. Not bondable (no hearts). He speaks as
// v_gaunt.
// Voice: buttery and patient; calls everyone "friend", remembers birthdays, believes everything has a price and that
// saying so is a kindness. Never menacing in words, only in what he lets you work out (story/characters.md).
// Nothing here may say what he has done or means to do: that is Chapter 3.
// Every line is gated to Chapter 2 or later (he names people the lint keeps back until then).
// Format and rules: TALK_SYSTEM.md §6 and §13. Ids are permanent once shipped; change the words, never the id.
const CH2 = { 'story.chapter': '>=2' };

export default {
  id: 'gaunt',
  gossipDelay: 1, // days before news reaches them (TALK_SYSTEM.md §9): he makes it his business to hear
  temper: { bright: 4, fine: 4, low: 0, busy: 2 }, // the morning mood's leanings (systems/life.js); he never has a low day

  beats: [
    { id: 'gaunt_thought', gate: { ...CH2, 'flag.gaunt_offer': true, 'npc.talks': '>=1' },
      say: "My offer for your Mark still stands, friend. Take all the time you need to think it over.",
      more: [
        ["How much is my Mark worth to you?", "You name the price. Believe me, I'd much rather pay you than spend another year looking for a Mark like yours."],
        ["What else do you buy?", "In the meantime, bring me your shards and finds. I'll pay a fifth more than the shops, and I never forget who sold me what."],
      ],
      bark: "The offer stands, friend." },
    { id: 'gaunt_coal', gate: { ...CH2, 'quest.q2_cold': ['active', 'done'], 'npc.talks': '>=2' },
      say: "A cold snap like this is hard on folk, unless you happen to sell coal. I'm thinking of going into the business myself.",
      more: [
        ["Is there much money in coal?", "You can sell a cartload of coal in an afternoon when people are struggling to keep a fire going."],
        ["My fire's still going.", "So I've heard, friend. Imagine what someone might pay for a warm house in a town this cold."],
      ],
      bark: "I ought to start selling coal." },
    { id: 'gaunt_procedure', gate: { ...CH2, 'quest.q2_cold': 'done', 'npc.talks': '>=2' },
      say: "Have you given any thought to having your Mark removed, friend? It's the procedure I mentioned by the pit.",
      more: [
        ["How would losing my Mark help me?", "They say rifts are drawn to warmth. Without your Mark, you'd be as safe at home as anyone else. Well, almost."],
        ["How soon do you need an answer?", "Take your time, friend. I'd only suggest deciding before the rift gets any closer."],
      ],
      bark: "Very modern. Nearly painless." },
    { id: 'gaunt_plate', gate: { 'flag.ch2_done': true },
      say: "I sent the lady in the tower a cake. She ate every crumb and sent back a spotless plate.",
      more: [
        ["What did you want from Thessaly?", "I asked Miss Wynd what she'd take for a book or two. She used a word I shan't repeat in front of the young."],
        ["Giving up on the books, then?", "I'll give Miss Wynd a few days to reconsider. Perhaps I'll send another cake."],
      ],
      bark: "She liked the cake, at least." },
  ],

  react: [
    { id: 'gaunt_react_find', when: { ...CH2, 'npc.knows.find': ['saw', 'heard'] }, cooldown: 7,
      say: "I hear Linnet admired something of yours, friend. Admiration won't pay the bills. I'll give you a fifth more than the shops will." },
    { id: 'gaunt_react_bram', when: { ...CH2, 'npc.knows.bram': ['saw', 'heard'] }, once: true,
      say: "The Warden was the old fellow who owned your house! A story puts the price of a house up, friend." },
    { id: 'gaunt_react_trial', when: { ...CH2, 'npc.knows.trial': ['saw', 'heard'] }, cooldown: 10,
      say: "I hear you won a bout in the ring. A few more wins like that and you'll be able to name your price, friend." },
    { id: 'gaunt_react_gate', when: { ...CH2, 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 7,
      say: "Back from a gate, friend? If you brought back any shards or oddments, I'd love to see them." },
  ],

  situational: [
    { id: 'gaunt_morning', when: { ...CH2, 'time.hour': '<10' },
      say: "Up early, friend? So am I. The best goods on the wagon are sold before most people finish breakfast." },
    { id: 'gaunt_sunday', when: { ...CH2, 'time.weekday': 'Sun' },
      say: "Market day! I've bought three cartwheels and a goat. I don't need a goat. I like to be part of things." },
    { id: 'gaunt_galeday', when: { ...CH2, 'time.weekday': 'Gale' },
      say: "The wagon brings my letters every Gale-day. You'd be surprised at some of the names on those envelopes, friend." },
    { id: 'gaunt_rain', when: { ...CH2, 'time.weather': 'rain' },
      say: "I ought to open an umbrella shop. On days like this I'd have the whole valley to myself." },
    { id: 'gaunt_evening', when: { ...CH2, 'time.hour': '>=18' },
      say: "I eat at the inn. Mother Agathe gives me the small bowl. I offered to buy a large one. Not for sale." },
    { id: 'gaunt_hole', when: { 'quest.q2_cold': 'done', 'flag.ch3_done': '!' },
      say: "Terrible business, the grounds. I offered to buy the hole. The High Assessor says it isn't for sale. Imagine." },
  ],

  greet: [
    { id: 'gaunt_greet_first', when: { ...CH2, 'npc.met': '!' }, say: "At last, a chance to introduce myself properly! Marcellus Gaunt, my friend. You'll remember the name. Everyone does." },
    { id: 'gaunt_greet_away', when: { ...CH2, 'npc.awayDays': '>=3' }, say: "Friend! I've missed you. I counted the days. I'm good with numbers." },
    { id: 'gaunt_greet_again', when: { ...CH2, 'npc.saidToday': true }, cooldown: 2, say: "Back so soon, friend? I do enjoy a repeat customer." },
    // Today's mood (TALK_SYSTEM.md §9). Weight 0.5 lets the first, away and "again" greetings win. He has no low days.
    { id: 'gaunt_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Friend! What a day. I've made three people very happy, and one of them was me." },
    { id: 'gaunt_greet_bright_2', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "You're looking well, friend. I do like to see my investments in good health." },
    { id: 'gaunt_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Forgive me, friend. I can't put this ledger aside just yet, but I'm listening." },
    { id: 'gaunt_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Just a moment, friend. I'm writing to somebody very important. Of course, everyone's important to me." },
  ],

  smalltalk: [
    { id: 'gaunt_chat_price', when: CH2, say: "Everyone's for sale, friend. The only question is whether you get the money or somebody else does." },
    { id: 'gaunt_chat_ladder', when: CH2, say: "I started out on the Lumenhall docks. Someone gave me a chance to get ahead once, and I like to do the same for promising people." },
    { id: 'gaunt_chat_birthdays', when: { ...CH2, 'time.season': 'Spring', 'time.day': '>14' }, say: "Mother Agathe's birthday was the fourteenth. I sent flowers. Mr Reed's is the twenty-second of summer. I'll send turnips." },
    { id: 'gaunt_chat_charity', when: CH2, say: "That extra fifth I pay you is good business, friend. If I pay you well today, who will you come to tomorrow?" },
  ],

  about: {
    mira: [{ id: 'gaunt_about_mira', when: CH2, say: "Assessor Ashdown! A lovely girl. I took her a honey cake on my first morning. Her favourite. I always know." }],
    lisle: [{ id: 'gaunt_about_lisle', when: CH2, say: "The High Assessor checked my licence three times. I admire her thoroughness. People like that always know exactly what they're worth." }],
    tobin: [{ id: 'gaunt_about_tobin', when: CH2, say: "Mr Reed won't sell me a thing. Not a turnip. A man who won't sell turnips is holding out for something." }],
    percy: [{ id: 'gaunt_about_percy', when: CH2, say: "Lady Lyle and I have friends in common. I make a point of asking after her boys." }],
    calloway: [{ id: 'gaunt_about_calloway', when: CH2, say: "The Commander sent my wine back unopened. Some people can't be bought, friend. They can only be outlasted." }],
    thessaly: [{ id: 'gaunt_about_thessaly', when: { 'flag.ch2_done': true }, say: "She sent my plate back spotless. I like her enormously. I'm a little afraid of her, too, which is rather a novelty." }],
  },

  barks: [
    { id: 'gaunt_bark_friend', when: CH2, say: "Friend!" },
    { id: 'gaunt_bark_fifth', when: CH2, say: "A fifth over, friend. Always." },
    { id: 'gaunt_bark_price', when: CH2, say: "Everything has a price." },
  ],
};

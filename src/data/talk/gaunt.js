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
      say: "Friend! Have you thought about it? No? Good. Never decide quickly. I never do. Well. Hardly ever.",
      more: ["The offer stands. My offers stand a long time. They're very patient. Like me.",
        "In the meantime, bring me your oddments. Shards, finds, the odd bit of rubbish that hums. A fifth over anybody in the valley. I remember who sells me what."],
      bark: "The offer stands, friend." },
    { id: 'gaunt_coal', gate: { ...CH2, 'quest.q2_cold': ['active', 'done'], 'npc.talks': '>=2' },
      say: "A cold snap! Terrible. Terrible for some. A man in coal does very well out of a cold snap. I'm not in coal. I could be by Gale-day.",
      more: ["Everything's good for something, friend. Even a hard winter. Especially, some would say.",
        "Your house stays warm, I hear. Lovely. A warm house in a cold town. That's worth a great deal. I'm only saying."],
      bark: "Everything's good for something." },
    { id: 'gaunt_procedure', gate: { ...CH2, 'quest.q2_cold': 'done', 'npc.talks': '>=2' },
      say: "Did you think about what I said by the rope? The procedure. Don't look like that, friend. It's very modern.",
      more: ["Things like that rift go where it's warm, they say. Without your Mark you'd be a person in a house. People in houses are perfectly safe. Mostly.",
        "No hurry. I keep saying so. I'll keep saying it until it isn't true."],
      bark: "Very modern. Nearly painless." },
    { id: 'gaunt_plate', gate: { 'flag.ch2_done': true },
      say: "The lady from the tower! I sent her a cake. She sent back the plate. Clean. She ate the cake and returned the plate, friend. That's a woman who knows the value of things.",
      more: ["I asked what she'd take for a book or two. She said a word I shan't repeat in front of the young.",
        "We'll get on. Everybody gets on with me, eventually. That's the beauty of patience."],
      bark: "She returned the plate. Clean." },
  ],

  react: [
    { id: 'gaunt_react_find', when: { ...CH2, 'npc.knows.find': ['saw', 'heard'] }, cooldown: 7,
      say: "I hear Linnet admired something of yours, friend. Admiration doesn't pay, does it? Bring it to me. A fifth over." },
    { id: 'gaunt_react_bram', when: { ...CH2, 'npc.knows.bram': ['saw', 'heard'] }, once: true,
      say: "The Warden was the old fellow who owned your house! What a story. A story puts the price of a house up, you know. Not that yours is for sale. Not that anything isn't." },
    { id: 'gaunt_react_trial', when: { ...CH2, 'npc.knows.trial': ['saw', 'heard'] }, cooldown: 10,
      say: "A win in the ring! The Commander was impressed, I'm told. I was impressed without being told. That's the difference between us." },
    { id: 'gaunt_react_gate', when: { ...CH2, 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 7,
      say: "Back from a gate, friend! Anything come back with you? Shards? Oddments? You know where I am. I'm always where I am." },
  ],

  situational: [
    { id: 'gaunt_morning', when: { ...CH2, 'time.hour': '<10' },
      say: "Up early, friend? So am I. The early bird gets the worm, and later, if he's clever, the orchard." },
    { id: 'gaunt_sunday', when: { ...CH2, 'time.weekday': 'Sun' },
      say: "Market day! I've bought three cartwheels and a goat. I don't need a goat. I like to be part of things." },
    { id: 'gaunt_galeday', when: { ...CH2, 'time.weekday': 'Gale' },
      say: "Gale-day. The coach brings my letters. Friends everywhere, friend. You'd be surprised who." },
    { id: 'gaunt_rain', when: { ...CH2, 'time.weather': 'rain' },
      say: "Rain! Good for umbrellas. I've bought the only umbrella shop in the valley. There wasn't one. There is now." },
    { id: 'gaunt_evening', when: { ...CH2, 'time.hour': '>=18' },
      say: "I take my supper at the inn. Mother Agathe gives me the small bowl. I've offered to pay for a large one. She says it isn't for sale. Imagine." },
    { id: 'gaunt_hole', when: { 'quest.q2_cold': 'done', 'flag.ch3_done': '!' },
      say: "Terrible business, the grounds. I offered to buy the hole. The High Assessor says it isn't for sale. Everything's for sale except holes, it seems." },
  ],

  greet: [
    { id: 'gaunt_greet_first', when: { ...CH2, 'npc.met': '!' }, say: "Friend! At last, properly. Gaunt. You'll remember. Everybody does." },
    { id: 'gaunt_greet_away', when: { ...CH2, 'npc.awayDays': '>=3' }, say: "Friend! I've missed you. I counted the days. I'm good with numbers." },
    { id: 'gaunt_greet_again', when: { ...CH2, 'npc.saidToday': true }, cooldown: 2, say: "Twice in a day! I'll start to think you're considering it." },
    // Today's mood (TALK_SYSTEM.md §9). Weight 0.5 lets the first, away and "again" greetings win. He has no low days.
    { id: 'gaunt_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Friend! What a day. I've made three people very happy, and one of them was me." },
    { id: 'gaunt_greet_bright_2', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Friend! You look well. You look valuable. It's the same thing, said two ways." },
    { id: 'gaunt_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Friend! Forgive the ledger. Numbers wait for no one. You have my whole ear. Well. Most of it." },
    { id: 'gaunt_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Ah, friend. A moment. I'm writing to somebody very important. Everybody's very important, to me." },
  ],

  smalltalk: [
    { id: 'gaunt_chat_price', when: CH2, say: "Everyone's for sale, friend. The only question is whether you get the money or somebody else does." },
    { id: 'gaunt_chat_ladder', when: CH2, say: "I came up from the docks in Lumenhall. Somebody bought me a ladder, once. I've been buying people ladders ever since. It's the least I can do." },
    { id: 'gaunt_chat_birthdays', when: { ...CH2, 'time.season': 'Spring', 'time.day': '>14' }, say: "Mother Agathe's birthday was the fourteenth. I sent flowers. Mr Reed's is the twenty-second of summer. I'll send turnips. He'd like that, wouldn't he?" },
    { id: 'gaunt_chat_charity', when: CH2, say: "The fifth over isn't charity, friend. I don't do charity. I do patience. Charity is only patience that's given up." },
  ],

  about: {
    mira: [{ id: 'gaunt_about_mira', when: CH2, say: "Assessor Ashdown! A lovely girl. I took her a honey cake on my first morning. Her favourite. Don't ask how I knew. I always know." }],
    lisle: [{ id: 'gaunt_about_lisle', when: CH2, say: "The High Assessor checked my licence three times. Thorough! I admire thorough. Thorough people always know exactly what they're worth." }],
    tobin: [{ id: 'gaunt_about_tobin', when: CH2, say: "Mr Reed won't sell me a thing. Not a turnip. A man who won't sell turnips, friend, is a man holding out for something." }],
    percy: [{ id: 'gaunt_about_percy', when: CH2, say: "Young Lyle! I know his mother. Well. I know of her. Everyone knows of House Lyle. I make it my business to know of people." }],
    calloway: [{ id: 'gaunt_about_calloway', when: CH2, say: "The Commander sent my wine back unopened. Some people can't be bought, friend. They can only be outlasted." }],
    thessaly: [{ id: 'gaunt_about_thessaly', when: { 'flag.ch2_done': true }, say: "Returned the plate clean. I like her enormously. I'm a little afraid of her. I like that too." }],
  },

  barks: [
    { id: 'gaunt_bark_friend', when: CH2, say: "Friend!" },
    { id: 'gaunt_bark_fifth', when: CH2, say: "A fifth over, friend. Always." },
    { id: 'gaunt_bark_price', when: CH2, say: "Everything has a price." },
  ],
};

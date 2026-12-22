// Sully Brook, 68, bathhouse keeper. A retired river-barge captain who leads the Soakers (Tobin, Marten, Hollis and
// himself): a betting book on everything, and a plunge in the cold pool every Frost Market. Every rumour passes
// through his steam (story/townsfolk.md). Not bondable. Speaks as v_sully. Step 4e: every line is a placeholder for Drew.
export default {
  id: 'sully',
  gossipDelay: 0, // it comes in with the steam
  temper: { bright: 6, fine: 4, low: 1, busy: 1 },

  beats: [
    { id: 'sully_book', gate: { 'npc.talks': '>=2', 'flag.fork_nell': '!', 'flag.nell_spoken': '!' },
      say: "We're taking bets on when a certain barkeep will finally tell the baker how he feels. Even the blacksmith walking into the tavern gets better odds.",
      more: [
        ["Who's betting on the barkeep?", "Tobin's got a copper on the barkeep never asking. Marten reckons it'll be spring. Hollis only bets on the weather."],
        ["Does Rusk know about the bet?", "If the barkeep ever hears about our little wager, we'll all be drinking at the pond."],
      ],
      bark: "The book's open!" },
    // Step 4g, the fork (story/love_interests.md, Nell): flag.fork_nell. Rusk never proposes; the book pays nobody.
    { id: 'sully_book_none', gate: { 'flag.fork_nell': true },
      say: "I've closed the book on Rusk. In forty years of taking bets, this is the first time I've had to write “none of the above”.",
      more: [
        ["What happened to the bet on Rusk?", "Marten bet Rusk would ask Nell in spring. Nobody thought to put a copper on Nell finding someone else first."],
        ["Who gets the money?", "The Soakers are still arguing over who won that bet about Nell. I'm keeping their coppers till they agree."],
      ],
      bark: "None of the above!" },
    // ---- Chapter 2: the cold
    { id: 'sully_ch2_cold', gate: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "The big pool won't hold its heat. I've minded boilers on the river and off it. It's not the boiler.",
      more: [
        ["What do the Soakers make of it?", "I tried taking bets on why the pool's gone cold. First time I've ever seen the Soakers go quiet."],
        ["Can we still use the pool?", "The big pool's cooler than usual, but there's still enough heat for a good soak."],
      ],
      bark: "Boiler's working fine. Pool's cold." },
  ],

  react: [
    { id: 'sully_react_trial', when: { 'npc.knows.trial': ['saw', 'heard'] }, cooldown: 7,
      say: "Heard you went in the ring! I had you at three to one. Made a fortune. Well. Four coppers. A fortune at my age." },
    { id: 'sully_react_koi', when: { 'npc.knows.koi': ['saw', 'heard'] }, cooldown: 10,
      say: "A koi! Out of that pond! I ran barges forty years and never landed a koi. You're bad for my pride." },
  ],

  situational: [
    { id: 'sully_root', when: { 'time.weekday': 'Root' },
      say: "Root-day! The Soakers' day. Old men, hot water and lies. Mostly the lies." },
    { id: 'sully_shut', when: { 'town.open.residential': '!' },
      say: "The gate to the bathhouse is shut, so I'm soaking my feet in the pond. The ducks have a few things to say about that." },
    { id: 'sully_rain', when: { 'time.weather': 'rain' },
      say: "You're wet anyway. Might as well be warm too, eh?" },
    { id: 'sully_cold', when: { 'time.season': 'Winter' },
      say: "Every Frost Market the Soakers talk me into a plunge in the cold pool. You'd think I'd have learnt by now." },
  ],

  greet: [
    { id: 'sully_greet_first', when: { 'npc.met': '!' }, say: "Ahoy! I'm Sully Brook. I run the bathhouse. After forty years on the river, I figured I might as well get paid to stay wet." },
    { id: 'sully_greet_late', when: { 'time.hour': '>=21' }, say: "Late for a soak, but not too late for a word. Never too late for a word." },
    { id: 'sully_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back again! You'll be wanting the odds." },
    { id: 'sully_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Ha! There you are. I've a bet on you today. Don't ask which way." },
    { id: 'sully_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "I lost a bet to Marten. Marten never wins. It's shaken me a bit." },
  ],

  smalltalk: [
    { id: 'sully_chat_rule', say: "Bathhouse rule: nobody's ranked in the water. Everybody's pink." },
    { id: 'sully_chat_river', say: "After forty years on the barges I could hear a shallow patch coming before I saw it." },
    { id: 'sully_chat_steam', say: "I hear every rumour in Emberhollow at the bathhouse. I never pass them on, mind you. I just take bets on them." },
    { id: 'sully_chat_tobin', say: "Tobin cheats at cards and swears he doesn't. Marten lets him. Hollis doesn't notice. I notice. I just don't say." },
    { id: 'sully_chat_whiskers', say: "These whiskers took twenty years. A captain needs whiskers. A bathhouse keeper needs them more. Steam does wonders." },
    { id: 'sully_low_1', mood: 'low', say: "Some days I miss the river so much I go and stand by the pond. I'd give a lot to hear a barge coming round the bend." },
  ],

  about: {
    tobin: [{ id: 'sully_about_tobin', say: "Tobin's the best of us and the worst at losing. Never play him at anything you care about." }],
    marten: [{ id: 'sully_about_marten', say: "Marten's eighty-eight and still thinks he's the youngest of the Soakers. He keeps us honest and gets us singing." }],
    rusk: [{ id: 'sully_about_rusk', when: { 'flag.fork_nell': '!', 'flag.nell_spoken': '!' }, say: "Rusk hears every rumour in town except the ones about himself. Good thing, too. I've a whole page of bets on him." },
      { id: 'sully_about_rusk_spoken', when: { 'flag.nell_spoken': true }, say: "Four years we took bets on when Rusk would ask Nell to marry him. Nobody had a copper on a pie at the Harvest Weigh." },
      { id: 'sully_about_rusk_fork', when: { 'flag.fork_nell': true }, say: "Rusk? I've torn his page out of the book. Kept it, mind. Pinned it over the cold pool. Saddest page I ever wrote." }],
  },
  topicNames: { rusk: 'Rusk Marlow' },

  barks: [
    { id: 'sully_bark_ahoy', say: "Ahoy!" },
    { id: 'sully_bark_odds', say: "Three to one!" },
    { id: 'sully_bark_pink', say: "Everybody's pink!" },
  ],
};

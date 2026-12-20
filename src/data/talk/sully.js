// Sully Brook, 68, bathhouse keeper. A retired river-barge captain who leads the Soakers (Tobin, Marten, Hollis and
// himself): a betting book on everything, and a plunge in the cold pool every Frost Market. Every rumour passes
// through his steam (story/townsfolk.md). Not bondable. Speaks as v_sully. Step 4e: every line is a placeholder for Drew.
export default {
  id: 'sully',
  gossipDelay: 0, // it comes in with the steam
  temper: { bright: 6, fine: 4, low: 1, busy: 1 },

  beats: [
    { id: 'sully_book', gate: { 'npc.talks': '>=2' },
      say: "Fancy a flutter? The odds are long on the blacksmith setting foot in the tavern. They're even longer on a certain barkeep speaking his mind.",
      more: ["Tobin's got a copper on never. Marten's got a copper on spring. Hollis won't bet against a friend, so he bets on the weather.",
        "I don't say who the barkeep is. You'll work it out. Everyone does but him."],
      bark: "The book's open!" },
    // Step 4g, the fork (story/love_interests.md, Nell): flag.fork_nell. Rusk never proposes; the book pays nobody.
    { id: 'sully_book_none', gate: { 'flag.fork_nell': true },
      say: "I've closed the book on Rusk. In forty years of taking bets, this is the first time I've had to write “none of the above”.",
      more: ["Tobin said he'd never ask. Marten said he'd do it in spring. Hollis bet on rain. Nobody thought to put a copper on the baker choosing for herself.",
        "Don't look so pleased with yourself. ...Oh, go on, then. Look pleased. The Soakers'll stand you a soak."],
      bark: "None of the above!" },
    // ---- Chapter 2: the cold
    { id: 'sully_ch2_cold', gate: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "The big pool won't hold its heat. I've minded boilers on the river and off it. It's not the boiler.",
      more: ["I opened a book on what's doing it. Nobody would take a side. The Soakers have never gone quiet on me before.",
        "It's still warm enough to soak. Warmest room in town, bar the forge. Thirty gold, same as ever."],
      bark: "It's not the boiler." },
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
      say: "Rain! You're wet anyway. Might as well be wet and warm. Thirty gold, towels on the rail." },
    { id: 'sully_cold', when: { 'time.season': 'Winter' },
      say: "Frost Market's coming. The Soakers plunge in the cold pool. Every year. Every year I regret it. Every year I do it." },
  ],

  greet: [
    { id: 'sully_greet_first', when: { 'npc.met': '!' }, say: "Ahoy! I'm Sully Brook. I run the bathhouse. After forty years on the river, I figured I might as well get paid to stay wet." },
    { id: 'sully_greet_late', when: { 'time.hour': '>=21' }, say: "Late for a soak, but not too late for a word. Never too late for a word." },
    { id: 'sully_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back again! You'll be wanting the odds." },
    { id: 'sully_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Ha! There you are. I've a bet on you today. Don't ask which way." },
    { id: 'sully_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Morning. Lost a bet to Marten. Marten never wins. I'm unsettled." },
  ],

  smalltalk: [
    { id: 'sully_chat_rule', say: "Bathhouse rule: nobody's ranked in the water. Everybody's pink." },
    { id: 'sully_chat_river', say: "Forty years on the barges. You learn the river by the sound it makes when it's lying to you." },
    { id: 'sully_chat_steam', say: "I hear every rumour in Emberhollow at the bathhouse. I never pass them on, mind you. I just take bets on them." },
    { id: 'sully_chat_tobin', say: "Tobin cheats at cards and swears he doesn't. Marten lets him. Hollis doesn't notice. I notice. I just don't say." },
    { id: 'sully_chat_whiskers', say: "These whiskers took twenty years. A captain needs whiskers. A bathhouse keeper needs them more. Steam does wonders." },
    { id: 'sully_low_1', mood: 'low', say: "Some days I miss the river so much I go and stand at the pond. It's not the same. The pond knows it isn't." },
  ],

  about: {
    tobin: [{ id: 'sully_about_tobin', say: "Tobin's the best of us and the worst at losing. Never play him at anything you care about." }],
    marten: [{ id: 'sully_about_marten', say: "Marten's eighty-eight and still thinks he's the youngest of the Soakers. He keeps us honest and gets us singing." }],
    rusk: [{ id: 'sully_about_rusk', say: "Rusk? Ha! I've a whole page on Rusk. Long odds. Very long. Don't you dare tell him." },
      { id: 'sully_about_rusk_fork', when: { 'flag.fork_nell': true }, say: "Rusk? I've torn his page out of the book. Kept it, mind. Pinned it over the cold pool. Saddest page I ever wrote." }],
  },
  topicNames: { rusk: 'Rusk Marlow' },

  barks: [
    { id: 'sully_bark_ahoy', say: "Ahoy!" },
    { id: 'sully_bark_odds', say: "Three to one!" },
    { id: 'sully_bark_pink', say: "Everybody's pink!" },
  ],
};

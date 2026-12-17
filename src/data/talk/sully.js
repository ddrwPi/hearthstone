// Sully Brook, 68, bathhouse keeper. A retired river-barge captain who leads the Soakers (Tobin, Marten, Hollis and
// himself): a betting book on everything, and a plunge in the cold pool every Frost Market. Every rumour passes
// through his steam (story/townsfolk.md). Not bondable. Speaks as v_sully. Step 4e: every line is a placeholder for Drew.
export default {
  id: 'sully',
  gossipDelay: 0, // it comes in with the steam
  temper: { bright: 6, fine: 4, low: 1, busy: 1 },

  beats: [
    { id: 'sully_book', gate: { 'npc.talks': '>=2' },
      say: "Fancy a flutter? The book's open. When will the blacksmith set foot in the tavern? Long odds. When will a certain barkeep say a certain thing? Longer.",
      more: ["Tobin's got a copper on never. Marten's got a copper on spring. Hollis won't bet against a friend, so he bets on the weather.",
        "I don't say who the barkeep is. You'll work it out. Everyone does but him."],
      bark: "The book's open!" },
    // Step 4g, the fork (story/love_interests.md, Nell): flag.fork_nell. Rusk never proposes; the book pays nobody.
    { id: 'sully_book_none', gate: { 'flag.fork_nell': true },
      say: "Rusk's page in the book: closed. Paid nobody. Forty years of bets and it's the first time the book has had to write “none of the above”.",
      more: ["Tobin had never. Marten had spring. Hollis bet on rain. The baker went and chose for herself. Nobody had that. Nobody ever has that.",
        "Don't look so pleased with yourself. ...Oh, go on, then. Look pleased. The Soakers'll stand you a soak."],
      bark: "None of the above!" },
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
      say: "Bathhouse is behind a shut gate, so I'm soaking my feet in the pond. Don't tell the ducks. They've opinions." },
    { id: 'sully_rain', when: { 'time.weather': 'rain' },
      say: "Rain! You're wet anyway. Might as well be wet and warm. Thirty gold, towels on the rail." },
    { id: 'sully_cold', when: { 'time.season': 'Winter' },
      say: "Frost Market's coming. The Soakers plunge in the cold pool. Every year. Every year I regret it. Every year I do it." },
  ],

  greet: [
    { id: 'sully_greet_first', when: { 'npc.met': '!' }, say: "Ahoy! Sully Brook. I keep the bathhouse. Forty years on the river and I still can't get the damp out of my bones, so I sell it." },
    { id: 'sully_greet_late', when: { 'time.hour': '>=21' }, say: "Late for a soak, but not too late for a word. Never too late for a word." },
    { id: 'sully_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back again! You'll be wanting the odds." },
    { id: 'sully_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Ha! There you are. I've a bet on you today. Don't ask which way." },
    { id: 'sully_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Morning. Lost a bet to Marten. Marten never wins. I'm unsettled." },
  ],

  smalltalk: [
    { id: 'sully_chat_rule', say: "Bathhouse rule: nobody's ranked in the water. Everybody's pink." },
    { id: 'sully_chat_river', say: "Forty years on the barges. You learn the river by the sound it makes when it's lying to you." },
    { id: 'sully_chat_steam', say: "Every rumour in Emberhollow passes through my steam. I don't repeat them. I write them in the book, at odds." },
    { id: 'sully_chat_tobin', say: "Tobin cheats at cards and swears he doesn't. Marten lets him. Hollis doesn't notice. I notice. I just don't say." },
    { id: 'sully_chat_whiskers', say: "These whiskers took twenty years. A captain needs whiskers. A bathhouse keeper needs them more. Steam does wonders." },
    { id: 'sully_low_1', mood: 'low', say: "Some days I miss the river so much I go and stand at the pond. It's not the same. The pond knows it isn't." },
  ],

  about: {
    tobin: [{ id: 'sully_about_tobin', say: "Tobin's the best of us and the worst at losing. Never play him at anything you care about." }],
    marten: [{ id: 'sully_about_marten', say: "Marten's eighty-eight and the youngest of the Soakers in his head. Keeps us honest. Keeps us singing." }],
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

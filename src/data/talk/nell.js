// Nell Wicker, 40, the baker. A widow (Tom, fever, 3 A.S.). Warm, fiercely competitive at the Harvest Weigh, the only
// person who out-argues Tobin. Employs Wren. In love with Rusk, as everyone knows but Rusk and Nell (story/townsfolk.md).
// Not bondable (no hearts). She speaks as v_nell. Step 4e: every line is a placeholder for Drew.
// "Rusk and Nell" (the proposal, the wedding) is a canon fork in story/love_interests.md, so nothing here moves it on.
// Format and rules: TALK_SYSTEM.md §6 and §13. Ids are permanent once shipped; change the words, never the id.
export default {
  id: 'nell',
  gossipDelay: 1, // Wren tells her everything before the ovens are hot
  temper: { bright: 4, fine: 5, low: 1, busy: 4 },

  beats: [
    { id: 'nell_weigh', gate: { 'npc.talks': '>=3' },
      say: "Harvest Weigh's in autumn. I've taken the pumpkin prize six years running. Tobin says it's the soil. It is not the soil.",
      more: ["It's the talking to it. You talk to a pumpkin every morning, it knows it's wanted.",
        "Don't tell Tobin I said that. He'll start talking to his, and then where will I be."],
      bark: "Six years running." },
    { id: 'nell_recipes', gate: { 'npc.talks': '>=6' },
      say: "My mother came up from the Southreach. She had a whole book of recipes. It's somewhere south of the barred road now.",
      more: ["I remember the honey loaf. I remember the smell. I don't remember the amounts, and the amounts are the whole thing.",
        "One day they'll open that road, and I'll be first through it with a basket."],
      bark: "The amounts are the whole thing." },
  ],

  react: [
    { id: 'nell_react_faint', when: { 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 7,
      say: "Carried home, I heard. Here. Day-old, but it's bread. Bread's how you get up again." },
    { id: 'nell_react_home', when: { 'npc.knows.home': ['saw', 'heard'] }, cooldown: 10,
      say: "Smoke from that old chimney, finally. A house wants a loaf on the table its first week. I'll put one by." },
    { id: 'nell_react_gift', when: { 'npc.knows.gift': ['saw', 'heard'] }, cooldown: 10,
      say: "Going round giving people things, are you. Good. This town's short on that." },
  ],

  situational: [
    { id: 'nell_dawn', when: { 'time.hour': '<9' },
      say: "Up since four. The bread doesn't care what time it is. That's what I like about it." },
    { id: 'nell_hearth', when: { 'time.weekday': 'Hearth' },
      say: "Hearth-day. Pies from the window. Turnip and mutton, apple, and one I'm not telling anybody about." },
    { id: 'nell_rain', when: { 'time.weather': 'rain' },
      say: "Rain's good for the crust and bad for the queue. Nobody comes out for bread in rain. They come out for pie. Mark that." },
    { id: 'nell_basket', when: { 'town.open.market': '!' },
      say: "The bakery's behind that gate, and the gate's shut, so it's a basket on the Bureau steps. I've sold from worse." },
    { id: 'nell_evening', when: { 'time.hour': '>=18' },
      say: "Ovens out. Feet up. Don't ask me anything that wants an answer." },
  ],

  greet: [
    { id: 'nell_greet_first', when: { 'npc.met': '!' }, say: "You're the one in the old house past the plaza. Nell. I bake. You'll want bread. Everyone wants bread." },
    { id: 'nell_greet_late', when: { 'time.hour': '>=21' }, say: "It's late, love. I'm up at four. Make it quick." },
    { id: 'nell_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back again? You've the look of someone who forgot to buy a loaf." },
    { id: 'nell_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Morning! The batch came up perfect. I'm unbearable today. You've been warned." },
    { id: 'nell_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Talk while I walk. I've forty loaves wanting me and they're all jealous." },
    { id: 'nell_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, say: "Two minutes. Wren's minding the counter and Wren is minding the gossip." },
    { id: 'nell_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Oh. Hello. Don't mind me. Tom's day, near enough. It gets like this round now." },
  ],

  smalltalk: [
    { id: 'nell_chat_bread', say: "Bread's just flour that somebody bothered about." },
    { id: 'nell_chat_wren', say: "Wren's the best help I've had and the worst at keeping her hands off the cooling rack. Both things are true." },
    { id: 'nell_chat_tobin', say: "Tobin says my rye's too dark. Tobin's flour is too pale. We've had this argument for nine years and neither of us is losing." },
    { id: 'nell_chat_tavern', say: "The tavern's bread is mine. I bake it. Rusk pays on the nail, every Sun-day, and stands there after like he's forgotten what for." },
    { id: 'nell_chat_dough', say: "You knead with your shoulders, not your hands. Everyone gets that wrong. Everyone's got sore hands." },
    { id: 'nell_chat_tom', when: { 'npc.talks': '>=4' }, say: "My Tom used to sing to the dough. Awful voice. Best bread I ever made was the week after he went, and I've never forgiven it." },
    { id: 'nell_low_1', mood: 'low', say: "Burnt a whole tray this morning. Stood there and watched it. Don't know where I was." },
    { id: 'nell_bright_1', mood: 'bright', say: "Sold out by ten! Wren did a little dance. I didn't. I did a bit." },
  ],

  about: {
    wren: [{ id: 'nell_about_wren', say: "That girl hears a rumour before it's said. I don't know how. I've stopped asking." }],
    rusk: [{ id: 'nell_about_rusk', say: "Rusk? Quiet. Pays his bills. Kind to the drunks. ...Why are you looking at me like that." }],
    tobin: [{ id: 'nell_about_tobin', say: "Tobin's the only man in town who'll argue with me properly. I'd miss it terribly. Don't tell him." }],
    maddy: [{ id: 'nell_about_maddy', say: "Maddy cooks better than I bake, and I bake better than anyone. Work that out." }],
  },
  topicNames: { rusk: 'Rusk Marlow', maddy: 'Maddy Ashby' },

  barks: [
    { id: 'nell_bark_fresh', say: "Fresh out!" },
    { id: 'nell_bark_mind', say: "Mind the tray, love." },
    { id: 'nell_bark_buns', when: { 'time.hour': '<11' }, say: "Buns, still warm!" },
  ],
};

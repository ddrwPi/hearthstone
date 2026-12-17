// Sunny Whitlock, 32, Unmarked, a weaver; Abe's wife, mother of Tilly and Kit (story/townsfolk.md, "The Whitlocks").
// Married: held back as a love interest (story/love_interests.md). Not bondable. Speaks as v_sunny. Placeholders for Drew.
export default {
  id: 'sunny',
  gossipDelay: 2,
  temper: { bright: 4, fine: 6, low: 1, busy: 2 },

  beats: [
    { id: 'sunny_cloth', gate: { 'npc.talks': '>=3' },
      say: "I sell Tobin my cloth for less than it's worth and he sells it for more than he should. Then he gives Abe the seed. It all comes round.",
      more: ["Teal and saffron. Teal from fen weed, saffron from crocus by the wall. Abe's wall is good for something."],
      bark: "It all comes round." },
  ],

  react: [
    { id: 'sunny_react_gift', when: { 'npc.knows.gift': ['saw', 'heard'] }, cooldown: 10,
      say: "You've been giving things to people, I hear. That's a farm habit. You'd make a good neighbour." },
  ],

  situational: [
    { id: 'sunny_spindle', when: { 'place.spot': 'tf_bench_s' },
      say: "I spin while I wait. For the children, for Abe, for the cart. A woman with a spindle is never only waiting." },
    { id: 'sunny_lessons', when: { 'place.spot': 'lessons' },
      say: "Come to fetch the children. Tilly will want to stay and Kit will already be gone." },
    { id: 'sunny_rain', when: { 'time.weather': 'rain' },
      say: "Rain on the wool. It'll smell of sheep all the way home. The children like it. I don't mind it." },
  ],

  greet: [
    { id: 'sunny_greet_first', when: { 'npc.met': '!' }, say: "Hello! Sunny Whitlock. You'll have met my husband, he's the one carrying everything. And my Kit's had something of yours, probably." },
    { id: 'sunny_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Hello again! I'm still spinning. It's that kind of day." },
    { id: 'sunny_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Lovely day for it! Whatever it is. I've decided it's lovely." },
    { id: 'sunny_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Hello. Tired. The cow kept us up. She's better. We aren't." },
  ],

  smalltalk: [
    { id: 'sunny_chat_unmarked', say: "I'm Unmarked. The crystal looked at me and found nothing to say. I find that very restful." },
    { id: 'sunny_chat_kit', say: "If you find a hat, a spoon or a small dog in your house that isn't yours, that's Kit. Send it back. Not Kit. Well. Kit too." },
    { id: 'sunny_chat_tilly', say: "Tilly sorts the hens by temperament. She has a ledger. The hens don't know they're being assessed. Neither do I, half the time." },
    { id: 'sunny_chat_weave', say: "A shawl's just a long argument between two threads that both win." },
    { id: 'sunny_low_1', mood: 'low', say: "Abe tells me it'll come right. I tell him it'll come right. One of us has to believe it at any given time. We take turns." },
  ],

  about: {
    abe: [{ id: 'sunny_about_abe', say: "Abe pulls a rock out of the field every day of his life. That's who he is. One rock. Every day." }],
    kit: [{ id: 'sunny_about_kit', say: "Kit's six and takes things because he wants to see if anybody notices. Somebody always does. That's the bit he likes." }],
  },
  topicNames: { abe: 'Abe Whitlock', kit: 'Kit Whitlock' },

  barks: [
    { id: 'sunny_bark_spin', say: "Round and round." },
    { id: 'sunny_bark_kit', say: "Kit! Put it back!" },
  ],
};

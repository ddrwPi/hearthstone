// Sunny Whitlock, 32, Unmarked, a weaver; Abe's wife, mother of Tilly and Kit (story/townsfolk.md, "The Whitlocks").
// Married: held back as a love interest (story/love_interests.md). Not bondable. Speaks as v_sunny. Placeholders for Drew.
export default {
  id: 'sunny',
  gossipDelay: 2,
  temper: { bright: 4, fine: 6, low: 1, busy: 2 },

  beats: [
    { id: 'sunny_cloth', gate: { 'npc.talks': '>=3' },
      say: "I let Tobin have my cloth cheap. He sells it for a tidy profit and slips Abe a few extra bags of seed.",
      more: [
        ["How do you get those colours?", "I dye the cloth myself. Fen weed gives me the teal, and the saffron comes from the crocuses by Abe's wall."],
      ],
      bark: "Cloth for seed. Fair enough." },
    // ---- Chapter 2: the cold
    { id: 'sunny_ch2_cold', gate: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "I've been knitting since the cold came. Mittens, for the whole lane. Abe holds the wool and says nothing.",
      more: [
        ["How much for a pair of mittens?", "I'm giving the mittens away. Half the lane's helped us out at one time or another."],
        ["Is it cold out at the farm too?", "This cold's a funny thing. You can't even blame the weather when it's warm just down the road."],
      ],
      bark: "Mittens for the lane." },
  ],

  react: [
    { id: 'sunny_react_gift', when: { 'npc.knows.gift': ['saw', 'heard'] }, cooldown: 10,
      say: "You've been giving things to people, I hear. That's a farm habit. You'd make a good neighbour." },
  ],

  situational: [
    { id: 'sunny_spindle', when: { 'place.spot': 'tf_bench_s' },
      say: "I bring my spindle whenever I'm waiting for Abe, the children or the cart. You'd be surprised how much yarn I get through." },
    { id: 'sunny_lessons', when: { 'place.spot': 'lessons' },
      say: "I've come to fetch the children. Tilly will want to stay and Kit will already be gone." },
    { id: 'sunny_rain', when: { 'time.weather': 'rain' },
      say: "Rain on the wool. It'll smell of sheep all the way home. The children like it. I don't mind it." },
  ],

  greet: [
    { id: 'sunny_greet_first', when: { 'npc.met': '!' }, say: "Hello, I'm Sunny Whitlock. My husband Abe's the one carrying everything. If you're missing anything, my Kit's probably got it." },
    { id: 'sunny_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Hello again! I'm still spinning. It's that kind of day." },
    { id: 'sunny_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "I've got the morning's spinning done and both children still have their shoes. It's a good day." },
    { id: 'sunny_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Hello. Forgive the yawning. We were up all night with the cow. She's feeling better than we are." },
  ],

  smalltalk: [
    { id: 'sunny_chat_unmarked', say: "I'm Unmarked. The crystal looked at me and found nothing to say. I find that very restful." },
    { id: 'sunny_chat_kit', say: "If you find a strange hat, a spoon or even a small dog in your house, that'll be Kit's doing. Send it back, please. And send Kit home too." },
    { id: 'sunny_chat_tilly', say: "Tilly sorts the hens by temperament. She has a ledger. The hens don't know they're being assessed. Neither do I, half the time." },
    { id: 'sunny_chat_weave', say: "I keep losing my place in this shawl whenever Kit goes quiet. That's when I have to see what he's up to." },
    { id: 'sunny_low_1', mood: 'low', say: "Abe tells me it'll come right. I tell him it'll come right. One of us has to believe it at any given time. We take turns." },
  ],

  about: {
    abe: [{ id: 'sunny_about_abe', say: "Every day, no matter how tired he is, Abe clears another rock from that field. He won't give up on it." }],
    kit: [{ id: 'sunny_about_kit', say: "Kit's six and takes things because he wants to see if anybody notices. Somebody always does. That's the bit he likes." }],
  },
  topicNames: { abe: 'Abe Whitlock', kit: 'Kit Whitlock' },

  barks: [
    { id: 'sunny_bark_spin', say: "Round and round." },
    { id: 'sunny_bark_kit', say: "Kit! Put it back!" },
  ],
};

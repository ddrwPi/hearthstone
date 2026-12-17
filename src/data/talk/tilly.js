// Tilly Whitlock, 9, who wants to be an assessor like Mira (story/townsfolk.md). A child: never a love interest.
// Not bondable. Speaks as v_tilly. Step 4e: every line is a placeholder for Drew.
export default {
  id: 'tilly',
  gossipDelay: 2,
  temper: { bright: 3, fine: 5, low: 1, busy: 4 },

  beats: [
    { id: 'tilly_assess', gate: { 'npc.talks': '>=2' },
      say: "I've assessed you. Unofficially. Boots: muddy. Posture: tired. Rank: I'm putting “more than they say”.",
      more: ["That isn't a real rank. It should be. I'm going to suggest it to the Bureau when I'm older.",
        "Please don't tell Miss Ashdown I assessed you. She might think I was being presumptuous. I was. A bit."],
      bark: "More than they say." },
  ],

  react: [
    { id: 'tilly_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'] }, cooldown: 10,
      say: "You went up a rank! I knew it. I wrote it down a week ago. I was right. I'm going to be very good at this." },
  ],

  situational: [
    { id: 'tilly_desk', when: { 'place.spot': 'bureau_desk' },
      say: "I'm watching how the assessor does it. She writes things down very neatly and she never frowns at people. I'm practising not frowning." },
    { id: 'tilly_lessons', when: { 'place.spot': 'lessons_a' },
      say: "We're doing the Catechism. “Rank is the measure of an Ascendant.” I put my hand up and asked what measures the measure. Miss Finch smiled at me." },
    { id: 'tilly_rain', when: { 'time.weather': 'rain' },
      say: "It's raining. Kit's going to jump in every puddle between here and the farm. I've counted. There are forty." },
  ],

  greet: [
    { id: 'tilly_greet_first', when: { 'npc.met': '!' }, say: "Hello. I'm Tilly Whitlock. I'm nine. I'm going to be an assessor. You're F-rank. That's all right. My papa is too." },
    { id: 'tilly_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Hello again. I've updated my notes." },
    { id: 'tilly_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "One moment. I'm writing. ...Done. Hello." },
    { id: 'tilly_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Good morning! Miss Ashdown said good morning to me. On purpose." },
  ],

  smalltalk: [
    { id: 'tilly_chat_book', say: "This is my notebook. Everything important is in it. The hens are in it. You're in it now." },
    { id: 'tilly_chat_kit', say: "Kit stole my pencil again. I've started carrying two. He's started stealing two." },
    { id: 'tilly_chat_papa', say: "Papa's F-rank. The Bureau gave him rocks. When I'm an assessor I'm going to give people better things than rocks." },
    { id: 'tilly_chat_serious', say: "People say I'm very serious. I'm not. I'm just thinking. You can tell because my eyebrows do this." },
    { id: 'tilly_low_1', mood: 'low', say: "Mama says the farm will be all right. I've done the sums. I'm not going to tell her the sums." },
  ],

  about: {
    mira: [{ id: 'tilly_about_mira', say: "Miss Ashdown is the best assessor in the north. I've only met one. But I can tell." }],
    kit: [{ id: 'tilly_about_kit', say: "Kit's my brother. He's six. That's the whole explanation." }],
  },
  topicNames: { kit: 'Kit Whitlock' },

  barks: [
    { id: 'tilly_bark_note', say: "Noted." },
    { id: 'tilly_bark_kit', say: "Kit, no." },
  ],
};

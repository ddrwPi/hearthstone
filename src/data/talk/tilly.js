// Tilly Whitlock, 9, who wants to be an assessor like Mira (story/townsfolk.md). A child: never a love interest.
// Not bondable. Speaks as v_tilly. Step 4e: every line is a placeholder for Drew.
export default {
  id: 'tilly',
  gossipDelay: 2,
  temper: { bright: 3, fine: 5, low: 1, busy: 4 },

  beats: [
    { id: 'tilly_assess', gate: { 'npc.talks': '>=2' },
      say: "I've done an unofficial assessment of you. Your boots are muddy and you look tired. For your rank, I've put “more than they say”.",
      more: [
        ["Is that a new rank?", "I know “more than they say” isn't an official rank. I'm going to suggest it to the Bureau when I'm older."],
        ["Should I show Mira my assessment?", "Please don't tell Miss Ashdown I've been assessing people. She might think I was being presumptuous. I was. A bit."],
      ],
      bark: "More than they say." },
    // ---- Chapter 2: the cold
    { id: 'tilly_ch2_cold', gate: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' }, when: { 'story.chapter': '>=2' },
      say: "I've counted the frost rings in the plaza. There are ten. I measured each one with my feet.",
      more: [
        ["Are the frost rings getting bigger?", "The frost rings in the plaza haven't grown since I measured them. I think that matters, but I don't know why yet."],
        ["Have you told anyone at the Bureau?", "I drew the rings for the High Assessor. She looked at the page and said, “Very neat margins.” I think that was praise."],
      ],
      bark: "Ten frost rings. I counted." },
  ],

  react: [
    { id: 'tilly_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'] }, cooldown: 10,
      say: "You went up a rank! I wrote in my notebook that you would. I'm going to be very good at this." },
  ],

  situational: [
    { id: 'tilly_desk', when: { 'place.spot': 'bureau_desk' },
      say: "I'm watching how the assessor does it. She writes things down very neatly and she never frowns at people. I'm practising not frowning." },
    { id: 'tilly_lessons', when: { 'place.spot': 'lessons_a' },
      say: "The Catechism says rank measures an Ascendant's worth. I asked Miss Finch how they know the crystal's right. She smiled at me." },
    { id: 'tilly_rain', when: { 'time.weather': 'rain' },
      say: "It's raining. Kit's going to jump in every puddle between here and the farm. I've counted. There are forty." },
  ],

  greet: [
    { id: 'tilly_greet_first', when: { 'npc.met': '!' }, say: "Hello, I'm Tilly Whitlock. I'm nine, and I'm going to be an assessor. Are you F-rank like my papa?" },
    { id: 'tilly_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Hello again. I've updated my notes." },
    { id: 'tilly_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "One moment. I'm writing. ...Done. Hello." },
    { id: 'tilly_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Miss Ashdown said hello to me today! I didn't even have to say it first." },
  ],

  smalltalk: [
    { id: 'tilly_chat_book', say: "I write everything important in this notebook. I've got a page for the hens and now I've got one for you." },
    { id: 'tilly_chat_kit', say: "Kit stole my pencil again. I've started carrying two. He's started stealing two." },
    { id: 'tilly_chat_papa', say: "Papa's F-rank. The Bureau gave him rocks. When I'm an assessor I'm going to give people better things than rocks." },
    { id: 'tilly_chat_serious', say: "People say I'm very serious. I'm not. I'm just thinking. You can tell because my eyebrows do this." },
    { id: 'tilly_low_1', mood: 'low', say: "Mama says the farm will be all right. I've done the sums, but I don't think I'll show her." },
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

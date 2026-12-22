// Abe Whitlock, 34, F-rank homesteader, resettled under the Homestead Directive five years ago on a field of rocks.
// The farm is failing; Tobin gives them seed on credit and pretends he doesn't. The player's mirror (story/townsfolk.md,
// "The Whitlocks"; "The Whitlock Farm" waits for the East Road, step 5). Not bondable. Speaks as v_abe. Placeholders.
export default {
  id: 'abe',
  gossipDelay: 3, // the farm is a long walk from the news
  temper: { bright: 0, fine: 5, low: 4, busy: 3 },

  beats: [
    { id: 'abe_rocks', gate: { 'npc.talks': '>=2' },
      say: "The Bureau put me down as F-rank when I came here. They gave me a field of rocks and told me to grow a future.",
      more: [
        ["What did you do with all the rocks?", "I've grown a fine stone wall with all those rocks. Still waiting for something to grow on either side of it."],
        ["What does Sunny think of the farm?", "Sunny's been telling me for five years that we'll get a crop. I reckon she's just a bit early."],
      ],
      bark: "A field of rocks." },
    { id: 'abe_cow', gate: { 'npc.talks': '>=4', 'time.season': 'Spring' },
      say: "Our only cow's off her feed. If we lose her, the children go without milk and I lose my reason to get up at five.",
      more: [
        ["Has Lio seen the cow?", "Lio gave me a powder for the cow. Says to mix it in warm mash and talk to her kindly. Who does she think I talk to all day?"],
      ],
      bark: "Off her feed." },
    // ---- Chapter 2: the cold
    { id: 'abe_ch2_cold', gate: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "Frost on the plaza, they say, and none on my field. First time those rocks have been on the warm side of anything.",
      more: [
        ["How are the hens managing?", "Sunny's brought the hens into the kitchen all the same. Tilly counts them twice a day."],
        ["Are you keeping warm at night?", "I've been sitting up nights to keep our one fire going. I'd sooner lose the sleep than the fire."],
      ],
      bark: "Can't let the fire go out." },
  ],

  react: [
    { id: 'abe_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'] }, cooldown: 10,
      say: "When you came here, we were both F-rank. I'm glad one of us got out." },
    { id: 'abe_react_home', when: { 'npc.knows.home': ['saw', 'heard'] }, cooldown: 10,
      say: "Your place is coming on, they say. A roof's the first thing. Then you can think about anything else." },
  ],

  situational: [
    { id: 'abe_store', when: { 'place.spot': 'store_front' },
      say: "I'm buying seed on credit again. Tobin writes it in his book, but I swear I've seen him rub it out as I'm leaving." },
    { id: 'abe_sunday', when: { 'time.weekday': 'Sun' },
      say: "Sunny sells her weaving at the market on Sun-days. I carry it there and try to stay out of her way." },
    { id: 'abe_rain', when: { 'time.weather': 'rain' },
      say: "Rain! Good. The field needs it. Everything else on the farm will complain, but the field needs it." },
  ],

  greet: [
    { id: 'abe_greet_first', when: { 'npc.met': '!' }, say: "I'm Abe Whitlock. We farm out past the east road, or we try to. You're the one who moved into the old house, aren't you?" },
    { id: 'abe_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Still here? So am I. Long walk home." },
    { id: 'abe_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Sorry if I'm a bit short today. The well's getting low again." },
    { id: 'abe_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Can't stop long. Children, cow, field, in that order." },
  ],

  smalltalk: [
    { id: 'abe_chat_wall', say: "Every stone I pull out of that field goes in the wall. One day the wall will be finished and the field will be clear. I'll be ninety." },
    { id: 'abe_chat_sunny', say: "Sunny's Unmarked, and she's the smartest one in our family. The Bureau's never looked twice at her. Suits her fine." },
    { id: 'abe_chat_kids', say: "Tilly wants to be an assessor. Kit wants everything that isn't nailed down. I want them both fed. We've all got ambitions." },
    { id: 'abe_chat_mira', say: "The assessor got us the best land she could find. It was a poor lot to choose from, but I saw how hard she tried." },
    { id: 'abe_low_1', mood: 'low', say: "I was thinking about moving back east. Hard to start over with two little ones, though." },
  ],

  about: {
    tobin: [{ id: 'abe_about_tobin', say: "Tobin's kept us alive and won't let me say so. So I don't. I just pay him what I can and he pretends it's what I owe." }],
    sunny: [{ id: 'abe_about_sunny', say: "Sunny? She's the reason there's still a farm. I'm the reason there's still a wall." }],
  },
  topicNames: { sunny: 'Sunny Whitlock' },

  barks: [
    { id: 'abe_bark_morning', say: "How's your field?" },
    { id: 'abe_bark_rocks', say: "More rocks." },
  ],
};

// Odessa Finch, 27, schoolteacher. Teaches the Bureau's Ranking Catechism as required and slips in old stories when the
// inspector isn't looking. Book club with Mira and Linnet. Teaches the Whitlock children. Is receiving terrible poems
// from a secret admirer and knows exactly who it is (story/townsfolk.md). Lessons are out of doors by the old stage
// (there is no schoolroom on the map: a placeholder). Not bondable yet (4g). Speaks as v_odessa. Placeholders for Drew.
export default {
  id: 'odessa',
  gossipDelay: 1,
  temper: { bright: 4, fine: 5, low: 1, busy: 3 },

  beats: [
    { id: 'odessa_poems', gate: { 'npc.talks': '>=3' },
      say: "Somebody's leaving me poems. Unsigned. Terrible. “Your eyes are like the moon, which is a tune.” I've had eleven.",
      more: ["I know exactly who it is. He signs his reports with the same flourish he crosses his t's with. Wardens.",
        "I've started correcting them and leaving them where he'll find them. The last one scanned. I was almost proud."],
      bark: "Eleven poems." },
  ],

  react: [
    { id: 'odessa_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'] }, cooldown: 10,
      say: "A new rank! The Catechism would say you're worth more now. The Catechism would be wrong. You were worth the same before." },
    { id: 'odessa_react_quest', when: { 'npc.knows.quest_done': ['saw', 'heard'] }, cooldown: 10,
      say: "I hear you helped somebody. I'm going to tell the children. They need a story where the hero does chores." },
  ],

  situational: [
    { id: 'odessa_lessons', when: { 'place.spot': 'lessons' },
      say: "Lessons. Out of doors, because the schoolroom roof is mostly sky. The children don't mind. The Catechism does." },
    { id: 'odessa_inspector', when: { 'time.weekday': 'Gale' },
      say: "Gale-day. The inspector's report goes east on the coach. I've written “Catechism taught” on it. It was. For ten minutes. Then we did the Ember Knight." },
    { id: 'odessa_rain', when: { 'time.weather': 'rain' },
      say: "Rain means indoor lessons, and indoors means the inn's back room, and the inn's back room means Mother Agathe's biscuits. The children pray for rain." },
    { id: 'odessa_evening', when: { 'time.hour': '>=17' },
      say: "School's out. Marking's in. A nine-year-old has written me four pages on why assessors should be allowed to assess teachers." },
  ],

  greet: [
    { id: 'odessa_greet_first', when: { 'npc.met': '!' }, say: "Hello! Odessa Finch. I teach. Or rather, I stand near children while they decide what they'll learn." },
    { id: 'odessa_greet_late', when: { 'time.hour': '>=20' }, say: "It's late for a lesson. Is it a question? I like questions late. They're more honest." },
    { id: 'odessa_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back again. Did you forget your homework, or do you just like me?" },
    { id: 'odessa_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Good morning! Kit only stole one thing today. It was mine, but still. Progress." },
    { id: 'odessa_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "I've thirty slates to mark and one piece of chalk. Quickly, if you can." },
  ],

  smalltalk: [
    { id: 'odessa_chat_catechism', say: "The Catechism says worth is measured. The Catechism has never met a nine-year-old." },
    { id: 'odessa_chat_stories', say: "When the inspector's looking we recite ranks. When he isn't, we read the old stories. The children know which is which. They're very good at not saying." },
    { id: 'odessa_chat_club', say: "The book club is three of us and two books a year. We spend six months arguing about each. It's the best thing in my week." },
    { id: 'odessa_chat_tilly', say: "Tilly Whitlock wants to be an assessor. She's assessed me twice. I'm a D, apparently. She was very sorry." },
    { id: 'odessa_chat_kit', say: "Kit takes things. Never anything valuable. Pencils. Hats. My lunch. Always gives them back, with a story about how they were rescued." },
    { id: 'odessa_low_1', mood: 'low', say: "One of my pupils asked me today if F-ranks go to heaven. I didn't have the right answer. I gave her the kind one." },
  ],

  about: {
    tilly: [{ id: 'odessa_about_tilly', say: "Tilly is the cleverest child I've taught and the most worried. She's nine. She should be worried about frogs." }],
    hale: [{ id: 'odessa_about_hale', say: "The sergeant? He's very... earnest. He rhymes “duty” with “beauty” in his reports. I'm told. By no one." }],
    mira: [{ id: 'odessa_about_mira', say: "Mira's book-club notes are longer than the books. I love her. I've told her to stop." }],
  },
  topicNames: { tilly: 'Tilly Whitlock', hale: 'Sergeant Hale' },

  barks: [
    { id: 'odessa_bark_lesson', say: "Slates out!" },
    { id: 'odessa_bark_hello', say: "Hello there!" },
  ],
};

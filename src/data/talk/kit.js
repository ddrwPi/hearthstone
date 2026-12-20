// Kit Whitlock, 6, who steals things (never anything that matters, and always gives them back with a story). Hollis's
// shadow; wants a dog (Goldie); wants to be Pell (story/townsfolk.md). A child: never a love interest. Not bondable.
// Speaks as v_kit. Step 4e: every line is a placeholder for Drew.
export default {
  id: 'kit',
  gossipDelay: 1,
  temper: { bright: 7, fine: 3, low: 0, busy: 2 },

  beats: [
    { id: 'kit_rescue', gate: { 'npc.talks': '>=2' },
      say: "I rescued a hat. It was on a man's head and it looked sad. I'm going to give it back when it's happier.",
      more: ["The hat looks happier now, so I'd better give it back. You weren't going to ask if you could keep it, were you?"],
      bark: "Rescued it." },
    // ---- Chapter 2: the cold
    { id: 'kit_ch2_cold', gate: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "My breath makes smoke in the square! I was a dragon. Then Mister Hollis said come away from there.",
      more: ["It's cold in the round bits. I stood in one. My feet went to sleep.",
        "Tilly's drawn all the round bits in her book. I'm not allowed to steal that page."],
      bark: "I was a dragon!" },
  ],

  react: [
    { id: 'kit_react_pet', when: { 'npc.knows.pet': ['saw', 'heard'] }, cooldown: 7,
      say: "You've got an animal! Can I hold it? Can I keep it? Can I hold it for a bit and then keep it?" },
  ],

  situational: [
    { id: 'kit_hollis', when: { 'place.spot': 'plaza_w' },
      say: "I'm helping Mister Hollis. I hold the nails. Sometimes I hold them in my pocket. He finds them." },
    { id: 'kit_lessons', when: { 'place.spot': 'lessons_b' },
      say: "Miss Finch said sit still. I'm sitting still on the inside." },
    { id: 'kit_rain', when: { 'time.weather': 'rain' },
      say: "PUDDLES." },
  ],

  greet: [
    { id: 'kit_greet_first', when: { 'npc.met': '!' }, say: "I'm Kit. I didn't take anything. What's that? Can I have it?" },
    { id: 'kit_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "You came back! Did you bring something? I'll look after it." },
    { id: 'kit_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "HELLO. I found a beetle. It's in my pocket. It's fine." },
  ],

  smalltalk: [
    { id: 'kit_chat_dog', say: "I asked Goldie if I could have a dog. She said “one day”. Do you know how long that is?" },
    { id: 'kit_chat_pell', say: "Pell can draw anything. They drew me as a hero. I'm going to be a hero. Or a pedlar. Pedlars get carts." },
    { id: 'kit_chat_sword', say: "Is that a real sword? Can I hold it? Can I hold it with you holding it too?" },
    { id: 'kit_chat_tilly', say: "I took Tilly's notebook once. I gave it right back when I saw how many times she'd written my name in it." },
  ],

  about: {
    hollis: [{ id: 'kit_about_hollis', say: "Mister Hollis is the biggest man in the world and he lets me carry the small hammer." }],
    tilly: [{ id: 'kit_about_tilly', say: "Tilly's my sister. She's bossy. She's nine. She says those are the same thing." }],
  },
  topicNames: { tilly: 'Tilly Whitlock' },

  barks: [
    { id: 'kit_bark_mine', say: "Mine now!" },
    { id: 'kit_bark_race', say: "Can't catch me!" },
    { id: 'kit_bark_dog', say: "Is that a dog?" },
  ],
};

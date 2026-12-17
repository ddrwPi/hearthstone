// Bastian Moss, 35, healer at the Ascendant Hospital. An overworked idealist in a Bureau coat who sends the patients the
// Bureau won't pay for to Lio. He logs every Ascendant who passes through, and the logs have a pattern he can't yet name
// (story/townsfolk.md; the word for it is kept back until Ch 6). Root-day at Lio's clinic. Not bondable. Speaks as
// v_bastian. Step 4e: every line is a placeholder for Drew.
export default {
  id: 'bastian',
  gossipDelay: 2, // he hears news when it comes in on a stretcher
  temper: { bright: 0, fine: 4, low: 3, busy: 7 },

  beats: [
    { id: 'bastian_logs', gate: { 'npc.talks': '>=5' },
      say: "I log everyone who comes through the Hospital. Name, rank, wound. It's dull. Except lately it isn't, quite.",
      more: ["The same complaints in the same order. Headaches, then the forgetting of small things. Then they stop coming in.",
        "It's probably nothing. I keep writing it down anyway. That's all a healer is, really. Someone who writes it down."],
      bark: "Probably nothing." },
  ],

  react: [
    { id: 'bastian_react_faint', when: { 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 5,
      say: "You came in unconscious. I'm not supposed to have treated you, you understand. F-rank. So I didn't. That was a conversation. With bandages." },
    { id: 'bastian_react_gate', when: { 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 7,
      say: "Out of a gate in one piece. Good. The Hospital charges by the piece." },
  ],

  situational: [
    { id: 'bastian_root', when: { 'time.weekday': 'Root' },
      say: "Root-day. I help at Lio's. Officially I'm resting. This is very restful. Hold this." },
    { id: 'bastian_noon', when: { 'place.spot': 'apoth_front' },
      say: "I'm only here to borrow some willow bark. And to send Lio a man with a cough the Bureau says isn't my department." },
    { id: 'bastian_late', when: { 'time.hour': '>=19' },
      say: "Off duty. In theory. I've had three people stop me on the way to the fountain with their elbows." },
    { id: 'bastian_rain', when: { 'time.weather': 'rain' },
      say: "Rain. Slips, sprains and somebody who walked into a door because they had their hood up. Busy day." },
  ],

  greet: [
    { id: 'bastian_greet_first', when: { 'npc.met': '!' }, say: "Bastian Moss. Hospital. I'd shake your hand but I've been elbow-deep in a hound bite. You're not bleeding? Good." },
    { id: 'bastian_greet_late', when: { 'time.hour': '>=21' }, say: "If you're hurt, the Hospital door's open. If you're not, I'm asleep standing up." },
    { id: 'bastian_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back? Show me. No? Then you just like talking to tired men." },
    { id: 'bastian_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Walk with me, I'm late for a splint." },
    { id: 'bastian_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, say: "Two minutes. I've a waiting room and a form for the waiting room." },
    { id: 'bastian_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Hello. Lost one this morning. Not to the wound. To the paperwork. Sorry. Hello." },
  ],

  smalltalk: [
    { id: 'bastian_chat_conversation', say: "I'm not supposed to treat you here. So I'm not. This is a conversation. With bandages." },
    { id: 'bastian_chat_coat', say: "The coat's the Bureau's. The hands are mine. I try to keep the two apart." },
    { id: 'bastian_chat_lio', say: "Lio's salves do more than half the Hospital's stores. I'd say so in a report if I wanted to be reassigned to a lighthouse." },
    { id: 'bastian_chat_sleep', say: "I sleep in the Hospital. Officially I have rooms. Unofficially there's a cot by the stove that knows my shape." },
    { id: 'bastian_chat_ranks', say: "Rank doesn't change how you bleed. I've checked. Professionally." },
    { id: 'bastian_low_1', mood: 'low', say: "Some days the job is mostly telling people to wait. I'm very good at telling people to wait. I hate it." },
  ],

  about: {
    lio: [{ id: 'bastian_about_lio', say: "Lio is the best healer in town and she isn't even a healer. Don't tell the Bureau. Do tell her. She won't believe it." }],
    mira: [{ id: 'bastian_about_mira', say: "The assessor reads every report I send. I know because she corrects my spelling. Kindly." }],
  },

  barks: [
    { id: 'bastian_bark_mind', say: "Mind that ankle." },
    { id: 'bastian_bark_late', say: "Late for a splint." },
  ],
};

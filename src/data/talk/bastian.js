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
      say: "I keep a record of every patient who comes through the Hospital. Lately I've noticed a pattern.",
      more: [
        ["What have you noticed in the records?", "A few of my patients came in complaining of headaches. By their next visit they were forgetting little things."],
        ["Did they get any better?", "I wish I knew. Not one of them came back for a third visit. I keep going through the records in case I missed someone."],
      ],
      bark: "I should check the records again." },
    // ---- Chapter 2: the cold
    { id: 'bastian_ch2_cold', gate: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "Six people came in this week with chilblains. I've put “weather” in the log. It isn't weather.",
      more: [
        ["Where do the patients live?", "I marked the homes of the people with chilblains on a map. They form a ring round the plaza."],
        ["How are you treating them?", "Lio's sending over jars of warming salve for the chilblains. I've stopped pretending ours is better."],
      ],
      bark: "Six cases of chilblains this week." },
  ],

  react: [
    { id: 'bastian_react_faint', when: { 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 5,
      say: "I heard you took a nasty fall. If anyone from the Bureau asks, you put those bandages on yourself." },
    { id: 'bastian_react_gate', when: { 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 7,
      say: "I'm glad you made it out of that gate in one piece. The Hospital charges extra for reassembly." },
  ],

  situational: [
    { id: 'bastian_root', when: { 'time.weekday': 'Root' },
      say: "The Hospital gives me Root-days off. I usually spend them helping Lio at the clinic." },
    { id: 'bastian_noon', when: { 'place.spot': 'apoth_front' },
      say: "I'm asking Lio to see a patient the Bureau turned away. If anyone asks, I came for willow bark." },
    { id: 'bastian_late', when: { 'time.hour': '>=19' },
      say: "I'm off duty, but three people have already stopped me on the way to the fountain to ask about sore elbows." },
    { id: 'bastian_rain', when: { 'time.weather': 'rain' },
      say: "Rain usually means sprained ankles. Today someone pulled their hood down so far they walked into a door." },
  ],

  greet: [
    { id: 'bastian_greet_first', when: { 'npc.met': '!' }, say: "I'm Bastian Moss, the healer at the Hospital. I'd shake your hand, but I've just finished stitching up a hound bite." },
    { id: 'bastian_greet_late', when: { 'time.hour': '>=21' }, say: "Are you hurt? The Hospital's still open, even if I can barely keep my eyes open." },
    { id: 'bastian_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back already? I hope you're just here for a chat." },
    { id: 'bastian_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Can we talk on the way? I've got a patient waiting for a splint." },
    { id: 'bastian_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, say: "I've got a full waiting room and a form to explain why it's full. Can you give me a minute?" },
    { id: 'bastian_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Sorry, my mind's still on the ward. I've got a patient who can't wait much longer for the Bureau to approve treatment." },
  ],

  smalltalk: [
    { id: 'bastian_chat_conversation', say: "If you ever need stitches and the Bureau turns you away, come and see me for a chat. I'll think of some way to explain the bandages." },
    { id: 'bastian_chat_coat', say: "People see this coat and start telling me their rank. I'd much rather they told me where it hurts." },
    { id: 'bastian_chat_lio', say: "Lio's salves work better than half the remedies we stock. If I put that in a report, they'd send me to work in a lighthouse." },
    { id: 'bastian_chat_sleep', say: "I've got a perfectly good bed of my own. Most nights I end up on the cot by the Hospital stove." },
    { id: 'bastian_chat_ranks', say: "You'd think a higher rank might help you bleed a little less. I can assure you it doesn't." },
    { id: 'bastian_low_1', mood: 'low', say: "Some days I spend more time telling people to wait than I do treating them. I hate those days." },
  ],

  about: {
    lio: [{ id: 'bastian_about_lio', say: "Lio calls herself a herbalist, but she's the best healer in town. Maybe she'll believe it if she hears it from you." }],
    mira: [{ id: 'bastian_about_mira', say: "I know Mira reads every report I send her. She even takes the trouble to correct my spelling." }],
  },

  barks: [
    { id: 'bastian_bark_mind', say: "Mind that ankle." },
    { id: 'bastian_bark_late', say: "Someone's waiting for a splint." },
  ],
};

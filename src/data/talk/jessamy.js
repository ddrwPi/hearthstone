// Jessamy Thorpe, 26, D-rank, gate warden; halberd. The left-hand post of the Gate Quarter arch, boots polished, bylaws
// memorised. Secretly very funny, and furious when caught at it. Her father ran the old town watch; she keeps its
// thrown-out Watch Roll under her bed and walks his night round, unpaid (story/love_interests.md). On the team from
// 3 hearts (data/team.js). Heart events at 3/5/7 wait for 4g. Every line is a placeholder for Drew.
export default {
  id: 'jessamy',
  gossipDelay: 1,
  temper: { bright: 2, fine: 6, low: 2, busy: 4 },

  beats: [
    { id: 'jessamy_watch', gate: { 'npc.talks': '>=3' },
      say: "My father ran the town watch. The old one, before the Bureau's wardens. Twelve men, a lamp each, and a bell.",
      more: ["When the Bureau folded the watch into its own, the old watchmen were let go. Very politely. With a form.",
        "I'm the only one of them still in uniform. It's the wrong uniform. I wear it correctly anyway."],
      bark: "Twelve men and a bell." },
    { id: 'jessamy_round', gate: { 'npc.talks': '>=6', 'npc.hearts': '>=2' },
      say: "After my shift I walk the old round. Out along the wood road to the last lamp, and back. Nobody pays me for it.",
      more: ["Nobody asked me to. That's rather the point. A round that only happens when somebody's paid isn't a round. It's a job.",
        "If you see a lantern on the wood road at night, it's me. Don't wave. I'll have to log it."],
      bark: "Nobody asked me to." },
  ],

  react: [
    { id: 'jessamy_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'] }, cooldown: 7,
      say: "Your crystal moved. I filed the paperwork twice, in case I got it wrong. I didn't get it wrong." },
    { id: 'jessamy_react_kill', when: { 'npc.knows.kill': ['saw', 'heard'] }, cooldown: 7,
      say: "I heard what came out of the Crimson Rift, and what you did about it. Log it at the Bureau. If it isn't logged it didn't happen, and then it happens again." },
  ],

  situational: [
    { id: 'jessamy_ch2_coach', when: { 'flag.coach_arrived': true, 'flag.ch2_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "A D-rank from House Lyle came in on the coach. I outrank him in everything but rank. He saluted me. I let him." },
    { id: 'jessamy_ch2_order', when: { 'flag.leisure_shut': true, 'flag.ch3_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "Orders from the High Assessor: clear the Leisure District and keep it clear. I'm carrying them out to the letter. The letter says nothing about where I keep the keys." },
    { id: 'jessamy_ch2_cold', when: { 'flag.cold_began': true, 'flag.ch2_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "Three hearths out on my round last night. Nobody let them go out. I asked. I logged it. The log doesn't know what to do with it either." },
    { id: 'jessamy_post', when: { 'time.hour': '<14' },
      say: "Rank and name. Yes, I know your name. Say it anyway. It's procedure." },
    { id: 'jessamy_drill', when: { 'time.weekday': 'Ember' },
      say: "Ember-day. Drill. I'm the best in the yard and I will never be promoted, because crystals don't move. I go anyway." },
    { id: 'jessamy_lantern', when: { 'time.weekday': 'Hearth' },
      say: "Hearth-day. I clean my father's lantern. It doesn't need cleaning. That isn't why I do it." },
    { id: 'jessamy_rain', when: { 'time.weather': 'rain' },
      say: "Rain is not an excuse. Regulation nine. I wrote regulation nine. Unofficially." },
  ],

  greet: [
    { id: 'jessamy_greet_first', when: { 'npc.met': '!' }, say: "Warden Thorpe, left-hand post. You're the one in the old house. I have your file. It's thin. That isn't a criticism. Yet." },
    { id: 'jessamy_greet_late', when: { 'time.hour': '>=20' }, say: "You're out late. There's no bylaw against it. I checked. Twice." },
    { id: 'jessamy_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Again. Noted. I'm not smiling. This is my face at rest." },
    { id: 'jessamy_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Busy. Three permits, two complaints and a goat. Walk with me." },
    { id: 'jessamy_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Bad night on the round. Nothing happened. That's the trouble with rounds. Nothing happens until it does." },
    { id: 'jessamy_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Hale's written another poem. I've been asked to proofread it. I've been asked not to laugh. One of those will happen." },
  ],

  smalltalk: [
    { id: 'jessamy_chat_face', say: "I am not smiling. This is my face at rest. It rests like this near you. Report it if you like." },
    { id: 'jessamy_chat_hale', say: "Sergeant Hale is the best officer I've served under and the worst poet I've ever read. Both of those are on the record." },
    { id: 'jessamy_chat_mira', say: "Mira Ashdown is far too lenient. I would follow her into a burning building. Those are separate observations." },
    { id: 'jessamy_chat_agathe', say: "Mother Agathe feeds me. I can't look her in the eye. That's a private matter, and also not your business." },
    { id: 'jessamy_chat_rules', say: "People think I like rules. I like rules that are right. There's a difference, and it's most of my job." },
    { id: 'jessamy_chat_heart', when: { 'npc.hearts': '>=3' }, say: "If you're going past the arch, I'm off duty at two. That isn't an offer. It's a timetable." },
    { id: 'jessamy_low_1', mood: 'low', when: { 'npc.hearts': '>=5' }, say: "My father followed orders too. That's the thing I can't get round. He followed orders, and a man went down the wood road and didn't come back." },
  ],

  about: {
    hale: [{ id: 'jessamy_about_hale', say: "Hale? Good man. Terrible rhymes. He rhymed 'Odessa' with 'professor'. In ink." }],
    mira: [{ id: 'jessamy_about_mira', say: "Mira bends a rule a day and thinks I don't see. I see. I write it down. I never hand it in." }],
    marten: [{ id: 'jessamy_about_marten', say: "Marten remembers my father as a boy. He says he was always the one who went back for the slow ones. That's the man I knew." }],
  },
  topicNames: { marten: 'Marten Crane' },

  barks: [
    { id: 'jessamy_bark_halt', say: "Halt. ...Carry on." },
    { id: 'jessamy_bark_name', say: "Rank and name." },
    { id: 'jessamy_bark_noted', say: "Noted." },
  ],
};

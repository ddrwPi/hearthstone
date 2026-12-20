// Sergeant Brannock Hale, 31, captain of the gate wardens. D-rank and a stickler; sure Jory is up to something. Writes
// poetry, very badly, and is courting Odessa through it, with Pell as go-between (story/townsfolk.md). Not bondable.
// Speaks as v_hale. Step 4e: every line is a placeholder for Drew.
export default {
  id: 'hale',
  gossipDelay: 1, // the wardens report at the hour
  temper: { bright: 1, fine: 5, low: 1, busy: 5 },

  beats: [
    { id: 'hale_rhyme', gate: { 'npc.talks': '>=2', 'flag.fork_odessa': '!' }, // his poems stop at the fork (step 4g)
      say: "Rank and name at the arch. Also, does “moon” rhyme with “tune”, or is that cheating?",
      more: ["It's for a report about the moon. A very short one, in verse.",
        "Forget I asked. Rank and name. Carry on."],
      bark: "Moon. Tune. Hm." },
    { id: 'hale_jory', gate: { 'npc.talks': '>=4' },
      say: "Tallow takes his cart away every Gale-day. When he brings it back on Sun-day, it's heavier. I can tell by looking at it.",
      more: ["My instincts tell me he's up to something. Unfortunately, the Bureau won't accept that as proof.",
        "If you see anything, report it. If you see nothing, report that too. Nothing is very suspicious."],
      bark: "That cart's heavier. I'm sure of it." },
    // Step 4g, the fork (story/love_interests.md, Odessa): you said something more at her turn. He takes it with
    // terrible dignity and one last poem, the only good one he ever writes. Without the flag his poems go on as now.
    { id: 'hale_last_poem', gate: { 'flag.fork_odessa': true },
      say: "May I have a word? It's an unofficial matter. Well, partly.",
      then: [
        ['hale', "May I have a word? It's an unofficial matter. Well, partly."],
        ['hale', "Miss Finch told me about the two of you. She was very kind. I took the news as a warden should, standing up."],
        ['hale', "I wrote her one last poem. Pell took her a copy, and regulations require a second copy for the file. You're the file."],
        ['narrator', "He hands you a sheet of paper folded three times into a neat square. His handwriting is unusually careful."],
        ['narrator', "“I never found a rhyme for you. / I tried the moon. It wasn't true. / I tried the stars, but they were high, / and further off than you."],
        ['narrator', "And I have kept the arch, and asked your name / each morning, knowing, all the same. / The bar is lifted. Go on through. / There never was a rhyme for you.”"],
        ['hale', "She marked it. Pell brought it back. There's a tick on every line. ...I've never had a tick."],
        ['hale', "That's the last. The arch has my full attention from today. It had most of it before. Not all."],
        ['hale', "Be good to her. That isn't an order. I don't give orders to civilians. ...Carry on."],
      ],
      more: ["I'm told it's the only good one. I'm told that by everyone. Pell said it twice. It's a strange thing to be proud of and sorry for at once.",
        "I've burnt the drafts. All of them. There were a great many moons."],
      bark: "No rhyme. Carry on." },
  ],

  react: [
    { id: 'hale_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'] }, cooldown: 10,
      say: "I've recorded your new rank. The wardens at the arch will know it before you get there." },
    { id: 'hale_react_gate', when: { 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 7,
      say: "Back through the arch in one piece. Logged. Well done. Also logged." },
  ],

  situational: [
    { id: 'hale_ch2_coach', when: { 'flag.coach_arrived': true, 'flag.ch2_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "The wagon brought a High Assessor and a D-rank boy, and I stood very straight for both. My back has opinions about it." },
    { id: 'hale_ch2_order', when: { 'flag.leisure_shut': true, 'flag.ch3_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "The High Assessor's order. My wardens hold the rope round the Leisure District and don't ask why. I asked why. I was thanked for asking." },
    { id: 'hale_gate', when: { 'place.spot': 'gate_w' },
      say: "West gate. Carts in, carts out, and every one of them noted. The road's clear to the bridge. For now." },
    { id: 'hale_fountain', when: { 'place.spot': 'fountain_side' },
      say: "I'm on patrol, in case you were wondering. I've still got ten minutes left at the fountain. I'm certainly not waiting for anyone." },
    { id: 'hale_rain', when: { 'time.weather': 'rain' },
      say: "Rain. A warden doesn't shelter. A warden gets wet with dignity." },
    { id: 'hale_night', when: { 'time.hour': '>=20' },
      say: "Keep to the lit roads after dark. That's advice. If it were an order you'd know, because I'd say “order”." },
  ],

  greet: [
    { id: 'hale_greet_first', when: { 'npc.met': '!' }, say: "Rank and name, please. ...F-rank, duly noted. I'm Sergeant Hale of the gate wardens. Welcome to Emberhollow. Don't make me write you up." },
    { id: 'hale_greet_late', when: { 'time.hour': '>=21' }, say: "Out late. Not an offence. Not yet. Carry on." },
    { id: 'hale_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "You again. Is there something to report?" },
    { id: 'hale_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Make it quick, please. I'm due back on patrol in a minute." },
    { id: 'hale_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Good day. A very good day. No reason. Carry on." },
  ],

  smalltalk: [
    { id: 'hale_chat_procedure', say: "We follow procedure so we know what to do in a hurry. It helps, especially when everyone else is shouting." },
    { id: 'hale_chat_wardens', say: "Twelve wardens, two gates, one road, and a pedlar. The pedlar takes up most of the paperwork." },
    { id: 'hale_chat_poem', when: { 'flag.fork_odessa': '!' }, say: "Do you read poetry, by any chance? One of my wardens would like to know. For a report." },
    { id: 'hale_chat_pell', say: "Pell sometimes delivers sealed messages for me. The contents are confidential, even the bits that rhyme." },
    { id: 'hale_chat_d', say: "The Bureau doesn't think much of a D-rank. It's good enough to stand at the arch and tell people they can't come through." },
    { id: 'hale_low_1', mood: 'low', say: "Wrote something last night. Read it back this morning. Burnt it. A warden must be honest, even with himself." },
    { id: 'hale_fork_reading', when: { 'flag.fork_odessa': true }, say: "I've stopped writing poems. I've started reading them. Other people's are a great deal better. It's a relief to everyone, the Crane youngster says." },
    { id: 'hale_fork_frost', when: { 'flag.fork_odessa': true, 'time.season': 'Winter' }, say: "Frost Market's on the calendar, held or not. If there's a cider going, I'll stand you one. As a friend. I've decided that's what this is. I've logged it." },
  ],

  about: {
    jory: [{ id: 'hale_about_jory', say: "Tallow is a pleasant, cheerful, entirely suspicious man, and I will find out what he carries if it takes me the rest of my life." }],
    odessa: [{ id: 'hale_about_odessa', say: "Miss Finch? Yes, I know her professionally. She corrects... Well, she's very proper. Why do you ask?" },
      { id: 'hale_about_odessa_fork', when: { 'flag.fork_odessa': true }, say: "Miss Finch is well. I asked. Once. Officially. That's the report, and it's a good one." }],
    pell: [{ id: 'hale_about_pell', say: "The Crane youngster is discreet. Very discreet. Too discreet. They read things. I can tell." }],
  },
  topicNames: { jory: 'Jory Tallow', odessa: 'Odessa Finch' },

  barks: [
    { id: 'hale_bark_name', say: "Rank and name." },
    { id: 'hale_bark_carry', say: "Carry on." },
    { id: 'hale_bark_moon', say: "...Spoon? No." },
  ],
};

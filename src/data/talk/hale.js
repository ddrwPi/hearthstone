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
      more: [
        ["What's the rhyme for, Sergeant?", "It's for a report about the moon. A very short one, in verse."],
        ["A report in verse?", "I'd appreciate it if we kept the bit about the poem between us. Carry on."],
      ],
      bark: "Moon. Tune. Hm." },
    { id: 'hale_jory', gate: { 'npc.talks': '>=4' },
      say: "Tallow's cart rides lower on its axles when he comes back on Sun-day. I'd like to know what he's got in there besides frying pans.",
      more: [
        ["Any proof about Jory's cart?", "I've inspected the cart and found nothing out of order. My suspicions about Tallow don't count as evidence, apparently."],
        ["What should I look out for?", "If you see anyone unloading that cart before I get to it, let me know."],
      ],
      bark: "That cart's heavier. I'm sure of it." },
    // Step 4g, the fork (story/love_interests.md, Odessa): you said something more at her turn. He takes it with
    // terrible dignity and one last poem, the only good one he ever writes. Without the flag his poems go on as now.
    { id: 'hale_last_poem', gate: { 'flag.fork_odessa': true },
      say: "May I have a word? It's an unofficial matter. Well, partly.",
      then: [
        ['hale', "May I have a word? It's an unofficial matter. Well, partly."],
        ['hale', "Miss Finch told me about the two of you. She was very kind. I took the news as a warden should, standing up."],
        ['hale', "I wrote her one last poem. Pell took her a copy. I'd like you to have the other one."],
        ['narrator', "He hands you a sheet of paper folded three times into a neat square. His handwriting is unusually careful."],
        ['narrator', "“I never found a rhyme for you. / I tried the moon. It wasn't true. / I tried the stars, but they were high, / and further off than you."],
        ['narrator', "And I have kept the arch, and asked your name / each morning, knowing, all the same. / The bar is lifted. Go on through. / There never was a rhyme for you.”"],
        ['hale', "Pell brought her copy back with a tick beside every line. I've never had a single tick from Miss Finch before."],
        ['hale', "That's my last poem. From now on, when I'm on watch I'll keep both eyes on the road."],
        ['hale', "Be good to her, will you? ...Carry on."],
      ],
      more: [
        ["What did Pell think of the poem?", "Pell says it's the best poem I ever wrote. I wish I'd managed a good one before I had to say goodbye."],
        ["What about the earlier drafts?", "I burnt the other drafts. If I never have to find another rhyme for “moon” I'll be quite content."],
      ],
      bark: "Just the watch for me now." },
  ],

  react: [
    { id: 'hale_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'] }, cooldown: 10,
      say: "I've recorded your new rank. The wardens at the arch will know it before you get there." },
    { id: 'hale_react_gate', when: { 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 7,
      say: "I've logged your return from the gate. I added “well done” in the margin." },
  ],

  situational: [
    { id: 'hale_ch2_coach', when: { 'flag.coach_arrived': true, 'flag.ch2_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "I stood at attention the whole time the High Assessor and her party were getting off the wagon. My back's still stiff." },
    { id: 'hale_ch2_order', when: { 'flag.leisure_shut': true, 'flag.ch3_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "My wardens are guarding the rope around the Leisure District. When I asked the High Assessor why, she thanked me for my interest." },
    { id: 'hale_gate', when: { 'place.spot': 'gate_w' },
      say: "West gate. Carts in, carts out, and every one of them noted. The road's clear to the bridge. For now." },
    { id: 'hale_fountain', when: { 'place.spot': 'fountain_side' },
      say: "I'm on patrol, in case you were wondering. I've still got ten minutes left at the fountain. I'm certainly not waiting for anyone." },
    { id: 'hale_rain', when: { 'time.weather': 'rain' },
      say: "Rain. A warden doesn't shelter. A warden gets wet with dignity." },
    { id: 'hale_night', when: { 'time.hour': '>=20' },
      say: "Keep to the lit roads after dark. A warden can't help you if he can't see you." },
  ],

  greet: [
    { id: 'hale_greet_first', when: { 'npc.met': '!' }, say: "Sergeant Hale of the gate wardens. Welcome to Emberhollow. Have your rank and name ready at the arch, please." },
    { id: 'hale_greet_late', when: { 'time.hour': '>=21' }, say: "Out late. Not an offence. Not yet. Carry on." },
    { id: 'hale_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "You again. Is there something to report?" },
    { id: 'hale_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Make it quick, please. I'm due back on patrol in a minute." },
    { id: 'hale_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Good day. A very good day. No reason. Carry on." },
  ],

  smalltalk: [
    { id: 'hale_chat_procedure', say: "We follow procedure so we know what to do in a hurry. It helps, especially when everyone else is shouting." },
    { id: 'hale_chat_wardens', say: "Twelve wardens, two gates, one road, and a pedlar. The pedlar takes up most of the paperwork." },
    { id: 'hale_chat_poem', when: { 'flag.fork_odessa': '!' }, say: "Do you read poetry, by any chance? One of my wardens would like to know. For a report." },
    { id: 'hale_chat_pell', when: { 'flag.fork_odessa': '!' }, say: "Pell sometimes delivers sealed messages for me. The contents are confidential, even the bits that rhyme." },
    { id: 'hale_chat_d', say: "The Bureau doesn't think much of a D-rank. It's good enough to stand at the arch and tell people they can't come through." },
    { id: 'hale_low_1', when: { 'flag.fork_odessa': '!' }, mood: 'low', say: "Wrote something last night. Read it back this morning. Burnt it. A warden must be honest, even with himself." },
    { id: 'hale_fork_reading', when: { 'flag.fork_odessa': true }, say: "I've stopped writing poems. I've started reading them. Other people's are a great deal better. It's a relief to everyone, the Crane youngster says." },
    { id: 'hale_fork_frost', when: { 'flag.fork_odessa': true, 'time.season': 'Winter' }, say: "Frost Market's on the calendar, held or not. If there's a cider going, I'll stand you one. As a friend. I've decided that's what this is. I've logged it." },
  ],

  about: {
    jory: [{ id: 'hale_about_jory', say: "Tallow is a pleasant, cheerful, entirely suspicious man, and I will find out what he carries if it takes me the rest of my life." }],
    odessa: [{ id: 'hale_about_odessa', when: { 'flag.fork_odessa': '!' }, say: "Miss Finch? Yes, I know her professionally. She corrects... Well, she's very proper. Why do you ask?" },
      { id: 'hale_about_odessa_fork', when: { 'flag.fork_odessa': true }, say: "Miss Finch is well. I asked. Once. Officially. That's the report, and it's a good one." }],
    pell: [{ id: 'hale_about_pell', say: "Once I asked Pell to deliver a letter. They read it over my shoulder and suggested a better rhyme before I'd even folded it." }],
  },
  topicNames: { jory: 'Jory Tallow', odessa: 'Odessa Finch' },

  barks: [
    { id: 'hale_bark_name', say: "Rank and name." },
    { id: 'hale_bark_carry', say: "Carry on." },
    { id: 'hale_bark_moon', when: { 'flag.fork_odessa': '!' }, say: "What rhymes with moon?" },
  ],
};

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
      more: ["It's for a report. A very short report. About the moon. That rhymes.",
        "Forget I asked. Rank and name. Carry on."],
      bark: "Moon. Tune. Hm." },
    { id: 'hale_jory', gate: { 'npc.talks': '>=4' },
      say: "That pedlar. Tallow. Every Gale-day his cart's gone, every Sun-day it's back, heavier. I've weighed it. In my head.",
      more: ["I've no proof. I've a feeling. A warden's feeling is a kind of proof. Not the kind the Bureau accepts.",
        "If you see anything, report it. If you see nothing, report that too. Nothing is very suspicious."],
      bark: "Heavier. In my head." },
    // Step 4g, the fork (story/love_interests.md, Odessa): you said something more at her turn. He takes it with
    // terrible dignity and one last poem, the only good one he ever writes. Without the flag his poems go on as now.
    { id: 'hale_last_poem', gate: { 'flag.fork_odessa': true },
      say: "You. A word. Not official. ...Partly official.",
      then: [
        ['hale', "You. A word. Not official. ...Partly official."],
        ['hale', "Miss Finch has informed me, kindly, in complete sentences, of a development. I have taken it as a warden takes anything. Standing up."],
        ['hale', "I wrote one more. The last. Pell has taken her a copy. Procedure says two copies: one for the recipient and one for the file. You're the file."],
        ['narrator', "He hands you a paper folded square three times, regulation. The hand is very careful."],
        ['narrator', "“I never found a rhyme for you. / I tried the moon. It wasn't true. / I tried the stars, but they were high, / and further off than you. And I"],
        ['narrator', "have kept the arch, and asked your name / each morning, knowing, all the same. / The bar is lifted. Go on through. / There never was a rhyme for you.”"],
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
      say: "I've noted your new rank. The arch will know it before you do. That's procedure." },
    { id: 'hale_react_gate', when: { 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 7,
      say: "Back through the arch in one piece. Logged. Well done. Also logged." },
  ],

  situational: [
    { id: 'hale_ch2_coach', when: { 'flag.coach_arrived': true, 'flag.ch2_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "The coach brought a High Assessor and a D-rank boy, and I stood very straight for both. My back has opinions about it." },
    { id: 'hale_ch2_order', when: { 'flag.leisure_shut': true, 'flag.ch3_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "The High Assessor's order. My wardens hold the rope round the Leisure District and don't ask why. I asked why. I was thanked for asking." },
    { id: 'hale_gate', when: { 'place.spot': 'gate_w' },
      say: "West gate. Carts in, carts out, and every one of them noted. The road's clear to the bridge. For now." },
    { id: 'hale_fountain', when: { 'place.spot': 'fountain_side' },
      say: "I'm not waiting for anyone. I'm on patrol. At the fountain. For ten minutes. Patrolling it." },
    { id: 'hale_rain', when: { 'time.weather': 'rain' },
      say: "Rain. A warden doesn't shelter. A warden gets wet with dignity." },
    { id: 'hale_night', when: { 'time.hour': '>=20' },
      say: "Keep to the lit roads after dark. That's advice. If it were an order you'd know, because I'd say “order”." },
  ],

  greet: [
    { id: 'hale_greet_first', when: { 'npc.met': '!' }, say: "Rank and name. ...F-rank. Noted. Sergeant Hale, gate wardens. Welcome to Emberhollow. Don't make me write you up." },
    { id: 'hale_greet_late', when: { 'time.hour': '>=21' }, say: "Out late. Not an offence. Not yet. Carry on." },
    { id: 'hale_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "You again. Is there something to report?" },
    { id: 'hale_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Briefly, please. I'm between rounds and the rounds are between me." },
    { id: 'hale_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Good day. A very good day. No reason. Carry on." },
  ],

  smalltalk: [
    { id: 'hale_chat_procedure', say: "Procedure is what you do so you don't have to think in a hurry. I think in a hurry anyway. Procedure helps." },
    { id: 'hale_chat_wardens', say: "Twelve wardens, two gates, one road, and a pedlar. The pedlar takes up most of the paperwork." },
    { id: 'hale_chat_poem', when: { 'flag.fork_odessa': '!' }, say: "Do you read? Poetry, I mean. Not for me. For a warden. Who's asking. For a report." },
    { id: 'hale_chat_pell', say: "The Crane youngster carries messages for me sometimes. Official messages. Sealed. Don't ask what's in them. Nothing. Rhymes." },
    { id: 'hale_chat_d', say: "D-rank. Not much, the Bureau says. Enough to stand at an arch and say no, I say." },
    { id: 'hale_low_1', mood: 'low', say: "Wrote something last night. Read it back this morning. Burnt it. A warden must be honest, even with himself." },
    { id: 'hale_fork_reading', when: { 'flag.fork_odessa': true }, say: "I've stopped writing poems. I've started reading them. Other people's are a great deal better. It's a relief to everyone, the Crane youngster says." },
    { id: 'hale_fork_frost', when: { 'flag.fork_odessa': true, 'time.season': 'Winter' }, say: "Frost Market's on the calendar, held or not. If there's a cider going, I'll stand you one. As a friend. I've decided that's what this is. I've logged it." },
  ],

  about: {
    jory: [{ id: 'hale_about_jory', say: "Tallow is a pleasant, cheerful, entirely suspicious man, and I will find out what he carries if it takes me the rest of my life." }],
    odessa: [{ id: 'hale_about_odessa', say: "Miss Finch? The schoolteacher. Yes. I know her. In a professional way. She corrects... she's very correct. Why do you ask." },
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

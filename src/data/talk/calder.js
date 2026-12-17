// Calder Strand, 50, the bard. Married, so kin only. He and his wife Merriel were a travelling duo; she Awakened A-rank
// at the Sundering, joined the Spire for the stipend, and by 6 A.S. didn't know him; the Bureau put her in the Quiet
// House. He sings the old songs to remember for both of them, and lately he's forgetting her voice, which is only time
// (story/townsfolk.md; the word the canon uses for what happened to her is kept back until Ch 6). The tavern from six
// to three. Bondable from 4e; heart events wait for 4g. Step 4e: every line is a placeholder for Drew.
export default {
  id: 'calder',
  gossipDelay: 0, // a bard hears it in the room before it's news
  temper: { bright: 2, fine: 6, low: 3, busy: 1 },

  beats: [
    { id: 'calder_knight', gate: { 'npc.talks': '>=3' },
      say: "There's a song called The Knight Who Kept the Fire. Old. Most of the verses are lost. One of the ones left names this town.",
      more: ["That's why I came here, if you want the truth. A line in a song. Bards are fools for a line in a song.",
        "I'm still hunting the other verses. Ask the oldest people you meet if they know a tune about a knight and a hearth. Marten knows half of one."],
      bark: "A line in a song." },
    { id: 'calder_merriel', gate: { 'npc.talks': '>=6', 'npc.hearts': '>=2' },
      say: "I was half of a duo once. Strand and Strand. She had the voice. I had the lute and the luck to stand next to her.",
      more: ["She's in the capital now. In a quiet place. She doesn't know me when I visit. I visit anyway. Every summer.",
        "Lately I've been forgetting how she sang the high part. That isn't her. That's only time. It frightens me more."],
      bark: "Strand and Strand." },
  ],

  react: [
    { id: 'calder_react_trial', when: { 'npc.knows.trial': ['saw', 'heard'] }, cooldown: 7,
      say: "I hear you fought in the ring. I've a verse half-written. You'll be in the second chorus. The first is for dragons." },
    { id: 'calder_react_supper', when: { 'npc.knows.supper': ['saw', 'heard'] }, cooldown: 10,
      say: "Supper at the old house, I hear. There's a song in that. There's a song in most suppers, if they're good ones." },
  ],

  situational: [
    { id: 'calder_ch2_shut', when: { 'flag.leisure_shut': true, 'flag.ch3_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "No tavern, no stage. I play to the fountain now. It has terrible taste and it never claps." },
    { id: 'calder_tavern', when: { 'place.map': 'tavern' },
      say: "Requests? Anything but the one about the miller's daughter. I've played it eleven times tonight. Rusk has started to twitch." },
    { id: 'calder_busk', when: { 'time.weekday': 'Hearth', 'place.spot': 'plaza_s' },
      say: "Hearth-day. I busk for the children. They pay in buttons and very loud singing. Best audience in the north." },
    { id: 'calder_library', when: { 'place.map': 'library' },
      say: "Copying songbooks. Somebody has to. Ink fades. Songs fade faster." },
    { id: 'calder_shut', when: { 'town.open.leisure': '!' },
      say: "The tavern's behind a shut gate, so the fountain gets me. Better acoustics, worse ale." },
  ],

  greet: [
    { id: 'calder_greet_first', when: { 'npc.met': '!' }, say: "Ah. The new face from the old house. Calder Strand. I sing at the Grand. Come by. I'll play something you don't know you know." },
    { id: 'calder_greet_late', when: { 'time.hour': '>=22' }, say: "The late crowd. My favourite. They listen to the quiet songs." },
    { id: 'calder_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back for an encore? I've only the one voice. It's tired. Go on." },
    { id: 'calder_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Evening. Forgive me. One of those days where every song has the same ending." },
    { id: 'calder_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Ha! A good day. Found a verse in a hymn-book I thought was lost. Only a verse. A good verse." },
  ],

  smalltalk: [
    { id: 'calder_chat_songs', say: "Every song is somebody refusing to forget something. Most of them are refusing to forget a girl." },
    { id: 'calder_chat_pell', say: "I'm teaching Pell the old songs. They've a voice like a reed pipe. They don't believe me. I've stopped telling them and started giving them harder songs." },
    { id: 'calder_chat_rusk', say: "Rusk keeps the bar and I keep the room. Between us there's a tavern. Separately we're a quiet man and a noisy one." },
    { id: 'calder_chat_lute', say: "This lute's older than the town. I bought it from a man who said it was cursed. It is. It only plays sad songs before midnight." },
    { id: 'calder_chat_road', say: "Twenty years on the road. You learn every inn's best bed, every town's worst ale, and that nobody sings the same song the same way twice." },
    { id: 'calder_chat_heart', when: { 'npc.hearts': '>=3' }, say: "I'm writing something with you in it. Don't ask. It hasn't got an ending yet. Neither have you." },
    { id: 'calder_low_1', mood: 'low', say: "Sang a duet tonight. With nobody. Took the low part and left a gap where the high part goes. Nobody noticed but me." },
  ],

  about: {
    pell: [{ id: 'calder_about_pell', say: "Pell has a better ear than I had at their age and a worse opinion of themself. I'm working on the second." }],
    rusk: [{ id: 'calder_about_rusk', say: "Rusk is the kindest man in this town and has been in love with the baker for four years. Neither of those is a secret except to him." }],
    marten: [{ id: 'calder_about_marten', say: "Marten remembers a tune the fountain sang. Hums it when he thinks nobody's listening. I'm always listening. It's in a key I've never heard." }],
  },
  topicNames: { rusk: 'Rusk Marlow', marten: 'Marten Crane' },

  barks: [
    { id: 'calder_bark_tune', say: "La la, la-la..." },
    { id: 'calder_bark_evening', say: "Evening, friend." },
  ],
};

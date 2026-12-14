// Pell Crane, 16, they/them: the daydreamer by the fountain, Unmarked, keeper of the festival board. Not bondable
// yet (no hearts), so their story moves on with the days and with how often you stop to talk. Chapter 1 and
// after: wishing they'd Awakened, Marten humming the fountain's tune, the Seedfair nobody holds, the board.
// Voice: "Then again, maybe not. Then again—" (story/townsfolk.md)
// Their two old lines were barks; they moved to small talk with the same ids.
// Format and rules: TALK_SYSTEM.md §6 and §13. Ids are permanent once shipped; change the words, never the id.
export default {
  id: 'pell',
  gossipDelay: 2, // days before news reaches them (TALK_SYSTEM.md §9)

  beats: [
    { id: 'pell_wish', gate: { 'npc.talks': '>=1' },
      say: "Do you ever wish you hadn't Awakened? I wish I had. Then again, maybe not. Then again—",
      more: ["If I had a Mark, I'd want a small one. Something useful. Making tea hotter. Finding lost socks.",
        "Grandpa says the people who wish they had Marks are the lucky ones. He says it like he knows."],
      bark: "Then again—" },
    { id: 'pell_hum', gate: { 'npc.talks': '>=3' },
      say: "Grandpa hums by the fountain when he thinks nobody's listening. Always the same tune. He says the fountain taught it to him.",
      more: ["He's eighty-eight. When he was a boy it sang, he says. Like a kettle that was happy. I'd like to know what that sounds like.",
        "I'm writing the tune down. In pictures. I can't read music, so it's mostly birds."],
      bark: "Like a happy kettle." },
    { id: 'pell_seedfair', opens: { day: 10 }, closes: { days: 1 }, when: { 'flag.ch2_started': '!' },
      say: "Today used to be the Seedfair. Everyone swapped seeds and lied about their gardens. Grandpa won “best liar” three years running.",
      more: ["Nobody's held it in ten years. I swapped a seed with Grandpa this morning, so technically it happened. Two people. A small fair.",
        "Then again, maybe next year. Then again—"],
      missed: "You missed the Seedfair. Well. Me and Grandpa swapping one seed in the kitchen. It was very exclusive.",
      bark: "Seedfair! A small one." },
    { id: 'pell_board', gate: { 'npc.talks': '>=5' },
      say: "Have you seen the board at the Festival Grounds? Every fair crossed out. And every one written back in.",
      more: ["Crossed out, written back. Crossed out, written back. Somebody's very stubborn about it.",
        "Whoever it is has nice handwriting. I'd like to shake their hand. I'd like to say: same."],
      bark: "Crossed out. Written back." },
  ],

  react: [
    { id: 'pell_react_koi', when: { 'npc.knows.koi': ['saw', 'heard'] }, once: true,
      say: "A pale koi! Can I draw it? Not the fish. Your memory of it. Describe it slowly." },
    { id: 'pell_react_home', when: { 'npc.knows.home': ['saw', 'heard'] }, once: true,
      say: "Bram's house has smoke coming out of it! I drew it this morning. With the smoke. Finally, with the smoke." },
    { id: 'pell_react_pet', when: { 'npc.knows.pet': ['saw', 'heard'] }, once: true,
      say: "Your animal sat with me by the fountain for an hour. We didn't talk. It was nice." },
    { id: 'pell_react_gate', when: { 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 10,
      say: "What's it like inside a gate? Grandpa says don't ask. I'm asking you, not him." },
    { id: 'pell_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'], 'you.rank': '!=E' },
      say: "The crystal moved again? Does it feel like anything, being measured? I've only ever been counted." },
    { id: 'pell_react_faint', when: { 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 7,
      say: "Wren says you got carried home. Are you all right? You look all right. You look like a drawing of all right." },
    { id: 'pell_react_trial', when: { 'npc.knows.trial': ['saw', 'heard'] }, cooldown: 10,
      say: "Your name's on the ring board. Right next to the scratches where people tried to win and didn't." },
    // Supper at the house (systems/supper.js): the town hears who came.
    { id: 'pell_react_supper', when: { 'npc.knows.supper': 'heard' }, cooldown: 10,
      say: "You had people to supper! I drew it. I wasn't there, so I drew the chimney, with the smoke going sideways from all the talking." },
  ],

  situational: [
    { id: 'pell_starday', when: { 'time.weekday': 'Star', 'time.hour': '>=15' },
      say: "Star-day! Stories on Tobin's porch after dark. He tells them wrong and I don't correct him. Much." },
    { id: 'pell_hearthday', when: { 'time.weekday': 'Hearth' },
      say: "Hearth-day. I cook for Grandpa. He says it's like eating weather. He finishes it, though." },
    { id: 'pell_moonday', when: { 'time.weekday': 'Moon', 'time.hour': '>=15' },
      say: "Lantern night with Wren. If the high windows light up, that was me. If they don't, that was also me." },
    { id: 'pell_lunch', when: { 'time.hour': 12 }, say: "Mira eats lunch here every day at twelve. She says hello to the fountain first. I think that's polite." },
    { id: 'pell_morning', when: { 'time.hour': '<10' }, say: "Morning's the best light for drawing. Everybody's still wearing their real faces." },
    { id: 'pell_night', when: { 'time.hour': '>=20' }, say: "Grandpa'll want his tea soon. He says nights are too quiet without the fountain. He says it every night." },
    { id: 'pell_cloud', when: { 'time.weather': 'cloud' }, say: "Clouds today. Good for drawing. Nothing has a shadow to argue with." },
  ],

  greet: [
    { id: 'pell_greet_first', when: { 'npc.met': '!' },
      say: "Oh! Hello. I'm Pell. I sit here. You're new. I can tell, because you looked at the fountain like it was just a fountain." },
    { id: 'pell_greet_away', when: { 'npc.awayDays': '>=5' }, say: "You've been gone a while. The fountain didn't say anything. It never does. I noticed, though." },
    { id: 'pell_greet_again_1', when: { 'npc.saidToday': true }, cooldown: 2,
      say: "Hello again. I was just thinking about you. Not in a strange way. In a drawing way. Also strange." },
    { id: 'pell_greet_again_2', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back! The fountain and I were having a quiet bit. You can join in." },
  ],

  smalltalk: [
    { id: 'pell_bark_1', say: "I wish I'd Awakened. Then again, maybe not." },
    { id: 'pell_bark_2', say: "The fountain used to sing before the Sundering. Grandpa swears it." },
    { id: 'pell_chat_fishing', say: "I sit here because everybody passes the fountain eventually. It's like fishing, but for people." },
    { id: 'pell_chat_songs', say: "Mister Calder at the tavern is teaching me songs. I know four. Three of them are the same song." },
    { id: 'pell_chat_kit', say: "I mind Kit Whitlock sometimes. He's six. He steals spoons. I've never found where he keeps them." },
    { id: 'pell_chat_bell', say: "Grandpa was the bell-ringer when he was a boy. He still wakes at five to ring a bell that isn't there." },
  ],

  topicNames: { marten: 'Marten' },

  about: {
    wren: [{ id: 'pell_about_wren', say: "Wren's my best friend. She knows everything. I know where everything is. Together we're nearly a map." }],
    tobin: [{ id: 'pell_about_tobin', say: "Tobin tells the same stories every Star-day. They change a little every time. I think that's how stories stay alive." }],
    mira: [{ id: 'pell_about_mira', say: "Mira asked if I'd ever been assessed. I said no. She said “good”. Then she said “sorry”. Then she bought me a bun." }],
    garrick: [{ id: 'pell_about_garrick', say: "I drew Garrick. He said his nose isn't that big. I said it's that big in real life too. He laughed, I think. It sounded like a cough." }],
    marten: [{ id: 'pell_about_marten', say: "Grandpa's eighty-eight. He plays chess with Tobin every Hearth-day and loses. He's much better than that. I've played him." }],
  },

  barks: [
    { id: 'pell_bark_again', say: "Then again—" },
    { id: 'pell_bark_still', say: "Hold still. Drawing you." },
    { id: 'pell_bark_fountain', say: "Sing, fountain. Go on." },
    { id: 'pell_bark_hello', say: "Hello, passer-by." },
  ],
};

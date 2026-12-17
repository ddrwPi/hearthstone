// Rhea Voss, 27, C-rank rift-hunter from Gullhaven in the Southreach; lance. Works alone, counts her pay twice, sends it
// south in Jory's cart. Keeps an account book: sums one side, facts the other, because she has started to forget
// (that word for it is kept back until its chapter). Met at the Deepwood's wild rift; on the team once you close it
// together (data/team.js). Heart events wait for 4g. Every line is a placeholder for Drew.
export default {
  id: 'rhea',
  gossipDelay: 2,
  temper: { bright: 1, fine: 5, low: 3, busy: 4 },

  beats: [
    { id: 'rhea_south', gate: { 'npc.talks': '>=3' },
      say: "I'm from Gullhaven. South of the ford. Netmakers. I came north with a cargo of salt fish the week the sky broke.",
      more: ["Then they barred the south road. Ten years. My family's on the other side of it.",
        "Every season I send my pay south in the false bottom of Jory's cart. For three years nothing's come back. I keep sending it."],
      bark: "South of the ford." },
    { id: 'rhea_book', gate: { 'npc.talks': '>=6', 'npc.hearts': '>=2' },
      say: "This? Account book. Sums down one side. Facts down the other.",
      more: ["Mother: Anwen. Boat: the Good Margaret. I don't like eels. That sort of fact.",
        "Why write down that you don't like eels? ...Ask me another time. Or don't. Better not."],
      bark: "Sums one side. Facts the other." },
  ],

  react: [
    { id: 'rhea_react_kill', when: { 'npc.knows.kill': ['saw', 'heard'] }, cooldown: 7,
      say: "Heard you put down the thing in the Crimson Rift. Did you count it? You didn't count it. Somebody has to count it." },
    { id: 'rhea_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'] }, cooldown: 7,
      say: "Your letter moved. Mine never will. Don't look so pleased. ...Look a bit pleased." },
  ],

  situational: [
    { id: 'rhea_sun', when: { 'time.weekday': 'Sun' },
      say: "Sun-day. A purse into Jory's cart. He's never once looked inside. That's why it's Jory." },
    { id: 'rhea_gale', when: { 'time.weekday': 'Gale' },
      say: "Coach day. I'm not waiting for anything. I'm standing near the coach. Those are different." },
    { id: 'rhea_evening', when: { 'time.hour': '>=18' },
      say: "Evenings I do the sums. Then the facts. Then the sums again." },
    { id: 'rhea_rain', when: { 'time.weather': 'rain' },
      say: "Rain's good for tracking. Everything leaves a print. Even things that shouldn't." },
  ],

  greet: [
    { id: 'rhea_greet_first', when: { 'npc.met': '!' }, say: "You again. The one who closes things. Rhea. Don't make a thing of it." },
    { id: 'rhea_greet_late', when: { 'time.hour': '>=21' }, say: "Late. I don't sleep much. You?" },
    { id: 'rhea_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Twice in a day. Writing that down." },
    { id: 'rhea_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Counting. Wait. ...Lost it. Start again. What?" },
    { id: 'rhea_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Bad page today. Found something in my own hand I don't remember writing. It's fine. It's a book." },
    { id: 'rhea_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Good bounty this morning. Half for the south, half for me, and half of mine for you if you'd been there. You weren't." },
  ],

  smalltalk: [
    { id: 'rhea_chat_alone', say: "I work alone. It isn't a philosophy. It's that nobody keeps up." },
    { id: 'rhea_chat_count', say: "Half each. Count it. No, count it. I need to see somebody count it." },
    { id: 'rhea_chat_agathe', say: "Agathe stopped charging me for tea. I leave money on the tray. She leaves it there. We've been doing this for a year." },
    { id: 'rhea_chat_lio', say: "Lio keeps handing me tea 'to try'. I keep trying it. Neither of us has said why." },
    { id: 'rhea_chat_sable', say: "Sable's what I'd be if I stopped sending money south. I watch her the way you watch weather." },
    { id: 'rhea_chat_heart', when: { 'npc.hearts': '>=3' }, say: "You kept up, at the rift. I wrote that down. It's on the facts side." },
    { id: 'rhea_low_1', mood: 'low', say: "Some mornings I check the book before I check the weather. That's not normal. I know it's not normal." },
  ],

  about: {
    jory: [{ id: 'rhea_about_jory', say: "Jory carries the purse south. Never looked inside. Never asked. I'd trust him with my life. I trust him with more than that." }],
    sable: [{ id: 'rhea_about_sable', say: "A-rank. Colder than me. Further along whatever road I'm on. I don't want to talk about her." }],
    garrick: [{ id: 'rhea_about_garrick', say: "The smith mends my lance and doesn't charge for the look on his face. He knows something about me. I don't ask what." }],
  },
  topicNames: { jory: 'Jory Tallow' },

  barks: [
    { id: 'rhea_bark_count', say: "Count it." },
    { id: 'rhea_bark_hm', say: "Hm. Written down." },
    { id: 'rhea_bark_south', say: "South's that way." },
  ],
};

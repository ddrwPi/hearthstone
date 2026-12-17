// Linnet Grey, 34, appraiser; runs the Exchange after Ch 3. Precise and dry, a magnifying glass on a chain. Her grandmother
// Hazel was the only one to escape the swallowing of Brackenford; Linnet's ledger of relic stories is slowly becoming a map
// of swallowed places. She stamped the Compact's survey permit last winter (story/townsfolk.md). Bondable from 4e; her
// heart events wait for 4g (_events.js). Love interest: 4g. Step 4e: every line is a placeholder for Drew.
export default {
  id: 'linnet',
  gossipDelay: 2,
  temper: { bright: 2, fine: 6, low: 1, busy: 4 },

  beats: [
    { id: 'linnet_ledger', gate: { 'npc.talks': '>=3' },
      say: "I keep a second ledger. Not prices. Stories. Where a thing was found, who had it last, what they said about it.",
      more: ["Most of the stories are “somebody dropped this”. A few are “somebody was swallowed by the sky”. Those I mark in red.",
        "There are more red marks than there used to be. I've started laying them on a map. Don't ask me what it looks like yet."],
      bark: "Marked in red." },
    { id: 'linnet_hazel', gate: { 'npc.talks': '>=6', 'npc.hearts': '>=2' },
      say: "My grandmother was ten when her village went. Brackenford. Her sisters had gone for water. She stayed behind to mind the fire. They didn't come back, and then nothing did.",
      more: ["She told me about it every night until I was twelve. Then she stopped, because I'd started crying. I wish she hadn't stopped.",
        "Everything in this office has a story. I came west looking for one in particular."],
      bark: "Brackenford." },
  ],

  react: [
    { id: 'linnet_react_find', when: { 'npc.knows.find': ['saw', 'heard'] }, cooldown: 5,
      say: "You brought something out of a gate, I hear. Bring it to me before you sell it to anyone. I'll tell you what it is. Then you can decide what it's worth." },
    { id: 'linnet_react_gate', when: { 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 7,
      say: "Another gate. Did you see any buildings in there? Walls, a doorpost, a hearth? I ask everyone. Humour me." },
  ],

  situational: [
    { id: 'linnet_table', when: { 'town.open.artisan': '!' },
      say: "My office is behind that gate, and the gate is shut, so I appraise on the plaza. A table, a cloth and a magnifying glass. It's how my grandmother's grandmother did it." },
    { id: 'linnet_market', when: { 'time.weekday': 'Sun' },
      say: "Sun-day. I buy junk. Bent spoons, cracked plates, buttons. Nine in ten are nothing. The tenth is why I came." },
    { id: 'linnet_club', when: { 'time.weekday': 'Moon', 'time.hour': '>=17' },
      say: "Book club tonight. We're on the same book as last month. Mira has notes. Odessa has opinions. I have the wine." },
    { id: 'linnet_rain', when: { 'time.weather': 'rain' },
      say: "Rain. Good light for appraising, oddly. No glare. Everything shows its scratches." },
  ],

  greet: [
    { id: 'linnet_greet_first', when: { 'npc.met': '!' }, say: "Linnet Grey. Appraiser. You'll be wanting things valued. Most of them will be worth less than you hope. Some will be worth more than you know." },
    { id: 'linnet_greet_late', when: { 'time.hour': '>=21' }, say: "Office is shut. I'm not. Briefly." },
    { id: 'linnet_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back. Something else to look at? Or are you appraising me?" },
    { id: 'linnet_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "A moment. I'm dating a button. ...Old. Very old. Go on." },
    { id: 'linnet_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Hello. Forgive me. A bad find this morning. Not bad. Sad. There's a difference." },
    { id: 'linnet_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Hello! Look at this. No, look. Three hundred years old and somebody mended it with string." },
  ],

  smalltalk: [
    { id: 'linnet_chat_story', say: "Everything has a story. Most of them are “somebody dropped this.” Occasionally it's “somebody was swallowed by the sky.”" },
    { id: 'linnet_chat_fair', say: "I charge fair. Not cheap. Fair. People confuse the two and then thank me for neither." },
    { id: 'linnet_chat_gloves', say: "The gloves are for the finds, not for me. Skin's oily. Three hundred years is a long time to stay clean." },
    { id: 'linnet_chat_lumenhall', say: "I trained in Lumenhall. Ten years of the College telling me the sky took the villages and that was that. I never liked “that was that”." },
    { id: 'linnet_chat_junk', say: "One person's junk is another person's provenance." },
    { id: 'linnet_chat_permit', when: { 'npc.talks': '>=8', 'npc.hearts': '>=3' }, say: "Last winter I stamped a permit for a survey of the Festival Grounds. Routine. I didn't read the second page. I've thought about that second page a great deal since." },
    { id: 'linnet_low_1', mood: 'low', say: "Someone brought in a child's spoon today. Engraved. A name and a date. I wrote it in the red ledger. Then I sat for a while." },
  ],

  about: {
    mira: [{ id: 'linnet_about_mira', say: "Mira brings footnotes to book club. Actual footnotes. On cards. I've never been happier in a group of three." }],
    odessa: [{ id: 'linnet_about_odessa', say: "Odessa reads the ending first and then argues it should have been different. She's usually right." }],
    jory: [{ id: 'linnet_about_jory', say: "Jory sells me junk every Sun-day and I buy it. He thinks he's fleecing me. Twice he's sold me something older than the town." }],
  },
  topicNames: { odessa: 'Odessa Finch', jory: 'Jory Tallow' },

  barks: [
    { id: 'linnet_bark_look', say: "Hm. Interesting." },
    { id: 'linnet_bark_old', say: "Older than it looks." },
  ],
};

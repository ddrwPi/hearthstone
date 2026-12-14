// Sable. In town only after Chapter 1, on the west gate from four in the afternoon. On her mind: how the rift
// closed, her short report. She asks one question twice. Voice: clipped, dry, insults for affection
// (story/characters.md). She hears only big news.
// Format and rules: TALK_SYSTEM.md §6 and §13. Ids are permanent once shipped; change the words, never the id.
export default {
  id: 'sable',
  gossipDelay: 3, // days before news reaches them (TALK_SYSTEM.md §9)
  gossipMinSize: 3, // hears only big news (TALK_SYSTEM.md §9)

  beats: [
    { id: 'sable_how', gate: { 'flag.ch1_done': true },
      say: "You. The rift. How.",
      more: ["Don't say “tired”. You said “tired” in there. It wasn't an answer then either.",
        "...Fine. Keep it. Everyone in this town is keeping something."],
      bark: "How." },
    { id: 'sable_report', opens: { flag: 'ch1_done', days: 2 }, closes: { days: 5 },
      say: "I filed my report. Four lines. Rift closed. Cause unknown. The F-rank was present. Weather fair.",
      more: ["The weather was not fair. I don't know why I wrote that.",
        "Your assessor read it over my shoulder and looked at me as if I'd done something kind. I hadn't."],
      missed: "I filed my report while you were off. Four lines. Your assessor read it and looked at me strangely for a day.",
      bark: "Four lines." },
    { id: 'sable_twice', gate: { 'flag.ch1_done': true, 'npc.hearts': '>=1' },
      say: "Where did you learn to fight?",
      more: ["You didn't. It shows. It also works, which is irritating.",
        "Where did you— ...I've asked that. I know I asked that. Don't look at me like that."],
      bark: "Where did you learn to fight?" },
  ],
  react: [
    { id: 'sable_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'], 'you.rank': '!=E' },
      say: "The crystal moved again. The Council will hear by Gale-day and ask me to explain you. I can't." },
    // Supper at the house (systems/supper.js). She hears only big news, so this plays only when she was a guest.
    { id: 'sable_react_supper_came', when: { 'npc.knows.supper': 'saw' }, cooldown: 6,
      say: "About supper. I've nothing to say about it. I'm saying so in case the silence was unclear." },
  ],
  situational: [
    { id: 'sable_galeday', when: { 'time.weekday': 'Gale' },
      say: "Gale-day. Dispatches from the Council. I read the first line of each and burn the ones that begin “Further to”." },
    { id: 'sable_moonday', when: { 'time.weekday': 'Moon' }, say: "Moon-day. I was up before dawn. Don't ask why." },
    { id: 'sable_rain', when: { 'time.weather': 'rain' }, say: "Rain. Good. Nobody comes to the gate to talk in the rain. Except you, apparently." },
    { id: 'sable_late', when: { 'time.hour': '>=21' }, say: "Watch ends at eleven. You're keeping me company or keeping me from it. Decide." },
    { id: 'sable_hurt', when: { 'you.hpPct': '<0.35' }, say: "You're bleeding. Go and do it at the hospital, where it's somebody's job." },
    { id: 'sable_rusty', when: { 'you.weapon': 'rusty_sword' }, say: "That sword is an insult to both of us." },
    { id: 'sable_dusk', when: { 'time.hour': '>=18', 'time.weather': 'sun' },
      say: "The sky over the forest goes violet at dusk. The locals won't point at it. ...Don't point at it." },
    { id: 'sable_e_rank', when: { 'you.rank': 'E' }, say: "E-rank. One letter. Don't get comfortable. Letters are cheap." },
  ],
  greet: [
    { id: 'sable_greet_first', when: { 'npc.met': '!' }, say: "The F-rank. Still alive. Interesting." },
    { id: 'sable_greet_away', when: { 'npc.awayDays': '>=5' }, say: "You've been away. I noticed. That's my job. Don't flatter yourself." },
    { id: 'sable_greet_again_1', when: { 'npc.saidToday': true }, cooldown: 2, say: "Still here. Still watching. Still not your friend." },
    { id: 'sable_greet_again_2', when: { 'npc.saidToday': true }, cooldown: 2, say: "You again. The gate isn't interesting enough on its own, apparently." },
  ],

  smalltalk: [
    { id: 'sable_heart0_1', when: { 'npc.hearts': [0, 1] }, say: "..." },
    { id: 'sable_heart0_2', when: { 'npc.hearts': [0, 1] }, say: "An F-rank who closes rifts. Either you're a liar or the Council is." },
    { id: 'sable_heart0_3', when: { 'npc.hearts': [0, 1] }, say: "Don't mistake this for friendship." },
    { id: 'sable_heart2_1', when: { 'npc.hearts': [2, 3] }, say: "You fight like someone with nothing to lose. You have a lot to lose. Fight like it." },
    { id: 'sable_heart4_1', when: { 'npc.hearts': [4, 5, 6] }, say: "The Council sent me to watch you. I haven't decided what to report." },
    { id: 'sable_heart7_1', when: { 'npc.hearts': '>=7' }, say: "My rank is A. I earned it killing things. You earned yours protecting them. I know which I'd rather have." },
  ],

  about: {
    mira: [{ id: 'sable_about_mira', say: "Your assessor stamps my reports without reading them. Then reads them. Then looks at me. I'd prefer the stamp." }],
    garrick: [{ id: 'sable_about_garrick', say: "The smith was B-rank once. He carries it like something taken, not something lost. There's a difference." }],
    tobin: [{ id: 'sable_about_tobin', say: "The old man tried to give me a turnip. I declined. He left it on the gatepost. It's still there. It's watching me." }],
    hollis: [{ id: 'sable_about_hollis', say: "The porter carries a sword the Bureau says he shouldn't. I've decided not to notice." }],
    lio: [{ id: 'sable_about_lio', when: { 'npc.hearts': '>=1' }, say: "The herbalist left a tea at the gate. It was cold by the time I found it. I hate cold tea." }],
  },

  barks: [
    { id: 'sable_bark_move', say: "Move along." },
    { id: 'sable_bark_friend', say: "Don't mistake this for friendship." },
    { id: 'sable_bark_eleven', say: "Watch ends at eleven." },
    { id: 'sable_bark_hm', say: "Hm." },
  ],
};

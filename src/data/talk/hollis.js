// Hollis Brand, 50: Bureau porter, F-rank, carries a sword and a shield. Not bondable yet (no hearts), so his
// story moves on with the days and with how often you stop to talk. Chapter 1 and after: the sword club, the
// trees at night, the rift, the blank plaque, Kit and the hammers, asking Garrick to the tavern.
// Voice: big and jolly. "Lovely day for not being eaten." (story/townsfolk.md)
// His two old lines were barks; they moved to small talk with the same ids.
// Format and rules: TALK_SYSTEM.md §6 and §13. Ids are permanent once shipped; change the words, never the id.
export default {
  id: 'hollis',
  gossipDelay: 3, // days before news reaches them (TALK_SYSTEM.md §9)
  temper: { bright: 1, fine: 6, low: 2, busy: 2 }, // the morning mood's leanings (systems/life.js, TALK_SYSTEM.md §9)

  beats: [
    { id: 'hollis_sword_club', gate: { 'npc.talks': '>=1' },
      say: "The Bureau says I shouldn't carry a sword on account of my rank. You started at F too, didn't you? We ought to form a club.",
      more: [
        ["Any rules for the sword club?", "Just the one. Keep your sword sharp and out of sight when the Bureau comes by."],
        ["Does the club have a motto?", "I've even got a motto for us. “Lovely day for not being eaten.” Wrote it myself."],
      ],
      bark: "Fancy joining the sword club?" },
    { id: 'hollis_tall_trees', gate: { 'quest.q_faces': 'done', 'flag.warden_defeated': '!' },
      say: "Going into the Whisperwood? Give yourself enough daylight to get home. Those trees look twice as tall after dark.",
      more: [
        ["What happens to the trees at night?", "After sunset the branches seem to close right over your head. Hard to tell which way the path goes."],
        ["Do you go into the woods after dark?", "I don't go in after dark. Not any more. It's the knees. Mostly the knees."],
      ],
      bark: "Get home before dark." },
    { id: 'hollis_rift', size: 3, feel: 'bright', opens: { flag: 'warden_defeated', days: 1 }, closes: { days: 4 },
      say: "When I heard you'd closed the rift, I put Mira's trunk down and just stood there. She was very patient.",
      more: [
        ["Have you ever been inside a rift?", "I was in a rift once, a long time ago. Somebody carried me out. I'm told I was very heavy."],
        ["I'm glad you made it out.", "I know what it's like in there. I'm glad you got home in one piece."],
      ],
      missed: "I've told the Soakers how you closed the rift four times now. I've even given myself a little part in it.",
      bark: "You closed a rift!" },
    { id: 'hollis_kit', opens: { day: 10 }, closes: { days: 3 },
      say: "Kit Whitlock took my hammer. Then my lunch. Then my other hammer. Six years old and already a better porter than me.",
      more: [
        ["What did Kit need two hammers for?", "I followed him home. He's building something behind the Whitlocks' barn with my hammers. It's a house for a frog."],
        ["Should we tell his dad?", "Don't tell Abe. A frog needs a house. Everybody needs a house."],
      ],
      missed: "Kit Whitlock borrowed both my hammers and built a house for a frog. Very solid work. I've let him keep one hammer.",
      bark: "Kit! My hammer!" },
    { id: 'hollis_plaque', gate: { 'npc.talks': '>=4', 'flag.knight_tree': '!', 'flag.plaque_restored': '!' },
      say: "People used to rub the plaque on the knight's statue for luck. Rubbed the poor woman's name right off it.",
      more: [
        ["Did your family know her name?", "If they did, they kept it quiet. Mind you, every eldest son in my family is called Hollis and nobody can tell me why."],
        ["Who might remember the inscription?", "Try Marten. He remembers bits of it from when he was a boy. Pell drew the knight from his description."],
      ],
      bark: "Rubbed the name right off." },
    { id: 'hollis_tavern', gate: { 'npc.talks': '>=6', 'flag.leisure_shut': '!' },
      say: "I've been inviting Garrick to the tavern every Hearth-day for ten years. He's turned me down every time.",
      more: [
        ["Why keep asking Garrick?", "I owe that man my life and he won't let me buy him a drink. Won't even let me say thank you. Tried it once. He walked into a door."],
        ["Think he'll ever say yes?", "I'll keep asking. One day he'll say yes, and I'll be so surprised I'll spill it."],
      ],
      bark: "One day Garrick'll say yes." },
    // ---- Chapter 2: the High Assessor's trunks, the order, the tavern shut
    { id: 'hollis_ch2_trunks', opens: { flag: 'reassayed', days: 0 }, closes: { days: 2 }, when: { 'story.chapter': '>=2' },
      say: "I carried the High Assessor's six trunks up from the wagon. Every one was full of ledgers. I've carried lighter cows. Long story.",
      more: [
        ["Did Lisle tip you well?", "She worked out my tip to the last copper. Very fair of her. I just wish the rate were a bit higher."],
        ["Did Percy help with the luggage?", "Percy offered to take one end of a trunk. I let him. Then I carried the trunk, and a bit of Percy."],
      ],
      missed: "I carried six trunks of ledgers up from the High Assessor's wagon. I've carried lighter cows. My back's still telling me about it.",
      bark: "Six trunks. All ledgers." },
    { id: 'hollis_ch2_rope', gate: { 'quest.q2_cold': 'done', 'flag.ch3_done': '!' },
      say: "For ten years I sat at the same tavern table, back to the wall, facing the door. Now they've shut the place. I suppose I'll sit by the rope and watch the hole.",
      more: [
        ["Who put up the closure notice?", "The High Assessor had me put up the post for her notice. Didn't much care for the order, but I set the post straight."],
        ["Where will you go on Hearth-day?", "Garrick says I can sit by his forge on Hearth-day. He said it like he was telling me off. That's how Garrick says nice things."],
      ],
      bark: "I miss my corner table." },
  ],

  react: [
    { id: 'hollis_react_gate', when: { 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 10,
      say: "Good work getting through that gate! Anything heavy you need a hand hauling back?",
      more: [["I've got it. Thanks, Hollis.", "All right. If you change your mind, the cart's just round the corner."]] },
    { id: 'hollis_react_faint', when: { 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 7,
      say: "Heard you got carried home. No shame in it. I've been carried. Best seat in the house." },
    { id: 'hollis_react_collapse', when: { 'npc.knows.collapse': ['saw', 'heard'] }, cooldown: 10,
      say: "Heard you were up till two and passed out. If I'm going to carry you home, try to do it a bit nearer your gate next time." },
    { id: 'hollis_react_trial', when: { 'npc.knows.trial': ['saw', 'heard'] }, cooldown: 10,
      say: "Saw your name on the ring board! Kit tried to chalk his own under it. I let him." },
    { id: 'hollis_react_home', when: { 'npc.knows.home': ['saw', 'heard'] }, once: true,
      say: "Still got a few of those pegs from your roof. If you need a hand with the next job, I've got two. And a cart." },
    { id: 'hollis_react_pet', when: { 'npc.knows.pet': ['saw', 'heard'] }, once: true,
      say: "That animal of yours and Kit Whitlock are best friends already. Kit's teaching it to steal." },
    { id: 'hollis_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'], 'you.rank': '!=E' },
      say: "Up another rank! You'll have to put in a good word at the Bureau for those of us still on F." },
    { id: 'hollis_react_dice', when: { 'npc.knows.dice_win': ['saw', 'heard'] }, cooldown: 10,
      say: "Rusk says you won at the dice with a face like you'd lost. That's the face to have. Keep it." },
    // Supper at the house (systems/supper.js): the town hears who came.
    { id: 'hollis_react_supper', when: { 'npc.knows.supper': 'heard' }, cooldown: 10,
      say: "Heard you had folk round to supper. That house wants noise in it. If you ever need chairs carrying, I've a cart." },
    { id: 'hollis_react_bram', when: { 'npc.knows.bram': ['saw', 'heard'] }, once: true,
      say: "I never knew Bram Oakes, but I carried plenty of trunks past his empty house. If you need anything taken up there now, I'll do it for free." },
  ],

  situational: [
    { id: 'hollis_rootday', when: { 'time.weekday': 'Root' },
      say: "Root-day's when I meet the Soakers. Tobin sings and I sing louder so nobody has to hear Tobin." },
    { id: 'hollis_hearthday', when: { 'time.weekday': 'Hearth', 'town.open.leisure': true, 'flag.leisure_shut': '!' },
      say: "Hearth-day. Corner table at the tavern tonight, back to the wall, eyes on the door. Old habit. Good ale." },
    { id: 'hollis_morning', when: { 'time.hour': '<12', 'time.weekday': '!=Sun' },
      say: "Trunks till noon. The Bureau's got more boxes than Ascendants." },
    { id: 'hollis_fixing', when: { 'time.hour': '>=12' },
      say: "Need anything fixed? I spend my afternoons mending chairs and carts. If it's a hinge, I can usually get it done before supper." },
    { id: 'hollis_cloud', when: { 'time.weather': 'cloud' }, say: "Cloudy. Knee says no rain, though. Knee's usually right." },
    { id: 'hollis_hurt', when: { 'you.hpPct': '<0.35' }, say: "You're limping. Go and see Lio. Tell her I sent you and she might fuss a little less. I wouldn't count on it, though." },
    { id: 'hollis_ch2_hearthday', when: { 'quest.q2_cold': 'done', 'flag.ch3_done': '!', 'time.weekday': 'Hearth' },
      say: "Hearth-day, and the tavern's roped off. Reckon I'll go and warm my knees by Garrick's forge instead." },
    { id: 'hollis_ch2_knee', when: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "The cold came without a single click from my knee. First time it's ever let me down. I'm taking it personally." },
    { id: 'hollis_ch2_ledgers', when: { 'story.chapter': '>=2', 'flag.reassayed': true, 'flag.ch2_done': '!', 'time.hour': '<12' },
      say: "Every morning I carry the High Assessor's ledgers upstairs for her to read, then back down again. I reckon I'm getting stronger by the day." },
  ],

  greet: [
    { id: 'hollis_greet_first', when: { 'npc.met': '!' },
      say: "Good to see you in one piece! Kit's been telling everyone how close that sword came to my nose." },
    { id: 'hollis_greet_away', when: { 'npc.awayDays': '>=5' }, say: "There you are! I was starting to think you'd been eaten. Glad to see you in one piece." },
    { id: 'hollis_greet_again_1', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back again! Do you need a hand carrying something, or is there something I can fix?" },
    { id: 'hollis_greet_again_2', when: { 'npc.saidToday': true }, cooldown: 2, say: "Twice in a day! Careful. People will say we're friends." },
    { id: 'hollis_greet_ch2_cold', when: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!', 'time.hour': '<10' }, say: "Morning! Lovely day for not being frozen. Nearly lovely. Lovely-ish." },
    // Today's mood (TALK_SYSTEM.md §9). Weight 0.5 lets the first, away and "again" greetings win when they apply.
    { id: 'hollis_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Lovely day for not being eaten! Lovelier than usual. I've checked." },
    { id: 'hollis_greet_bright_2', mood: 'bright', weight: 0.5, cooldown: 3, say: "There you are! Everything I've fixed today has stayed fixed. Mark it down somewhere." },
    { id: 'hollis_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "I'm a little short on cheer today. Good to see you, though." },
    { id: 'hollis_greet_low_2', mood: 'low', weight: 0.5, cooldown: 3, say: "Ah, good to see you. I've been staring at trunks all day. It's nice to see a friendly face." },
    { id: 'hollis_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Mind your toes! Talk on the move. Trunks don't carry themselves. I've asked." },
    { id: 'hollis_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, say: "Hold that end— no, I've got it. Go on. I'm a good listener with a hammer in my hand." },
  ],

  smalltalk: [
    { id: 'hollis_bark_1', say: "Bureau says F-ranks shouldn't carry swords. Bureau can come take it." },
    { id: 'hollis_bark_2', say: "Lovely day for not being eaten." },
    { id: 'hollis_chat_prue', say: "Prue the tailor left last year. Rent went up. I miss her. She said my waistcoats were a crime." },
    { id: 'hollis_chat_soakers', say: "I'm the youngest of the Soakers, and I'm fifty. You'd think the others would be old enough to know better by now." },
    { id: 'hollis_chat_knee', say: "My knee clicks before rain. Lio says it isn't a real forecast. It's never once been wrong." },
    { id: 'hollis_chat_day', say: "I carry trunks for the Bureau in the mornings and mend whatever folk bring me in the afternoons. Come evening, I put my feet up." },
    { id: 'hollis_ch2_club', when: { 'story.chapter': '>=2', 'quest.q2_lessons': ['active', 'done'] }, say: "The Commander asked if I'd join Ember-day drills. At fifty. I said I'm in a club already. She asked which club. I said it's private." },
    { id: 'hollis_ch2_sir', when: { 'story.chapter': '>=2', 'flag.reassayed': true }, say: "Percy asked me to call him “Ascendant Lyle”. I said I'd call him whatever he liked. He liked “sir”. I'm calling him Percy." },
    { id: 'hollis_ch2_tower', when: { 'flag.ch2_done': true }, say: "Somebody lived in the Enchanter's Tower ten years and I never once carried her a trunk. Who carried her trunks? It's bothering me." },
    { id: 'hollis_low_1', mood: 'low', say: "Fixed a chair today. Sat in it to test it. Sat there an hour. Chair was fine.",
      more: [
        ["How about you? Are you all right?", "Some days you just need a sit. Don't tell Kit. He'll steal the chair."],
      ] },
  ],

  about: {
    garrick: [{ id: 'hollis_about_garrick', say: "Garrick carried me out of a rift on his back. Says he doesn't remember. I know he does." }],
    tobin: [{ id: 'hollis_about_tobin', say: "Tobin plays Marten at chess every Hearth-day and wins every time. I've watched. Marten sighs just before he loses." }],
    wren: [{ id: 'hollis_about_wren', say: "Wren knew I'd hurt my back before I did. She'd heard it from Nell, who'd heard me say “oof”." }],
    pell: [{ id: 'hollis_about_pell', say: "Pell drew me. Made me look like a hero. It's pinned up in the porter's shed. Don't tell them." }],
    mira: [{ id: 'hollis_about_mira', say: "Mira gives me the light trunks and says the heavy ones are “lost”. Then she carries them up herself, after hours." }],
    percy: [{ id: 'hollis_about_percy', when: { 'story.chapter': '>=2', 'flag.reassayed': true }, say: "That lad's frightened of horses and won't say so. Same as me and the wood after dark. We should start a club. I'm in a lot of clubs." }],
    lisle: [{ id: 'hollis_about_lisle', when: { 'story.chapter': '>=2', 'flag.reassayed': true }, say: "She asked me how many stairs I climb to get to her desk. I had no idea. She knew the exact number." }],
    calloway: [{ id: 'hollis_about_calloway', when: { 'story.chapter': '>=2', 'flag.reassayed': true }, say: "A proper officer. Looks at you while you're talking. You don't get many of those." }],
  },

  barks: [
    { id: 'hollis_bark_lovely', say: "Lovely day!" },
    { id: 'hollis_bark_fix', when: { 'time.hour': '>=12' }, say: "Anything need fixing?" },
    { id: 'hollis_bark_trunks', when: { 'time.hour': '<12' }, say: "Mind your toes. Trunk coming." },
    { id: 'hollis_bark_club', say: "Room in the sword club!" },
    { id: 'hollis_bark_ch2_rope', when: { 'quest.q2_cold': 'done', 'flag.ch3_done': '!' }, say: "Back of the rope, now." },
    { id: 'hollis_bark_ch2_coat', when: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' }, say: "Lovely day for a coat!" },
  ],
};

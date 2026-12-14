// Hollis Brand, 50: Bureau porter, F-rank, carries a sword and a shield. Not bondable yet (no hearts), so his
// story moves on with the days and with how often you stop to talk. Chapter 1 and after: the sword club, the
// trees at night, the rift, the blank plaque, Kit and the hammers, asking Garrick to the tavern.
// Voice: big and jolly. "Lovely day for not being eaten." (story/townsfolk.md)
// His two old lines were barks; they moved to small talk with the same ids.
// Format and rules: TALK_SYSTEM.md §6 and §13. Ids are permanent once shipped; change the words, never the id.
export default {
  id: 'hollis',
  gossipDelay: 3, // days before news reaches them (TALK_SYSTEM.md §9)

  beats: [
    { id: 'hollis_sword_club', gate: { 'npc.talks': '>=1' },
      say: "Bureau says F-ranks shouldn't carry swords. You carry a sword. I carry a sword. We're a club now.",
      more: ["Club rules: keep it sharp, keep it sheathed, keep the Bureau confused.",
        "Club motto: lovely day for not being eaten. I wrote it myself."],
      bark: "Club rules!" },
    { id: 'hollis_tall_trees', gate: { 'quest.q_faces': 'done', 'flag.warden_defeated': '!' },
      say: "Going into the Whisperwood? Daylight's your friend in there. Be home before the trees get tall.",
      more: ["They don't really get taller at night. They just feel it. You'll see.",
        "I don't go in after dark. Not any more. It's the knees. Mostly the knees."],
      bark: "Home before the trees get tall." },
    { id: 'hollis_rift', opens: { flag: 'warden_defeated', days: 1 }, closes: { days: 4 },
      say: "Rift's closed! I put down the trunk I was carrying and just stood there. Mira's trunk. She was very patient.",
      more: ["I was in a rift once, a long time ago. Somebody carried me out. I'm told I was very heavy.",
        "You go in, you come out. Lovely day for not being eaten, eh?"],
      missed: "Rift closed while you were off! I've told it at the bathhouse four times. I'm not in the story. I've put myself in it a little.",
      bark: "Closed! Like a door!" },
    { id: 'hollis_kit', opens: { day: 10 }, closes: { days: 3 },
      say: "Kit Whitlock took my hammer. Then my lunch. Then my other hammer. Six years old and already a better porter than me.",
      more: ["I followed him home. He's building something behind the Whitlocks' barn with my hammers. It's a house for a frog.",
        "Don't tell Abe. A frog needs a house. Everybody needs a house."],
      missed: "Kit Whitlock stole both my hammers while you were away and built a frog a house. Very solid work. I've let him keep one hammer.",
      bark: "Kit! My hammer!" },
    { id: 'hollis_plaque', gate: { 'npc.talks': '>=4' },
      say: "The knight on the plaza statue? The plaque's been polished blank. A thousand hands rubbed it for luck and rubbed the name right off.",
      more: ["Funny thing. Every first son in my family's named Hollis. Nobody remembers why. My dad said “tradition”. His dad said “ask your mother”.",
        "Pell's drawing the knight from Marten's memory. Marten's memory is older than the plaque."],
      bark: "Rubbed the name right off." },
    { id: 'hollis_tavern', gate: { 'npc.talks': '>=6' },
      say: "Every Hearth-day I ask Garrick to the tavern. Every Hearth-day he says no. Ten years.",
      more: ["I owe that man my life and he won't let me buy him a drink. Won't even let me say thank you. Tried it once. He walked into a door.",
        "I'll keep asking. One day he'll say yes, and I'll be so surprised I'll spill it."],
      bark: "One day he'll say yes." },
  ],

  react: [
    { id: 'hollis_react_gate', when: { 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 10,
      say: "Into a gate! Good on you. I'd come along, but somebody's got to carry the trunks." },
    { id: 'hollis_react_faint', when: { 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 7,
      say: "Heard you got carried home. No shame in it. I've been carried. Best seat in the house." },
    { id: 'hollis_react_collapse', when: { 'npc.knows.collapse': ['saw', 'heard'] }, cooldown: 10,
      say: "Nell found you asleep in the lane and fetched me to carry you. You're lighter than a Bureau trunk. Not by much." },
    { id: 'hollis_react_trial', when: { 'npc.knows.trial': ['saw', 'heard'] }, cooldown: 10,
      say: "Saw your name on the ring board! Kit tried to chalk his own under it. I let him." },
    { id: 'hollis_react_home', when: { 'npc.knows.home': ['saw', 'heard'] }, once: true,
      say: "Bram's place has a roof again! If you need a hand with the next floor, I've got two. And a cart." },
    { id: 'hollis_react_pet', when: { 'npc.knows.pet': ['saw', 'heard'] }, once: true,
      say: "That animal of yours and Kit Whitlock are best friends already. Kit's teaching it to steal." },
    { id: 'hollis_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'], 'you.rank': '!=E' },
      say: "Crystal says you're up a letter! I'm still F. You're still in the club. Honorary." },
    { id: 'hollis_react_dice', when: { 'npc.knows.dice_win': ['saw', 'heard'] }, cooldown: 10,
      say: "Rusk says you won at the dice with a face like you'd lost. That's the face to have. Keep it." },
    // Supper at the house (systems/supper.js): the town hears who came.
    { id: 'hollis_react_supper', when: { 'npc.knows.supper': 'heard' }, cooldown: 10,
      say: "Heard you had folk round to supper. That house wants noise in it. If you ever need chairs carrying, I've a cart." },
  ],

  situational: [
    { id: 'hollis_rootday', when: { 'time.weekday': 'Root' },
      say: "Root-day! Bathhouse with the old boys this afternoon. Tobin sings. I sing louder, so nobody hears Tobin." },
    { id: 'hollis_hearthday', when: { 'time.weekday': 'Hearth' },
      say: "Hearth-day. Corner table at the tavern tonight, back to the wall, eyes on the door. Old habit. Good ale." },
    { id: 'hollis_morning', when: { 'time.hour': '<12' },
      say: "Trunks till noon. The Bureau's got more boxes than Ascendants." },
    { id: 'hollis_fixing', when: { 'time.hour': '>=12' },
      say: "Got anything broken? This time of day I'm fixing, not carrying. Chairs, carts, hinges. Not hearts. I'm a porter, not a poet." },
    { id: 'hollis_cloud', when: { 'time.weather': 'cloud' }, say: "Cloudy. Knee says no rain, though. Knee's usually right." },
    { id: 'hollis_hurt', when: { 'you.hpPct': '<0.35' }, say: "You're limping. I know a limp. Go and see Lio, and tell her Hollis sent you. She'll fuss less. She won't." },
  ],

  greet: [
    { id: 'hollis_greet_first', when: { 'npc.met': '!' },
      say: "Hollis! Porter. That's me. Lovely day for not being eaten, isn't it? Every day is, if you think about it." },
    { id: 'hollis_greet_away', when: { 'npc.awayDays': '>=5' }, say: "There you are! Thought you'd been eaten. Glad you weren't. Lovely day for it." },
    { id: 'hollis_greet_again_1', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back again! Something need carrying? Something need fixing?" },
    { id: 'hollis_greet_again_2', when: { 'npc.saidToday': true }, cooldown: 2, say: "Twice in a day! Careful. People will say we're friends." },
  ],

  smalltalk: [
    { id: 'hollis_bark_1', say: "Bureau says F-ranks shouldn't carry swords. Bureau can come take it." },
    { id: 'hollis_bark_2', say: "Lovely day for not being eaten." },
    { id: 'hollis_chat_prue', say: "Prue the tailor left last year. Rent went up. I miss her. She said my waistcoats were a crime." },
    { id: 'hollis_chat_soakers', say: "Root-days I soak with the old boys at the bathhouse. Tobin, Marten, Sully. I'm the young one. I'm fifty." },
    { id: 'hollis_chat_knee', say: "My knee clicks before rain. Lio says it isn't a real forecast. It's never once been wrong." },
    { id: 'hollis_chat_day', say: "Mornings it's Bureau trunks. Afternoons it's this end of the plaza, fixing whatever folk bring me. Evenings it's my feet up." },
  ],

  about: {
    garrick: [{ id: 'hollis_about_garrick', say: "Garrick saved my life. Carried me out on his back. He says he doesn't remember. He remembers." }],
    tobin: [{ id: 'hollis_about_tobin', say: "Tobin plays Marten at chess every Hearth-day and wins every time. I've watched. Marten sighs just before he loses." }],
    wren: [{ id: 'hollis_about_wren', say: "Wren knew I'd hurt my back before I did. She'd heard it from Nell, who'd heard me say “oof”." }],
    pell: [{ id: 'hollis_about_pell', say: "Pell drew me. Made me look like a hero. It's pinned up in the porter's shed. Don't tell them." }],
    mira: [{ id: 'hollis_about_mira', say: "Mira gives me the light trunks and says the heavy ones are “lost”. Then she carries them up herself, after hours." }],
  },

  barks: [
    { id: 'hollis_bark_lovely', say: "Lovely day!" },
    { id: 'hollis_bark_fix', when: { 'time.hour': '>=12' }, say: "Anything need fixing?" },
    { id: 'hollis_bark_trunks', when: { 'time.hour': '<12' }, say: "Mind your toes. Trunk coming." },
    { id: 'hollis_bark_club', say: "Sword club, remember." },
  ],
};

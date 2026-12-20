// Rusk Marlow, 45, barkeep. A Southreach sailor who came north before the road was barred. One true rumour a day,
// charges for none of them. Quiet and kind; has loved Nell for four years without a word (story/townsfolk.md).
// Arc I: the Compact holds his debt. Not bondable. He speaks as v_rusk. Step 4e: every line is a placeholder for Drew.
// The proposal is a canon fork (story/love_interests.md, Nell): lines after it are gated on flag.nell_spoken or flag.fork_nell.
export default {
  id: 'rusk',
  gossipDelay: 0, // everything passes the bar the same night
  temper: { bright: 1, fine: 7, low: 2, busy: 2 },

  beats: [
    { id: 'rusk_rumour', gate: { 'npc.talks': '>=2' },
      say: "You get one free rumour a day. Today I hear the wardens are counting carts on the west road. That one's true, though they won't say why.",
      more: ["I never charge for rumours. Once you've paid for one, you want to believe it. This way you can make up your own mind."],
      bark: "That one's true." },
    { id: 'rusk_sea', gate: { 'npc.talks': '>=5' },
      say: "Twenty years on the Southreach boats. You'd think I'd miss the sea. I miss the quiet before a storm. Tavern's never that quiet.",
      more: ["I came north the year before they barred the road. I thought I was passing through, then I bought a bar. Some nights I still feel like a visitor."],
      bark: "Before a storm." },
    // ---- Step 4g, the fork (story/love_interests.md, Nell). flag.fork_nell: you said something more at her turn
    // before the Harvest Weigh, and he never enters the pie. Works at the bar or out in the square.
    { id: 'rusk_fork_nell', gate: { 'flag.fork_nell': true },
      say: "Can you spare a minute?",
      then: [
        ['rusk', "Can you spare a minute?"],
        ['narrator', "He sets down two cups and fills them from a bottle he seems to have on him wherever he goes."],
        ['rusk', "On the house. Wherever the house is today."],
        ['rusk', "Be good to her. That's all I've got to say, and I've had four years to think of more."],
        ['rusk', "Rumour of the day: you're the luckiest soul in the north. That one's true."],
        ['narrator', "He drains his cup and goes back to polishing it, though it's already clean."],
      ],
      more: ["I still fetch the tavern's bread on Sun-days. She still gives me a bun. Some things don't want changing."],
      bark: "On the house." },
    // flag.nell_spoken: he asked at the Harvest Weigh, with a pie, and she said yes. The wedding is a later beat.
    { id: 'rusk_spoken', opens: { flag: 'nell_spoken', days: 0 }, closes: { days: 6 }, size: 2,
      say: "Heard today's rumour? The barkeep asked the baker to marry him, and she said yes. That one's true.",
      more: ["It took me four years to work up the nerve. I thought a pie might say it better than I could. Lucky for me, she didn't judge me on the pie.",
        "We'll get married at the Frost Market. If it's cancelled, we'll say our vows where the stalls should be. Calder's promised not to sing. He's lying."],
      missed: "I asked Nell to marry me at the Harvest Weigh while you were away. I gave her the worst pie in the north and she still said yes.",
      bark: "She said yes." },
  ],

  react: [
    { id: 'rusk_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'] }, cooldown: 10,
      say: "New rank, I hear. First drink's on the house. The second's on you. That's the rule." },
    { id: 'rusk_react_dice', when: { 'npc.knows.dice_loss': ['saw', 'heard'] }, cooldown: 7,
      say: "Lost at the dice table. Everyone does. The table doesn't know your rank either." },
  ],

  situational: [
    { id: 'rusk_ch2_open', when: { 'flag.leisure_by_coach': true, 'flag.leisure_shut': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "I opened up again when the wagon came through. Strangers need a drink and somewhere to tell lies. I'd missed the lies." },
    { id: 'rusk_ch2_shut', when: { 'flag.leisure_shut': true, 'flag.ch3_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "Shut, by order. My own bar, with a rope across it. I go in and wipe it down anyway. Somebody should." },
    { id: 'rusk_morning', when: { 'time.hour': '<15' },
      say: "I spend my mornings at the market and down in the cellar. Once the bar opens, there's no getting away." },
    { id: 'rusk_shut', when: { 'town.open.leisure': '!' },
      say: "Bar's shut behind that gate. I've a key and nothing to open. So I sit by the fountain and practise not pouring." },
    { id: 'rusk_night', when: { 'time.hour': '>=19' },
      say: "Busy tonight. Calder's in voice and the Soakers have a bet going. Sit near the door if you want to hear yourself." },
    { id: 'rusk_rain', when: { 'time.weather': 'rain' },
      say: "Rain fills a tavern. Folk come in wet and stay till they're dry and then stay because they're dry." },
    { id: 'rusk_fork_weigh', when: { 'flag.fork_nell': true, 'time.festival': 'harvest_weigh', 'time.year': 1 },
      say: "I had a pie in mind for the Harvest Weigh once. Ah, never mind. Can I pour you a drink?" },
  ],

  greet: [
    { id: 'rusk_greet_first', when: { 'npc.met': '!' }, say: "I'm Rusk. I run the Grand. You'll find your way there sooner or later. Everyone does." },
    { id: 'rusk_greet_late', when: { 'time.hour': '>=22' }, say: "Last orders were an hour ago. I'm still here, though. Go on." },
    { id: 'rusk_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Twice in a day. You'll get a reputation." },
    { id: 'rusk_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Evening. Or is it? I was up so late last night I've lost track." },
    { id: 'rusk_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Go ahead, I'm listening. I've just got to count out what I owe for these barrels." },
    { id: 'rusk_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Fine day. Even I can tell, and I'm in a cellar half of it." },
  ],

  smalltalk: [
    { id: 'rusk_chat_tired', say: "Rumour of the day? You look tired. That one's true every day." },
    { id: 'rusk_chat_listen', say: "Most of a barkeep's work is listening. The rest is wiping things. I'm good at both." },
    { id: 'rusk_chat_calder', say: "Calder and I run the place between us. He fills the room and I empty the barrels. Fair split." },
    { id: 'rusk_chat_bread', say: "Bread at the Grand comes from Wicker's. Best in the north. I go and fetch it myself on Sun-days. Saves her the walk." },
    { id: 'rusk_chat_knots', say: "I still tie everything with a sailor's hitch. Aprons. Sacks. Somebody's dog, once. Habit." },
    { id: 'rusk_chat_debt', when: { 'npc.talks': '>=6' }, say: "Every bar's got a debt somewhere behind it. Mine's in a ledger in somebody else's office. I'd rather not say whose." },
    { id: 'rusk_low_1', mood: 'low', say: "A man cried into his ale last night. He didn't say why and I didn't ask. Sometimes that's all people want." },
    { id: 'rusk_spoken_1', when: { 'flag.nell_spoken': true }, say: "She comes by after the ovens and sits at the end with her feet up on a crate. I keep the crate there now. Nobody else gets the crate." },
    { id: 'rusk_spoken_2', when: { 'flag.nell_spoken': true }, say: "Tobin's taken to shouting “Here comes the groom!” across the plaza. I've started answering to it." },
  ],

  about: {
    nell: [{ id: 'rusk_about_nell', say: "Nell? Best baker in the north. I could go on about her all day. Her bread, I mean." },
      { id: 'rusk_about_nell_spoken', when: { 'flag.nell_spoken': true }, say: "Nell? ...My Nell. Still sounds like somebody else's rumour. It's true, though. I check every morning." },
      { id: 'rusk_about_nell_fork', when: { 'flag.fork_nell': true }, say: "Nell's happy. I can see it from the bar. That's enough to be going on with." }],
    calder: [{ id: 'rusk_about_calder', say: "Calder knows every song there is and sings the sad ones best. I don't ask about the ring he wears." }],
    sully: [{ id: 'rusk_about_sully', say: "Sully runs a book on when I'll do something. Won't tell me what. Odds are long, he says." }],
  },
  topicNames: { nell: 'Nell Wicker', calder: 'Calder Strand', sully: 'Sully Brook' },

  barks: [
    { id: 'rusk_bark_evening', say: "Evening." },
    { id: 'rusk_bark_mind', say: "Mind the step." },
  ],
};

// Nell Wicker on the romance road (hearts/index.js has the shape; story/love_interests.md "Nell Wicker"). Her 5-heart
// event is her turn, and its lines work both before and after the fork date. The fork (systems/romance.js):
//   flag.fork_nell   : you said something more at her turn before Autumn 8 of Year 1. Rusk never enters the pie.
//   flag.nell_spoken : Autumn 8 of Year 1 came without that: Rusk asked at the Harvest Weigh and she said yes. Then
//                      the turn offers only family, and `spoken` is her answer.
// Her 7-heart event (a recipe from her mother's lost Southreach book, cooked for two) waits for the south road.
// Placeholders for Drew. Text only.
export default {
  id: 'nell',
  events: [
    // 3: she teaches you bread and lets you ruin a batch.
    { id: 'nell_heart3', hearts: 3,
      lines: [
        ['narrator', 'Five in the morning. The bakery is all heat and flour, and Nell hands you an apron before you have said good morning.'],
        ['nell', 'You\'ve been eating my bread long enough. Time you learned what it costs. Hands in. No, both. It won\'t bite.'],
        ['nell', 'Shoulders, not hands. Push it away, fold it back, quarter turn. Push, fold, turn. Like you\'re arguing with it and winning.'],
        ['narrator', 'You push. You fold. You turn. The dough sticks to everything, including one of your eyebrows.'],
        { choice: [
          { label: 'Add more flour.', then: [
            ['nell', 'That\'s what everyone tries first. Go on, then. See what happens.'],
            ['narrator', 'You add more flour. Then more. The dough becomes a sort of stone.'],
          ] },
          { label: 'Ask her to show you again.', then: [
            ['nell', 'Watch how I lean into it. That\'s where your shoulders come in.'],
            ['narrator', 'Ten seconds under her hands and it turns smooth and alive. You try again. Your dough, out of loyalty to you, stays a sort of stone.'],
          ] },
        ] },
        ['narrator', 'An hour later your loaf comes out of the oven. It is very small and very hard, and it knocks when you set it on the table.'],
        ['wren', 'Is that a loaf? Can I tell people?'],
        ['nell', 'Tell everyone. Then take these trays to the counter.'],
        ['nell', 'Well. That\'s a doorstop, love. A good honest doorstop. My first was worse. My mother kept it on the step to hold the door for a year.'],
        ['nell', 'I let you ruin it on purpose. You\'ll remember what went wrong with this one the next time you bake.'],
        ['nell', 'Here. Take three of mine home and leave that with me. I\'ll keep it by the oven. Somebody should remember your first go.'],
      ],
      reward: { items: { bread: 3 }, power: 15 },
    },
    // 5, the turn: Tom, and what it is to be a widow for seven years in a town that has her married off to the
    // barkeep. Works before Autumn 8 of Year 1 and after it (then the engine offers only family, and `spoken` answers).
    { id: 'nell_heart5', hearts: 5, turn: true,
      lines: [
        ['narrator', 'Late. The bakery is dark but for the oven mouth. Nell is sitting on a flour sack with her shoes off and a cup of tea going cold in her hands.'],
        ['nell', 'Come in, love, you\'re letting the warm out. Sit on that one. It\'s rye. It won\'t mind.'],
        ['nell', 'It\'ll be seven years this week since I lost my husband, Tom, to the fever. You\'d think by now I could get through the week without counting the days.'],
        ['nell', 'He sang to the dough. Awful voice. Like a gate in the wind. I\'d give the pumpkin prize and both my arms to hear him flatten one more loaf.'],
        { choice: [
          { label: 'What was he like?', then: [
            ['nell', 'Big. Daft. Ate the ends off every loaf and swore it was mice. I married him for his shoulders and kept him for his jokes, which were terrible, and I laughed at every one.'],
          ] },
          { label: 'Sit with her and say nothing.', then: [
            ['narrator', 'You sit. The oven ticks as it cools. After a while she leans her shoulder on yours, the way you lean on a doorframe.'],
            ['nell', '...Thanks for sitting with me. Most folk can\'t bear the silence. Tom couldn\'t. He\'d have sung.'],
          ] },
        ] },
        ['nell', 'Seven years a widow. Do you know what that is, in a town this size? You\'re a widow to yourself and a bride to everybody else.'],
        ['nell', 'Wren, Sully and half the queue had me married off to the barkeep before either of us had said a word. Sully even took bets on it.'],
        ['nell', 'It never occurred to any of them to ask what I wanted. They figured I\'d stand behind that counter and wait for him to propose.'],
        ['narrator', 'She drinks the cold tea and makes a face at it.'],
        ['nell', 'So I\'ll do the asking, for once, since it\'s my bakery and my sack you\'re sat on. What am I to you, love? Say it plain. Everybody else has had a go at saying it for me.'],
      ],
      reward: { power: 20 },
    },
    // 7: a recipe from her mother's lost Southreach book, cooked for two. The book comes back as the south road opens.
    { id: 'nell_heart7', hearts: 7, locked: 'Chapter 5' },
    // 10: the vow. "Bread's just flour somebody bothered about. Bother about me."
    { id: 'nell_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'Four in the morning. The ovens are just lit. Nell has two aprons over her arm, and hands you one without a word, which is how you know it is serious.'],
        ['nell', 'Knead with me. No talking. ...Fine. A bit of talking.'],
        ['narrator', 'You work side by side. Push, fold, turn. You have got good at it. She doesn\'t say so. She bumps your shoulder with hers, which is better.'],
        ['nell', 'I\'ve spent seven years baking for everyone in town. Somewhere along the way I stopped asking myself what I wanted.'],
        ['nell', 'Then you came in for a bun and stayed for the burnt ones, and stood in my kitchen at four in the morning as if it was the most natural thing in the world.'],
        ['nell', 'I\'m past forty, love. I\'ve buried a husband. I\'m up in the dark and in bed by nine, and I\'ll argue with Tobin till one of us drops. That\'s the offer.'],
        ['narrator', 'She sets the dough down and wipes her hands, slowly, one finger at a time.'],
        ['nell', 'Bread\'s just flour somebody bothered about. Bother about me.'],
      ],
      reward: { power: 30 },
    },
    { id: 'nell_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'Four in the morning. The ovens are just lit. Nell has two aprons over her arm, and hands you one without a word.'],
        ['nell', 'Knead with me. You\'re good at it now. Don\'t let it go to your head.'],
        ['narrator', 'You work side by side. Push, fold, turn. She bumps your shoulder with hers, and doesn\'t say why.'],
        ['nell', 'I\'ve fed this town a long while. I know who comes in hungry and who comes in lonely. Most of them don\'t know which they are.'],
        ['nell', 'You were both when you first got here. Now you come in for the burnt ones and the company, and I always save you the first loaf.'],
        ['nell', 'There\'s a shelf by the oven where I keep a loaf back for family. It\'s been Wren\'s, mostly. There\'s room on it.'],
        ['narrator', 'She sets a second loaf on the shelf, beside Wren\'s, and squares it up.'],
        ['nell', 'So that\'s you, love. On the shelf. Don\'t make that face, it\'s the good shelf. Say yes, and you\'ll never go hungry in this town again.'],
      ],
      reward: { power: 30 },
    },
  ],

  // Her answer at the turn once flag.nell_spoken is set (Rusk asked at the Harvest Weigh; she said yes). The
  // engine offers only "family" then. The wedding (meant for the Frost Market) and after are later canon beats.
  spoken: [
    ['nell', 'Family. Good. That\'s the right answer, love, and I\'ll tell you why I\'m glad it\'s the one you gave.'],
    ['nell', 'Rusk finally asked me to marry him. He entered a pie in my name at the Weigh. Worst pie I ever tasted, and I said yes with my mouth full.'],
    ['nell', 'So I\'m spoken for, and you\'re family, and that\'s a good deal more than I had seven years ago. Now eat something. You look peaky.'],
  ],

  // Her supper entry (the shape of _supper.js). No reveal words; the private evenings keep off Tom and the book.
  supper: {
    accept: [
      "Supper? Somebody else cooking? Love, I'll be there before you've lit the fire.",
      "Go on, then. Six. I'll bring a loaf. Don't argue. Every table wants bread.",
    ],
    busy: [
      "Not tonight, love. Big bake for the morning and Wren's got the sniffles. Ask me again.",
      "Can't. I've a pie order for thirty and I've done nine. Another night, and I'll bring one.",
    ],
    arrive: ["Brought a loaf. I know you said not to. I didn't hear you."],
    seated: ["Ooh. A chair I didn't have to dust. Sit down yourself, love, you're hovering in your own house."],
    alone: ["Just me? Good. I've had a whole queue all day. One's a treat."],
    taste: {
      love: ["Oh, now. Who taught you that? Nobody. You worked it out. That's the only way it sticks."],
      like: ["That's good, honest cooking. A pinch more salt and I'd steal it."],
      neutral: ["It's warm and I didn't make it. That's my favourite kind of supper."],
      dislike: ["Well. You bothered. That's what counts. ...Pass the bread, love."],
    },
    private: [
      [['nell', "I don't get asked out much. Folk ask me for things. Bread. Pies. My opinion of Tobin. Not out."],
        ['narrator', 'She smooths the tablecloth with both hands, the way she would flour a board.'],
        ['nell', "It's nice. Sitting. I'd forgotten how. I'll be up at four, mind. Don't take it to heart when I yawn."],
        ['nell', "Ask me again. I'll bring a pie. Not the secret one. Not yet."]],
      [['nell', "Wren's been at me all week. “Are you going to supper? What are you wearing?” Like a kettle."],
        ['nell', "I said an apron. She said that's what I always wear. I said exactly."],
        ['narrator', 'She laughs, and then stops, and looks at the fire a while.'],
        ['nell', "It's good to sit at a table that isn't mine. Mine's always got work on it."],
        ['nell', "Yours has just got us on it. ...And a very good loaf, if I say so."]],
      [['nell', "I'm going to stay past nine. Look at me. Past nine. It's a scandal."],
        ['narrator', 'She has kicked off her shoes and tucked her feet under her in the chair, like somebody half her age.'],
        ['nell', "You know what I like about this house? Nobody needs anything from me in it. I can sit, and be Nell, and that's enough."],
        ['nell', "Don't tell anyone I said that. I've a reputation. I'm very busy and very cross."],
        ['nell', "...Walk me home in a bit. Not yet."]],
    ],
    stood: [
      "I waited at your gate with a loaf going cold under my arm. I ate the loaf. Don't do it again, love.",
      "You weren't in. I left the bread on your step. If a fox had it, that's on you.",
    ],
  },

  // Walking out (the shape of data/outings.js COMPANY_LINES).
  company: {
    yes: ["A walk? After eleven, mind. Before that I belong to the bread.", "Go on. My knees could use it, and so could I."],
    no: "Not today, love. Forty loaves, and they're all jealous.",
    done: "That was lovely. Now I'm going to sit down for a week.",
    home: "I'd best get back. The ovens don't forgive.",
    town: "There's the bakery chimney. I can smell my own bread from here. Smells good, doesn't it?",
    forest: "Mind, the berries round here are mine. I've had them for years.",
    deepwood: "Dark in here. Like a cupboard nobody's opened. I don't like it, love.",
    camp: "The charcoal burners used to trade me coals for bread. Fair trade, that.",
    ruin: "There's an oven in that wall. Look. Somebody baked here once. I'll say a word for them.",
    ford: "Cold! Oh, that's cold. My feet are saying things.",
    hollow: "Quiet place. Wants a bit of bread left on it, I'd say.",
    hollowBram: "Bram Oakes bought a loaf every Hearth-day. The heel, always. ...Rest easy, love.",
    knoll: "You can see my chimney from here. It's crooked. Don't tell anyone.",
    fight: ["Oh! Oh, love. Well, that's that, then. Sit down a minute.", "You hit that like I hit a lump of dough. Good."],
  },

  romance: {
    more: [
      ['nell', '...Well. Well, now. Nobody\'s said a thing like that to me in seven years, and I\'ve forgotten what to do with my hands.'],
      ['nell', 'I\'m not a girl, love. I\'m up at four and I smell of yeast and I\'ll be asleep on you by nine. If that\'s what you want, it\'s yours.'],
      ['nell', 'The town\'ll have opinions. Let it. It\'s had opinions about me for years, and been wrong about half of them.'],
    ],
    kin: [
      ['nell', 'Family. Yes. That\'s right, love. I\'d have said the same, if I\'d got in first.'],
      ['nell', 'Family gets the burnt ends, the first of the batch, and the truth when it needs it. You\'ll get all three.'],
    ],
    later: [
      ['nell', 'Don\'t know yet? Good. Bread\'s the same. You can\'t hurry a proving. I\'ll leave it under a cloth.'],
    ],
    change: {
      more: "Changed your mind? So have I, I think, about one or two things. Come here and say it properly.",
      kin: "Family, then. That's all right, love. I'll not hold it against you. I'll hold you to the burnt ends.",
    },
    places: [
      { map: 'town', near: 'bakery_front', lines: [
        ['narrator', 'Before dawn. The bakery yard is dark, and the oven mouth is the only light in the street. Nell is loading the first batch with a long wooden peel.'],
        ['nell', 'This is when I\'ve time, love. Four till six. After that I belong to the queue.'],
        ['nell', 'Stand there, where it\'s warm. Don\'t help. Just stand. ...That\'s it. That\'s nice. Nobody\'s ever stood there before.'],
      ] },
      { map: 'town', near: 'store_front', lines: [
        ['narrator', 'Outside the general store, Nell stops, folds her arms and glares at a sack of flour in the window.'],
        ['nell', 'Pale. Look at it. Like it\'s never seen a field. Tobin!'],
        ['tobin', 'Morning, Nell. It\'s good flour.'],
        ['nell', 'It\'s good dust. Same again Moon-day, and put it on my slate.'],
        ['nell', 'Nine years we\'ve done that, love. Don\'t you tell him I enjoy it.'],
      ] },
      { map: 'forest', near: 'ford_bank', lines: [
        ['narrator', 'The ford in the Near Wood. The bushes along the bank are heavy with berries, and Nell has brought a basket the size of a small cart.'],
        ['nell', 'My jam berries. Don\'t tell anybody where. Not Wren. Wren tells the hens.'],
        ['nell', 'Eat one. Go on. ...Now you know why I come all this way on my bad knee. Hold the basket, love.'],
      ] },
    ],
    supper: [
      [['narrator', 'Nell arrives with a loaf under her arm, still warm, wrapped in a cloth.'],
        ['nell', 'I know. You\'ve made supper. It\'s a loaf, not an opinion. Every table wants bread.'],
        ['nell', 'Sit down, love. You\'re hovering. You\'re hovering in your own house.'],
        ['narrator', 'She tears the loaf and gives you the heel, the good end, without asking.'],
        ['nell', 'Nobody\'s cooked for me in years. I keep wanting to get up and see to something. Hold my hand, so I don\'t.']],
      [['nell', 'I\'m going to fall asleep. I\'m telling you now so it\'s not a surprise. Nine o\'clock and I\'m done, love. Up at four.'],
        ['narrator', 'At ten past nine she is asleep in the chair by the fire, one hand still round her cup.'],
        ['narrator', 'At half past, she opens one eye.'],
        ['nell', '...I wasn\'t asleep. I was proving.'],
        ['nell', 'Walk me home. Slowly. I want the whole street to see.']],
    ],
    festival: {
      yes: "{fest}? With you? Go on, then. I'll wear the good apron. The one without the burn on it.",
      no: "Not this {fest}, love. I've a stall to keep, and if I'm not behind it Tobin'll say I've conceded.",
      day: [
        ['nell', 'Happy {fest}, love. I\'ve brought buns. I always bring buns. This time they\'re only for us.'],
        ['narrator', 'She keeps her arm through yours all day, and only lets go to argue with Tobin.'],
        ['nell', 'Folk are looking. Let them. I\'ve been looked at for years for the wrong reasons. This is a good one.'],
      ],
    },
    keepsake: {
      name: "Nell's Sourdough Starter", spot: 'sill',
      lines: [
        ['narrator', 'Nell sets a stoneware crock on your windowsill with great care, and takes the cloth off it as if she were unveiling a statue.'],
        ['nell', 'Starter. Half of mine. You don\'t give a starter away, love. You split it. It\'s older than Wren.'],
        ['nell', 'Feed it flour and water every Hearth-day. Talk to it if you like. It knows when it\'s wanted.'],
        ['nell', 'If it dies, I\'ll know. I won\'t say anything. I\'ll just know.'],
      ],
      look: [
        "Nell's starter in its crock on the sill. It has risen over the rim again, and appears to be looking at you.",
        "The starter smells of sour apples and warm kitchens. Hearth-day is feeding day. It knows.",
      ],
    },
    vowed: [
      ['nell', 'There. Said. I\'m going to cry into the dough, and the bread\'ll be salty for a week, and I don\'t care.'],
      ['nell', 'I\'ll bring the starter and the big bowl and my good knife. The rest of me you\'ve already got.'],
    ],
    kinVowed: [
      ['nell', 'Good. That\'s settled. You\'re family, and family eats first and helps with the washing-up.'],
      ['nell', 'Come by at four any morning. There\'ll always be a warm one with your name on it.'],
    ],
    wait: "Not yet? Then I'll put it under a cloth and let it prove. Good things take their time, love.",
    home: {
      breakfast: [
        "Up! Well, I'm up. I've been up since four. There's a warm loaf on the table, and I'm off to make sixty more.",
        "Eat that. All of it. No, the crust as well. The crust's where the bother is.",
        "Bakery's calling. Kiss me, I'm floury. Kiss me anyway.",
        "You were snoring. Like Tom used to. ...No, it's a good thing, love. It's a good thing.",
      ],
      evening: [
        "Feet up. Don't ask me anything that wants an answer. Ask me something that wants a cuddle.",
        "Sold out by ten. Wren did a dance. I'm too tired to do one. I'll do it sitting down.",
        "I'll be asleep by nine. Talk to me till then, and then keep talking. I like the sound of it.",
        "Supper's on the side. Bread and cheese. It's good bread. I know the baker.",
      ],
    },
  },
};

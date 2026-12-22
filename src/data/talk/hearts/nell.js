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
        ['nell', 'Ever tried making your own bread, love? Come on, get both hands in there. It won\'t bite.'],
        ['nell', 'Put your shoulders into it. Push the dough away, fold it back, give it a quarter turn. That\'s it. Push, fold, turn.'],
        ['narrator', 'You push. You fold. You turn. The dough sticks to everything, including one of your eyebrows.'],
        { choice: [
          { label: 'Add more flour.', then: [
            ['nell', 'That\'s what everyone tries first. Go on, then. See what happens.'],
            ['narrator', 'You add more flour. Then more. The dough becomes a sort of stone.'],
          ] },
          { label: 'Ask her to show you again.', then: [
            ['nell', 'Watch how I lean into it. That\'s where your shoulders come in.'],
            ['narrator', 'The dough goes smooth under Nell\'s hands. You try to copy her, but yours barely rises.'],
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
        ['nell', 'Come in, love, you\'re letting the heat out. Pull up a sack. The rye\'s nice and soft.'],
        ['nell', 'It\'ll be seven years this week since I lost my husband, Tom, to the fever. You\'d think by now I could get through the week without counting the days.'],
        ['nell', 'He used to sing to the dough. Awful voice, like a gate in the wind. I\'d give anything to hear him sing one more verse.'],
        { choice: [
          { label: 'What was he like?', then: [
            ['nell', 'Big. Daft. Ate the ends off every loaf and swore it was mice. I married him for his shoulders and kept him for his jokes, which were terrible, and I laughed at every one.'],
          ] },
          { label: 'Sit with her and say nothing.', then: [
            ['narrator', 'You sit. The oven ticks as it cools. After a while she leans her shoulder on yours, the way you lean on a doorframe.'],
            ['nell', '...Thanks for sitting with me. Most folk can\'t bear the silence. Tom couldn\'t. He\'d have sung.'],
          ] },
        ] },
        ['nell', 'Do you know what it\'s like to be a widow in a town this size? Everybody\'s got an opinion on who I ought to marry next.'],
        ['nell', 'Wren, Sully and half the queue had me married off to Rusk before either of us had said a word. Sully even took bets on it.'],
        ['nell', 'It never occurred to any of them to ask what I wanted. They figured I\'d stand behind that counter and wait for him to propose.'],
        ['narrator', 'She drinks the cold tea and makes a face at it.'],
        ['nell', 'I don\'t want to be like them, guessing how you feel. Tell me straight, love. What am I to you?'],
      ],
      reward: { power: 20 },
    },
    // 7: a recipe from her mother's lost Southreach book, cooked for two. The book comes back as the south road opens.
    { id: 'nell_heart7', hearts: 7, locked: 'Chapter 5' },
    // 10: the vow. "Bread's just flour somebody bothered about. Bother about me."
    { id: 'nell_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'Four in the morning. The ovens are just lit. Nell has two aprons over her arm, and hands you one without a word, which is how you know it is serious.'],
        ['nell', 'Knead with me a bit, will you? It\'s easier to talk if I\'ve got something to do with my hands.'],
        ['narrator', 'You work side by side. Push, fold, turn. You have got good at it. She doesn\'t say so. She bumps your shoulder with hers, which is better.'],
        ['nell', 'I\'ve spent seven years baking for everyone in town. Somewhere along the way I stopped asking myself what I wanted.'],
        ['nell', 'Then one morning you were here beside me, with dough in your eyebrows. I caught myself hoping you\'d be here the next morning too.'],
        ['nell', 'I get up at four, I smell of yeast and I\'ll argue with Tobin till one of us drops. You know all that by now.'],
        ['narrator', 'She sets the dough down and wipes her hands, slowly, one finger at a time.'],
        ['nell', 'Bread\'s just flour somebody bothered about. I\'d like us to go on bothering about each other. Will you be my Hearthbond, love?'],
      ],
      reward: { power: 30 },
    },
    { id: 'nell_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'Four in the morning. The ovens are just lit. Nell has two aprons over her arm, and hands you one without a word.'],
        ['nell', 'Knead with me, love. Let\'s see how you get on this time.'],
        ['narrator', 'You work side by side. Push, fold, turn. She bumps your shoulder with hers, and doesn\'t say why.'],
        ['nell', 'I\'ve fed this town a long while. I know who comes in hungry and who comes in lonely. Most of them don\'t know which they are.'],
        ['nell', 'You were both when you first got here. Now you come in for the burnt ones and the company, and I always save you the first loaf.'],
        ['nell', 'See that shelf by the oven? That\'s where I keep the bread for family. Wren\'s usually the only one who knows to look there.'],
        ['narrator', 'She sets a second loaf on the shelf, beside Wren\'s, and squares it up.'],
        ['nell', 'That one\'s yours, love. I\'d like to count you as family for good. Will you swear kin with me?'],
      ],
      reward: { power: 30 },
    },
  ],

  // Her answer at the turn once flag.nell_spoken is set (Rusk asked at the Harvest Weigh; she said yes). The
  // engine offers only "family" then. The wedding (meant for the Frost Market) and after are later canon beats.
  spoken: [
    ['nell', 'Before you answer, there\'s one thing I want you to hear from me.'],
    ['nell', 'Rusk finally asked me to marry him. He entered a pie in my name at the Weigh. Worst pie I ever tasted, and I said yes with my mouth full.'],
    ['nell', 'That was my choice. Whether you want to call me family, well, that\'s yours.'],
  ],

  // Her supper entry (the shape of _supper.js). No reveal words; the private evenings keep off Tom and the book.
  supper: {
    accept: [
      "Someone else seeing to supper? I'll be there at six, love.",
      "Go on, then. Six. I'll bring a loaf. Don't argue. Every table wants bread.",
    ],
    busy: [
      "Not tonight, love. Big bake for the morning and Wren's got the sniffles. Ask me again.",
      "Can't. I've a pie order for thirty and I've done nine. Another night, and I'll bring one.",
    ],
    arrive: ["Brought a loaf, love. Here, feel how warm it still is."],
    seated: ["Ooh. A chair I didn't have to dust. Sit down yourself, love, you're hovering in your own house."],
    alone: ["Just me? Good. I've had a whole queue all day. One's a treat."],
    taste: {
      love: ["Oh, that's lovely. Save me a little more of that, will you?"],
      like: ["That's good, love. I'd put it on my own counter."],
      neutral: ["Thank you, love. I was hungry enough to start on the loaf as I walked up the hill."],
      dislike: ["Well. You bothered. That's what counts. ...Pass the bread, love."],
    },
    private: [
      [['nell', "People are always asking me for bread, or pies, or my opinion of Tobin. It's nice to be asked over for a change."],
        ['narrator', 'She smooths the tablecloth with both hands, the way she would flour a board.'],
        ['nell', "It's nice. Sitting. I'd forgotten how. I'll be up at four, mind. Don't take it to heart when I yawn."],
        ['nell', "Ask me again sometime. I'll bring a pie."]],
      [['nell', "Wren was full of questions when she heard I was coming here. “Who's going? What are you wearing?”"],
        ['nell', "I said an apron. She said that's what I always wear. I said exactly."],
        ['narrator', 'She laughs, and then stops, and looks at the fire a while.'],
        ['nell', "It's good to sit at a table that isn't mine. Mine's always got work on it."],
        ['nell', "Here I can put my elbows down without landing in a batch of dough."]],
      [['nell', "I might even stay up past nine tonight. Don't tell Wren. She'll think I'm leading a double life."],
        ['narrator', 'She has kicked off her shoes and tucked her feet under her in the chair, like somebody half her age.'],
        ['nell', "You know what I like about this house? Nobody needs anything from me in it. I can sit, and be Nell, and that's enough."],
        ['nell', "Don't tell anyone I said that. I've a reputation. I'm very busy and very cross."],
        ['nell', "Stay by the fire with me a bit longer, love."]],
    ],
    stood: [
      "I waited at your gate with a loaf going cold under my arm. I ate the loaf. Don't do it again, love.",
      "You weren't in. I left the bread on your step. If a fox had it, that's on you.",
    ],
  },

  // Walking out (the shape of data/outings.js COMPANY_LINES).
  company: {
    yes: ["Perfect timing. Last batch is out and I'm ready for some air.", "Go on. My knees could use it, and so could I."],
    no: "Not today, love. Forty loaves, and they're all jealous.",
    done: "That was lovely. Now I'm going to sit down for a week.",
    home: "I'd best get back. The ovens don't forgive.",
    town: "There's the bakery chimney. I can smell my own bread from here. Smells good, doesn't it?",
    forest: "Mind, the berries round here are mine. I've had them for years.",
    deepwood: "Dark in here. Like a cupboard nobody's opened. I don't like it, love.",
    camp: "The charcoal burners used to trade me coals for bread. Fair trade, that.",
    ruin: "There's an oven in that wall. Look. Somebody baked here once. I'll say a word for them.",
    ford: "Oh, that's cold! I can't feel my toes.",
    hollow: "I think I'll leave a bit of bread here. My mother used to do that for people she'd lost.",
    hollowBram: "Bram Oakes bought a loaf every Hearth-day. The heel, always. ...Rest easy, love.",
    knoll: "You can see my chimney from here. It's crooked. Don't tell anyone.",
    fight: ["Oh! Oh, love. Well, that's that, then. Sit down a minute.", "You hit that like I hit a lump of dough. Good."],
  },

  romance: {
    more: [
      ['nell', '...Well. Well, now. Nobody\'s said a thing like that to me in seven years, and I\'ve forgotten what to do with my hands.'],
      ['nell', 'I\'d like that too. I hope you\'re fond of early mornings, love.'],
      ['nell', 'The town\'ll have opinions. Let it. It\'s had opinions about me for years, and been wrong about half of them.'],
    ],
    kin: [
      ['nell', 'Family. Yes. That\'s right, love. I\'d have said the same, if I\'d got in first.'],
      ['nell', 'Family gets the burnt ends, the first of the batch, and the truth when it needs it. You\'ll get all three.'],
    ],
    later: [
      ['nell', 'Take your time. I\'d sooner hear the answer when you\'re sure of it.'],
    ],
    change: {
      more: "You would? Well, come and sit by me, love. I think we've a fair bit to talk about.",
      kin: "Family it is, love. That means I get to put you to work in the bakery.",
    },
    places: [
      { map: 'town', near: 'bakery_front', lines: [
        ['narrator', 'Nell stops by the bakery door. Through the open window you can see the last batch cooling on racks.'],
        ['nell', 'At four in the morning, when I\'ve just lit the ovens, I\'ve got the whole place to myself.'],
        ['nell', 'Come by then sometime, will you? You needn\'t help. I\'d just like the company.'],
      ] },
      { map: 'town', near: 'store_front', lines: [
        ['narrator', 'Outside the general store, Nell stops, folds her arms and glares at a sack of flour in the window.'],
        ['nell', 'Pale. Look at it. Like it\'s never seen a field. Tobin!'],
        ['tobin', 'Afternoon, Nell. It\'s good flour.'],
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
      [['narrator', 'Nell unwraps the warm loaf she brought and sets it between you.'],
        ['nell', 'There\'s a little crack down the side. That\'s where you want to tear it.'],
        ['nell', 'Go on, try a piece while it\'s still warm.'],
        ['narrator', 'She tears the loaf and gives you the heel, the good end, without asking.'],
        ['nell', 'I keep wanting to get up and see to something. Hold my hand for a bit, love, so I don\'t.']],
      [['nell', 'I\'m going to fall asleep. I\'m telling you now so it\'s not a surprise. Nine o\'clock and I\'m done, love. Up at four.'],
        ['narrator', 'A little later she\'s asleep in the chair by the fire, one hand still round her cup.'],
        ['narrator', 'You ease the cup out of her hand. She opens one eye.'],
        ['nell', '...I wasn\'t asleep. I was proving.'],
        ['nell', 'Give me a hand up, love. Let\'s take a turn down the road before bed.']],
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
      ['nell', 'Oh, look at me. Crying already. Good thing you like your bread salty.'],
      ['nell', 'I\'ll bring the starter and the big bowl and my good knife. The rest of me you\'ve already got.'],
    ],
    kinVowed: [
      ['nell', 'Good. That\'s settled. You\'re family, and family eats first and helps with the washing-up.'],
      ['nell', 'Come by at four any morning. There\'ll always be a warm one with your name on it.'],
    ],
    wait: "That's all right, love. Come back to me when you're ready.",
    home: {
      breakfast: [
        "Up! Well, I'm up. I've been up since four. There's a warm loaf on the table, and I'm off to make sixty more.",
        "Save me the end of that loaf, love. You know I like the crust best.",
        "Bakery's calling. Kiss me, I'm floury. Kiss me anyway.",
        "You were snoring. Like Tom used to. ...No, it's a good thing, love. It's a good thing.",
      ],
      evening: [
        "Feet up, love. Come and sit with me. I've had enough talking for one day.",
        "Sold out by ten. Wren did a dance. I'm too tired to do one. I'll do it sitting down.",
        "I'll be asleep by nine. Talk to me till then, and then keep talking. I like the sound of it.",
        "Supper's on the side. Bread and cheese. It's good bread. I know the baker.",
      ],
    },
  },
};

// Odessa Finch on the romance road (hearts/index.js has the shape; story/love_interests.md "Odessa Finch"). Her
// 5-heart event is her turn. The fork: if you say something more there, flag.fork_odessa is set and Hale writes his
// last poem (talk/hale.js); otherwise "Hale's Poems" runs as written. Placeholders for Drew. Text only.
// Lessons are out of doors by the old stage in the plaza (tf_stage); the schoolroom has three walls and no roof.
export default {
  id: 'odessa',
  events: [
    // 3: she catches you listening at the schoolroom window and makes you sit the lesson.
    { id: 'odessa_heart3', hearts: 3,
      lines: [
        ['narrator', 'You stop at the open window of the old schoolroom. Three walls still stand, and without a roof, the whole lesson is taking place in the sun.'],
        ['odessa', '...and the Ember Knight left the watch-fire burning so the others could find their way home. Hello, {name}. I can hear you breathing out there.'],
        ['odessa', 'Class, we have a latecomer. Make room on the bench. No, Kit, not under the bench. On it.'],
        ['narrator', 'You squeeze in between Tilly Whitlock and a boy chewing his slate pencil. The bench is so low your knees are up by your ears.'],
        ['tilly', 'Are you being assessed?'],
        ['odessa', 'I\'m the one assessing everyone in this class, Tilly. And I mean everyone. {name}, can you answer the question on the board? What\'s a hearth for?'],
        { choice: [
          { label: 'Keeping warm.', then: [
            ['odessa', 'Correct, and incomplete. Kit?'],
            ['kit', 'Toast.'],
            ['odessa', 'You\'re both right so far. What else can you think of?'],
          ] },
          { label: 'Somewhere to come back to.', then: [
            ['narrator', 'The chalk stops.'],
            ['odessa', '...That one isn\'t in the Catechism. Don\'t tell the Catechism. Full marks.'],
          ] },
          { label: 'I don\'t know, Miss.', then: [
            ['odessa', 'An honest answer. Better than half the Bureau manages. Half marks, and you may stay behind and find out.'],
          ] },
        ] },
        ['odessa', 'A hearth gives us somewhere warm to gather. And who you sit beside matters just as much as the fire. Make room for each other, please.'],
        ['narrator', 'At the bell, which is Odessa saying “bell”, the children scatter. She sits down on the bench beside you, which puts her knees by her ears too.'],
        ['odessa', 'You can come again. You\'ll have to do the homework. Everybody does the homework.'],
        ['odessa', 'I\'ll mark yours in green. Red\'s for the Bureau.'],
      ],
      reward: { power: 15 },
    },
    // 5, the turn: she shows you the poems, and says she has known whose they are since the first.
    { id: 'odessa_heart5', hearts: 5, turn: true,
      lines: [
        ['narrator', 'Evening. Odessa is on the fountain steps with a bundle of papers on her knee, tied with a ribbon in a very correct bow. There is a red pencil behind each ear.'],
        ['odessa', 'Sit down a moment. I want to show you something, and you\'re the only grown-up in town who\'s sat through one of my lessons.'],
        ['narrator', 'She unties the bow. Poems. Dozens of them, every one folded square three times, and every one marked in red.'],
        ['odessa', '“Your eyes are like the moon, which is a tune.” “Your eyes are like a starry sky, which is very high.” He has a great many thoughts about my eyes. None of them are about the colour.'],
        ['odessa', 'I knew who sent the first one. It came folded in three, just like a dispatch from the gate. And I\'d know Sergeant Hale\'s handwriting anywhere.'],
        { choice: [
          { label: 'Does he know you know?', then: [
            ['odessa', 'I think he suspects. Pell takes them back with my corrections, and in the next one he\'s fixed every mistake.'],
          ] },
          { label: 'Why haven\'t you said anything?', then: [
            ['odessa', 'Because once I say his name out loud, he\'ll want to know how I feel about him. I\'m much better at asking questions than answering them.'],
          ] },
        ] },
        ['odessa', 'Brannock\'s a good man. Kind to the children. Absolutely hopeless at rhymes.'],
        ['odessa', 'I\'ve kept every poem he\'s sent, and I still haven\'t worked out what to say to him.'],
        ['narrator', 'She ties the bow again, slowly, and doesn\'t look up from it.'],
        ['odessa', 'And then there\'s you. I keep looking up at that window, hoping I\'ll see you there again.'],
        ['odessa', 'I could spend another term wondering how you feel, or I could ask. What am I to you, {name}?'],
      ],
      reward: { power: 20 },
    },
    // 7: the inspector comes; she teaches the old stories to his face.
    { id: 'odessa_heart7', hearts: 7,
      lines: [
        ['narrator', 'The Gale-day wagon has brought a Bureau inspector. He sits at the end of the bench, licking his pencil before every word. Even Kit sits up straight.'],
        ['odessa', '{name}. Good. Sit at the back. If I\'m taken away, look after the chalk.'],
        ['narrator', 'The children recite the Catechism. “Rank is the measure of an Ascendant. The crystal does not lie.” Not one of them misses a word.'],
        ['narrator', 'The inspector writes “Catechism: satisfactory”, closes his ledger and stands up.'],
        ['odessa', 'Thank you, class. That was the Catechism. Now we\'ll do what we always do after it. Tilly, the old story, please. From the beginning.'],
        ['narrator', 'The inspector sits back down.'],
        ['tilly', '“Before the crystals, the town was a fire in a hollow, and anybody cold could come and sit by it, and nobody asked them what they were worth.”'],
        ['odessa', 'Thank you, Tilly. Kit, what did they ask instead?'],
        ['kit', 'Their name. And if they\'d had their tea.'],
        { choice: [
          { label: 'Stand up beside her.', then: [
            ['narrator', 'You stand beside Odessa. The inspector looks from one of you to the other, makes a note and underlines it.'],
          ] },
          { label: 'Stay where she put you.', then: [
            ['narrator', 'You stay in your seat. Odessa glances back at you once before she turns to the inspector.'],
          ] },
        ] },
        ['odessa', 'The story\'s older than the Catechism, sir. I teach them both. You can put that in your report.'],
        ['narrator', 'The inspector reaches for his pencil. Kit offers it back, looking very innocent.'],
        ['narrator', 'He leaves on the wagon without a word. On the bench where he sat is a page torn from his ledger. It says: “My gran told it with a dog in.”'],
        ['odessa', '...A dog. Of course there was a dog. There\'s always a dog in the good versions.'],
        ['odessa', "My hands haven't stopped shaking. Quick, take this chalk before I drop it."],
        ['player', 'You were magnificent.'],
        ['odessa', "Thank you. You can tell the children that part."],
      ],
      reward: { power: 25 },
    },
    // 10: a register with just one name.
    { id: 'odessa_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'It\'s Hearth-day. School\'s out, but Odessa has a book on her knee and a green pencil in hand.'],
        ['odessa', 'It\'s time for your marks, {name}. Come sit with me.'],
        ['narrator', 'She turns the book round. It\'s a register she\'s made herself. Your name is the only one in it.'],
        ['odessa', 'Attendance, excellent. You even turned up on inspection day. I was so glad to see you I nearly forgot the Catechism.'],
        ['odessa', 'Conduct... well, I did catch you listening at the window.'],
        ['odessa', 'I had a whole speech prepared about how you\'re top of the class. Much easier to say that than what I really mean.'],
        ['narrator', 'She closes the book and takes your hand.'],
        ['odessa', 'I love you, {name}. Will you be my Hearthbond?'],
      ],
      reward: { power: 30 },
    },
    { id: 'odessa_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'It\'s Hearth-day. School\'s out, but Odessa has the register on her knee, open to a list of the children\'s names.'],
        ['odessa', 'I\'m getting a head start on the end-of-term marks. Sit down a moment. There\'s an entry here for you.'],
        ['narrator', 'At the bottom, under all the children, is your name. In the column beside it, where the family goes, she has written her own.'],
        ['odessa', 'Every child in this book has somebody in the next column. Somebody the note goes home to. Somebody who comes when they fall over.'],
        ['odessa', 'When I think of who I\'d want there if I ever needed help, I think of you. I\'d like you to know I\'d come for you too.'],
        ['odessa', 'I\'ve pencilled my name in. I wanted to ask you before I used ink.'],
        ['narrator', 'She closes the register, keeping one finger in the page.'],
        ['odessa', 'May I put that in ink, {name}? I\'d like us to be family.'],
      ],
      reward: { power: 30 },
    },
  ],

  // Her supper entry (the shape of _supper.js). No reveal words: suppers are not gated.
  supper: {
    accept: [
      "Supper? At yours? Yes. I'll bring nothing but my appetite and a very short list of questions.",
      "Yes, please. Six o'clock? I'll try to get the chalk off my sleeves by then.",
    ],
    busy: [
      "Not tonight, I'm sorry. Thirty slates, one lamp and a nine-year-old's essay on why teachers should be assessed. Ask me again?",
      "I can't tonight. Parents' evening. The parents are mostly Abe, standing in the doorway, worrying. Another night, please.",
    ],
    arrive: ["I brought a book in case I had to wait. I'm almost sorry to put it down."],
    seated: ["I've taken the chair by the window. Teachers always sit where they can see everyone. I'm trying to stop."],
    alone: ["A table for two. What a relief after a day with thirty children."],
    taste: {
      love: ["Oh, that's good. Full marks. Even the children don't get those very often."],
      like: ["This is lovely. I could happily have it again tomorrow."],
      neutral: ["Thank you. I usually have a book propped up beside me at supper. Company makes a nice change."],
      dislike: ["A bit much for me. Mind you, I spend all day telling the children to try things. I'd better take my own advice."],
    },
    private: [
      [['odessa', "Most invitations I get involve looking after somebody's children. It's nice to be asked over just for myself."],
        ['narrator', 'She looks round the room as if she is going to set a test on it later.'],
        ['odessa', "You keep it tidy. Mostly. There's a cobweb over the door that I'm choosing not to see."],
        ['odessa', "Ask me again and I'll bring a pudding. A small one, in case it turns out like the last one."]],
      [['odessa', "Can I tell you a secret? I read the ending of every book first. Every one. Mira thinks it's a moral failing."],
        ['odessa', "I like to know it'll be all right. Then I can enjoy the middle."],
        ['narrator', 'She turns her cup round on the table, a slow quarter turn at a time.'],
        ['odessa', "The children do it too. Before I start a story they always ask if the dog gets home safe."],
        ['odessa', "Sometimes I let them peek at the last page. Please don't tell Mira."]],
      [['odessa', "I haven't looked at the clock once this evening. You wouldn't believe how often I do that at school."],
        ['narrator', 'The fire settles. She has kicked her shoes off under the table, and pretends she hasn\'t.'],
        ['odessa', "When I was small I wanted a house with a lamp in the window that was lit for me. Just for me. Not for a lesson."],
        ['odessa', "Yours is lit. I saw it from the plaza. I stood there longer than I needed to."],
        ['odessa', "Don't say anything clever. I'll only correct it."]],
    ],
    stood: [
      "I waited at your gate till the lamps were lit. I marked you absent. I've never marked a grown-up absent before. It didn't feel as good as I expected.",
      "You weren't home. That's all right. I read my book on your step. I read the ending first. It was fine. Better than the evening.",
    ],
  },

  // Walking out (the shape of data/outings.js COMPANY_LINES).
  company: {
    yes: ["A walk! Yes. I'll leave a note on the board for the children to behave themselves.", "Yes, please. I'd like a few hours away from the Catechism."],
    no: "Sorry, I can't today. You should see the pile of slates I've got to mark.",
    done: "Thank you for the walk. It was lovely having someone my own age to talk to.",
    home: "I'd better get back. Somebody's bound to have eaten their chalk.",
    town: "Back among the rooftops. Half the children live under those. I could name them all by chimney.",
    forest: "The old stories all start in a wood. I'm going to pay very close attention.",
    deepwood: "These trees are older than the Catechism. I find that enormously comforting.",
    camp: "A fire, a circle and logs to sit on. That's all a school is, really. Don't tell the Bureau.",
    ruin: "Somebody lived here, and somebody taught their children to read by that window. I'm sure of it.",
    ford: "Stepping stones! Give me a hand across, will you? My shoes are slippery.",
    hollow: "It's quiet here. Like the room just after the bell.",
    hollowBram: "I tell the children the house on the edge of town was looked after by a very good man. Now I know what became of him. I'll tell them that too, gently.",
    knoll: "Oh, you can see the whole town from up here. It looks like a lesson I'd like to teach.",
    fight: ["Goodness! Let's leave that bit out when we tell the children about our walk.", "Give me a moment, will you? My heart's still racing."],
  },

  romance: {
    more: [
      ['odessa', 'Oh. ...Oh, good. I\'d marked that answer right before you\'d finished saying it. Don\'t tell anyone. It\'s very unprofessional.'],
      ['odessa', 'I\'ll have to tell Brannock. Kindly, and in person, and not in verse.'],
      ['odessa', 'He deserves to hear it from me, before he hears it from anyone else.'],
    ],
    kin: [
      ['odessa', 'Family. I\'d like that, {name}.'],
      ['odessa', 'And family tells the truth. So when the next poem comes, you can tell me whether the second line scans. And whether I ought to say his name out loud.'],
    ],
    later: [
      ['odessa', 'Nobody\'s ever failed my class for thinking. I\'ll leave the question on the board.'],
    ],
    change: {
      more: "I'd like that very much. I'll have a word with Brannock, too. I don't want him to hear about us through the children.",
      kin: "Family it is. You do realise this means coming to all the school plays?",
    },
    places: [
      { map: 'town', near: 'library_front', lines: [
        ['narrator', 'Outside the Library, Odessa balances four books under one arm and reads a fifth as she walks.'],
        ['odessa', 'I\'ve read the ending already. Don\'t look at me like that. I like to know where I\'m going before I go.'],
        ['odessa', 'It ends well. That\'s all I\'m going to tell you. Here, take the first volume and we can argue about it over supper.'],
      ] },
      { map: 'town', near: 'tf_stage', lines: [
        ['narrator', 'By the old stage, a group of children spots Odessa. Soon you\'ve got most of the school trailing after you.'],
        ['odessa', 'I said “a walk”, and they heard “a walk with the whole school”. I\'m not sorry. Count them for me. I get a different number every time.'],
        ['tilly', 'Twenty-nine. Kit went to find a frog.'],
        ['odessa', 'Kit! Bring the frog over here so I can count you both. {name}, take my hand before I lose you too.'],
      ] },
      { map: 'town', near: 'pond', lines: [
        ['narrator', 'The pond. Odessa crouches at the edge in her good skirt and looks at the frogs as if she is taking a register.'],
        ['odessa', 'Tilly asked me once what rank a frog would get. I told her the Bureau had yet to assess one.'],
        ['odessa', 'Look at him sitting on that lily pad. You could give him an F and he\'d still be delighted with himself. F for frog, obviously.'],
      ] },
    ],
    supper: [
      [['narrator', 'Odessa glances at the pile of slates she left on the dresser, then gets up and turns them all face down.'],
        ['odessa', 'There. Now I can\'t see how much marking I have left to do.'],
        ['odessa', 'And while I\'m rearranging things...'],
        ['narrator', 'She moves her fork to sit beside yours. Then her cup. Then, after some thought, her chair.'],
        ['odessa', 'That\'s better. Why sit all the way over there when there\'s room beside you?']],
      [['odessa', 'Can we have one evening without talking about school? Ask me anything else at all.'],
        ['narrator', 'You ask what she wanted to be, before she was a teacher.'],
        ['odessa', 'A teacher. Oh dear, that didn\'t last long. I used to sit my dolls in a row and make them practise their letters.'],
        ['odessa', 'You know, I did manage to get through the whole evening without marking a single slate. Well, almost.'],
        ['narrator', 'She slides a little slate across the table. “Best supper.” Underlined twice.'],
        ['odessa', 'You\'re welcome to appeal the result, of course.']],
    ],
    festival: {
      yes: "{fest}? With you? Yes. I'll have the children make us a banner. A small one. One that says nothing at all, so they can't tease.",
      no: "I'm sorry, I've promised to look after the little ones. I can't find anyone to take over this late.",
      day: [
        ['odessa', 'Happy {fest}. I\'ve given the children the day off, and they\'ve given me one too. They took a vote.'],
        ['narrator', 'She takes your arm and nods to everyone you pass, as if she is taking the register of the whole town.'],
        ['odessa', 'I\'m taking attendance again, aren\'t I? Old habits.'],
        ['odessa', 'Kit\'s missing. ...There he is. I\'m off duty, {name}. Make me look the other way.'],
      ],
    },
    keepsake: {
      name: "Odessa's Gold Star", spot: 'mantel',
      lines: [
        ['narrator', 'Odessa presses something into your hand: a star cut from tin and painted gold, worn silver at the points.'],
        ['odessa', 'The class gives it once a term, to whoever was kindest. They vote. I\'m not allowed a vote. This term they voted for you.'],
        ['odessa', 'You weren\'t eligible. You\'re not in the class. I let it stand. Don\'t tell the Bureau.'],
        ['odessa', 'Put it somewhere high, where Kit can\'t reach it. That\'s the only rule.'],
      ],
      look: [
        "Odessa's gold star, worn silver at the points. Awarded, by a vote of thirty, for kindness.",
        "The tin star catches the firelight. Somebody has scratched “KIT WAS HERE” on the back, very small.",
      ],
    },
    vowed: [
      ['odessa', 'Yes? Oh, give me a minute. I\'d like to write that down, and I can\'t see the page for tears.'],
      ['odessa', 'I\'ll tell the children on Moon-day. They\'ll want to know everything. I\'ll tell them it ends well. For once I can promise it.'],
    ],
    kinVowed: [
      ['odessa', 'There. Your name beside mine in the register. We\'re family now.'],
      ['odessa', 'Come to the end-of-term play. Sit at the front. Clap at the wrong moment. That\'s what family\'s for.'],
    ],
    wait: "Not yet? That's all right. I'll leave the page open, and I won't turn it till you're ready.",
    home: {
      breakfast: [
        "Morning. I've marked the slates at your table. There's chalk in the butter. That's my fault. I'm not sorry.",
        "I'm off. Thirty children, one Catechism. If the inspector comes, tell him I'm teaching the old stories. He knows.",
        "You've jam on your chin. I'd mark you down for it, but I've decided you're exempt from marks. Permanently.",
        "Eat something. You can't fight monsters on toast crumbs. I've told the children that. They think it's a metaphor.",
      ],
      evening: [
        "You're home! Sit. I've a story the children told me today, and it's mostly wrong, and you'll love it.",
        "I've finished my book. You can borrow it, on one condition. Come and tell me what you think of the ending.",
        "The house is warm. I don't know how you do it. Don't tell me. I'd only try to teach it.",
        "I'm done marking for the night. Come sit by me. There's room for two.",
      ],
    },
  },
};

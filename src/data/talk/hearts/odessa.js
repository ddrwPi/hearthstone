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
        ['narrator', 'Mid-morning. The old schoolroom has three walls, no roof and a window frame with no window in it. The lesson is going on in the sun on the far side, and you have stopped at the empty frame to listen. You have been stopped there for some time.'],
        ['odessa', '...and so the Ember Knight walked into the wood and left the watch-fire burning, so whoever came after would know where to— {name}. Hello. There\'s no glass in that window. I can hear you breathing.'],
        ['odessa', 'Class, we have a latecomer. Make room on the bench. No, Kit, not under the bench. On it.'],
        ['narrator', 'You are sat between Tilly Whitlock and a boy who is eating his slate pencil. The bench is very low. Your knees are somewhere near your ears.'],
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
          { label: '"I don\'t know, Miss."', then: [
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
        ['odessa', 'I\'ve known whose they are since the first. It came folded like a gate dispatch, three times, square. And he crosses his t\'s like a man lowering a bar.'],
        { choice: [
          { label: 'Does he know you know?', then: [
            ['odessa', 'He knows I correct the poems. Pell takes them back, and in the next one he\'s fixed every mistake. He\'s learning, even if it does take him a while.'],
          ] },
          { label: 'Why haven\'t you said anything?', then: [
            ['odessa', 'Because once I say his name out loud it stops being a game and becomes a question, and then I have to answer it. I\'m a teacher. I\'m much better at asking.'],
          ] },
        ] },
        ['odessa', 'He\'s a good man, Brannock Hale. Kind to the children. Terrible at moons.'],
        ['odessa', 'I\'ve kept every one. I don\'t know yet what that means. I know what it would mean if a pupil did it.'],
        ['narrator', 'She ties the bow again, slowly, and doesn\'t look up from it.'],
        ['odessa', 'So that\'s one question I\'ve been putting off. And then you started turning up at my window, and now there are two.'],
        ['odessa', 'I\'d like to get one of them right. What am I to you, {name}? Take your time. There\'s no bell.'],
      ],
      reward: { power: 20 },
    },
    // 7: the inspector comes; she teaches the old stories to his face.
    { id: 'odessa_heart7', hearts: 7,
      lines: [
        ['narrator', 'Gale-day. The wagon has brought an inspector: a man in a grey Bureau coat, on the end of the lesson bench with a ledger on his knee and a pencil he licks before every word. The children sit so straight they creak.'],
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
            ['narrator', 'You stand. It isn\'t much. The inspector looks at the two of you for a long moment, writes something, and underlines it.'],
          ] },
          { label: 'Stay where she put you.', then: [
            ['narrator', 'You stay sitting, as she asked. She glances at you once, the way you would check a lamp is still lit, and goes on.'],
          ] },
        ] },
        ['odessa', 'That isn\'t in the Catechism, sir. It\'s older. I teach both. I\'ll put it in the report myself, if you like. I have very good handwriting.'],
        ['narrator', 'The inspector reaches for his pencil and finds it gone. Kit is holding it, very innocently, to be returned later with a story about how it was rescued.'],
        ['narrator', 'He leaves on the wagon without a word. On the bench where he sat is a page torn from his ledger. It says: “My gran told it with a dog in.”'],
        ['odessa', '...A dog. Of course there was a dog. There\'s always a dog in the good versions.'],
        ['odessa', 'My hands haven\'t stopped shaking since the Catechism. Don\'t tell the children. Tell me I was magnificent, and then hold this chalk, because I\'m about to drop it.'],
      ],
      reward: { power: 25 },
    },
    // 10: the vow. "I've marked you. Top of the class. There is only you in the class."
    { id: 'odessa_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'Hearth-day. No lessons. Odessa has the school register open on her knee anyway, ruled in her own hand, a column for every child.'],
        ['odessa', 'I\'m handing out marks a little early this term. Sit down, you\'re in the register too.'],
        ['narrator', 'She turns the book round. At the bottom, under all the children, in green: your name. Every column ticked.'],
        ['odessa', 'Attendance: came to my window, and never once stopped coming. Conduct: questionable. You let Kit keep your gloves.'],
        ['odessa', 'Homework: I set you a great many questions, and you answered every one of them by turning up.'],
        ['odessa', 'I\'ve never given anyone full marks. The Catechism says nobody\'s perfect, and for once I agree. But I can give you something better.'],
        ['narrator', 'She closes the register, keeping one finger in the page.'],
        ['odessa', 'I\'ve marked you, {name}. Top of the class. There is only you in the class.'],
      ],
      reward: { power: 30 },
    },
    { id: 'odessa_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'Hearth-day. No lessons. Odessa has the school register open on her knee anyway, ruled in her own hand, a column for every child.'],
        ['odessa', 'I\'m getting a head start on the end-of-term marks. Sit down a moment. There\'s an entry here for you.'],
        ['narrator', 'At the bottom, under all the children, is your name. In the column beside it, where the family goes, she has written her own.'],
        ['odessa', 'Every child in this book has somebody in the next column. Somebody the note goes home to. Somebody who comes when they fall over.'],
        ['odessa', 'You\'ve been coming when I fall over for a long while now. My own column has been blank a long time. ...So I\'ve filled it in.'],
        ['odessa', 'It\'s in ink. I don\'t do ink for just anyone. Ink is for family.'],
        ['narrator', 'She closes the register, keeping one finger in the page.'],
        ['odessa', 'You\'ll be sent home with notes. You\'ll come to every play, and clap at the wrong moment. Say yes, {name}, and I\'ll never rub you out.'],
      ],
      reward: { power: 30 },
    },
  ],

  // Her supper entry (the shape of _supper.js). No reveal words: suppers are not gated.
  supper: {
    accept: [
      "Supper? At yours? Yes. I'll bring nothing but my appetite and a very short list of questions.",
      "I accept. I'd like that minuted. Six o'clock. I'll be the one with chalk on her sleeve.",
    ],
    busy: [
      "Not tonight, I'm sorry. Thirty slates, one lamp and a nine-year-old's essay on why teachers should be assessed. Ask me again?",
      "I can't tonight. Parents' evening. The parents are mostly Abe, standing in the doorway, worrying. Another night, please.",
    ],
    arrive: ["I'm on time. I'm always on time. It's a curse. The children have never once caught me out."],
    seated: ["I've taken the chair by the window. Teachers always sit where they can see everyone. I'm trying to stop."],
    alone: ["Oh, it's just me. Good. I spend all day with thirty people. One is a holiday."],
    taste: {
      love: ["Oh. Oh, that's very good. Full marks. I'm not supposed to give full marks. I've given full marks."],
      like: ["This is lovely. Neat work. I can tell you followed the instructions and then ignored them, which is the right order."],
      neutral: ["Thank you. It's warm and I didn't make it, which is everything I ask of supper."],
      dislike: ["It's... ambitious. I admire ambition. I'm going to finish it, because I tell the children to, and I can't be a hypocrite in a stranger's kitchen."],
    },
    private: [
      [['odessa', "Do you know, nobody's asked me to supper since I came here? They ask me to mind their children. It's not the same, though the children are better company than some suppers."],
        ['narrator', 'She looks round the room as if she is going to set a test on it later.'],
        ['odessa', "You keep it tidy. Mostly. There's a cobweb over the door that I'm choosing not to see."],
        ['odessa', "Thank you, {name}. I mean it. Ask me again and I'll bring a pudding. A small one. I can't cook either."]],
      [['odessa', "Can I tell you a secret? I read the ending of every book first. Every one. Mira thinks it's a moral failing."],
        ['odessa', "I like to know it'll be all right. Then I can enjoy the middle."],
        ['narrator', 'She turns her cup round on the table, a slow quarter turn at a time.'],
        ['odessa', "Real life doesn't let you read ahead. I've checked. That's why I teach, I think. Somebody should tell the children it ends well, even if nobody's told me."],
        ['odessa', "...This is a nice middle, though. I'll say that."]],
      [['odessa', "I haven't looked at the clock once this evening. Do you know what that is, for a teacher? It's a miracle. It's a scandal."],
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
    yes: ["A walk! Yes. I'll leave a note on the board: “Out. Back. Behave.”", "Yes, please. I've been indoors with the Catechism all week. I need some sky."],
    no: "Sorry, I can't today. You should see the pile of slates I've got to mark.",
    done: "Thank you. That was a lovely lesson, and I didn't have to teach it.",
    home: "I'd better get back. Somebody's bound to have eaten their chalk.",
    town: "Back among the rooftops. Half the children live under those. I could name them all by chimney.",
    forest: "The old stories all start in a wood. I'm going to pay very close attention.",
    deepwood: "These trees are older than the Catechism. I find that enormously comforting.",
    camp: "A fire, a circle and logs to sit on. That's all a school is, really. Don't tell the Bureau.",
    ruin: "Somebody lived here, and somebody taught their children to read by that window. I'm sure of it.",
    ford: "Stepping stones! Hold my hand. Not for balance. For the story.",
    hollow: "It's quiet here. Like the room just after the bell.",
    hollowBram: "I tell the children the house on the edge of town was looked after by a very good man. Now I know what became of him. I'll tell them that too, gently.",
    knoll: "Oh, you can see the whole town from up here. It looks like a lesson I'd like to teach.",
    fight: ["Goodness! That was very... decisive. I'm not putting that in a lesson.", "Are you all right? You're all right. Good. My heart isn't, but it'll catch up."],
  },

  romance: {
    more: [
      ['odessa', 'Oh. ...Oh, good. I\'d marked that answer right before you\'d finished saying it. Don\'t tell anyone. It\'s very unprofessional.'],
      ['odessa', 'I\'ll have to tell Brannock. Kindly, and in person, and not in verse.'],
      ['odessa', 'He\'ll take it standing up. He takes everything standing up. And then he\'ll go home and write about it, and I\'ll have to read it.'],
    ],
    kin: [
      ['odessa', 'Family. Good. That\'s the right answer to a question I asked badly.'],
      ['odessa', 'And family tells the truth. So when the next poem comes, you can tell me whether the second line scans. And whether I ought to say his name out loud.'],
    ],
    later: [
      ['odessa', 'Nobody\'s ever failed my class for thinking. I\'ll leave the question on the board.'],
    ],
    change: {
      more: "I've rubbed out the answer you gave me and written in the new one. In ink, this time. Don't make me rub out ink.",
      kin: "You've changed your answer. That's allowed. I've changed mine on a slate a hundred times. You stay in the family column.",
    },
    places: [
      { map: 'town', near: 'library_front', lines: [
        ['narrator', 'Moon-day. Odessa stands outside the Library with four books under one arm and a fifth open in her hand, reading as she walks.'],
        ['odessa', 'I\'ve read the ending already. Don\'t look at me like that. I like to know where I\'m going before I go.'],
        ['odessa', 'It ends well. I wanted to know that. I don\'t usually get to. Walk me back and I\'ll tell you the middle, and you can tell me if I\'ve got it wrong.'],
      ] },
      { map: 'town', near: 'tf_stage', lines: [
        ['narrator', 'The old stage. Thirty children arrive behind Odessa in a line that is mostly a cloud.'],
        ['odessa', 'I said “a walk”, and they heard “a walk with the whole school”. I\'m not sorry. Count them for me. I get a different number every time.'],
        ['tilly', 'Twenty-nine. Kit went to find a frog.'],
        ['odessa', 'Twenty-nine and a frog. That\'s a good day. Hold my hand, {name}. I need the other one for pointing.'],
      ] },
      { map: 'town', near: 'pond', lines: [
        ['narrator', 'The pond. Odessa crouches at the edge in her good skirt and looks at the frogs as if she is taking a register.'],
        ['odessa', 'Tilly worries about ranks. She should be worrying about frogs. Frogs are much more interesting, and nobody has ever assessed one.'],
        ['odessa', 'That one\'s an F. Look at him. Absolutely delighted with himself. ...I like him. He reminds me of somebody.'],
      ] },
    ],
    supper: [
      [['narrator', 'Odessa arrives with a pile of slates under her arm and sets them on the dresser, face down, with great ceremony.'],
        ['odessa', 'I\'m not marking tonight. I\'ve brought them so they know I\'m not marking them. It\'s important they know.'],
        ['odessa', 'You\'ve laid the table like a lesson. Everything in rows. I approve. I\'m also going to ruin it.'],
        ['narrator', 'She moves her fork to sit beside yours. Then her cup. Then, after some thought, her chair.'],
        ['odessa', 'There. Closer. That was the lesson. Class dismissed.']],
      [['odessa', 'Ask me something. Not about the children. I\'m told I\'m more than the children.'],
        ['narrator', 'You ask what she wanted to be, before she was a teacher.'],
        ['odessa', 'A teacher. I know. Dreadful. I sat my dolls in a row and told them the Catechism was wrong. One of them agreed with me. I\'ve never forgotten her.'],
        ['odessa', 'And now I\'m at a table in a house somebody brought back from nothing, eating something you cooked, and there isn\'t a slate in the room.'],
        ['narrator', 'There is one slate. She has written on it, very small, and turned it so you can read it: Best supper. Underlined twice.'],
        ['odessa', 'Don\'t look at it. Assessment is private. ...Oh, fine. Look at it.']],
    ],
    festival: {
      yes: "{fest}? With you? Yes. I'll have the children make us a banner. A small one. One that says nothing at all, so they can't tease.",
      no: "I'm sorry, I've promised to look after the little ones at the {fest}. I'd much rather spend it with you.",
      day: [
        ['odessa', 'Happy {fest}. I\'ve given the children the day off, and they\'ve given me one too. They took a vote.'],
        ['narrator', 'She takes your arm and nods to everyone you pass, as if she is taking the register of the whole town.'],
        ['odessa', 'Present. Present. Present. ...And you. Very present.'],
        ['odessa', 'Stay close. Kit\'s here somewhere, and I\'d like to keep my purse.'],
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
      ['odessa', 'Yes. You said yes. I\'m writing it down. I\'m writing it in ink, in the register, in front of nobody, and I\'m crying on it, which is very bad for the ink.'],
      ['odessa', 'I\'ll tell the children on Moon-day. They\'ll want to know everything. I\'ll tell them it ends well. For once I can promise it.'],
    ],
    kinVowed: [
      ['odessa', 'There. In ink. You\'re family now, and family can\'t be marked absent. I\'ve checked the rules. I wrote them.'],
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
        "I read the end of my book again. It still ends well. I wanted to tell somebody. You're somebody.",
        "The house is warm. I don't know how you do it. Don't tell me. I'd only try to teach it.",
        "Shoes off, feet up. I've done the marking. Tonight I'm just a woman on a settle, and you're just the person next to her.",
      ],
    },
  },
};

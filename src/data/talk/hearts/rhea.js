// Rhea Voss on the romance road (hearts/index.js has the shape; story/love_interests.md, her section).
// Rift-hunter from Gullhaven. Short sentences, counts everything, wry and tired; says "fine" when she means yes.
// She is forgetting, and has noticed: shown here, never named (that word is Chapter 6's). Her brother's name is
// Chapter 5's to tell. Placeholders for Drew. Her walking-out lines are in data/outings.js COMPANY_LINES.
export default {
  id: 'rhea',
  events: [
    // 3: she splits a bounty and insists you count your share.
    { id: 'rhea_heart3', hearts: 3,
      lines: [
        ['narrator', 'Late afternoon, the inn step. Rhea has a bounty purse open on her knee and the coins laid out on the step in two rows, like soldiers.'],
        ['rhea', 'The Bureau finally paid up for the beasts at the Deepwood rift. They won\'t pay for closing it, but they do pay for the kills.'],
        ['rhea', 'Eighty-one gold between us. Forty-one for you, forty for me. You get the odd coin.'],
        ['narrator', 'She tips your row into your hands. You put it in your pocket.'],
        ['rhea', '...You didn\'t count it.'],
        { choice: [
          { label: 'I trust you.', then: [
            ['rhea', 'Don\'t. Not with money. Not with anything you can count. Count it.'],
            ['narrator', 'You count out forty-one gold. She watches every coin go past.'],
          ] },
          { label: 'Count it out loud.', then: [
            ['narrator', 'You count out forty-one gold. She mouths the numbers along with you, and her shoulders come down an inch.'],
          ] },
        ] },
        ['rhea', 'Good. Matches the book.'],
        ['rhea', 'I send my pay south to my family. Haven\'t heard from them in three years. I don\'t even know if anyone\'s there to count it.'],
        ['rhea', 'So I count every coin twice before it leaves. It\'s good to have a second pair of eyes for once.'],
        ['rhea', 'Next time I get the odd coin. Fair\'s fair.'],
      ],
      reward: { gold: 41, power: 15 },
    },
    // 5: the account book. She asks you to write one line in it in your own hand, so she will know it is true.
    { id: 'rhea_heart5', hearts: 5,
      lines: [
        ['narrator', 'Evening, at the inn. Rhea has her account book open, a pen beside it, and she has been looking at the same page since you came in.'],
        ['rhea', 'Sit. Don\'t read it upside down. Everybody tries to read it upside down.'],
        ['rhea', 'I keep the sums on the left and the facts on the right. Things I want to remember.'],
        ['rhea', 'Last winter I found a line on the facts side, in my hand. “The blue door sticks in wet weather.” I don\'t know what blue door. I don\'t remember writing it.'],
        ['rhea', 'I recognise the ink and the handwriting. But when I read it back, it was like reading a stranger\'s diary.'],
        ['rhea', 'Would you write a line in here for me? If I read it one day and don\'t remember it, I\'ll still recognise your handwriting. I\'ll know I didn\'t make it up.'],
        ['narrator', 'She turns the book round and holds out the pen.'],
        { choice: [
          { label: 'Write: “{name} was here.”', then: [
            ['rhea', '...That\'s it? That\'s the line?'],
            ['rhea', 'It\'s a good line. If I come across it in a year, I\'ll know I had company.'],
          ] },
          { label: 'Write: “Rhea Voss keeps up.”', then: [
            ['rhea', 'That\'s not a fact. That\'s an opinion.'],
            ['rhea', '...It\'s staying. It\'s your ink. You can\'t cross out somebody else\'s ink. It\'s rude.'],
          ] },
          { label: 'Write: “Rhea does not like eels.”', then: [
            ['rhea', 'That\'s already in there.'],
            ['rhea', '...Now it\'s in twice, and one of them isn\'t mine. Good. That\'s a witness.'],
          ] },
        ] },
        ['narrator', 'She blots it, very carefully, and looks at it a long while without saying anything.'],
        ['rhea', 'Keep this between us. Especially round Lio. She\'ll be halfway through brewing me a tea before I can stop her.'],
        ['rhea', '...Thank you. I\'d write that down too. I don\'t think I need to.'],
      ],
      reward: { power: 20 },
    },
    // 7, before Chapter 5: she asks you to hold her pay for a week, because she cannot remember who it is for.
    { id: 'rhea_heart7', hearts: 7, when: { 'story.chapter': '<5' },
      lines: [
        ['narrator', 'Sun-day, early. Rhea is at your gate before you\'re up, with a sealed purse in both hands. She has not been to Jory\'s cart.'],
        ['rhea', 'Will you keep this for me for a week? Please leave the seal on.'],
        ['player', 'What\'s wrong?'],
        ['rhea', 'Nothing\'s wrong. I sat down last night to write the name on the purse, just like I always do.'],
        ['rhea', 'It\'s for my brother. I know it\'s for my brother. He\'s younger than me. He\'s got a gap in his teeth. He cheated at knucklebones and cried when he lost.'],
        ['rhea', 'I sat with the pen for an hour. His name wasn\'t there. It\'s never been in the book. Who writes down their brother\'s name?'],
        ['narrator', 'She turns the purse over. There\'s a blank label tied to the cord.'],
        ['rhea', 'Keep the purse for a week. If I remember his name, I\'ll come back for it and send it south.'],
        { choice: [
          { label: 'Even if you don\'t remember, come back for it.', then: [
            ['rhea', '...Yes, I will. He\'s still my brother even if I can\'t remember his name.'],
            ['rhea', 'I can still write our family name on it. Jory knows the house.'],
          ] },
          { label: 'I\'ll hold it as long as you need.', then: [
            ['rhea', 'One week. I\'ll be back before Jory leaves. I don\'t want to miss the cart.'],
          ] },
        ] },
        ['rhea', 'Don\'t tell Jory why I\'m late with it. I can\'t bear the thought of him asking me if I remember his name, too.'],
        ['narrator', 'Rhea opens her book and writes down the date you took the purse.'],
        ['rhea', "...Thank you. I want to remember this."],
      ],
      reward: { power: 25 },
    },
    // After Chapter 5 the south road is open and she has been home: she tells you her brother's name. Chapter 5's.
    { id: 'rhea_heart7_after', hearts: 7, when: { 'story.chapter': '>=5' }, locked: 'Chapter 5' },
    // 10, the Hearthbond.
    { id: 'rhea_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'Morning, the inn step. Rhea has the account book shut on her knee, with her hand flat on the cover.'],
        ['rhea', 'I did something this morning I haven\'t done in years.'],
        ['rhea', 'Every morning, before I even check the weather, I read about my mother, the boat, the eels. Then I turn to your page and read all the things you\'ve said that I wanted to remember.'],
        ['rhea', 'This morning I walked all the way from my cottage to this step and I hadn\'t opened it.'],
        ['rhea', 'I sat down here and tried to remember everything about us. The rift, the odd coin, your handwriting in my book.'],
        ['rhea', "I haven't written anything about you in days. You were all still there."],
        ['rhea', "I want to share everything with you, {name}. Half each, for the rest of our lives. Are you in?"],
      ],
    },
    { id: 'rhea_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'Morning, the inn step. Rhea has the account book open at the very first page, which you have never seen her turn to.'],
        ['rhea', 'Front page. Mother. The boat. The house with the green shutters. The things I\'d go back for.'],
        ['rhea', 'That page is for family. I hadn\'t added a line to it in ten years. Until this morning.'],
        ['narrator', 'There is a new line at the bottom, the ink still wet. It is your name.'],
        ['rhea', 'That\'s where you belong, as far as I\'m concerned. I\'d like to know if you feel the same.'],
        ['rhea', 'Can we make it official? Swear to be family?'],
      ],
    },
  ],

  romance: {
    // The turn at 5 hearts (after her 5-heart event; it must not lean on it).
    turn: [
      ['rhea', 'I tried to work something out last night. How often we see each other, and how often I\'m glad to see you.'],
      ['rhea', 'That last one\'s every time. I counted twice.'],
      ['rhea', 'I can put the numbers in my book easily enough. What I can\'t put down is what we are to each other.'],
      ['rhea', 'What do you think we are? Tell me and I\'ll write it down.'],
    ],
    more: [
      ['rhea', 'More than friends. ...Fine. Me too.'],
      ['rhea', 'Right. That\'s going on the facts side. Big letters. So I can\'t miss it.'],
      ['rhea', 'Give me a minute. It\'s hard to write this neatly when I can\'t stop smiling.'],
    ],
    kin: [
      ['rhea', 'Family. ...Mine\'s all south of the ford. I send them money every season.'],
      ['rhea', 'It\'s good to have family here too. I can take you to supper instead.'],
    ],
    later: [
      ['rhea', 'That\'s fair. I\'ll leave a space and you can tell me when you\'re sure.'],
    ],
    change: {
      more: 'Good. I\'d hoped you might say that one day. I\'ll make a fresh entry.',
      kin: 'Family, then. It\'s good to have someone on this side of the ford.',
    },
    places: [
      { map: 'deepwood', near: 'rhea_watch', lines: [
        ['rhea', 'Here\'s where you found me. Crouched, downwind, waiting to get paid.'],
        ['rhea', 'I could\'ve kept that rift fed for a season and collected on every kill. Then you went and closed it.'],
        ['rhea', 'I still come out here every morning. Nothing to track now but hounds. I think I come to look at where it was.'],
        ['rhea', 'I\'d rather have you than a season\'s pay. Don\'t tell anyone I did that sum.'],
      ] },
      { map: 'deepwood', near: 'stand_fire', lines: [
        ['rhea', 'The old watch-post at the end of the road. Somebody kept a fire here once, facing the wood. So the rest could sleep.'],
        ['rhea', 'I don\'t sleep much. I come and sit where somebody stayed awake on purpose. It helps.'],
        ['rhea', 'You\'re the first person I\'ve brought. Sit. Face the wood. I\'ll watch the other way.'],
      ] },
      { map: 'town', near: 'jory_cart', lines: [
        ['rhea', 'That\'s where I tuck my pay, under the floorboards of Jory\'s cart. He takes it south for me.'],
        ['rhea', 'Ten years and he\'s never once asked to look inside the purse. Best arrangement I\'ve ever had.'],
        ['rhea', '...Second best. Don\'t tell him.'],
      ] },
    ],
    supper: [
      [
        ['narrator', 'Rhea nudges a paper parcel across the table. A trout\'s tail sticks out of one end.'],
        ['rhea', 'For tomorrow. I caught it myself. Don\'t ask how. It involved the lance and it wasn\'t dignified.'],
        ['rhea', 'If I bring something, it\'s a trade. A trade I understand.'],
        ['player', "And if I just like having you here?"],
        ['rhea', 'Then I\'ll have to get used to that. ...Keep the fish, though.'],
        ['rhea', 'Gullhaven trout tastes different. Saltier. One day I\'ll take you there and you can try it yourself.'],
      ],
      [
        ['rhea', 'I\'ve brought the book. I haven\'t opened it. It\'s in my coat. I want that on record.'],
        ['rhea', 'I want to see if I can remember tonight without writing it down.'],
        ['narrator', 'She sits with her chin in her hand and looks at everything: the fire, the cups, the table, you. Slowly, like somebody learning a page by heart.'],
        ['rhea', 'Right. Got it. All of it.'],
        ['rhea', 'If I get the details wrong one day, tell me, will you? Even the little things.'],
      ],
    ],
    festival: {
      yes: '{fest}. Crowds. Noise. People who know my name. ...Yes. Fine. Stay where I can see you.',
      no: 'Not this {fest}. I\'m out on a contract and the money\'s spoken for. Ask me next time. I\'ll say yes before you finish.',
      day: [
        ['rhea', 'A whole day off for {fest}. I don\'t usually do this. Where do we start?'],
        ['narrator', 'You take her hand. By evening she\'s tried the food at three stalls and beaten you to the bill at every one.'],
        ['rhea', 'Good day. I\'m not writing it down. I\'m going to see if it stays.'],
        ['rhea', '...It\'ll stay.'],
      ],
    },
    keepsake: {
      name: 'Netting Needle',
      spot: 'sill',
      lines: [
        ['rhea', 'For your window. It\'s a Gullhaven thing. You put one on the sill and the boats come home.'],
        ['narrator', 'A wooden netting needle as long as your hand, worn smooth and dark with years of salt and thumbs.'],
        ['rhea', 'Every girl in Gullhaven gets one at seven. Mine\'s the only thing I brought north that wasn\'t fish.'],
        ['rhea', 'I can\'t mend a net with it any more. I\'ve forgotten— I\'m out of practice. Put it on the sill.'],
      ],
      look: [
        'Rhea\'s netting needle from Gullhaven, on the windowsill, pointing south.',
        'She turns it to face south when she thinks you aren\'t looking. You turned it back once, as a joke. She laughed, and turned it again.',
      ],
    },
    vowed: [
      ['rhea', 'Right. I\'ll need a shelf for the book. Somewhere I can reach it in the morning.'],
      ['rhea', 'Half each, from now on. Everything. Don\'t count it. ...Count it. I like watching you count it.'],
    ],
    kinVowed: [
      ['rhea', 'I\'ll put that down on the front page. And if I ever go south, I\'m taking you with me.'],
    ],
    wait: 'Not yet. Fine. I\'ll leave the line blank. I\'m good with blank lines. I\'ve had practice.',
    home: {
      breakfast: [
        'Up at five, Deepwood by seven. The sums are on the table. You don\'t have to check them. Check them.',
        'Agathe still sends my tea round. She won\'t take money for it. Now she won\'t take it from you either.',
        'Eat something before I go. I\'ll know. I count the bread.',
      ],
      evening: [
        'Back at four. Lance cleaned. Book on the shelf, shut. I haven\'t opened it today.',
        'Bounty\'s on the table. Half\'s yours. I didn\'t count it. ...I counted it. Habit.',
        'Sit. Tell me your day. I\'m not writing it down. I\'m just listening. It\'s new.',
      ],
    },
  },

  // Supper at the house (systems/supper.js): her entry, as _supper.js has for the others. She is in town from the
  // Deepwood rift on (flag rhea_rift), in Chapter 1 or later.
  supper: {
    accept: [
      'Supper at six? Fine. I\'ll be there.',
      'Free food? Yes. I\'m hungry enough to swallow my pride along with it.',
    ],
    busy: [
      'Can\'t. Out at dawn, and I\'m useless if I eat late. Another night. I\'ll come. I\'ll even talk.',
      'Not tonight. Contract in the Deepwood, early. Ask me again. I mean it. Write it down if it helps.',
    ],
    arrive: ['Made it. I nearly went straight to the inn out of habit.'],
    seated: ['I like a seat by the door. I can keep an eye on things from here.'],
    alone: ['Just us? Good. At the inn there are always six conversations going at once.'],
    taste: {
      love: ['...Oh. Don\'t talk to me. I\'m going to eat this very slowly and I don\'t want to miss any of it.'],
      like: ['Good. That\'s good. I\'d pay for this. I\'m not going to. But I would.'],
      neutral: ['A meal I didn\'t have to hunt for. Thank you. You won\'t hear me say that often.'],
      dislike: ['I\'m trying to like this. You\'ll have to give me a minute.'],
    },
    private: [
      [['rhea', 'My cottage at the inn came with one chair, and that\'s mostly for my coat. If I have a visitor, one of us sits on the bed.'],
        ['rhea', 'Here we both get a chair. Luxury.'],
        ['narrator', 'Rhea keeps her coat on for the first half hour. At last she slips it off and hangs it over the back of her chair.'],
        ['rhea', '...I could get used to this. Ask me again, will you?']],
      [['rhea', 'Gullhaven\'s all nets. Every house has one drying on the wall. You can tell whose by the knots.'],
        ['rhea', 'My mother\'s knots were tight. Mine were loose. She\'d undo mine while I watched and do them again and say nothing. Worse than shouting.'],
        ['narrator', 'While she talks she ties a knot in her napkin without looking, small and quick, and then looks at it.'],
        ['rhea', 'Tight. She\'d have passed that. ...Pass the bread. Don\'t watch me.']],
      [['rhea', 'When I was small the boats came in at dusk and everyone on the quay counted them. Out loud. Till they were all in.'],
        ['rhea', 'That\'s where I got the habit. If you came up one short, somebody was still out there.'],
        ['rhea', 'Here it comes out. One house, one fire, two chairs in use. I\'ve counted twice.'],
        ['narrator', 'She leans back for the first time all evening, with her boots to the fire.'],
        ['rhea', 'All in. ...Don\'t say anything. I\'ll stay a bit.']],
    ],
    stood: [
      'I was at your gate at six. Waited till the bell. I\'m not cross. I did the week\'s sums standing there. They came out.',
      'You weren\'t in. Fine. I ate at Agathe\'s. She asked where I\'d been. I said nowhere. She gave me pie anyway.',
    ],
  },
};

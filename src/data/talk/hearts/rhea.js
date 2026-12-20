// Rhea Voss on the romance road (hearts/index.js has the shape; story/love_interests.md, her section).
// Rift-hunter from Gullhaven. Short sentences, counts everything, wry and tired; says "fine" when she means yes.
// She is forgetting, and has noticed: shown here, never named (that word is Chapter 6's). Her brother's name is
// Chapter 5's to tell. Placeholders for Drew. Her walking-out lines are in data/outings.js COMPANY_LINES.
export default {
  id: 'rhea',
  events: [
    // 3: she splits a bounty to the copper and is annoyed you didn't count it.
    { id: 'rhea_heart3', hearts: 3,
      lines: [
        ['narrator', 'Late afternoon, the inn step. Rhea has a bounty purse open on her knee and the coins laid out on the step in two rows, like soldiers.'],
        ['rhea', 'There were eleven hounds at the last gate. You helped bring down four, so I\'ve worked out your share.'],
        ['rhea', 'Your share. Forty-one and three coppers. The odd copper\'s yours. I don\'t keep odd coppers. They\'re bad luck and they\'re heavy.'],
        ['narrator', 'She tips your row into your hands. You put it in your pocket.'],
        ['rhea', '...You didn\'t count it.'],
        { choice: [
          { label: 'I trust you.', then: [
            ['rhea', 'Don\'t. Not with money. Not with anything you can count. Count it.'],
            ['narrator', 'You count it. Forty-one and three coppers. She watches every coin go past as if it might change its mind.'],
          ] },
          { label: 'Count it out loud.', then: [
            ['narrator', 'You count it out loud. Forty-one and three coppers. She mouths the numbers along with you, and her shoulders come down an inch.'],
          ] },
        ] },
        ['rhea', 'Good. That\'s right. That\'s what it says.'],
        ['rhea', 'When I send my pay south, I never hear whether anyone\'s there to count it at the other end.'],
        ['rhea', 'That\'s why I count it twice before it leaves here. Now you\'ve checked it too. I\'ve got a witness.'],
        ['rhea', 'Same again next week. Keep up, and the odd copper\'s yours again. Don\'t get used to it.'],
      ],
      reward: { gold: 41, power: 15 },
    },
    // 5: the account book. She asks you to write one line in it in your own hand, so she will know it is true.
    { id: 'rhea_heart5', hearts: 5,
      lines: [
        ['narrator', 'Evening, at the inn. Rhea has her account book open, a pen beside it, and she has been looking at the same page since you came in.'],
        ['rhea', 'Sit. Don\'t read it upside down. Everybody tries to read it upside down.'],
        ['rhea', 'You\'ve seen how I keep the sums on one side and the facts on the other. I like that you\'ve never asked me why.'],
        ['rhea', 'Last winter I found a line on the facts side, in my hand. “The blue door sticks in wet weather.” I don\'t know what blue door. I don\'t remember writing it.'],
        ['rhea', 'I recognise the ink and the handwriting. But when I read it back, it was like reading a stranger\'s diary.'],
        ['rhea', 'Would you write a line in here for me? If I read it one day and don\'t remember it, I\'ll still recognise your handwriting. I\'ll know I didn\'t make it up.'],
        ['narrator', 'She turns the book round and holds out the pen.'],
        { choice: [
          { label: 'Write: “{name} was here.”', then: [
            ['rhea', '...That\'s it? That\'s the line?'],
            ['rhea', 'No. It\'s good. It\'s a fact. The best kind. Nobody can argue with it.'],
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
        ['rhea', 'Don\'t tell anyone about the book. Not Lio. Lio will make a tea for it.'],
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
        ['narrator', 'Her hands are perfectly steady on the purse. Her voice is perfectly steady. It is the steadiest you have ever heard anyone be.'],
        ['rhea', 'Keep the purse for a week. If I remember his name, I\'ll come back for it and send it south.'],
        { choice: [
          { label: 'And if it doesn\'t, you\'ll come for it anyway.', then: [
            ['rhea', '...Yes, I will. He\'s still my brother even if I can\'t remember his name.'],
            ['rhea', 'If I stop sending it, the reason stops being true. I\'m not having that.'],
          ] },
          { label: 'I\'ll hold it as long as you need.', then: [
            ['rhea', 'A week. No longer. Any longer and I\'ll start thinking of it as yours, and then I\'ll have to count it again.'],
          ] },
        ] },
        ['rhea', 'Don\'t tell Jory. He\'d look in the purse for the first time in ten years, and it would break his heart.'],
        ['rhea', '...Thank you. That one I\'m writing down. Facts side. There. See?'],
      ],
      reward: { power: 25 },
    },
    // After Chapter 5 the south road is open and she has been home: she tells you her brother's name. Chapter 5's.
    { id: 'rhea_heart7_after', hearts: 7, when: { 'story.chapter': '>=5' }, locked: 'Chapter 5' },
    // 10, the Hearthbond.
    { id: 'rhea_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'Morning, the inn step. Rhea has the account book shut on her knee, with her hand flat on the cover.'],
        ['rhea', 'Something\'s happened. I don\'t know if it\'s good. I\'m telling you so you can tell me.'],
        ['rhea', 'Every morning, before I even check the weather, I read about my mother, the boat, the eels. Then I turn to your page and read all the things you\'ve said that I wanted to remember.'],
        ['rhea', 'This morning I got to the bottom of the stairs and I hadn\'t opened it.'],
        ['rhea', 'I went back upstairs, sat on the bed and tried to remember everything about us. The rift, the odd copper, your handwriting in my book.'],
        ['rhea', 'I haven\'t written anything about you in days, and I could still remember every bit of it.'],
      ],
    },
    { id: 'rhea_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'Morning, the inn step. Rhea has the account book open at the very first page, which you have never seen her turn to.'],
        ['rhea', 'Front page. Mother. The boat. The house with the green shutters. The things I\'d go back for.'],
        ['rhea', 'I haven\'t added a line to this page in ten years. It\'s for family. You don\'t add to family. You just try to keep it.'],
        ['narrator', 'There is a new line at the bottom, the ink still wet. It is your name.'],
        ['rhea', 'In ink. I can\'t cross out ink. So that\'s that.'],
        ['rhea', 'You\'re kin. Front page, both columns. Sums and facts. I\'ve never put anyone on both.'],
      ],
    },
  ],

  romance: {
    // The turn at 5 hearts (after her 5-heart event; it must not lean on it).
    turn: [
      ['rhea', 'I tried to work something out last night. I counted how often you turn up, how often you keep pace with me on a hunt and how often I\'m glad to see you.'],
      ['rhea', 'That last one\'s every time. I counted twice.'],
      ['rhea', 'I can put the numbers in my book easily enough. What I can\'t put down is what we are to each other.'],
      ['rhea', 'What do you think we are? Tell me and I\'ll write it down.'],
    ],
    more: [
      ['rhea', '...Something more.'],
      ['rhea', 'Right. That\'s going on the facts side. Big letters. So I can\'t miss it.'],
      ['rhea', 'Don\'t grin. ...Fine. Grin. One of us should.'],
    ],
    kin: [
      ['rhea', 'Family. ...I\'ve got family south of the ford. I send them money every season.'],
      ['rhea', 'Now I\'ve got one this side of the ford as well. I\'ll need a second column. I\'ve never needed a second column.'],
    ],
    later: [
      ['rhea', 'You\'re not sure yet? I\'ve got a column for that. It\'s the longest one.'],
    ],
    change: {
      more: 'Moving you. Facts side, top of the page. I\'ve crossed the old line out neatly. I\'m not ashamed of it.',
      kin: 'Family, then. I\'ll move you to the front of the book, where my mother is. It\'s the best page I\'ve got.',
    },
    places: [
      { map: 'deepwood', near: 'rhea_watch', lines: [
        ['rhea', 'Here\'s where you found me. Crouched, downwind, waiting to get paid.'],
        ['rhea', 'I\'d have fed that rift a season and collected. You shut it in an afternoon and never asked what it was worth.'],
        ['rhea', 'I still come out here every morning. Nothing to track now but hounds. I think I come to look at where it was.'],
        ['rhea', '...It was worth less than this. Don\'t tell anyone I did that sum.'],
      ] },
      { map: 'deepwood', near: 'stand_fire', lines: [
        ['rhea', 'The old watch-post at the end of the road. Somebody kept a fire here once, facing the wood. So the rest could sleep.'],
        ['rhea', 'I don\'t sleep much. I come and sit where somebody stayed awake on purpose. It helps.'],
        ['rhea', 'You\'re the first person I\'ve brought. Sit. Face the wood. I\'ll watch the other way.'],
      ] },
      { map: 'town', near: 'jory_cart', lines: [
        ['rhea', 'Jory\'s cart. Sun-days a purse goes in the bottom and he doesn\'t look.'],
        ['rhea', 'Ten years. He\'s never asked what\'s in it. I\'ve never asked how it gets there. Best arrangement I\'ve ever had.'],
        ['rhea', '...Second best. Don\'t tell him.'],
      ] },
    ],
    supper: [
      [
        ['narrator', 'Rhea arrives at six with a fish wrapped in paper and holds it out at arm\'s length.'],
        ['rhea', 'Trout. I caught it. Don\'t ask how. It involved the lance and it wasn\'t dignified.'],
        ['rhea', 'If I bring something, it\'s a trade. A trade I understand.'],
        ['narrator', 'You cook it. She watches the whole time, as if you might get the sum wrong.'],
        ['rhea', '...Best fish I\'ve had north of the ford. Don\'t let it go to your head. Everything up here tastes of river.'],
        ['rhea', 'Gullhaven fish tastes of salt. One day I\'ll show you. ...I don\'t know why I said that. Pass the bread.'],
      ],
      [
        ['rhea', 'I\'ve brought the book. I haven\'t opened it. It\'s in my coat. I want that on record.'],
        ['rhea', 'Tonight I\'m going to keep this without it. As a test.'],
        ['narrator', 'She sits with her chin in her hand and looks at everything: the fire, the cups, the table, you. Slowly, like somebody learning a page by heart.'],
        ['rhea', 'Right. Got it. All of it.'],
        ['rhea', 'If I\'m wrong one day, you\'ll tell me. That\'s the deal. You\'re the other column.'],
      ],
    ],
    festival: {
      yes: '{fest}. Crowds. Noise. People who know my name. ...Yes. Fine. Stay where I can see you.',
      no: 'Not this {fest}. I\'m out on a contract and the money\'s spoken for. Ask me next time. I\'ll say yes before you finish.',
      day: [
        ['rhea', '{fest}. I\'ve taken the day. No bounties. I\'ve never taken a day. I don\'t know what to do with my hands.'],
        ['narrator', 'You show her. By evening she has eaten three things off three stalls and paid for all of them before you could, exactly, to the copper.'],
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
      ['rhea', '...Good. Right. I\'ll need a shelf for the book. Not a big one. It\'s getting thinner.'],
      ['rhea', 'Half each, from now on. Everything. Don\'t count it. ...Count it. I like watching you count it.'],
    ],
    kinVowed: [
      ['rhea', 'Done. Front page. Kin. If I ever go south, you\'re coming. That isn\'t a question. It\'s a sum.'],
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
      'Supper. At yours. ...Fine. Six. I\'ll bring nothing, and I\'ll count the spoons on the way out.',
      'Free food? Yes. I\'m hungry enough to swallow my pride along with it.',
    ],
    busy: [
      'Can\'t. Out at dawn, and I\'m useless if I eat late. Another night. I\'ll come. I\'ll even talk.',
      'Not tonight. Contract in the Deepwood, early. Ask me again. I mean it. Write it down if it helps.',
    ],
    arrive: ['Six. I\'m on time. I\'m never on time for anything that doesn\'t pay. Don\'t read into it.'],
    seated: ['I\'ll sit by the door. Not because I\'m leaving. Sit where you can see the way out, and then don\'t use it.'],
    alone: ['Just us. ...Good. I don\'t do crowds. Two\'s a crowd I can count.'],
    taste: {
      love: ['...Oh. Don\'t talk to me. I\'m going to eat this very slowly and I don\'t want to miss any of it.'],
      like: ['Good. That\'s good. I\'d pay for this. I\'m not going to. But I would.'],
      neutral: ['A hot meal I didn\'t have to hunt for. Thank you. You won\'t hear me say that often.'],
      dislike: ['If there\'s eel in this, tell me now. ...No? Then I\'ll eat it. Slowly. With effort.'],
    },
    private: [
      [['rhea', 'My room at the inn has a bed, a chair and a nail for the lance. I\'ve never had anyone round. There\'s nowhere for them to sit.'],
        ['rhea', 'This is a lot of chairs.'],
        ['narrator', 'She takes the chair by the door and keeps her coat on for the first half hour, then forgets she\'s wearing it.'],
        ['rhea', '...Not bad. Ask me again. I\'ll take the coat off next time. Probably.']],
      [['rhea', 'Gullhaven\'s all nets. Every house has one drying on the wall. You can tell whose by the knots.'],
        ['rhea', 'My mother\'s knots were tight. Mine were loose. She\'d undo mine while I watched and do them again and say nothing. Worse than shouting.'],
        ['narrator', 'While she talks she ties a knot in her napkin without looking, small and quick, and then looks at it.'],
        ['rhea', 'Tight. She\'d have passed that. ...Pass the bread. Don\'t watch me.']],
      [['rhea', 'When I was small the boats came in at dusk and everyone on the quay counted them. Out loud. Till they were all in.'],
        ['rhea', 'That\'s why I count. Not the money. I can\'t stand a number that doesn\'t come out.'],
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

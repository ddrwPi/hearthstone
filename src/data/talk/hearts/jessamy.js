// Jessamy Thorpe on the romance road (hearts/index.js has the shape; story/love_interests.md, her section).
// Gate warden, the left-hand post of the Gate Quarter arch. Bylaws for jokes, procedure for feelings, and furious
// when caught being funny. Placeholders for Drew. Her walking-out lines are in data/outings.js COMPANY_LINES.
// Never here: Ned Penny's fate, or anything of later chapters.
export default {
  id: 'jessamy',
  events: [
    // 3: she catches you out late and walks you home the long way, citing a bylaw for every street.
    { id: 'jessamy_heart3', hearts: 3,
      lines: [
        ['narrator', 'It\'s nearly two in the morning. The plaza lamps are out.'],
        ['narrator', 'A lantern bobs round the fountain. Behind it you recognise Jessamy\'s polished boots.'],
        ['jessamy', 'Halt. ...Oh. It\'s you. Of course it\'s you.'],
        ['jessamy', 'Eleven minutes to two. Bylaw sixteen prohibits loitering here after two without a lawful purpose. Have you got one?'],
        { choice: [
          { label: 'I was walking.', then: [
            ['jessamy', 'Walking isn\'t a purpose. Walking is a method.'],
            ['jessamy', 'Fortunately, escorting a resident home is a perfectly good purpose. Come on.'],
          ] },
          { label: 'I couldn\'t sleep.', then: [
            ['jessamy', 'Neither could I. At least I\'ve got a lantern and a uniform to explain what I\'m doing out here.'],
            ['jessamy', 'Come on. I\'ll walk you home.'],
          ] },
        ] },
        ['narrator', 'She takes you past the Bureau, up the forge lane and round the pond, with a bylaw for every street.'],
        ['jessamy', 'Forge lane. Bylaw thirty: no hammering after ten. Garrick breaks it every Ember-day. I let him. It\'s a good noise.'],
        ['jessamy', 'Pond path. Bylaw nine: no fishing by lantern. My father wrote that one. He kept catching himself at it.'],
        ['player', 'This isn\'t the short way.'],
        ['jessamy', 'No. On the short way I\'d have had to say goodnight by now.'],
        ['jessamy', 'Next time you\'re out this late, find someone with a halberd to walk with you. That\'s advice, by the way.'],
        ['jessamy', 'Here we are. Your gate. I\'ll put “escorted a resident home” in the log.'],
        ['jessamy', 'I think I\'ll keep how much I enjoyed it to myself. Goodnight, {name}.'],
      ],
      reward: { power: 15 },
    },
    // 5: the Watch Roll, and the round. She lets you carry the lantern. Her father's order, told; Ned's fate is not.
    { id: 'jessamy_heart5', hearts: 5,
      lines: [
        ['narrator', 'Nine o\'clock, the west gate. Jessamy is waiting with her father\'s lantern lit and a bundle under her arm, tied with string.'],
        ['jessamy', 'Walk the round with me tonight, will you? Here, you can carry my father\'s lantern. Mind you don\'t swing it.'],
        ['narrator', 'You go out along the wood road. She walks half a step behind you on the left, the way a watchman walks with the lamp-bearer.'],
        ['narrator', 'At the last lamp she stops and unties the string. Pages, foxed and water-stained, sewn together with a bootlace.'],
        ['jessamy', 'This is the Watch Roll. It lists every watchman since Emberhollow was founded. I fished it out of the rubbish when the Bureau took over. Technically that\'s theft. I\'ve logged it.'],
        ['jessamy', 'Look at the last entry. My father wrote it the night the sky broke. “Sent N. Penny down the wood road to see what the light was.”'],
        ['jessamy', 'That was Ned Penny, Mother Agathe\'s husband. He\'s the one she keeps Room 7 ready for.'],
        ['jessamy', 'My father gave the order and Ned never came back. Father never wrote another line in this book.'],
        { choice: [
          { label: 'He couldn\'t have known.', then: [
            ['jessamy', 'I tell myself that too. Then I remember that\'s what everyone says after giving an order that gets someone hurt. I wish I had a better answer.'],
          ] },
          { label: 'Does Agathe know?', then: [
            ['jessamy', 'She knows Ned went. She doesn\'t know who sent him. She gives me an egg every morning and won\'t let me pay.'],
            ['jessamy', 'I\'m going to tell her. Not tonight. I\'ve been saying “not tonight” for two years.'],
          ] },
        ] },
        ['jessamy', 'Every night after my shift I walk my father\'s round. This lamp\'s as far as he used to come.'],
        ['jessamy', 'I stand watch here for a while. Nobody pays me for it. I\'d just rather someone was here.'],
        ['jessamy', 'Will you carry the lantern back? Keep it on your left so we can both see the path.'],
      ],
      reward: { power: 20 },
    },
    // 7: the first order she has ever broken (Chapter 2). The High Assessor's order has shut the Leisure District
    // (flag leisure_shut, story2.js pitScene); she "loses" the Festival Grounds gate keys in your hand.
    { id: 'jessamy_heart7', hearts: 7, when: { 'story.chapter': '>=2', 'flag.leisure_shut': true, 'flag.ch3_done': '!' },
      lines: [
        ['narrator', 'Dawn. Somebody knocks at your door three times, evenly, the way the regulations say to knock.'],
        ['narrator', 'Jessamy is on your step in full uniform, buttoned to the throat. She is the colour of old paper.'],
        ['jessamy', 'Good morning. I\'m sorry. I\'ll be a moment. I\'m going to be sick first.'],
        ['narrator', 'She is, neatly, over your fence into the nettles. Then she straightens her collar and comes back.'],
        ['jessamy', 'Lisle ordered us to clear the Leisure District and keep everyone out. The Council means to feed the rift over the grounds.'],
        ['jessamy', 'I asked what they plan to feed it. Apparently that\'s none of my business. Usually I\'d salute and leave it at that.'],
        ['narrator', 'She takes a ring of iron keys off her belt, puts it in your hand and closes your fingers over it herself.'],
        ['jessamy', 'Keys to the Festival Grounds. I\'ve just lost them. If anyone asks.'],
        ['jessamy', 'I\'ve never disobeyed an order before. Listen to my reasoning and tell me if it holds.'],
        ['jessamy', 'My orders are to keep the public out. You\'ve already closed one rift. That makes you the only expert we have. Hardly a member of the public.'],
        { choice: [
          { label: 'That makes sense to me.', then: [
            ['jessamy', 'Thank you. I needed a second opinion from someone who actually knows what a rift can do.'],
          ] },
          { label: 'You broke the order because you thought it was wrong.', then: [
            ['jessamy', 'Yes. That\'s exactly what I did.'],
            ['jessamy', 'My father always followed orders. I\'ve spent years wondering whether I\'d do the same.'],
          ] },
        ] },
        ['jessamy', 'Keep the keys safe for now. They won\'t get you past the cordon, but if we ever need that gate open, you\'ll have them.'],
        ['jessamy', 'I\'m going back to the arch. If you pass me there, don\'t smile. I\'ll go red and then they\'ll know.'],
      ],
      reward: { power: 25 },
    },
    // After Chapter 3 the district is no longer shut, so the scene above cannot happen as written: Chapter 3 writes
    // how she tells it then (the keys, the dawn, her reasoning).
    { id: 'jessamy_heart7_after', hearts: 7, when: { 'flag.ch3_done': true }, locked: 'Chapter 3' },
    // 10, the Hearthbond.
    { id: 'jessamy_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'Hearth-day. She has cleaned her father\'s lantern on the bench, as she does every week, and then, because her hands wanted something to do, the bench.'],
        ['jessamy', 'I\'ve spent a week going through the Charter, the bylaws and the wardens\' standing orders. Hale found me reading the lot for a second time.'],
        ['jessamy', 'Hale asked which regulation I was looking for. I told him I\'d know it when I found it.'],
        ['player', 'What were you looking for?'],
        ['jessamy', 'A rule against a warden lingering at somebody\'s gate every night when her round goes nowhere near it.'],
        ['narrator', 'She takes both your hands in hers.'],
        ['jessamy', "There isn't one. I'd like that noted."],
        ['jessamy', "I'd like to come home to you at the end of every round. Will you swear a Hearthbond with me?"],
      ],
    },
    { id: 'jessamy_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'Hearth-day. Her father\'s lantern is clean on the bench beside her, and she has a single sheet of paper on her knee, written in her best hand.'],
        ['jessamy', 'The Bureau lost the old next-of-kin form. I\'ve written a new one. It\'s very simple.'],
        ['jessamy', 'There\'s space for a name, a relationship and instructions on who to send looking if you don\'t make it back down the road.'],
        ['jessamy', 'The night my father sent Ned down that road, everyone waited for orders to go looking. If you ever go missing, I\'ll be out there before they finish writing them.'],
        ['jessamy', 'I\'ve put my own name down, if you\'ll have me.'],
        ['jessamy', 'I\'d like to be your sworn kin. Will you sign with me, {name}?'],
      ],
    },
  ],

  romance: {
    // The turn at 5 hearts (after her 5-heart event; it must not lean on it).
    turn: [
      ['jessamy', 'I need your help with an entry in my log.'],
      ['jessamy', 'My own log, the little one I keep in my pocket. There\'s a whole page about you.'],
      ['jessamy', 'I can tell you the date we first walked home together. I can\'t tell you what to put next to your name.'],
      ['jessamy', 'If someone asked what you and I are to each other, what would you tell them?'],
    ],
    more: [
      ['jessamy', 'More than friends. Right. Duly noted.'],
      ['jessamy', 'I\'d like that. I\'ve wanted to say so for a while.'],
      ['jessamy', 'And yes, I\'m smiling. You\'re welcome to log it.'],
    ],
    kin: [
      ['jessamy', 'Family. ...I haven\'t been able to put anyone down as next of kin since my father died.'],
      ['jessamy', 'I think I\'d like to have someone to put in that space again.'],
    ],
    later: [
      ['jessamy', 'Not known at this time. That\'s a perfectly good heading. I use it constantly. I\'ll leave a space under it.'],
    ],
    change: {
      more: 'I\'d like that too. Permission to make a small amendment to the log?',
      kin: 'Family, then. I\'ll put that down in my best handwriting.',
    },
    places: [
      { map: 'town', near: 'tf_arch_w', lines: [
        ['jessamy', 'This is my post, on the left. I\'m here every day from six till two.'],
        ['jessamy', 'I\'ve stood here so long the stones have two dips where my boots go. Look. Regulation width apart.'],
        ['jessamy', 'Stand in them. ...Facing out. That\'s what I see all day.'],
        ['jessamy', 'I can see why people keep stopping to talk to me now. It\'s a very good view.'],
      ] },
      { map: 'forest', near: 'wood_road', lines: [
        ['jessamy', 'The wood road. My father\'s round came out this far and turned at the last lamp.'],
        ['jessamy', 'When I was small he carried me on his shoulders and I held the lantern. I thought I was the watch.'],
        ['jessamy', 'Some days I\'d give anything to have him lift me up there again, just for a minute.'],
      ] },
      { map: 'town', near: 'gate_w', lines: [
        ['jessamy', 'At nine, twelve men used to gather here at the west gate for the night round. Now it\'s me and whoever agrees to walk with me.'],
        ['jessamy', 'Usually nobody.'],
        ['jessamy', 'My father would say “All present” even when one was late, and then glare up the road until they weren\'t.'],
        ['jessamy', 'All present. ...Yes. That\'s right.'],
      ] },
    ],
    supper: [
      [
        ['narrator', 'Jessamy smooths the skirt of her freshly pressed dress under the table. Beneath it you glimpse her regulation boots, polished to a shine.'],
        ['jessamy', 'The dress was my mother\'s. I had to let the hem down an inch. It\'s regulation length now.'],
        ['player', 'You look lovely.'],
        ['jessamy', 'Don\'t. I\'ll go red, and then I\'ll have to leave and write a report on why.'],
        ['narrator', 'For a few minutes she concentrates very hard on her supper. The tips of her ears go pink.'],
        ['jessamy', '...Thank you. I was hoping you\'d like it.'],
      ],
      [
        ['jessamy', 'You\'ll be pleased to hear I\'ve left the bylaws in my bag tonight. I can quote them from memory.'],
        ['jessamy', 'Bylaw forty-four. Making a warden laugh during supper is a choking hazard, punishable by a fine.'],
        ['player', "Can I pay in instalments?"],
        ['narrator', 'A short, startled laugh escapes her.'],
        ['jessamy', 'That\'s going in the log. Under incidents.'],
        ['narrator', 'She reaches across and straightens your fork, and then doesn\'t take her hand back.'],
        ['jessamy', 'Same time next week? I\'ll leave a space on the roster.'],
      ],
    ],
    festival: {
      yes: 'Yes. I\'ll ask Hale to swap shifts. He owes me for proofreading nine poems.',
      no: 'I\'m on the arch, and it\'s too late to swap shifts now. Come and keep me company for a bit if you can.',
      day: [
        ['jessamy', '{fest}. I\'ve given myself the day. Hale\'s on the arch. He\'s furious. He\'s writing a poem about it.'],
        ['jessamy', 'I made a list of everything we could do. Then I lost the list. On purpose. I\'m practising.'],
        ['narrator', 'She walks with you all day and logs nothing, though twice you see her hand go to the pocket with the book in it and come away empty.'],
        ['jessamy', 'Good day. Best on record. I\'d know. I keep the record.'],
      ],
    },
    keepsake: {
      name: 'Watchman\'s Whistle',
      spot: 'mantel',
      lines: [
        ['jessamy', 'I\'d like you to keep this on the mantel, where you can find it in a hurry.'],
        ['narrator', 'A brass whistle on a cord, worn bright where a thumb has held it, with the old town watch\'s crest stamped small on the side.'],
        ['jessamy', 'My father\'s. Every watchman had one. One blast for help, two for fire, three for come quick, I\'ve found something.'],
        ['jessamy', 'The old watch has gone, but I still know the signals. If I hear you, I\'ll come.'],
      ],
      look: [
        'Captain Thorpe\'s watch whistle, brass, on the mantel. One blast for help, two for fire, three for come quick.',
        'It has never been blown in this house. Jessamy checks it is still there every evening, and straightens the cord.',
      ],
    },
    vowed: [
      ['jessamy', 'You said yes. Good. I was rather counting on it.'],
      ['jessamy', 'I\'ll bring my things over when there\'s room. A halberd, a lantern, a very old book and nine pairs of identical boots. Don\'t comment on the boots.'],
      ['jessamy', '...I\'m going red. I\'m allowed. I\'ve checked.'],
    ],
    kinVowed: [
      ['jessamy', 'I\'ll keep our next-of-kin form with the Watch Roll. There\'s no safer place for it.'],
      ['jessamy', 'Family. Standing order. Nobody can rescind it. I\'d like to see them try.'],
    ],
    wait: 'Understood. I\'ll keep the entry open until you\'re sure.',
    home: {
      breakfast: [
        'I\'m due at the arch soon. Your tea\'s on the left. I put mine on the right so we wouldn\'t have to guess again.',
        'I polished your boots. I didn\'t ask. I\'d do it again.',
        'Hale sent a poem round with the milk. I\'ve marked it in red. Don\'t read the second verse before you\'ve eaten.',
        'Agathe sent eggs “for the two of you”. I had to go and stand in the yard for a minute. I\'m fine. Eat.',
      ],
      evening: [
        'Round\'s done. All the lamps where I left them. I came home the short way. That\'s new.',
        'I\'ve hung my father\'s lantern by your door. Two pegs. I measured. They\'re level.',
        'Off duty. I\'m taking the jacket off. ...This is me, off duty. Note that it took ten years.',
      ],
    },
  },

  // Supper at the house (systems/supper.js): her entry, as _supper.js has for the others. Plays from Chapter 1.
  supper: {
    accept: [
      'Yes. I\'ll be at your gate at eighteen hundred.',
      'I\'d like that. I\'ve got the round later, so if I leave in a hurry, it\'ll be nothing to do with the food.',
    ],
    busy: [
      'The arch, then Hale\'s roster, then the round. There\'s no gap in that. I\'ve looked for one. Ask me another day.',
      'Not tonight. They\'ve sent a report back, and apparently I\'m to write it all over again. I\'d like another invitation, though.',
    ],
    arrive: ['Reporting for supper. Sorry. Force of habit.'],
    seated: ['I can see the door from here. Old habits. My father used to pick a seat the same way.'],
    alone: ['I thought there\'d be a whole table of us. This is nicer.'],
    taste: {
      love: ['Oh, that\'s excellent. If you ever find yourself feeding the watch, put this on the menu.'],
      like: ['Very good. I\'d sign off on a second helping.'],
      neutral: ['Thank you. Beats eating on the bench by the arch.'],
      dislike: ['I\'ve had worse on duty. ...That came out rather badly. Thank you for having me.'],
    },
    private: [
      [['jessamy', 'I don\'t often get invited to people\'s houses. Most nights I eat where I can keep an eye on the arch.'],
        ['jessamy', 'My mother gave me three rules for being a guest. Bring nothing that needs a plate. Leave before your host yawns. Compliment the house.'],
        ['jessamy', 'You have a very nice house.'],
        ['narrator', 'She sits bolt upright. After a while her shoulders drop an inch.'],
        ['jessamy', '...Ask me again. I\'ll know the rules better. I\'ll still sit like this.']],
      [['jessamy', 'Can I tell you something I\'ve never logged?'],
        ['jessamy', 'I\'m funny. I\'m very funny. I decided a warden can\'t be, so I put it all in the margins.'],
        ['jessamy', 'Hale\'s poems go back to him with notes. He thinks they\'re corrections. Half of them are jokes. He\'s never once noticed.'],
        ['jessamy', 'His last one began, “I see you in my dreams.” I put, “Unauthorised visit. Apply in writing.”'],
        ['narrator', 'You laugh. Jessamy gives you a stern look.'],
        ['jessamy', 'Don\'t. If word gets out, I\'ll have to be funny on duty, and then where would we be?']],
      [['jessamy', 'I keep my father\'s room exactly as he left it. I\'ve even got a list of everything in it.'],
        ['jessamy', 'He used to whistle while he polished his boots. I miss that most in the evenings.'],
        ['jessamy', 'At home all I hear is the clock ticking. It\'s nice having someone to talk to over supper.'],
        ['narrator', 'She looks at the fire a long while, as if she has been posted to it.'],
        ['jessamy', 'I\'m staying for the washing-up. Then the round. Then I\'ll walk back past your gate. It isn\'t on the way. I\'ll walk past it anyway.']],
    ],
    stood: [
      'I was at your gate at eighteen hundred. I waited till it was time for my round. Next time, give me some warning.',
      'You weren\'t in. I left a note under the door. It\'s in triplicate. Keep one.',
    ],
  },
};

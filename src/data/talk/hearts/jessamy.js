// Jessamy Thorpe on the romance road (hearts/index.js has the shape; story/love_interests.md, her section).
// Gate warden, the left-hand post of the Gate Quarter arch. Bylaws for jokes, procedure for feelings, and furious
// when caught being funny. Placeholders for Drew. Her walking-out lines are in data/outings.js COMPANY_LINES.
// Never here: Ned Penny's fate, or anything of later chapters.
export default {
  id: 'jessamy',
  events: [
    // 3: she catches you out past two in the morning and walks you home the long way, citing a bylaw for every street.
    { id: 'jessamy_heart3', hearts: 3,
      lines: [
        ['narrator', 'Past two in the morning. The plaza lamps are out, and you are not where a sensible person would be, which is in bed.'],
        ['narrator', 'A lantern comes round the fountain, held at exactly the height a regulation would hold it.'],
        ['jessamy', 'Halt. ...Oh. It\'s you. Of course it\'s you.'],
        ['jessamy', 'It is eleven minutes past two. Bylaw sixteen: nobody to loiter in a public place between two and five without lawful purpose. State your lawful purpose.'],
        { choice: [
          { label: 'I was walking.', then: [
            ['jessamy', 'Walking isn\'t a purpose. Walking is a method.'],
            ['jessamy', 'I\'ll walk you home. That\'s a purpose. It\'s mine now. You\'re in it.'],
          ] },
          { label: 'I couldn\'t sleep.', then: [
            ['jessamy', 'Neither could I. That isn\'t lawful either. I\'ve looked for the bylaw that covers it for years.'],
            ['jessamy', 'Come on. I\'ll walk you home.'],
          ] },
        ] },
        ['narrator', 'She does not take the short way. She takes you past the Bureau, round the pond and up the forge lane, and she names a bylaw for every street.'],
        ['jessamy', 'Forge lane. Bylaw thirty: no hammering after ten. Garrick breaks it every Ember-day. I let him. It\'s a good noise.'],
        ['jessamy', 'Pond path. Bylaw nine: no fishing by lantern. My father wrote that one. He kept catching himself at it.'],
        ['player', 'This isn\'t the short way.'],
        ['jessamy', 'No. The short way hasn\'t got any bylaws on it. I checked. It would have been a very quiet walk.'],
        ['jessamy', 'If you\'re going to be out at this hour, be out with somebody who has a halberd. That\'s not a bylaw. That\'s advice. Free.'],
        ['jessamy', 'There. Your gate. I\'ll log it as “escorted a resident home”. I won\'t log that I enjoyed it, because that isn\'t a category.'],
        ['jessamy', '...It is now. I\'ve just made it. Goodnight, {name}.'],
      ],
      reward: { power: 15 },
    },
    // 5: the Watch Roll, and the round. She lets you carry the lantern. Her father's order, told; Ned's fate is not.
    { id: 'jessamy_heart5', hearts: 5,
      lines: [
        ['narrator', 'Nine o\'clock, the west gate. Jessamy is waiting with her father\'s lantern lit and a bundle under her arm, tied with string.'],
        ['jessamy', 'You said once you\'d come on the round. I\'m holding you to it. Here. You carry the lantern. Don\'t swing it. It isn\'t a censer.'],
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
        ['jessamy', 'I walk out here every night after my shift. Unpaid. This is where his round turned back.'],
        ['jessamy', 'I\'m not waiting for anything. I\'m standing a watch. Somebody should.'],
        ['jessamy', '...You can give me the lantern back now. Or carry it home. It goes on the left.'],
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
        ['jessamy', 'The High Assessor\'s order. Clear the Leisure District and keep it clear, so the thing over the grounds can be fed when the Council sends. I\'ve carried it out to the letter. Every hour of it.'],
        ['jessamy', 'I asked what the Council sends. I was told it isn\'t a warden\'s business. That\'s the first time that answer has ever made me do anything but salute.'],
        ['narrator', 'She takes a ring of iron keys off her belt, puts it in your hand and closes your fingers over it herself.'],
        ['jessamy', 'The Festival Grounds gate. I appear to have lost them. Just now. Here.'],
        ['jessamy', 'I have never lost anything in my life. I have never once broken an order. I need you to check my reasoning.'],
        ['jessamy', 'One: the order says clear the district. It\'s clear. Two: keep it clear of the public. Three: you closed a rift. You aren\'t the public. You\'re the only person in this town who knows what to do with one.'],
        { choice: [
          { label: 'It holds. Every step.', then: [
            ['jessamy', '...Thank you. Say it again. No. Once is regulation.'],
          ] },
          { label: 'It doesn\'t, and you know it. You did it anyway.', then: [
            ['jessamy', 'Yes. I know. I wanted it said out loud by somebody who wouldn\'t arrest me.'],
            ['jessamy', 'My father followed his orders. All of them. This morning I found out that isn\'t all there is to me.'],
          ] },
        ] },
        ['jessamy', 'If anyone asks, I lost them. Nobody will believe I could lie. I never have. It\'s the best cover a person could have.'],
        ['jessamy', 'I\'m going to stand at the arch and look exactly as I always do. Don\'t look at me today. I\'ll go red, and then they\'ll know.'],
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
        ['jessamy', 'I\'ve been to the Bureau. And the Library. And the Bureau again. The Charter, the bylaws, the wardens\' standing orders. Twice.'],
        ['jessamy', 'Hale asked which regulation I was looking for. I told him I\'d know it when I found it.'],
        ['player', 'What were you looking for?'],
        ['jessamy', 'Something that says I can\'t. That a warden of the left-hand post isn\'t to stand at somebody\'s gate every night when no round goes past it.'],
        ['narrator', 'She takes your hand the way she would take a report: with both of hers, carefully, so nothing falls out.'],
        ['jessamy', 'I looked for a regulation against this. I looked for a week. There isn\'t one. I\'d like that noted.'],
      ],
    },
    { id: 'jessamy_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'Hearth-day. Her father\'s lantern is clean on the bench beside her, and she has a single sheet of paper on her knee, written in her best hand.'],
        ['jessamy', 'The Bureau lost the old next-of-kin form. I\'ve written a new one. It\'s very simple.'],
        ['jessamy', 'There\'s space for a name, a relationship and instructions on who to send looking if you don\'t make it back down the road.'],
        ['jessamy', 'Nobody went looking, the night the sky broke. Everybody waited for an order. I\'m not having that. Not for you.'],
        ['jessamy', 'Relation: family. Not by blood. By standing order, which I\'ve issued, and which can\'t be rescinded, because I\'ve lost the form for rescinding it.'],
        ['jessamy', 'I looked for a regulation that says you can choose your family. There isn\'t one, either way. So I\'m choosing. I\'d like that noted.'],
      ],
    },
  ],

  romance: {
    // The turn at 5 hearts (after her 5-heart event; it must not lean on it).
    turn: [
      ['jessamy', 'I need to ask you something procedural.'],
      ['jessamy', 'You\'re in my book. Not the Bureau\'s. Mine. The little one, with the good paper.'],
      ['jessamy', 'Every entry needs a heading. Yours hasn\'t got one. I\'ve left a space, and it\'s been bothering me for a month.'],
      ['jessamy', 'So, for the record, what should I write in that space?'],
    ],
    more: [
      ['jessamy', '...Something more. Right. Noted. Noted.'],
      ['jessamy', 'I\'m going to write that down very neatly, and then I\'m going to go and stand at my post for a while.'],
      ['jessamy', 'I\'m not smiling. This is my— no. I am. Log it.'],
    ],
    kin: [
      ['jessamy', 'Family. ...Next of kin. There\'s a form for that. I\'ve filled it in for one person before, and he\'s on the last page of a very old book.'],
      ['jessamy', 'You can be the second. I\'ll use my good pen.'],
    ],
    later: [
      ['jessamy', 'Not known at this time. That\'s a perfectly good heading. I use it constantly. I\'ll leave a space under it.'],
    ],
    change: {
      more: 'Amended: something more. I\'ve crossed the old heading out with a ruler, so it\'s clear I meant it.',
      kin: 'Amended: family. ...Good. That\'s a good heading. It\'s the one I\'d have given my father.',
    },
    places: [
      { map: 'town', near: 'tf_arch_w', lines: [
        ['jessamy', 'This is my post, on the left. I\'m here every day from six till two.'],
        ['jessamy', 'I\'ve stood here so long the stones have two dips where my boots go. Look. Regulation width apart.'],
        ['jessamy', 'Stand in them. ...Facing out. That\'s what I see all day.'],
        ['jessamy', 'It\'s better with somebody standing there who isn\'t me. I didn\'t know that until just now.'],
      ] },
      { map: 'forest', near: 'wood_road', lines: [
        ['jessamy', 'The wood road. My father\'s round came out this far and turned at the last lamp.'],
        ['jessamy', 'When I was small he carried me on his shoulders and I held the lantern. I thought I was the watch.'],
        ['jessamy', 'I wasn\'t. I was a child with a lamp. ...I\'d like to be that again for about a minute. Don\'t look.'],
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
        ['narrator', 'Eighteen hundred exactly. Jessamy has not come in uniform. She has come in a dress, very well pressed, and boots, very well polished.'],
        ['jessamy', 'It was my mother\'s. It\'s regulation length. I measured. Don\'t say anything about it.'],
        ['player', 'You look—'],
        ['jessamy', 'Don\'t. I\'ll go red, and then I\'ll have to leave and write a report on why.'],
        ['narrator', 'She eats everything on her plate in order, left to right, and then looks at the empty plate as if it has done something wonderful.'],
        ['jessamy', 'I\'ve never been off duty at a table before. I usually eat standing up. This is much better. I\'m going to need a new regulation.'],
      ],
      [
        ['jessamy', 'I\'ve brought the bylaws. Not to read. So you can see I haven\'t brought them out. They\'re in the bag, and the bag is shut.'],
        ['jessamy', '...Bylaw forty-four, by the way: nobody to make a warden laugh while she\'s eating. It\'s a choking hazard. I wrote it just now.'],
        ['narrator', 'You make her laugh anyway. It is a short, startled sound, as if it got out without signing.'],
        ['jessamy', 'That\'s going in the log. Under incidents.'],
        ['narrator', 'She reaches across and straightens your fork, and then doesn\'t take her hand back.'],
        ['jessamy', 'Same time next week. That isn\'t a question. I\'ve put it on the roster.'],
      ],
    ],
    festival: {
      yes: '{fest}. I\'m on the duty list. I\'ll swap with Hale. He owes me nine proofreadings. Yes.',
      no: 'I\'m on the arch for {fest} this time. I couldn\'t get it swapped. Come and stand near it. That isn\'t nothing.',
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
        ['jessamy', 'This is for your mantel. Don\'t argue. It\'s a requisition.'],
        ['narrator', 'A brass whistle on a cord, worn bright where a thumb has held it, with the old town watch\'s crest stamped small on the side.'],
        ['jessamy', 'My father\'s. Every watchman had one. One blast for help, two for fire, three for come quick, I\'ve found something.'],
        ['jessamy', 'There\'s no watch to hear it now. Blow it anyway. I\'ll come. That isn\'t regulation. That\'s me.'],
      ],
      look: [
        'Captain Thorpe\'s watch whistle, brass, on the mantel. One blast for help, two for fire, three for come quick.',
        'It has never been blown in this house. Jessamy checks it is still there every evening, and straightens the cord.',
      ],
    },
    vowed: [
      ['jessamy', 'Noted. Witnessed. Filed. In that order.'],
      ['jessamy', 'I\'ll bring my things over when there\'s room. A halberd, a lantern, a very old book and nine pairs of identical boots. Don\'t comment on the boots.'],
      ['jessamy', '...I\'m going red. I\'m allowed. I\'ve checked.'],
    ],
    kinVowed: [
      ['jessamy', 'Signed, in my good pen. I\'m keeping the form with the most important paper I own. It\'s the right place for it.'],
      ['jessamy', 'Family. Standing order. Nobody can rescind it. I\'d like to see them try.'],
    ],
    wait: 'Understood. I\'ll keep the entry open. I keep things open very tidily.',
    home: {
      breakfast: [
        'Five forty-five. I\'m due at the arch at six. Your tea\'s made. It\'s on the left. Everything\'s on the left now.',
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
      'Supper. Eighteen hundred. I\'ll be at your gate at eighteen hundred. Not before. Early is just a different way of being late.',
      'Yes. I need to be away by twenty to nine for the round. I\'m telling you now, so it doesn\'t look like a judgement on the food.',
    ],
    busy: [
      'The arch, then Hale\'s roster, then the round. There\'s no gap in that. I\'ve looked for one. Ask me another day.',
      'Not tonight. I\'m rewriting a report that was right the first time and nobody believed. Another night. I mean that procedurally.',
    ],
    arrive: ['Eighteen hundred. On the bell. You can check.'],
    seated: ['I\'ve taken the chair with its back to the wall. Old watch habit. I see the door and you see the window. It isn\'t rude. It\'s coverage.'],
    alone: ['Just me. ...That\'s fine. I\'m good at being the only one at a post.'],
    taste: {
      love: ['You made this? I\'m going to need a moment. I take good news standing up.'],
      like: ['Good. Honest. Seasoned correctly. I\'d sign off on this.'],
      neutral: ['Thank you. It\'s hot and it\'s on time. That\'s two things more than the barracks manage.'],
      dislike: ['I\'ll eat it. I\'ve eaten worse on duty. That isn\'t a compliment, and I\'m sorry, and I\'m eating it.'],
    },
    private: [
      [['jessamy', 'I don\'t do this. Supper at somebody\'s house. I eat at Agathe\'s standing up, or on the bench by the arch.'],
        ['jessamy', 'There are rules for being a guest. Bring nothing that needs a plate. Leave before your host yawns. Compliment the bread.'],
        ['jessamy', 'The bread is very good.'],
        ['narrator', 'She sits very straight, and every so often she remembers she\'s allowed not to, and doesn\'t.'],
        ['jessamy', '...Ask me again. I\'ll know the rules better. I\'ll still sit like this.']],
      [['jessamy', 'Can I tell you something I\'ve never logged?'],
        ['jessamy', 'I\'m funny. I\'m very funny. I decided a warden can\'t be, so I put it all in the margins.'],
        ['jessamy', 'Hale\'s poems go back to him with notes. He thinks they\'re corrections. Half of them are jokes. He\'s never once noticed.'],
        ['narrator', 'She tells you one of them. It is in fact very funny, and she looks furious that you laughed.'],
        ['jessamy', 'Don\'t. If word gets out, I\'ll have to be funny on duty, and then where would we be?']],
      [['jessamy', 'I sleep in my father\'s house. I keep his room exactly as he left it. That isn\'t sentiment. It\'s inventory.'],
        ['jessamy', '...It\'s sentiment.'],
        ['jessamy', 'You can hear people talking all over the house. At mine it\'s just me and the ticking of the clock.'],
        ['narrator', 'She looks at the fire a long while, as if she has been posted to it.'],
        ['jessamy', 'I\'m staying for the washing-up. Then the round. Then I\'ll walk back past your gate. It isn\'t on the way. I\'ll walk past it anyway.']],
    ],
    stood: [
      'I was at your gate at eighteen hundred. I stood until twenty to nine and went on my round. I\'m not upset. I\'m precise.',
      'You weren\'t in. I left a note under the door. It\'s in triplicate. Keep one.',
    ],
  },
};

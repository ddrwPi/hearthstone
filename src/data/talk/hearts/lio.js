// lio on the romance road (hearts/index.js has the shape). Placeholders for Drew.
// Her 3 and 5 stay in _events.js (the daylight moonpetal; the dawn walk and the tea on the stone), and her 7 stays
// locked there for Chapter 6. Here: the vow at 10, and courting. Her supper entry is in _supper.js and her
// walking-out lines in outings.js. She already gave a potted moonpetal at her first supper (keepsakes.js), so her
// courting keepsake is something else.
// Voice: fast, self-interrupting, plant tangents (story/characters.md). Nothing here knows about her Mark or her
// grandmother's fate, and the name of her village is left unsaid (AUDIT_2026-12-17.md).
export default {
  id: 'lio',
  events: [
    // The Hearthbond, in canon words: the pond after dark, the lamp left unlit.
    { id: 'lio_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'Evening at the pond. The sun has gone behind the roofs, and Lio, who is always home before dark, is still here.'],
        ['lio', 'Don\'t say it. I know what time it is. I\'ve watched it get later for an hour. I\'ve watched every single minute of it.'],
        ['lio', 'I stayed out on purpose. I wanted to see if I could. I\'ve brought the lamp, look. I haven\'t lit it.'],
        ['narrator', 'The light goes out of the sky the way it does, a little at a time and then all at once. Lio holds very still.'],
        ['lio', 'When I was small I was somewhere very dark for a long time. I don\'t talk about it. ...I\'m talking about it.'],
        { choice: [
          { label: 'Light the lamp.', then: [
            ['narrator', 'You reach for it. She puts her hand over yours.'],
            ['lio', 'Not yet. I want to see how long I can, with you here. ...Longer than I thought. It\'s already longer than I thought.'],
          ] },
          { label: 'Take her hand.', then: [
            ['narrator', 'She grips your hand hard enough to hurt, and then less, and then she just holds it.'],
            ['lio', 'Oh. That\'s better. That\'s so much better. Why did nobody tell me that\'s how it works?'],
          ] },
        ] },
        ['lio', 'I\'ve been brave in daylight my whole life. Daylight\'s easy. Everyone\'s brave at noon.'],
        ['lio', 'I don\'t want to be brave at night. I want to be with someone. I think that\'s what brave turns into, if you let it.'],
        ['narrator', 'Out on the water a frog starts up, and then another. Lio laughs, a little wetly.'],
        ['lio', 'That\'s Abbot. He\'s never seen me out this late. He\'s scandalised.'],
        ['lio', '{name}. Will you be the person I\'m not scared of the dark with?'],
      ],
      reward: { power: 30 },
    },
    // Sworn kin: the dawn walk again, and a second cup.
    { id: 'lio_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'Root-day, before dawn. Lio knocks at your door with one lamp lit and one dark, and two cups balanced on top of the flask.'],
        ['lio', 'Two cups today. Don\'t ask yet. Walk first. Ask at the stone.'],
        ['narrator', 'At the stone she tips out last week\'s cup and fills it fresh, as always. Then she fills the second cup and puts it in your hands.'],
        ['lio', 'I\'ve brought a cup down here for somebody who isn\'t here for a very long time. I\'ll keep bringing it. That isn\'t changing.'],
        ['lio', 'But I\'ve noticed I fill it and then look round to see if you\'re behind me. Every week. As if you\'re the other half of the habit.'],
        { choice: [
          { label: 'Drink it.', then: [
            ['narrator', 'It is far too strong. You drink all of it.'],
            ['lio', 'You drank it. All of it. Gran would have liked that. She\'d have said you were one of ours.'],
          ] },
          { label: 'Share it with the stone.', then: [
            ['narrator', 'You tip half of it into the cup on the stone, and keep the rest. Lio makes a small sound.'],
            ['lio', 'Half for her and half for you. ...That\'s exactly right. How did you know that\'s exactly right?'],
          ] },
        ] },
        ['lio', 'Family\'s who you\'re born to. Partly. It\'s also who walks you down to the water in the dark and doesn\'t make a fuss.'],
        ['lio', 'I want to leave a lamp lit for you, every night. And I want to know somebody\'s leaving one for me.'],
        ['lio', 'Will you be my family? The person I\'m not scared of the dark with. Not like that! Like kin. Like the very best kind.'],
      ],
      reward: { power: 30 },
    },
  ],
  romance: {
    // After her 5-heart event (the dawn walk): love_interests.md puts the turn on the dawn walk, at the stone.
    turn: [
      ['narrator', 'Root-day again, before dawn. You carry the second lamp, as promised. Lio talks the whole way down to the reeds and goes quiet at the stone.'],
      ['lio', 'You came back. I half thought you\'d say yes and then sleep through it. People do. I would. I\'d feel awful about it.'],
      ['narrator', 'She fills the cup. Then she sits down on the stone beside it, which she has never done, and pats the space next to her.'],
      ['lio', 'I know what you are to the town. Brave fool. Splinter collector. I don\'t know what you are to me, and I\'d like to, because it\'s started to matter, and things that matter I write down.'],
      ['lio', 'So— what are we? No. Don\'t— yes. Tell me. I\'ll hold the lamp.'],
    ],
    more: [
      ['lio', 'Oh. Oh! Something more. I was hoping, and then I told myself not to hope, and then I hoped anyway, which is what hope\'s for.'],
      ['lio', 'My gran would have liked you. She\'d have made you tea far too strong, and you\'d have drunk it, and she\'d have known.'],
      ['narrator', 'The sky goes pale over the reeds. Lio forgets to blow the lamp out.'],
    ],
    kin: [
      ['lio', 'Family. Oh, {name}. I haven\'t had family since I was small. I\'ve had the Orchard House, and Agathe, and plants.'],
      ['lio', 'Family\'s the people whose cup you fill when they\'re not there. In case. ...I\'ll fill yours. You fill mine.'],
    ],
    later: [
      ['lio', 'That\'s all right! Not everything flowers in its first year. Some things take two. Moonpetals take three, actually— I\'ll stop.'],
    ],
    change: {
      more: 'Something more, now? I\'m— yes. I need to sit down. I\'m already sitting. I need to sit down more.',
      kin: 'Family, then. That isn\'t less. Family\'s the deepest roots there are. I\'m a herbalist, I\'d know.',
    },
    // She walks out by day (outings.js COMPANY: nine till five), so every one of these is in daylight.
    places: [
      { map: 'town', near: 'pond', lines: [
        ['lio', 'This is my pond. Not mine. Everybody\'s. But I\'m here every morning and every evening, so the frogs think it\'s mine.'],
        ['lio', 'That one\'s Abbot. That one\'s Second Abbot. I ran out of names. Don\'t tell them.'],
        ['narrator', 'She trails her fingers in the water and flicks a few drops at you, and looks astonished at herself.'],
        ['lio', 'Sorry! I don\'t know why I did that. I\'m going to do it again.'],
      ] },
      { map: 'forest', near: 'ford_bank', lines: [
        ['lio', 'Watercress! Look at it all. Don\'t eat it raw. I know you were about to.'],
        ['lio', 'Running water\'s good for thinking. Still water just hands you your own face back. This goes somewhere.'],
        ['narrator', 'She takes off her boots, wades in to the ankles, gasps at the cold, and refuses to come out on principle.'],
        ['lio', 'It\'s fine! It\'s bracing! Hold my hand. It\'s very bracing.'],
      ] },
      { map: 'forest', near: 'camp_fire', lines: [
        ['lio', 'The burners\' old fire. Ash makes good soil. Everything round here comes back greener than it was.'],
        ['lio', 'I like places that got burnt and grew back. I think they know something the rest of us don\'t.'],
        ['narrator', 'She sits close enough that your shoulders touch, and stays there long after the warmth has stopped being the reason.'],
      ] },
    ],
    supper: [
      [
        ['narrator', 'Supper for two. Lio arrives with flowers, a jar of something green, and her lamp, already lit, though it\'s still light out.'],
        ['lio', 'It\'s for after. I don\'t need it now. I\'m being prepared. Prepared is like brave, only earlier.'],
        ['lio', 'The jar\'s mendleaf. It\'s for the table. Not to eat! For looking at. Something growing on a table makes the food taste better. That\'s science. That\'s my science.'],
        ['player', 'You\'ve moved the plate so you can see the jar.'],
        ['lio', 'I have, haven\'t I. I\'m looking at you over the top of it. That isn\'t science. That\'s just me.'],
        ['narrator', 'Halfway through supper she leans across and blows her own lamp out, and doesn\'t seem to notice she has.'],
      ],
      [
        ['narrator', 'The second supper. Lio arrives soaked through and delighted about it.'],
        ['lio', 'Everything\'s drinking! The whole garden. Yours too, I checked on my way up. Your garden says hello.'],
        ['lio', 'I\'ve made us a tea. A proper one. Not too strong. Gran liked it too strong, but this one\'s ours, so it can be how we like it.'],
        ['narrator', 'You drink it. It is far too strong.'],
        ['lio', '...I made it too strong. I always make it too strong. I think that\'s just how I love people.'],
        ['lio', 'Oh. I said love. At supper. Out loud. Can we— no. I\'m leaving it there. It\'s true. I\'m leaving it.'],
      ],
    ],
    festival: {
      yes: 'The {fest}? With you? Yes! I\'ll bring flowers. I\'ll bring too many flowers. I\'m warning you now.',
      no: 'Oh, I can\'t this time! I\'ve promised to do the tea at the {fest}, and if I leave someone else will make it, and they\'ll make it weak. Ask me earlier next time!',
      day: [
        ['narrator', 'The {fest}. Lio has flowers in her hair, flowers in her pockets, and a flower behind your ear before you have said hello.'],
        ['lio', 'I\'ve done everyone\'s hair. Not everyone\'s. Everyone who stood still. You stood still. That\'s on you.'],
        ['lio', 'When it gets dark later, stand on my left. That\'s the side the dark comes from. I\'ve decided.'],
      ],
    },
    // Not the moonpetal (that came to her first supper): a jar of seeds, for knowing there's a next year.
    keepsake: {
      name: 'Jar of Seeds', spot: 'mantel',
      lines: [
        ['narrator', 'Lio comes up the path carrying a glass jar in both hands, as if it might spill. It is full of seeds, every kind, in coloured layers.'],
        ['lio', 'It\'s seeds. A spoonful from every plant in the shop. Labelled. Sort of labelled. Some of them just say “?”.'],
        ['narrator', 'She has stuck a paper label on the lid, in her round hand: NEXT YEAR.'],
        ['lio', 'It\'s for the mantel. Not for planting. Well, for planting one day. It\'s for knowing there\'s a next year. I like having that on a shelf somewhere.'],
      ],
      look: [
        'A glass jar of seeds in coloured layers, lidded, and labelled in Lio\'s round hand: NEXT YEAR.',
        'A few of the little packets inside are marked only with a question mark. Lio says those are the hopeful ones.',
      ],
    },
    vowed: [
      ['lio', 'You said yes. You said it! In the dark! I heard it in the dark and it didn\'t sound frightening at all.'],
      ['narrator', 'She lights the lamp at last, and holds it up between you, and laughs at whatever she sees.'],
      ['lio', 'I\'m going to have to move a great many plants. I\'m warning you now. Your windowsills aren\'t ready.'],
    ],
    kinVowed: [
      ['lio', 'Family. Sworn and everything. I\'m going to cry, and then I\'m going to make tea, and the tea\'s going to be salty, and I don\'t care.'],
      ['lio', 'There\'ll always be a cup for you. On every stone I\'ve got.'],
    ],
    wait: 'That\'s all right. I\'ve waited in the dark before. This is a much nicer kind of waiting.',
    home: {
      breakfast: [
        'Off to the pond. Frogs at six. The kettle\'s on. The kettle\'s always on. It\'s our kettle now, I keep forgetting.',
        'Have you eaten? You haven\'t. I watched you not eat. Sit down. I\'m the herbalist. It\'s a ruling.',
        'I moved your boots to dry by the fire and put a pot where they were. The pot\'s much happier. Your boots will adjust.',
        'If I\'m not home by dark I\'ll be home by dark. I\'m always home by dark. It\'s a nicer dark now. It knows where I live.',
      ],
      evening: [
        'I came up the road and the lamp was already lit. You lit it. I stood at the gate for a whole minute just looking.',
        'Don\'t tell anyone, but some nights now I forget to light the second lamp. I just forget. Isn\'t that something?',
        'Everybody in town has a bandage on and not one of them listened. Sit with me. Don\'t say anything about plants. ...Say something about plants.',
        'I\'ve put a cup by your chair. It\'s cold. Everything I save for you goes cold. I\'m going to keep saving it anyway.',
      ],
    },
  },
};

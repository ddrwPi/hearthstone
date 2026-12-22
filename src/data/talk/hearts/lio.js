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
    // The Hearthbond: the pond after dark, the lamp left unlit.
    { id: 'lio_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'The sun has gone down behind the roofs. Lio is still by the pond, turning an unlit lamp over in her hands.'],
        ['lio', 'I know, I know, it\'s late. I\'ve spent the last hour watching the sun go down.'],
        ['lio', 'I stayed out on purpose. I wanted to see if I could. Look, I brought my lamp and I haven\'t even lit it yet.'],
        ['narrator', 'The light goes out of the sky the way it does, a little at a time and then all at once. Lio holds very still.'],
        ['lio', 'When I was little, I spent a long time somewhere very dark. I don\'t usually tell anyone about it. ...I suppose I\'m telling you now.'],
        { choice: [
          { label: 'Light the lamp.', then: [
            ['narrator', 'You reach for it. She puts her hand over yours.'],
            ['lio', 'Not yet. I want to see how long I can go without it while you\'re here. ...I\'ve already lasted longer than I thought I would.'],
          ] },
          { label: 'Take her hand.', then: [
            ['narrator', 'She grips your hand hard enough to hurt, and then less, and then she just holds it.'],
            ['lio', 'Oh. That\'s better. That\'s so much better. Why did nobody tell me that\'s how it works?'],
          ] },
        ] },
        ['lio', 'You know what the worst part is? All the way home I\'m thinking, hurry, hurry, the sun\'s going down.'],
        ['lio', 'Tonight I was hoping we could stay a bit longer.'],
        ['narrator', 'Out on the water a frog starts up, and then another. Lio laughs, a little wetly.'],
        ['lio', 'That\'s Abbot. He\'s never seen me out this late. He\'s scandalised.'],
        ['lio', '{name}, I\'d like to spend the rest of my evenings with you. All of them. Would you like that too?'],
      ],
      reward: { power: 30 },
    },
    // Sworn kin: the dawn walk again, and a second cup.
    { id: 'lio_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'Before dawn on Root-day, Lio knocks at your door with a lamp, a flask and a cup tucked under her arm.'],
        ['lio', 'I\'ve brought an extra cup. You\'ll see why when we get to the stone.'],
        ['narrator', 'At the water\'s edge, she rinses out the cup on the stone and pours a little tea into it. She fills the extra cup and hands it to you.'],
        ['lio', 'I\'ve been bringing Gran tea here for years. I used to go straight home after I poured it.'],
        ['lio', 'But lately, every time I fill her cup, I turn round to see if you\'re coming. I didn\'t even realise I was doing it.'],
        { choice: [
          { label: 'Drink it.', then: [
            ['narrator', 'It is far too strong. You drink all of it.'],
            ['lio', 'You drank it. All of it. Gran would have liked that. She\'d have said you were one of ours.'],
          ] },
          { label: 'Share it with Gran.', then: [
            ['narrator', 'You tip half of it into the cup on the stone, and keep the rest. Lio makes a small sound.'],
            ['lio', 'Half for her and half for you. ...That\'s exactly right. How did you know that\'s exactly right?'],
          ] },
        ] },
        ['lio', 'I already think of you as family. It took me a while to realise that was what I\'d been missing on these walks.'],
        ['lio', 'I want to leave a lamp lit for you, every night. And I want to know somebody\'s leaving one for me.'],
        ['lio', 'Will you be my sworn kin? I\'d like us to be family for good.'],
      ],
      reward: { power: 30 },
    },
  ],
  romance: {
    // After her 5-heart event (the dawn walk): love_interests.md puts the turn on the dawn walk, at the stone.
    turn: [
      ['narrator', 'Root-day again, before dawn. You carry the second lamp, as promised. Lio talks the whole way down to the reeds and goes quiet at the stone.'],
      ['lio', 'You came back! I nearly knocked on your door twice. It\'s an awful hour to be up, even for me.'],
      ['narrator', 'She fills the cup. Then she sits down on the stone beside it, which she has never done, and pats the space next to her.'],
      ['lio', 'I was looking forward to this all week. Do you know how strange it is to look forward to walking in the dark?'],
      ['lio', 'When you look at me, do you see a friend? Family? Or... well, I\'d rather hear you say it.'],
    ],
    more: [
      ['lio', 'Oh! I was hoping you\'d say that. I tried to talk myself out of getting my hopes up all the way here.'],
      ['lio', 'Gran would have liked you. She\'d have made you tea far too strong and watched to see if you\'d drink it.'],
      ['narrator', 'The sky goes pale over the reeds. Lio forgets to blow the lamp out.'],
    ],
    kin: [
      ['lio', 'Family. Oh, {name}. I haven\'t had family since I was small. I\'ve had the Orchard House, and Agathe, and plants.'],
      ['lio', 'Gran always poured me a cup, even if I wasn\'t there yet. I\'ll save you one, too.'],
    ],
    later: [
      ['lio', 'That\'s all right. Take your time. I waited three years for my first moonpetal to flower. Oh, I don\'t mean there\'s a deadline!'],
    ],
    change: {
      more: 'Yes! Oh, I had a whole speech ready in case you asked, and now I can\'t remember a word of it.',
      kin: 'Family, then. You know how much it means to me to have someone I can call family.',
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
        ['lio', 'Watercress! Look at it all. I\'ll take a little home for soup.'],
        ['lio', 'I love the sound of the water here. Do you think it\'s too cold to go in?'],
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
        ['narrator', 'There\'s a jar of green shoots between you, beside a vase of flowers. Lio checks the wick of the lamp she\'s brought.'],
        ['lio', 'I lit the lamp in case it got dark on the walk. Lately I\'ve been finding my way with just the one.'],
        ['lio', 'That\'s mendleaf in the jar. I thought the table could use a bit of green. Mind you, it looks rather a lot like salad. Please don\'t eat it.'],
        ['player', 'You\'ve moved the plate so you can see the jar.'],
        ['lio', 'I have, haven\'t I? I can see you over the top of it, too. That part\'s just for me.'],
        ['narrator', 'Halfway through supper she leans across and blows her own lamp out, and doesn\'t seem to notice she has.'],
      ],
      [
        ['narrator', 'Lio sets a teapot between you. Her sleeves are soaked to the elbows.'],
        ['lio', 'I was watering the garden. The spout fell off the can and I got as much as the plants did.'],
        ['lio', 'Try the tea! I\'ve made it a bit milder than Gran used to. I think you\'ll like it.'],
        ['narrator', 'You drink it. It is far too strong.'],
        ['lio', 'Oh dear. Just like Gran\'s. I always put an extra spoonful in for the people I love.'],
        ['lio', 'I mean you, {name}. I love you. Even if you leave the tea.'],
      ],
    ],
    festival: {
      yes: 'The {fest}? With you? Yes! I\'ll bring flowers. I\'ll bring too many flowers. I\'m warning you now.',
      no: 'Oh, I can\'t this time! I\'ve promised to do the tea at the {fest}, and if I leave someone else will make it, and they\'ll make it weak. Ask me earlier next time!',
      day: [
        ['narrator', 'The {fest}. Lio has flowers in her hair, flowers in her pockets, and a flower behind your ear before you have said hello.'],
        ['lio', 'I\'ve done everyone\'s hair. Not everyone\'s. Everyone who stood still. You stood still. That\'s on you.'],
        ['lio', 'Will you walk home with me when we\'re done? I like having someone to talk to after dark.'],
      ],
    },
    // Not the moonpetal (that came to her first supper): a jar of seeds, for knowing there's a next year.
    keepsake: {
      name: 'Jar of Seeds', spot: 'mantel',
      lines: [
        ['narrator', 'Lio brings you a glass jar packed with little paper envelopes. A few bright seeds have slipped out and settled at the bottom.'],
        ['lio', 'There\'s a packet from every plant in the shop. They\'re all labelled! Except the ones I marked with a question mark.'],
        ['narrator', 'She has stuck a paper label on the lid, in her round hand: NEXT YEAR.'],
        ['lio', 'Keep it on the mantel till we\'re ready to plant them. I like looking at it and thinking about next year\'s garden.'],
      ],
      look: [
        'A glass jar of seed packets with NEXT YEAR written on the lid in Lio\'s round hand.',
        'A few of the little packets inside are marked only with a question mark. Lio says those are the hopeful ones.',
      ],
    },
    vowed: [
      ['lio', 'You said yes! Oh, {name}, I\'m so glad. I\'ve been practising how to ask you for days.'],
      ['narrator', 'Lio takes your hands in hers and laughs.'],
      ['lio', 'I\'m going to have to move a great many plants. I\'m warning you now. Your windowsills aren\'t ready.'],
    ],
    kinVowed: [
      ['lio', 'Family. Oh, Gran would have been so pleased. She\'d have put the kettle on the minute you said yes.'],
      ['lio', 'From now on, I\'ll bring a cup for you every time I go down to the stone.'],
    ],
    wait: 'That\'s all right. I\'ve waited in the dark before. This is a much nicer kind of waiting.',
    home: {
      breakfast: [
        'Off to the pond. Frogs at six. The kettle\'s on. The kettle\'s always on. It\'s our kettle now, I keep forgetting.',
        'There\'s time for breakfast, isn\'t there? I\'ll put the kettle on.',
        'I moved your boots to dry by the fire and put a pot where they were. The pot\'s much happier. Your boots will adjust.',
        'I\'ll be home before dark, as usual. I don\'t hurry quite so much these days. I know I\'ll see our lamp at the end of the road.',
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

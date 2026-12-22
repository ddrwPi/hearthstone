// Maddy Ashby on the romance road (hearts/index.js has the shape; story/love_interests.md, "Maddy Ashby").
// No fork. Wren is her daughter and your friend, and has opinions at volume (wren.js). Her 5-heart event is her turn.
// Her 7 waits for Corrie to come home (Chapter 5). Text only; every line a placeholder for Drew.
export default {
  id: 'maddy',
  events: [
    // 3: she feeds you at the kitchen door at midnight and refuses thanks.
    { id: 'maddy_heart3', hearts: 3,
      lines: [
        ['narrator', 'Past midnight. The inn is dark but for one square of light: the kitchen door, propped open with a sack of onions.'],
        ['maddy', "I can hear your stomach from here. Sit on the step, will you? Agathe's just washed the floor."],
        ['narrator', 'A bowl arrives in your hands before you have finished sitting. Then bread. Then a spoon, as an afterthought.'],
        ['maddy', "There's plenty of stew left, and the bread's still good if you dip it in. Go on."],
        { choice: [
          { label: 'Thank you, Maddy.', then: [
            ['maddy', "Save your thanks, love."],
            ['maddy', "If you want to make a cook happy, ask for seconds."],
          ] },
          { label: 'Eat, and say nothing.', then: [
            ['narrator', 'You eat. She watches you do it the way other people watch a fire catch.'],
            ['maddy', "An empty bowl. Best thanks a cook can get."],
          ] },
        ] },
        ['player', "What keeps you up this late?"],
        ['maddy', "Some nights I can't settle till I've checked the kitchen. I know where everything ought to be down here."],
        ['maddy', "Everybody in this inn is asleep, and fed. I like to know that. It's counting sheep, only the sheep have had seconds."],
        ['narrator', 'She takes the empty bowl and fills it again without asking.'],
        ['maddy', "I usually leave this door open after ten. If you're hungry, come round."],
        ['maddy', "Take a pie for tomorrow, too. That ought to keep you going."],
      ],
      reward: { item: 'hearth_pie' },
    },
    // 5, her turn: Joss, and the refugee winter. The engine asks the question when the lines end.
    { id: 'maddy_heart5', hearts: 5, turn: true,
      lines: [
        ['narrator', 'The kitchen again, late. Maddy is peeling turnips into a bucket, and has been for some time. There are a great many turnips.'],
        ['maddy', "Sit down, love. That was my husband's stool. Joss. It's all right, you can sit there."],
        ['maddy', "Ten years this autumn. We came off the last cart out of Kestrel Ford with two children, one trunk and a stockpot."],
        ['maddy', "Joss insisted on bringing that pot. Man couldn't boil an egg, but he carried it all that way. “Wherever we end up, you'll want this.”"],
        ['maddy', "Corrie sat on the flour sacks with Wren asleep in his arms. Eleven years old, and he wouldn't let anyone else take a turn holding her."],
        ['maddy', "The fever came through the rooms Agathe gave us that first winter. Joss was gone by the thaw. He never saw the spring light on the pond. He'd have pretended he didn't care for it."],
        { choice: [
          { label: 'What did you do?', then: [
            ['maddy', "Cooked. Agathe said she needed another cook. She didn't. I said I'd give her a week."],
            ['maddy', "As long as I was chopping something I didn't have to sit down and think. Ten years later, here I am."],
          ] },
          { label: 'Take a turnip and a knife.', then: [
            ['narrator', 'Your first strip of peel comes off far too thick. She watches it, and says nothing about it, which costs her.'],
            ['maddy', "That's how I got through it, too. Kept my hands busy. Agathe said she needed a cook for a week and I never left."],
          ] },
        ] },
        ['maddy', "I never told Wren how hard that first winter was. She was seven. I keep meaning to tell her now she's older."],
        ['narrator', 'She lays the knife across the bucket of peelings.'],
        ['maddy', "It's easy talking to you, {name}. I find myself listening for your step at that door. I wonder sometimes, how do you feel about me?"],
      ],
    },
    // 7: Corrie comes home, and she does not know what to say; she asks you to sit at the table so that somebody
    // is talking. Written with Chapter 5, when he is found.
    { id: 'maddy_heart7', hearts: 7, locked: 'Chapter 5' },
    // 10: the Hearthbond. "Eat first. Talk after." You have eaten. She has nothing left to hide behind.
    { id: 'maddy_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'The inn kitchen after closing. Two bowls on the scrubbed table, two spoons, and a chair pulled out for you that has clearly been pulled out for some time.'],
        ['maddy', "Sit. Eat first. Talk after."],
        ['narrator', 'There is a pie on the side. You look at it.'],
        ['maddy', "That's for after. Everything good is for after. Eat the stew."],
        ['narrator', 'You eat. She does not. She wipes the clean table, moves the salt, moves it back.'],
        { choice: [
          { label: 'Sit down, Maddy.', then: [
            ['maddy', "All right, all right. I'm sitting."],
            ['narrator', 'She is perched on the very edge of the chair, ready to get up for anything at all.'],
          ] },
          { label: 'Keep eating.', then: [
            ['narrator', 'You keep eating. It is very good. She knows it is very good, and watches you find out.'],
          ] },
        ] },
        ['maddy', "I've been feeding you since you came up that road looking like a coat on a stick. If you ask Wren or Agathe, they'll tell you that's how I let people know I care."],
        ['maddy', "Joss used to say I'd let the soup do the talking till the day I died. I'd like to say this myself, just once."],
        ['maddy', "I'd like to cook for you till I'm too old to lift the pot. And then I'd like you to lift it for me."],
        ['narrator', 'You set down your spoon. Maddy leaves the empty bowl where it is and reaches for your hand.'],
        ['maddy', "Well, love? Could you see us growing old together?"],
      ],
    },
    { id: 'maddy_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'The inn kitchen after closing. Three bowls on the table. Maddy sent Wren home when she finished hers. You can still see the toes of her boots under the kitchen door.'],
        ['maddy', "Sit. Eat first. Talk after."],
        ['maddy', "Wren. Bed. ...I can hear you breathing, Wren."],
        ['wren', "I'm asleep!"],
        ['maddy', "I count the bowls I put out every night. Lately I've been counting you in with the family without even thinking about it."],
        ['maddy', "There's a peg by this door for every Ashby. I put an extra one up a month ago and told Agathe it was for a ladle. Wren didn't believe a word of it."],
        ['narrator', 'You have eaten. She takes your bowl and, for once, does not fill it again.'],
        ['maddy', "You're family to me, {name}. That means you eat here, argue here and take your turn at the washing-up. Will you be my sworn kin?"],
      ],
    },
  ],

  // Supper at your house as a guest (systems/supper.js; the shape of _supper.js). Chapter 1 safe.
  supper: {
    accept: [
      "Supper at yours? Yes, I'd like that. I'll be there at six.",
      "A night off the pot. Yes. Agathe can feed the inn for one evening. She did it for years before me.",
    ],
    busy: [
      "Not tonight. Twenty lodgers and a joint that won't roast itself. Ask again.",
      "Can't. Inn's full and Agathe's back is bad. Ask me another night. Do ask.",
    ],
    arrive: ["I'm keeping this apron off tonight. Even if something boils over, I'll sit right here."],
    seated: ["I'm glad it's just us. By the time the inn's fed I've only got enough conversation left for one."],
    alone: ["Just me? Good. I'm no company for a crowd at the end of a day. I'm fit company for one, if it's quiet."],
    taste: {
      love: ["Oh, that's good. If there's any left, I'm having seconds."],
      like: ["Very nice, love. I could get used to this."],
      neutral: ["Thank you, love. I didn't have to get out a single pot for that."],
      dislike: ["Well, I've eaten worse off the back of a cart. I'll finish my plate. That's only polite."],
    },
    private: [
      [['maddy', "I never know what to do with my hands at somebody else's table."],
        ['narrator', 'She lines up the bread, the salt and the butter in a neat row, then looks at them as if they had done it themselves.'],
        ['maddy', "At the inn I'm up and down forty times a meal. Here I'm halfway through supper and I've barely stirred."],
        ['maddy', "Wren thinks I don't eat. I eat. I eat standing up, over the pot, with a spoon. That counts."],
        ['maddy', "This counts more. Don't tell her I said so."]],
      [['maddy', "You know what I miss about sitting down to supper? Getting to eat at the same time as everyone else."],
        ['maddy', "By the time the inn's fed, mine's been sitting on the side an hour. Wren's usually asleep by the time I get home."],
        ['narrator', 'Maddy puts down her cup and glances across the table.'],
        ['maddy', "I've a whole day of things I meant to tell her, and by morning I've forgotten half of them."],
        ['maddy', "I think I'll save a few of those stories for you, if you don't mind."]],
      [['maddy', "I've stopped counting bowls in my head. At the inn I count them all night. Here I forgot. I only noticed just now."],
        ['narrator', 'The fire has burned low. Neither of you has got up to see to it.'],
        ['maddy', "I could get used to this. Trouble is, once you get used to something you miss it when it's gone."],
        ['maddy', "Right, pass me your things. I'm doing the washing-up and you're not going to stop me."],
        ['narrator', 'You try. She wins.']],
    ],
    stood: [
      "I came at six. Your door was shut and your chimney cold. I took the pie home. Wren ate it. That's on you.",
      "I waited at your gate. Do let me know next time if you've other plans. I could have been at home with Wren.",
    ],
  },

  // Walking out (data/outings.js COMPANY_LINES; she had none).
  company: {
    yes: ["Agathe can mind the pot. I'll get my shawl.", "A walk? With nobody to feed? ...Go on. Before I think better of it."],
    no: "I've got sixty people coming for supper and the onions won't chop themselves. Ask me on a quieter day.",
    done: "That was nice. I spend so much time in that kitchen, I forget how much I miss being outside.",
    home: "I'll get back. Somebody will have let the stew catch. Somebody always does.",
    town: "Back to the smoke. I can smell the inn from here. Something's catching.",
    forest: "Those mushrooms would be lovely in a stew. Leave the ones beside them well alone.",
    deepwood: "Big old trees. Quiet as a larder at midnight. I like a quiet larder.",
    camp: "Somebody cooked on this fire once. Badly, from the look of the stones.",
    ruin: "A kitchen garden ran along that wall. Thyme, I'd bet. You can still smell it.",
    ford: "Cold water. I've crossed worse with a child asleep on my shoulder.",
    hollow: "Something's still here. Like a pot that's stopped boiling but hasn't cooled.",
    hollowBram: "I never met him. I came the autumn after he went. I'd have fed him, I think. Somebody should have.",
    knoll: "See the smoke rising from the inn chimney? There are forty people waiting for their supper down there.",
    fight: ["Well! I've seen Agathe throw a drunk down the step with less fuss.", "Are you hurt? Show me. ...Fine. You'll want feeding after that."],
  },

  romance: {
    more: [
      ['maddy', "Good. I've been hoping you'd say that. Now look at me, blushing over a bucket of turnip peelings."],
      ['maddy', "Don't tell Wren. She'll know by noon anyway. Let her have the work of it."],
    ],
    kin: [
      ['maddy', "Family, then. I know how to look after family. I'll keep a bowl back for you and give you an earful if you let it go cold."],
      ['maddy', "Wren will say she knew all along. Let her."],
    ],
      later: [['maddy', "Take your time, love. I'm glad you told me the truth."]],
    change: {
      more: "Changed your mind, have you? ...Good. Mine changed a while back. I was waiting for yours to catch up.",
      kin: "Then there's always a place at my table for you. Family eats together when we can.",
    },
    places: [
      { map: 'town', near: 'plaza_e', lines: [
        ['narrator', 'At the market Maddy hefts a basket in each hand. A few traders have already begun to pack up.'],
        ['maddy', "I usually come at six in the morning, before it's all picked over. But you get the best prices just as they're packing up."],
        ['maddy', "Feel how firm that onion is. That'll keep for weeks."],
        ['maddy', "Here, take a basket, love. I've got my eye on those carrots."],
      ] },
      { map: 'town', near: 'inn_front', lines: [
        ['narrator', 'Maddy settles on the inn step and slips off her shoes. She pats the space beside her.'],
        ['maddy', "We've got ten minutes before I have to get back to the supper pots. Let's make the most of them."],
        ['maddy', "Sit. Not that close, the whole square can see. ...Fine. That close."],
        ['maddy', "Joss and I used to sit like this. Different step. I find I can say his name to you. I'll try not to wear it out."],
      ] },
      { map: 'town', near: 'pond', lines: [
        ['narrator', 'The pond, late in the afternoon, when the light lies flat across the water.'],
        ['maddy', "There, look at the light on the water. That's what I was telling you about."],
        ['maddy', "Ten years I've meant to come and look at it properly, and ten years there's been a pot on."],
        ['maddy', "...It's good. It's very good. Don't tell anybody I sat by a pond in the middle of the afternoon. I've a reputation."],
      ] },
    ],
    supper: [
      [['narrator', 'Maddy reaches across to straighten your spoon, catches herself and sits back.'],
        ['maddy', "If I get up to clear the table before you've finished, give me a nudge."],
        ['player', "You could just sit here with me."],
        ['narrator', 'She sets her hands flat on the table. A moment later, one of them creeps towards the salt.'],
        ['maddy', "There I go again."],
        ['maddy', "Here, hold my hand, love. At least that'll keep one of them out of trouble."]],
      [['narrator', 'Maddy has brought a dish wrapped in a cloth. It sits untouched at the far end of the table.'],
        ['maddy', "That's for tomorrow. I've promised myself a whole evening out of the kitchen."],
        ['maddy', "Ask me something, will you? Something that hasn't got a thing to do with food."],
        ['player', "What did you want to be, before the inn?"],
        ['maddy', "A singer. Had a voice like a gate hinge, but I didn't care who heard it."],
        ['maddy', "If you stay a bit after supper I'll sing you a verse. You'll wish you'd asked about the pie."]],
    ],
    festival: {
      yes: "{fest}? With you? ...I'll get Agathe to mind the pot. She'll ask why. I'll tell her. She'll be insufferable.",
      no: "Not this {fest}. Half the town eats at the inn on a fair day, and somebody's got to feed it. The next one. Hold me to it.",
      day: [
        ['narrator', 'Maddy turns up for {fest} without her apron. Half the town notices and the other half soon hears about it.'],
        ['maddy', "I keep reaching for a ladle. My hand doesn't know what to do with itself."],
        ['narrator', 'She solves this by taking yours.'],
        ['maddy', "There. That'll do. Don't make a face. Wren's watching from somewhere. She's always watching from somewhere."],
      ],
    },
    keepsake: {
      name: "Maddy's Wooden Spoon", spot: 'wall',
      lines: [
        ['maddy', "Here, love. I brought you my old spoon. Hang it up by the hearth, will you?"],
        ['maddy', "I've stirred every pot with it since we came off the cart. It's had more of my temper than any person living."],
        ['maddy', "It goes where I mean to be. I've another for the inn. This one's for here."],
      ],
      look: [
        "Maddy's wooden spoon, worn flat on one side from ten years of stirring. It came off the last cart with her.",
        "It hangs by the hearth where she can reach it. Twice she has, without thinking, and then pretended she hadn't.",
      ],
    },
    vowed: [
      ['maddy', "Well, we've both said it now. My knees have gone all wobbly."],
      ['maddy', "When I move in, Agathe will cry. I'll pretend not to see. Then I'll cry, and she'll pretend. That's how we do it."],
    ],
    kinVowed: [
      ['maddy', "There's a peg for your coat by the kitchen door now. Wren's carved your name on it already. Badly."],
      ['maddy', 'She calls it artistic. You\'ll see what I mean.'],
    ],
    wait: "Take your time, love. You know where to find me.",
    home: {
      breakfast: [
        "Porridge is ready. I've been up since five, and all I've had to do is make breakfast for two. I could get used to this.",
        "Eat first. Then go and be a hero, or whatever it is you do. Take the bread.",
        "I've moved your cups. They were in the wrong place. Everything was in the wrong place. It's in the right place now. You'll learn it.",
      ],
      evening: [
        "Your turn in the kitchen, love. I cooked for sixty today. I promise I'll only give advice if you ask.",
        "Ten minutes on the step, then bed. It's a better step than the inn's. Don't tell Agathe.",
        "Wren came by. She ate half the pie and told me everything you did today, twice. She's proud of you. She won't say so, so I have.",
      ],
    },
  },
};

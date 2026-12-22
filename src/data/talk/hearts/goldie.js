// Goldie Moray on the romance road (hearts/index.js has the shape; story/townsfolk.md and story/love_interests.md).
// Loud, laughing, covered in fur; sad underneath about Tess. "Kestrel Four" is a Chapter 5 word and is never said
// here, and nothing hints at Garrick's part (she thinks he is just rude). Her 7-heart dinner waits for Chapter 5.
// At 10 hearts Goldie asks you to help raise a shelter pup. Pets are adopted separately through the shelter panel.
// Placeholders for Drew.
export default {
  id: 'goldie',
  events: [
    // 3: why she started the shelter. The first dog, off the road west.
    { id: 'goldie_heart3', hearts: 3,
      lines: [
        ['narrator', 'Feeding time. Goldie has a bucket in each hand and a dog attached to each ankle.'],
        ['goldie', '{name}! Perfect timing. Hold this. Not that one, that one\'s the goat\'s. The goat will know.'],
        ['player', "How did you end up with a whole shelter full of animals?"],
        ['goldie', 'It started with one dog on the road west. Brown, one ear up, one ear thinking about it. He ran beside our cart for three days.'],
        ['goldie', 'The third night I gave him my supper. The carter said, “Now he\'ll never leave you.” I said, “Good!”'],
        { choice: [
          { label: 'What was his name?', then: [
            ['goldie', 'Pudding. I was starving, it was the best word I knew. He got very old and very round and he deserved every bit of it.'],
          ] },
          { label: 'Is he still here?', then: [
            ['goldie', 'We buried him by the yard gate. Pudding, we called him. He liked to sit there and greet everybody. Terrible guard dog. Best dog.'],
          ] },
        ] },
        ['goldie', 'After him I took in a few cats off the other carts. Then hens. Then a goat. By the time we got here I needed a yard.'],
        ['goldie', 'People leave in a hurry. They leave the kettle on, the washing out, the dog on the step. I\'m not cross with them. Honestly I\'m not.'],
        ['goldie', 'I\'m just the one who comes back for the dog.'],
        ['narrator', 'An old dog with a limp puts his good front paw on your boot and leaves it there.'],
        ['goldie', 'Oh, Admiral likes you. That means you\'re on ear-scratching duty now.'],
      ],
      reward: { power: 15 },
    },
    // 5: Tess. The Bureau says she deserted; Goldie never believed it. Not the turn (romance.turn follows it).
    { id: 'goldie_heart5', hearts: 5,
      lines: [
        ['narrator', 'Late. For once the shelter is quiet. Goldie is on the step with a letter in her lap, its capital seal already broken.'],
        ['goldie', 'Hi, {name}. Come sit with me. Every year I ask the Bureau for my sister\'s file, and every year I get this.'],
        ['goldie', '“The file of Moray, T., remains sealed. The Bureau regrets it is unable to assist. The Bureau thanks you for your continued interest.”'],
        ['goldie', '“Continued interest”! She\'s my sister.'],
        ['goldie', 'Tess was B-rank, and bossy about it. When we had to leave Kestrel Ford, she stayed behind to hold the road for the carts.'],
        ['goldie', 'She put me on a cart herself. Lifted me in like a sack of meal. I was taller than her! She didn\'t care. She never cared about facts that got in her way.'],
        ['goldie', 'Then the Bureau wrote to say she\'d deserted her post. They struck her from the Registry as if she\'d just wandered off one afternoon and forgotten to come back.'],
        { choice: [
          { label: 'Do you think she\'s alive?', then: [
            ['goldie', 'I don\'t know. But I saw her turn round and go back to the fighting. She didn\'t run.'],
          ] },
          { label: 'What was she like?', then: [
            ['goldie', 'Brave. Bossy. Terrible singer, sang anyway. She\'d run into a burning barn for a chicken and then complain about the chicken for a week.'],
          ] },
        ] },
        ['goldie', 'Everyone thinks I started the shelter for the animals. I did! Mostly.'],
        ['goldie', 'Sometimes when I hear that gate swing open, I still look up hoping it\'ll be Tess.'],
        ['narrator', 'She folds the letter into a biscuit tin that is already full of the same letter.'],
        ['goldie', 'Next year I\'m writing in red ink. Great big letters. ...I\'m glad you came by tonight.'],
      ],
      reward: { power: 20 },
    },
    // 7: after Chapter 5, she asks you to bring Garrick to dinner (story/townsfolk.md). It is written with that chapter.
    { id: 'goldie_heart7', hearts: 7, locked: 'Chapter 5' },
    // 10: the puppy and her vow.
    { id: 'goldie_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'Goldie meets you at the shelter gate with her hands behind her back and something wriggling behind them.'],
        ['goldie', 'Don\'t look. Look. No, don\'t. Okay, look.'],
        ['narrator', 'A puppy: brown, one ear up, one ear thinking about it. It sees you and loses its mind with joy.'],
        ['goldie', 'Meet Turnip. You\'re welcome to change the name. He hasn\'t answered to it once.'],
        { choice: [
          { label: 'He looks like Pudding.', then: [
            ['goldie', 'Don\'t, you\'ll set me off. ...He does, though, doesn\'t he? I swear I didn\'t plan it. Well, maybe a little.'],
          ] },
          { label: 'Turnip?', then: [
            ['goldie', 'Tobin said he ought to have a good strong name. Then he suggested Turnip. I should\'ve known.'],
          ] },
        ] },
        ['goldie', 'He\'ll stay here with his brothers. I thought the two of us could teach him a few manners.'],
        ['narrator', 'She takes a breath. For once, she isn\'t loud at all.'],
        ['goldie', 'I had a whole speech planned, and now I can\'t remember any of it. Here goes.'],
        ['goldie', 'I love you, {name}. I want to wake up next to you every morning, even when the dogs get us up at five. Would you want that too?'],
      ],
    },
    { id: 'goldie_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'Goldie meets you at the shelter gate with a puppy in her arms: brown, one ear up, one ear thinking about it.'],
        ['goldie', 'This is Turnip. You can give him a better name if you like. He doesn\'t listen to me anyway.'],
        ['goldie', 'He lives here with his brothers. I thought you might like to help me raise him.'],
        { choice: [
          { label: 'Why me?', then: [
            ['goldie', 'Because I can count on you. Even when the place is a mess and the goat\'s eaten my last clean shirt, you come back.'],
          ] },
          { label: 'Hello, Turnip.', then: [
            ['narrator', 'Turnip licks your whole face in one go.'],
            ['goldie', 'That\'s how he says hello. You should see what he does when he likes somebody.'],
          ] },
        ] },
        ['goldie', 'I had one sister. The world took her off somewhere and won\'t say where. I\'m still keeping the door open for her. I always will.'],
        ['goldie', 'I want you to know there\'s a place for you here too. You can come straight in without knocking, even if there\'s a goat in the hall.'],
        ['goldie', 'So how about it, {name}? Want to make it official and join the family?'],
      ],
    },
  ],

  // Supper at your house (_supper.js shape). The private evenings keep Tess and the first dog for her events.
  supper: {
    accept: [
      "Supper! Yes! I'll see you at six, just as soon as I've got the worst of this fur off me.",
      "At yours? I'll be there at six! The dogs will have to manage without me for one evening.",
    ],
    busy: [
      "I can't tonight! One of the dogs is about to have puppies. Ask me again when they've arrived!",
      "Oh, not tonight. The goat's got out and she's on the bathhouse roof. Don't ask how. I've stopped asking how.",
    ],
    arrive: ["I brushed off the fur before I left. Looks like some of it followed me here."],
    seated: ["No dog's sitting on my feet. I'd forgotten how cold they get!"],
    alone: ["Just the two of us? Oh, good! I always end up shouting in a crowd. Well, shouting more than usual."],
    taste: {
      love: ["Oh, that's lovely! I'm glad Admiral can't see me. I'd be growling if he tried to take any."],
      like: ["Oh, that's good. Would you mind if I had a little more?"],
      neutral: ["A whole helping to myself, and no paws reaching up over the edge of the table. Thank you!"],
      dislike: ["I think the hens would like this more than I do. Mind you, the hens will eat a boot."],
    },
    private: [
      [['goldie', "It's so quiet in here. Is it always this quiet? Nobody's barked once."],
        ['narrator', 'She keeps glancing at the door, as if something might need letting in.'],
        ['goldie', "Sorry. Habit. At home somebody's always at the door. Usually wanting in. Sometimes wanting out. Mostly the goat."],
        ['goldie', "This is nice, though. You've made it nice. Somebody set me a plate and I didn't have to share it."],
        ['goldie', "Ask me again? Next time I'll try to go a whole evening without talking about the goat."]],
      [['goldie', "Can I tell you a secret? I'm loud on purpose. It takes a fair bit of work, actually."],
        ['goldie', "When you've got forty-one animals, silence usually means trouble. So I keep talking. At least that way they know where I am."],
        ['narrator', 'She turns her cup round and round on the table and, for a long moment, says nothing at all.'],
        ['goldie', "...See? Usually I'd have said six things by now just to break the silence."],
        ['goldie', "With you, I don't feel like I have to. We can just sit here together."]],
      [['narrator', 'Goldie has taken her boots off and tucked her feet up on the chair, as if she has always eaten supper here.'],
        ['goldie', "I can't remember the last time I got comfortable in a chair. I'm always half out of my seat, waiting for someone to need me."],
        ['goldie', "Look at me now. I've got both feet up and nobody's even tried to eat my boots."],
        ['goldie', "Is this how the dogs feel when someone takes them home? Like they can finally lie down and rest?"],
        ['goldie', "Go ahead and laugh. I could fall asleep right here, and I mean that as a compliment."]],
    ],
    stood: [
      "I was at your gate at six! I waited till the dogs would've needed walking. Then I walked them. Past your gate. Twice.",
      "I waited at the gate till I had to go feed the dogs. Is everything all right?",
    ],
  },

  // Walking out with you (data/outings.js COMPANY_LINES shape).
  company: {
    yes: ["A walk! Just let me put the leads away before the dogs get ideas.", "Out? With you? Let me find my other boot. A dog has my other boot."],
    no: "I can't today! Lio's coming to look at the ferret and the ferret's hiding and I'm the only one he trusts. He's in my coat.",
    done: "That was lovely! My feet are wet and I've got burrs in places. Best day.",
    home: "I'd better get back. Forty-one mouths and one of them's the goat.",
    town: "Back in town! Everybody's dog is barking at us. That means hello.",
    forest: "Oh, the smell of it. Every dog I own would lose their mind in here. I'm losing mine a bit.",
    deepwood: "Big old trees. Something's watching us. Probably a squirrel. Big old squirrel.",
    camp: "I bet the charcoal burners had a dog. Look at that nice warm spot by the fire.",
    ruin: "See that hook by the door? Just the place to hang a lead. I wonder if they had a dog.",
    ford: "A ford! I grew up in a town with one of these. It was right there in the name.",
    hollow: "It feels sad here. It feels a bit less sad with us standing in it. I'm going to stand in it a bit longer.",
    hollowBram: "Hello, Bram. Tobin misses you. I keep thinking he could do with a dog for company.",
    knoll: "You can see the shelter roof! Wave! They can't see us. Wave anyway.",
    fight: ["That was close! Come here, let me get a look at you.", "Is it over? My hands are still shaking!"],
  },

  romance: {
    // She works up the courage to ask on the Hearth-day dog walk.
    turn: [
      ['narrator', 'Hearth-day. Every dog in the shelter is crossing the plaza at once, and Goldie is attached to four of them.'],
      ['goldie', '{name}! Quick, take the brown one\'s lead. Mind the hen! How did a hen get in there?'],
      ['goldie', 'Can I ask you something while we walk? I\'m less nervous when I\'ve got my hands full.'],
      ['goldie', 'Most people stop coming to the shelter once they\'ve got what they came for. You keep coming back to see me.'],
      ['narrator', 'Admiral loops his lead round Goldie\'s knees. She steps out of it without looking down.'],
      ['goldie', 'I look forward to it all week. And I keep wondering... what am I to you?'],
    ],
    more: [
      ['goldie', 'Oh! Here, take the rest. Quick!'],
      ['narrator', 'She hands you all four leads and puts both hands over her mouth. Above them, her eyes are wet and enormous.'],
      ['goldie', 'I was hoping you\'d say that! Admiral, did you hear? Of course you did, I just shouted it in your ear.'],
    ],
    kin: [
      ['goldie', 'Family. Oh, that\'s the best word there is. There are forty-one of us already, and we\'ve got room for one more.'],
      ['goldie', 'Here, take two more leads. If you\'re family you can help with the walk!'],
    ],
    later: [
      ['goldie', 'Don\'t know yet? That\'s fine! I\'m not in a hurry. You know that about me. Take the leads while you think.'],
    ],
    change: {
      more: "You do? Oh, that's wonderful! I want to go and tell somebody. Can I tell the dogs?",
      kin: "Family? Oh, I'd love that! You'll have to learn everyone's name. Even the hens.",
    },
    places: [
      { map: 'town', near: 'pond', lines: [
        ['narrator', 'At the pond Goldie whistles to a pair of dogs splashing in the shallows. They wag their tails and keep splashing.'],
        ['goldie', 'Every Hearth-day I tell them not to go in the pond. Every Hearth-day they go in the pond. We have an understanding.'],
        ['goldie', 'I like it here with you. It\'s the only place in town where I\'m not the loudest thing. The ducks are louder.'],
        ['narrator', 'She leans her shoulder against yours as the ducks set up a racket.'],
      ] },
      { map: 'town', near: 'shelter_front', lines: [
        ['goldie', 'Welcome to my house! Well, their house. I\'ve got a corner. It\'s a good corner. It\'s got a window.'],
        ['narrator', 'Forty-one faces at the fence, give or take a goat.'],
        ['goldie', 'You know, I get a dozen people a day asking to see the puppies. You were the first to come looking for me.'],
        ['goldie', 'I still get a little flutter when I hear you at the gate.'],
      ] },
      { map: 'forest', near: 'ford_bank', lines: [
        ['goldie', 'A ford. I grew up by a ford. It had stepping stones and a heron that bit people. I loved that heron.'],
        ['narrator', 'She takes her boots off and stands in the shallows, looking downstream.'],
        ['goldie', 'Tess used to carry me across on her back when the water was high. She said I was heavier than a cow. I was not heavier than a cow.'],
        ['goldie', '...Hold my hand on the way across? I\'m perfectly able. I\'d just like to be carried a bit. Not literally. Unless you\'re offering.'],
      ] },
    ],
    supper: [
      [['goldie', 'Hear that scratching? Admiral\'s on the step. He followed me up here and now he\'s pretending I can\'t see him.'],
        ['narrator', 'Goldie plucks a single dog hair from the front of her dress.'],
        ['goldie', 'Admiral helped pick the dress. I laid three out on the bed and he sat on the other two.'],
        ['goldie', 'I shut the bedroom door to get changed. When I came out he was already halfway up the hill.'],
        ['goldie', 'He knows the way to your house now, {name}. You\'re in trouble.']],
      [['goldie', 'Admiral\'s furious. He thinks you\'re stealing me away for the evening.'],
        ['player', 'Only a bit.'],
        ['goldie', 'Only till it\'s time for his walk. Then he gets both of us.'],
        ['narrator', 'Under the table, Goldie rests a foot on yours.'],
        ['goldie', 'There. Now you know what it\'s like to eat at my place. Only imagine four more feet.']],
    ],
    festival: {
      yes: "{fest}? With you? Yes! I'll bring the dogs. No. One dog. No dogs. One dog. We'll talk about the dog.",
      no: "I've got nobody to cover the shelter this late. Give me a bit more warning next time?",
      day: [
        ['goldie', '{fest}! With you! I\'ve brought one dog. Admiral. He\'s wearing a ribbon. He chose it.'],
        ['narrator', 'She threads her arm through yours and doesn\'t let go, even to wave, so she waves with the other one twice as hard.'],
        ['goldie', 'Tess and I used to go to every fair at the Ford. She\'d win me something and then tell everyone she\'d won it for herself.'],
        ['goldie', 'I\'ve never been to one since with somebody who was there for me. Just me. It\'s nice. It\'s so nice. Admiral, stop eating the ribbon.'],
      ],
    },
    // A collar with no dog, "for whoever's next" (love_interests.md).
    keepsake: {
      name: 'An Empty Collar',
      spot: 'wall',
      lines: [
        ['narrator', 'Goldie hangs a dog collar on a nail by your door: good leather, a little brass bell, and no dog in it.'],
        ['goldie', 'It\'s not for a dog you\'ve got. It\'s for whoever\'s next. There\'s always a next. That\'s the one thing I know.'],
        ['goldie', 'I keep one by my door too. When I see it I remember I can always squeeze in one more.'],
        ['goldie', 'I rather like the idea of seeing it when I come in here, too.'],
      ],
      look: [
        "A dog collar on a nail by the door, with a little brass bell and nobody in it. Goldie's. For whoever's next.",
        "You touch it on your way out, the way she does. The bell rings once. There's room.",
      ],
    },
    vowed: [
      ['goldie', 'Yes! Come here, you. Oh, I\'m going to get tears all over your shirt.'],
      ['narrator', 'Goldie throws both arms round you and lifts you off your feet.'],
      ['goldie', 'Wait till I tell everyone at the shelter! They\'ll hear me all the way from here.'],
    ],
    kinVowed: [
      ['goldie', 'Family. Real family. The kind that stays.'],
      ['goldie', 'I\'ll leave a lamp on for you. Come by whenever you like, even if it\'s just to sit on the step with me.'],
    ],
    wait: "Not yet? That's all right. I'm not in a hurry. I never was. I'll be right here, with the dogs, and the door open.",
    home: {
      breakfast: [
        "Morning! I've let a cat in. Only one. She was very persuasive. Eat your eggs, the hen'll want to know you ate them.",
        "Off to the shelter! I'll be back for supper, smelling of goat. You knew that when you said yes. You can't take it back.",
        "Nobody barked me awake. I woke up anyway and listened to the house. It's a very good house. It doesn't need anything. I still checked.",
      ],
      evening: [
        "I'm home! Say “welcome home”. Please. I like it more than any word I know. More than “walkies”.",
        "Twelve adoptions this season. Twelve! I told the whole plaza. Then I came home and told you, which was the part I was looking forward to.",
        "Let's put our feet up for a bit. Come sit by me. I'll even share the blanket.",
      ],
    },
  },
};

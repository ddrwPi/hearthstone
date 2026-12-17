// Goldie Moray on the romance road (hearts/index.js has the shape; story/townsfolk.md and story/love_interests.md).
// Loud, laughing, covered in fur; sad underneath about Tess. "Kestrel Four" is a Chapter 5 word and is never said
// here, and nothing hints at Garrick's part (she thinks he is just rude). Her 7-heart dinner waits for Chapter 5.
// The dog at 10 hearts is given in words only: the event grants no pet (the shelter panel is where pets come from).
// Placeholders for Drew.
export default {
  id: 'goldie',
  events: [
    // 3: why she started the shelter. The first dog, off the road west.
    { id: 'goldie_heart3', hearts: 3,
      lines: [
        ['narrator', 'Feeding time. Goldie has a bucket in each hand and a dog attached to each ankle.'],
        ['goldie', '{name}! Perfect timing. Hold this. Not that one, that one\'s the goat\'s. The goat will know.'],
        ['goldie', 'You\'ve been wanting to ask why I do all this. Don\'t say you haven\'t. You\'ve got a very asking face.'],
        ['goldie', 'On the road west there was a dog. Brown, one ear up, one ear thinking about it. He ran beside our cart for three days. Nobody fed him. Everybody watched him.'],
        ['goldie', 'Third night, I gave him my supper. The carter said, “now he\'ll never leave you.” I said “good”. Loudly. I was already loud.'],
        { choice: [
          { label: 'What was his name?', then: [
            ['goldie', 'Pudding. I was starving, it was the best word I knew. He got very old and very round and he deserved every bit of it.'],
          ] },
          { label: 'Is he still here?', then: [
            ['goldie', 'Under the yard gate. So he can see who comes in. He always liked to see who came in. He liked everybody. Terrible guard dog. Best dog.'],
          ] },
        ] },
        ['goldie', 'After him it was cats off the next carts. Then hens. Then a goat. Then whatever the gates spit out. Once you\'ve got a bit of room, everything can smell it.'],
        ['goldie', 'People leave in a hurry. They leave the kettle on, the washing out, the dog on the step. I\'m not cross with them. Honestly I\'m not.'],
        ['goldie', 'I\'m just the one who comes back for the dog.'],
        ['narrator', 'Admiral, who has been listening, puts his good front paw on your boot and leaves it there.'],
        ['goldie', 'Oh, he likes you. That\'s binding, by the way. Shelter law. You\'re on the list now. The good list.'],
      ],
      reward: { power: 15 },
    },
    // 5: Tess. The Bureau says she deserted; Goldie never believed it. Not the turn (romance.turn follows it).
    { id: 'goldie_heart5', hearts: 5,
      lines: [
        ['narrator', 'Late. For once the shelter is quiet. Goldie is on the step with a letter in her lap, its capital seal already broken.'],
        ['goldie', 'Oh. Hi. No, sit, it\'s fine. It\'s the yearly letter. Want to hear it? It\'s short. It\'s always short.'],
        ['goldie', '“The file of Moray, T., remains sealed. The Bureau regrets it is unable to assist. The Bureau thanks you for your continued interest.”'],
        ['goldie', 'Continued interest! Like she\'s a magazine.'],
        ['goldie', 'Tess was my big sister. B-rank, and bossy about it. When the Ford had to be emptied, she stayed back with the others holding it, so the carts could get out.'],
        ['goldie', 'She put me on a cart herself. Lifted me in like a sack of meal. I was taller than her! She didn\'t care. She never cared about facts that got in her way.'],
        ['goldie', 'Then the Bureau wrote. Absent from her post. Deserted. Struck from the Registry. As if she\'d just wandered off one afternoon and forgot to come back.'],
        { choice: [
          { label: 'Do you think she\'s alive?', then: [
            ['goldie', 'I don\'t know. I know she didn\'t run. Those are two different things, and I only get to know one of them.'],
          ] },
          { label: 'What was she like?', then: [
            ['goldie', 'Brave. Bossy. Terrible singer, sang anyway. She\'d run into a burning barn for a chicken and then complain about the chicken for a week.'],
          ] },
        ] },
        ['goldie', 'Everyone thinks I started the shelter for the animals. I did! Mostly.'],
        ['goldie', 'But a bit of me thinks if I keep the door open for everything that got left behind, one day the right one walks through it.'],
        ['narrator', 'She folds the letter into a biscuit tin that is already full of the same letter.'],
        ['goldie', 'Next year I\'m writing in red ink. Bigger letters. They\'ll have to read it then. ...Thanks for sitting. You\'re a good sitter.'],
      ],
      reward: { power: 20 },
    },
    // 7: after Chapter 5, she asks you to bring Garrick to dinner (story/townsfolk.md). It is written with that chapter.
    { id: 'goldie_heart7', hearts: 7, locked: 'Chapter 5' },
    // 10: a dog of your own, named by her, to be renamed by you. Then her vow.
    { id: 'goldie_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'Goldie meets you at the shelter gate with her hands behind her back and something wriggling behind them.'],
        ['goldie', 'Don\'t look. Look. No, don\'t. Okay, look.'],
        ['narrator', 'A puppy: brown, one ear up, one ear thinking about it. It sees you and loses its mind with joy.'],
        ['goldie', 'He\'s yours. I\'ve named him Turnip. You\'ll rename him. He won\'t answer to it. None of them do. That\'s how you know they\'re family.'],
        { choice: [
          { label: 'He looks like Pudding.', then: [
            ['goldie', 'Don\'t. You\'ll set me off. ...He does, though, doesn\'t he. I didn\'t plan it. I absolutely planned it.'],
          ] },
          { label: 'Turnip?', then: [
            ['goldie', 'Tobin\'s idea. He said it\'s a strong name. He meant the vegetable. I chose to hear it as a compliment.'],
          ] },
        ] },
        ['goldie', 'He\'ll stay here with his brothers till you come for him, and he\'ll tell the whole street he\'s waiting. Loudly. He gets that from me.'],
        ['narrator', 'She takes a breath. For once, she isn\'t loud at all.'],
        ['goldie', 'Every animal here was left behind by somebody in a hurry. I always said I\'m not in a hurry. That was true.'],
        ['goldie', 'But I\'m done waiting for the right one to walk through the door. You did. So here\'s me, {name}, not in a hurry, not going anywhere. Every day you\'ll have me. Will you?'],
      ],
    },
    { id: 'goldie_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'Goldie meets you at the shelter gate with a puppy in her arms: brown, one ear up, one ear thinking about it.'],
        ['goldie', 'Here. He\'s yours. I\'ve named him Turnip. You\'ll rename him and he\'ll ignore you. It\'s tradition.'],
        ['goldie', 'He\'ll wait here till you come for him. He\'ll tell everyone. He\'s very proud of you already. I\'ve been talking.'],
        { choice: [
          { label: 'Why me?', then: [
            ['goldie', 'Because you come back. People don\'t, mostly. You come back every time, like it\'s nothing. It isn\'t nothing.'],
          ] },
          { label: 'Hello, Turnip.', then: [
            ['narrator', 'Turnip licks your whole face in one go.'],
            ['goldie', 'That\'s a yes. He doesn\'t do that for everyone. He does, actually. But he means it with you.'],
          ] },
        ] },
        ['goldie', 'I had one sister. The world took her off somewhere and won\'t say where. I\'m still keeping the door open for her. I always will.'],
        ['goldie', 'But I\'d like to keep it open for you too. Not the shelter kind, where you wait to be picked. The kind that was always yours.'],
        ['goldie', 'Family, {name}. Whatever the word is for it. Mine. Will you be?'],
      ],
    },
  ],

  // Supper at your house (_supper.js shape). The private evenings keep Tess and the first dog for her events.
  supper: {
    accept: [
      "Supper! Yes! I'll bring— no, I'll bring nothing, everything I own has fur on it. Six! Yes!",
      "At yours? Can I— no, the dogs aren't invited, I know. I'll tell them. They'll be devastated. Six o'clock!",
    ],
    busy: [
      "I can't tonight! A litter's coming, any hour, and I'm on mum duty. Not my litter. Ask me again, please ask me again!",
      "Oh, not tonight. The goat's got out and she's on the bathhouse roof. Don't ask how. I've stopped asking how.",
    ],
    arrive: ["I'm here! I've brushed off most of the fur. That's the fur I couldn't get off. It's committed."],
    seated: ["I've sat down. No dog's sat on my feet. It feels very strange. Could you just put your foot on mine? No? Fair."],
    alone: ["Just me? Oh, good. Not good. Good! I'm better in a small room. In a big room I end up shouting. Well. More."],
    taste: {
      love: ["Oh, this is wonderful. Don't watch me eat it. I eat like the dogs eat when it's good. Quickly, and with feeling."],
      like: ["This is lovely! You cook like someone who's fed people who were properly hungry. I can always tell."],
      neutral: ["Thank you! Food I didn't have to share with forty animals. That's already the best meal I've had all week."],
      dislike: ["It's... You know, the hens would love this. I'm going to eat it anyway. For you. Not for the hens."],
    },
    private: [
      [['goldie', "It's so quiet in here. Is it always this quiet? Nobody's barked once."],
        ['narrator', 'She keeps glancing at the door, as if something might need letting in.'],
        ['goldie', "Sorry. Habit. At home somebody's always at the door. Usually wanting in. Sometimes wanting out. Mostly the goat."],
        ['goldie', "This is nice, though. You've made it nice. Somebody set me a plate and I didn't have to share it."],
        ['goldie', "Ask me again? I'll bring a cat. One cat. A calm one. I don't have a calm one. I'll find one."]],
      [['goldie', "Can I tell you a secret? I'm not actually loud. I'm loud on purpose."],
        ['goldie', "When you've got forty-one animals, quiet means something's wrong. So I fill it up. Then everybody knows where I am."],
        ['narrator', 'She turns her cup round and round on the table and, for a long moment, says nothing at all.'],
        ['goldie', "...See? Awful. Nobody knows where I am. I'm sitting right here."],
        ['goldie', "It's all right, with you. The quiet. I don't have to fill it. You don't seem to mind where I am."]],
      [['narrator', 'Goldie has taken her boots off and tucked her feet up on the chair, as if she has always eaten supper here.'],
        ['goldie', "I don't sit down. Not really. I perch. Ten years of perching, waiting for something to need me."],
        ['goldie', "I'm sitting down. Look. Both feet. Nothing on fire. Nobody's eaten a boot."],
        ['goldie', "This is what it's like for the dogs, isn't it. When they finally get a house and work out they can lie down."],
        ['goldie', "Don't laugh. ...You can laugh. I'm laughing. I'm lying down in my head. It's lovely in here."]],
    ],
    stood: [
      "I was at your gate at six! I waited till the dogs would've needed walking. Then I walked them. Past your gate. Twice.",
      "You weren't in! That's all right. I left a hen's egg on your step. A good one. The hen picked it.",
    ],
  },

  // Walking out with you (data/outings.js COMPANY_LINES shape).
  company: {
    yes: ["A walk! Yes! I'll bring nobody. Nobody! Well. Maybe one.", "Out? With you? Let me find my other boot. A dog has my other boot."],
    no: "I can't today! Lio's coming to look at the ferret and the ferret's hiding and I'm the only one he trusts. He's in my coat.",
    done: "That was lovely! My feet are wet and I've got burrs in places. Best day.",
    home: "I'd better get back. Forty-one mouths and one of them's the goat.",
    town: "Back in town! Everybody's dog is barking at us. That means hello.",
    forest: "Oh, the smell of it. Every dog I own would lose their mind in here. I'm losing mine a bit.",
    deepwood: "Big old trees. Something's watching us. Probably a squirrel. Big old squirrel.",
    camp: "Somebody kept a fire here. Somebody probably kept a dog by it. There's always somebody who keeps a dog.",
    ruin: "Somebody lived here. Look, a hook by the door. That's where the lead went. I always look for the hook.",
    ford: "A ford! I'm from a ford. Well. A town with a ford in it. It's in the name. It's always in the name.",
    hollow: "It feels sad here. It feels a bit less sad with us standing in it. I'm going to stand in it a bit longer.",
    hollowBram: "Hello, Bram. Tobin's dog misses you. He hasn't got a dog. He should have a dog.",
    knoll: "You can see the shelter roof! Wave! They can't see us. Wave anyway.",
    fight: ["Oh, you're good at that! Are you hurt? You're not hurt. Hug? No? After.", "Bad thing! Go away! ...It went away. I'm shaking. That was brilliant."],
  },

  romance: {
    // Mid-chaos, holding four leads, she asks if you meant it (love_interests.md). Hearth-day, the dog walk.
    turn: [
      ['narrator', 'Hearth-day. Every dog in the shelter is crossing the plaza at once, and Goldie is attached to four of them.'],
      ['goldie', '{name}! Grab— no, that\'s a hen, how did a hen— never mind! Walk with me! Walk faster!'],
      ['goldie', 'Can I ask you something while my hands are full? It\'s easier when my hands are full. I can\'t flap.'],
      ['goldie', 'You keep coming back. To the shelter. To me. People don\'t, mostly. They come once, they say “oh, how sweet,” and they go.'],
      ['narrator', 'Admiral takes the opportunity to wind all four leads round her knees. She doesn\'t notice.'],
      ['goldie', 'So I\'ve got to ask, or I\'ll burst. Did you mean it? All the coming back. What did you mean by it?'],
    ],
    more: [
      ['goldie', 'Oh! Oh. Okay. Hold these. HOLD THESE. I need both hands for my face.'],
      ['narrator', 'She hands you all four leads and puts both hands over her mouth. Above them, her eyes are wet and enormous.'],
      ['goldie', 'Something more. You said something more. Admiral, did you hear that? He heard that. He\'s thrilled.'],
    ],
    kin: [
      ['goldie', 'Family. Oh. That\'s the best word there is. I\'ve got forty-one of it and room for one more.'],
      ['goldie', 'That\'s not a consolation, you know. In my house family\'s the top of the list. Ask Admiral.'],
    ],
    later: [
      ['goldie', 'Don\'t know yet? That\'s fine! I\'m not in a hurry. You know that about me. Take the leads while you think.'],
    ],
    change: {
      more: "Something more after all? I'd hoped. I hope about most things, but I'd hoped about this one in particular.",
      kin: "Family, then. That isn't less, you know. Not with me. Never with me.",
    },
    places: [
      { map: 'town', near: 'pond', lines: [
        ['narrator', 'Goldie lets the dogs off at the pond. They go in at once, all of them, as one big wet idea.'],
        ['goldie', 'Every Hearth-day I tell them not to go in the pond. Every Hearth-day they go in the pond. We have an understanding.'],
        ['goldie', 'I like it here with you. It\'s the only place in town where I\'m not the loudest thing. The ducks are louder.'],
        ['narrator', 'She leans her shoulder against yours and leaves it there, as if it had always been that height.'],
      ] },
      { map: 'town', near: 'shelter_front', lines: [
        ['goldie', 'Welcome to my house! Well, their house. I\'ve got a corner. It\'s a good corner. It\'s got a window.'],
        ['narrator', 'Forty-one faces at the fence, give or take a goat.'],
        ['goldie', 'I\'ve never brought anyone here on purpose. They just turn up wanting a dog. You turned up wanting me. Nobody does that.'],
        ['goldie', 'I\'m going to pretend I didn\'t say that and you\'re going to pretend you didn\'t hear it, and we\'re both going to be very bad at it.'],
      ] },
      { map: 'forest', near: 'ford_bank', lines: [
        ['goldie', 'A ford. I grew up by a ford. It had stepping stones and a heron that bit people. I loved that heron.'],
        ['narrator', 'She takes her boots off and stands in the shallows, looking downstream.'],
        ['goldie', 'Tess used to carry me across on her back when the water was high. She said I was heavier than a cow. I was not heavier than a cow.'],
        ['goldie', '...Hold my hand on the way across? I\'m perfectly able. I\'d just like to be carried a bit. Not literally. Unless you\'re offering.'],
      ] },
    ],
    supper: [
      [['goldie', 'I didn\'t bring a dog. ...He followed me. He\'s on the step. He says he\'s not here.'],
        ['narrator', 'She has put on a dress. There is one dog hair on it, exactly over her heart, and she has decided to leave it.'],
        ['goldie', 'I\'m wearing a dress! You noticed. You did that face. Don\'t stop doing that face.'],
        ['goldie', 'I\'ve been on a lot of doorsteps in my life, waiting to be let in. Mostly for the dogs. This is the first time it was for me.'],
        ['goldie', 'Right. I\'m going to eat now, very calmly. Watch. Calmly. ...I\'ve knocked the bread over. Calmly.']],
      [['goldie', 'Second supper! Admiral\'s furious. He thinks you\'re stealing me. You are, a bit.'],
        ['player', 'Only a bit.'],
        ['goldie', 'A bit\'s plenty. A bit\'s more than anybody\'s stolen before.'],
        ['narrator', 'Under the table, her foot finds yours, the way a dog\'s would, and rests there.'],
        ['goldie', 'That\'s not a dog, by the way. That\'s me. I just wanted to be clear. I\'m very clear tonight.']],
    ],
    festival: {
      yes: "{fest}? With you? Yes! I'll bring the dogs. No. One dog. No dogs. One dog. We'll talk about the dog.",
      no: "I can't this {fest}! The shelter's bursting and somebody has to mind the bursting. Ask me next time? First?",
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
        ['goldie', 'I keep one by my door too. Every time I go out I touch it. It means: there\'s room.'],
        ['goldie', 'Now there\'s one by yours. So there\'s room here. For whoever. For me, if you like. Mostly for me.'],
      ],
      look: [
        "A dog collar on a nail by the door, with a little brass bell and nobody in it. Goldie's. For whoever's next.",
        "You touch it on your way out, the way she does. The bell rings once. There's room.",
      ],
    },
    vowed: [
      ['goldie', 'You said yes! You said yes! I\'m going to cry. I\'m crying. Don\'t look. Look.'],
      ['narrator', 'She hugs you so hard Turnip gets squashed between you and doesn\'t mind at all.'],
      ['goldie', 'Nobody\'s ever coming back for me, because I\'m already where I\'m going. That\'s the best sentence I\'ve ever said.'],
    ],
    kinVowed: [
      ['goldie', 'Family. Real family. The kind that stays.'],
      ['goldie', 'I\'ll keep a lamp in the window for you. Always. Even if you\'re home. Especially if you\'re home.'],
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
        "Feet up, both of us. I'm lying down. On purpose. In a house. With you. I still can't get over it.",
      ],
    },
  },
};

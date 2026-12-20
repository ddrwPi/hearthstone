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
        ['maddy', "I can hear your stomach from here. Don't come in. Agathe's floor. Sit on the step."],
        ['narrator', 'A bowl arrives in your hands before you have finished sitting. Then bread. Then a spoon, as an afterthought.'],
        ['maddy', "Root-day's stew and Gale-day's bread. Put them together and you've got a Hearth-day. Eat."],
        { choice: [
          { label: 'Thank you, Maddy.', then: [
            ['maddy', "No. None of that. I've told you."],
            ['maddy', "You thank me, I say “it's nothing”, and then we're both lying at midnight. Eat."],
          ] },
          { label: 'Eat, and say nothing.', then: [
            ['narrator', 'You eat. She watches you do it the way other people watch a fire catch.'],
            ['maddy', "There. That's the right way to say it."],
          ] },
        ] },
        ['maddy', "Why am I up? The kitchen's the one room in this town where I know where everything is. Some nights I come down to make sure."],
        ['maddy', "Everybody in this inn is asleep, and fed. I like to know that. It's counting sheep, only the sheep have had seconds."],
        ['narrator', 'She takes the empty bowl and fills it again without asking.'],
        ['maddy', "Door's open after ten, most nights. I'm not inviting you. I'm telling you where the door is."],
        ['maddy', "And take this. For tomorrow, when you forget to eat again. You will. I can tell by your coat."],
      ],
      reward: { item: 'hearth_pie' },
    },
    // 5, her turn: Joss, and the refugee winter. The engine asks the question when the lines end.
    { id: 'maddy_heart5', hearts: 5, turn: true,
      lines: [
        ['narrator', 'The kitchen again, late. Maddy is peeling turnips into a bucket, and has been for some time. There are a great many turnips.'],
        ['maddy', "Sit down. Over there, out of the light. ...That was Joss's stool. It's all right. You can sit there."],
        ['maddy', "Ten years this autumn. We came off the last cart out of Kestrel Ford with two children, one trunk and a stockpot."],
        ['maddy', "The stockpot was Joss's idea. The man couldn't boil an egg. Carried that pot on his back the whole road. “Wherever we end up, you'll want this.”"],
        ['maddy', "Wren slept the whole way on the flour sacks. Corrie walked by the wheel because there wasn't room. Eleven years old, and he never once asked to ride."],
        ['maddy', "The fever came through the rooms Agathe gave us that first winter. Joss was gone by the thaw. He never saw the spring light on the pond. He'd have pretended he didn't care for it."],
        { choice: [
          { label: 'What did you do?', then: [
            ['maddy', "Cooked. Agathe had a cook. She said she needed another. She didn't. I said I'd do a week. That was ten years ago."],
            ['maddy', "If my hands stopped, I'd have had to sit down. So they didn't stop."],
          ] },
          { label: 'Take a turnip and a knife.', then: [
            ['narrator', 'Your first strip of peel comes off far too thick. She watches it, and says nothing about it, which costs her.'],
            ['maddy', "That's how I got through it. Something in the hands. Agathe said she needed a cook. She didn't. I said I'd do a week. That was ten years ago."],
          ] },
        ] },
        ['maddy', "I've never said all that out loud. Wren was seven. You don't tell children. And then they're grown, and it's too late to start."],
        ['narrator', 'She puts the knife down. The bucket is full. She looks at it, then at you, as if one of you had filled it on purpose.'],
        ['maddy', "You're the first person I've told, {name}. And lately I find myself looking forward to seeing you in my kitchen every evening. What does it mean to you, coming here?"],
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
            ['maddy', "I'm sitting. Look. This is sitting."],
            ['narrator', 'She is perched on the very edge of the chair, ready to get up for anything at all.'],
          ] },
          { label: 'Keep eating.', then: [
            ['narrator', 'You keep eating. It is very good. She knows it is very good, and watches you find out.'],
          ] },
        ] },
        ['maddy', "I've been feeding you since you came up that road looking like a coat on a stick. If you ask Wren or Agathe, they'll tell you that's how I let people know I care."],
        ['maddy', "Joss used to say I'd let the soup do the talking till the day I died. I'd like to say this myself, just once."],
        ['maddy', "I'd like to cook for you till I'm too old to lift the pot. And then I'd like you to lift it for me."],
        ['narrator', 'You have eaten. The bowl is empty. She has nothing left to hide behind: no pot, no ladle, nobody else to feed.'],
        ['maddy', "Well, love? What do you say?"],
      ],
    },
    { id: 'maddy_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'The inn kitchen after closing. Three bowls on the table. Wren\'s is already empty; Wren has been sent to bed, and is very obviously listening on the stair.'],
        ['maddy', "Sit. Eat first. Talk after."],
        ['maddy', "Wren. Bed. ...I can hear you breathing, Wren."],
        ['wren', "I'm asleep!"],
        ['maddy', "You've eaten at this table more nights than anybody who doesn't sleep under this roof. I've been keeping count. I keep count of everything that comes out of this kitchen."],
        ['maddy', "There's a peg by this door for every Ashby. There's one more, without a name. I put it up a month ago and told Agathe it was for a ladle."],
        ['narrator', 'You have eaten. She takes your bowl and, for once, does not fill it again.'],
        ['maddy', "You're family to me, {name}. That means you eat here, argue here and take your turn at the washing-up. Will you be my sworn kin?"],
      ],
    },
  ],

  // Supper at your house as a guest (systems/supper.js; the shape of _supper.js). Chapter 1 safe.
  supper: {
    accept: [
      "Supper? At yours? Somebody else cooking? ...Yes. Six. I'll be early. I'm always early. Hide the salt.",
      "A night off the pot. Yes. Agathe can feed the inn for one evening. She did it for years before me.",
    ],
    busy: [
      "Not tonight. Twenty lodgers and a joint that won't roast itself. Ask again.",
      "Can't. Inn's full and Agathe's back is bad. Ask me another night. Do ask.",
    ],
    arrive: ["I'm early. I've been walking round your house smelling it. What's in the pot? Don't tell me. Let me guess. ...Don't tell me."],
    seated: ["I've sat. Look, I'm sitting. If something boils over, I'm still not getting up."],
    alone: ["Just me? Good. I'm no company for a crowd at the end of a day. I'm fit company for one, if it's quiet."],
    taste: {
      love: ["Oh. Oh, that's... who taught you that? Nobody taught you that. I'm having seconds and I'm not discussing it."],
      like: ["That's honest food. Wants a pinch of salt. Everything does. It's good."],
      neutral: ["It's hot and somebody else made it. That's the best thing I can say about any meal, and I mean it."],
      dislike: ["Well, I've eaten worse off the back of a cart. I'll finish my plate. That's only polite."],
    },
    private: [
      [['maddy', "One guest. Just me. ...I don't know what to do with my hands at somebody else's table."],
        ['narrator', 'She lines up the bread, the salt and the butter in a neat row, then looks at them as if they had done it themselves.'],
        ['maddy', "At the inn I'm up and down forty times a meal. I've not sat through a whole supper in years. It's strange. It's nice. It's strange."],
        ['maddy', "Wren thinks I don't eat. I eat. I eat standing up, over the pot, with a spoon. That counts."],
        ['maddy', "This counts more. Don't tell her I said so."]],
      [['maddy', "Oh, it's still hot! Do you know how long it's been since I sat down to a hot supper?"],
        ['maddy', "By the time the inn's fed, mine's been on the side an hour. Years of cold stew. I've come to like it. I tell myself I have."],
        ['narrator', 'She eats slowly, as if the heat might be taken back.'],
        ['maddy', "Don't look at me like that. It's soup. It's only soup."],
        ['maddy', "...It's not only soup. Pass the bread before I say anything else."]],
      [['maddy', "I've stopped counting bowls in my head. At the inn I count them all night. Here I forgot. I only noticed just now."],
        ['narrator', 'The fire has burned low. Neither of you has got up to see to it.'],
        ['maddy', "I could get used to this. That's a dangerous thing for a woman my age to say. Things you get used to, you miss."],
        ['maddy', "So I'm saying it once, and I'm not taking it back, and I'm doing the washing-up now, and you're not going to stop me."],
        ['narrator', 'You try. She wins.']],
    ],
    stood: [
      "I came at six. Your door was shut and your chimney cold. I took the pie home. Wren ate it. That's on you.",
      "You stood me up! I still left you a bowl on your step, under a cloth. I hope you ate it.",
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
      ['maddy', "...Well. I'm forty-two and I've flour in my hair. If you're sure, you're sure."],
      ['maddy', "Don't tell Wren. She'll know by noon anyway. Let her have the work of it."],
    ],
    kin: [
      ['maddy', "Family, then. I know how to look after family. I'll keep a bowl back for you and give you an earful if you let it go cold."],
      ['maddy', "Wren will say she knew all along. Let her."],
    ],
    later: [['maddy', "Don't know. That's honest. I'll take honest. Eat your soup while you think."]],
    change: {
      more: "Changed your mind, have you? ...Good. Mine changed a while back. I was waiting for yours to catch up.",
      kin: "Family, then. That's not less. Don't look at me like it's less. Pass the salt.",
    },
    places: [
      { map: 'town', near: 'plaza_e', lines: [
        ['narrator', 'Six in the morning. The market is still putting its awnings up, and Maddy is already at the front of it with a basket on each arm.'],
        ['maddy', "This is the only hour worth coming. After seven it's picked over and everyone's awake and wants to talk to me."],
        ['maddy', "Squeeze that. No, gently. It's an onion, not a Bureau form. ...Good. You've got hands for it."],
        ['maddy', "Carry this. That's what you're for, this morning. Don't look so pleased about it."],
      ] },
      { map: 'town', near: 'inn_front', lines: [
        ['narrator', 'The inn step, the hour after the supper rush. Maddy sits with her apron balled in her lap and her shoes off, which nobody in town has ever seen.'],
        ['maddy', "Ten minutes. Every night, ten minutes on this step. It's the only time in the day nobody needs a bowl of anything."],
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
      [['narrator', 'Maddy arrives with a covered dish, sees the table set and the pot on, and stops in the doorway.'],
        ['maddy', "You cooked for me? ...I can't remember the last time someone did that."],
        ['maddy', "Don't watch me taste it. Turn round. ...Turn round, {name}."],
        ['narrator', 'You turn round. Behind you there is a long silence, and then the sound of a second spoonful.'],
        ['maddy', "Wants salt. Everything wants salt. It's good. It's very good. I've put the salt in already, don't look."],
        ['maddy', "I'm not to get up and help. You've said. I'm going to sit here and not help, and it's the hardest thing I've done all year."]],
      [['narrator', 'Supper for two again. This time she comes empty-handed, which she says is a first, and sits down without being told twice.'],
        ['maddy', "I've had a word with my hands. They know they're off tonight."],
        ['maddy', "Ask me something. Not about food. Nobody ever asks me anything that isn't about food."],
        ['player', "What did you want to be, before the inn?"],
        ['maddy', "...A singer. Don't. Don't you dare. I had a voice like a gate hinge and I didn't care who heard it."],
        ['maddy', "I'll sing you one verse, one day, when I'm sure you can't run. Eat your supper."]],
    ],
    festival: {
      yes: "{fest}? With you? ...I'll get Agathe to mind the pot. She'll ask why. I'll tell her. She'll be insufferable.",
      no: "Not this {fest}. Half the town eats at the inn on a fair day, and somebody's got to feed it. The next one. Hold me to it.",
      day: [
        ['narrator', 'Maddy keeps the {fest} with you with her apron off, which half the town notices, and the other half is told.'],
        ['maddy', "I keep reaching for a ladle. My hand doesn't know what to do with itself."],
        ['narrator', 'She solves this by taking yours.'],
        ['maddy', "There. That'll do. Don't make a face. Wren's watching from somewhere. She's always watching from somewhere."],
      ],
    },
    keepsake: {
      name: "Maddy's Wooden Spoon", spot: 'wall',
      lines: [
        ['maddy', "Here. Hang it by your hearth. No, it's not a present. It's a spoon."],
        ['maddy', "I've stirred every pot with it since we came off the cart. It's had more of my temper than any person living."],
        ['maddy', "It goes where I mean to be. I've another for the inn. This one's for here."],
      ],
      look: [
        "Maddy's wooden spoon, worn flat on one side from ten years of stirring. It came off the last cart with her.",
        "It hangs by the hearth where she can reach it. Twice she has, without thinking, and then pretended she hadn't.",
      ],
    },
    vowed: [
      ['maddy', "Well, we've both said it now. ...It's a good thing I'm sitting down. My knees have gone all wobbly."],
      ['maddy', "I'll bring my things over on Hearth-day. Agathe will cry. I'll pretend not to see. Then I'll cry, and she'll pretend. That's how we do it."],
    ],
    kinVowed: [
      ['maddy', "Good. That's settled, then. Your peg's by the door. Wren's already carved your name on it. Badly."],
      ['wren', "It's not bad! It's ARTISTIC!"],
    ],
    wait: "Not yet. Fine. I've waited years for a letter. I can wait for you. Eat something while I do.",
    home: {
      breakfast: [
        "Porridge. Sit. I've been up since five out of habit and I've nowhere to be till six. Do you know how long an hour is with nobody to feed?",
        "Eat first. Then go and be a hero, or whatever it is you do. Take the bread.",
        "I've moved your cups. They were in the wrong place. Everything was in the wrong place. It's in the right place now. You'll learn it.",
      ],
      evening: [
        "Home. Sit. No, I'm not cooking. I cooked for sixty today. You're cooking. ...Badly. I'll watch. I'll only say something twice.",
        "Ten minutes on the step, then bed. It's a better step than the inn's. Don't tell Agathe.",
        "Wren came by. She ate half the pie and told me everything you did today, twice. She's proud of you. She won't say so, so I have.",
      ],
    },
  },
};

// Linnet Grey on the romance road (hearts/index.js has the shape; story/townsfolk.md and story/love_interests.md).
// Dry, precise, appraisal for a love language. Hazel's age and the year Brackenford went are an open contradiction
// (AUDIT_2026-12-17.md item 18): nothing here says either. Her sisters go unnamed (item 25: Moss). The permit for the
// Compact's survey is a later chapter's clue and is not touched here. Placeholders for Drew.
export default {
  id: 'linnet',
  events: [
    // 3: her ledger. The map of red marks, and your line in it.
    { id: 'linnet_heart3', hearts: 3,
      lines: [
        ['narrator', 'Linnet is putting her magnifying glass back in its case when she sees you.'],
        ['linnet', 'Good, you\'re here. Have a seat. Mind the tray, it\'s three hundred years old and rather sharp round the edges.'],
        ['linnet', 'I\'d like a second opinion on something. Here\'s the ledger I keep for myself.'],
        ['narrator', 'She opens a thick book. The entries are in a tiny, square hand, most in black ink and a few in red.'],
        ['linnet', 'Black ink for ordinary lost things. Red for things from places the sky took.'],
        ['narrator', 'From the back she unfolds a map of the realm, soft as cloth from folding. It is freckled with red dots.'],
        ['linnet', 'I put a dot wherever one of those red entries turned up. Now look at the gaps between them.'],
        { choice: [
          { label: 'They make a pattern.', then: [
            ['linnet', 'Several, in fact. I\'ve spent so long staring at them I can\'t tell which ones are real.'],
            ['linnet', 'You spotted one straight away. That\'s encouraging.'],
          ] },
          { label: 'That\'s a lot of red.', then: [
            ['linnet', 'When I started, the red entries fit on a single page. I wouldn\'t mind going back to that.'],
          ] },
        ] },
        ['linnet', 'The office ledger tells you what a thing\'s worth. This one might tell us where all those places went.'],
        ['narrator', 'In the margin she writes your name, today\'s date and a short note. “Consulted on the map.”'],
        ['linnet', 'There. You\'re my first consultant. I\'m afraid the position is unpaid.'],
      ],
      reward: { power: 15 },
    },
    // 5: Hazel's story, the long version. Not the turn (romance.turn follows it).
    { id: 'linnet_heart5', hearts: 5,
      lines: [
        ['narrator', 'Late one evening you find Linnet by the fountain, her gloves folded neatly in her lap.'],
        ['linnet', 'I\'ve been thinking about my grandmother, Hazel. Can I tell you what happened to her village?'],
        ['linnet', 'Brackenford was a potters\' village on the edge of the wood. Bracken in the clay, she said, so every bowl came out the colour of autumn.'],
        ['linnet', 'One day her sisters went down to the stream with their buckets. Hazel had to stay behind and mind the fire.'],
        ['linnet', 'She said the light turned grey, then everything went quiet. She found herself on the road, still holding the poker. The village was gone.'],
        ['linnet', 'Nobody else came out. She walked to the next town carrying a poker. They thought she\'d come to hit somebody.'],
        { choice: [
          { label: 'How did she get out?', then: [
            ['linnet', 'She never knew. She said she minded the fire, and the fire minded her. I trained ten years in Lumenhall and I\'ve nothing better.'],
          ] },
          { label: 'Did she ever go back?', then: [
            ['linnet', 'Every year, to the place the road stops. Two cups of milk on a stone. The birds had them. She said that was all right. The birds were from there too.'],
          ] },
        ] },
        ['linnet', 'She used to tell me that story at bedtime. She stopped when it started making me cry. By the time I thought to ask her for the rest, she was gone.'],
        ['linnet', 'So I ask everything else. Every relic. Where were you? Who had you? Did you see two girls with buckets?'],
        ['linnet', '...I don\'t say the last one out loud. Usually.'],
        ['narrator', 'She puts her gloves back on, and then, after a moment, takes the left one off again and leaves it off.'],
      ],
      reward: { power: 20 },
    },
    // 7: the Brackenford shards. She has three.
    { id: 'linnet_heart7', hearts: 7,
      lines: [
        ['narrator', 'With a key she wears under her collar, Linnet unlocks a drawer and lifts out a small bundle wrapped in grey cloth.'],
        ['linnet', 'I\'ve never shown these to anybody. Mira thinks I keep brandy in here. I let her.'],
        ['narrator', 'She lays out three pieces of glazed clay. Part of a brown fern runs along one edge. There are wide gaps between the pieces.'],
        ['linnet', 'A Hearthday bowl. Brackenford work. You can see the burnt flecks where the bracken was in the clay.'],
        ['linnet', 'Hazel had the first piece in her apron pocket the day the village vanished. She\'d chipped the rim that morning and was hiding it from her mother.'],
        ['linnet', 'The second I found in a tray of buttons in Lumenhall, the year I qualified. I nearly fainted on a button-seller.'],
        ['linnet', 'Somebody sold me the third for scrap. They\'d brought it out of a gate, {name}. If a piece of that bowl survived in there, what else might have?'],
        { choice: [
          { label: 'Can I hold one?', then: [
            ['linnet', 'Gloves.'],
            ['narrator', 'She hands you her spare pair. They are much too small. You hold the shard anyway. It is warmer than the room.'],
          ] },
          { label: 'What happens if it\'s ever whole?', then: [
            ['linnet', 'I\'ve no idea. But if we found all the pieces, we\'d have something nobody\'s seen since Hazel was a girl. A whole Brackenford bowl.'],
          ] },
        ] },
        ['linnet', 'If you ever find a piece of brown glaze with a fern on it, would you bring it straight to me?'],
        ['linnet', 'I\'d like to try fitting it to these three.'],
        ['narrator', 'She folds the cloth back over them slowly, the way you would put somebody to bed.'],
      ],
      reward: { power: 25 },
    },
    // 10: the vow. "Provenance unknown. Condition excellent. Not for sale."
    { id: 'linnet_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'After hours. Linnet has lit the good lamp, the one she keeps for gold leaf, and set a chair in the full of its light.'],
        ['linnet', 'Sit there. In the light. I\'m going to do this properly or not at all.'],
        ['narrator', 'She lifts her magnifying glass and looks at you through it for a long time. Your hands. Your face. The Mark.'],
        ['linnet', 'Hm. Wear consistent with use. Some mending, competently done. A few scratches I\'d like the story of. In time.'],
        { choice: [
          { label: 'Well?', then: [
            ['linnet', 'Patience. Appraisal is patience. You of all people should know I don\'t rush the good ones.'],
          ] },
          { label: 'Am I worth much?', then: [
            ['linnet', 'I\'d be in trouble if you asked for a price. I\'ve no idea.'],
          ] },
        ] },
        ['linnet', 'It\'s a rule of the trade. You finish an appraisal, hand the thing back and forget how much you\'d have liked to keep it.'],
        ['narrator', 'She opens the black ledger, writes under your name, and turns the book round so that you can read it.'],
        ['linnet', 'Provenance unknown. Condition excellent. Not for sale.'],
        ['linnet', 'I\'ve never asked to keep anything I\'ve appraised. But I\'d like to share my life with you, {name}. Will you stay?'],
      ],
    },
    { id: 'linnet_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'After hours. Linnet has lit the good lamp and set a chair in its light, and she is holding the black ledger against her chest like a shield.'],
        ['linnet', 'Sit. I\'m going to appraise you. Don\'t laugh. It\'s the only way I know how to say anything.'],
        ['narrator', 'She looks at you through the glass for a long time, the way she looks at the things she will not sell.'],
        ['linnet', 'Wear consistent with use. Mended in places. Somebody\'s been careful with you, and somebody hasn\'t. I\'d like to be the first kind.'],
        { choice: [
          { label: 'You already are.', then: [
            ['linnet', 'Don\'t. I\'ll lose my place.'],
          ] },
          { label: 'Go on.', then: [
            ['linnet', 'I am going on. Slowly. Like a professional.'],
          ] },
        ] },
        ['linnet', 'My grandmother kept a column for family in her ledger. Mine\'s rather short. Hazel, and the space I\'ve kept under her name.'],
        ['narrator', 'She writes a line on a slip of paper and turns it round.'],
        ['linnet', 'Provenance unknown. Condition excellent. Not for sale. Kept in the family.'],
        ['linnet', 'Can I put your name under Hazel\'s? I\'d like you to be family, officially.'],
      ],
    },
  ],

  // Supper at your house (_supper.js shape). The private evenings keep Hazel's story and the shards for her events.
  supper: {
    accept: [
      "Yes, thank you. That's very kind. Now I have to remember where I left my good gloves.",
      "Six o'clock. I'll be on time. I'm always on time. It's the least interesting thing about me.",
    ],
    busy: [
      "Not tonight. A woman's brought in her mother's whole dresser, drawers and all, and every drawer has a story. Ask again.",
      "I can't tonight. I've a mountain of entries still to check. Ask me again, please.",
    ],
    arrive: ["I'm here. I've walked round your gate twice. The hinges are older than the gate. Somebody kept them."],
    seated: ["I had a look at the joinery on this chair while I was waiting. Someone took a great deal of trouble over it."],
    alone: ["Just the two of us? Good. I always feel like I'm giving a lecture at a crowded table."],
    taste: {
      love: ["Oh. This is very good. Don't tell me what's in it. I'd rather work it out. I'll be some time."],
      like: ["Very good. I'd be pleased to find this on the table again."],
      neutral: ["Thank you. I usually have supper at my desk, with one eye on the ledger."],
      dislike: ["I appreciate the trouble you've gone to. I must admit, this one's lost on me."],
    },
    private: [
      [['linnet', "Your chair. The one by the fire. Somebody mended the back leg with a nail out of a horseshoe."],
        ['linnet', "I'd wager the owner of this chair knew more about horses than carpentry."],
        ['narrator', 'She runs one gloved finger along the joint, the way someone else might touch a cat.'],
        ['linnet', "Sorry. I do this. I go to people's houses and read their furniture. I've been asked to leave for less."],
        ['linnet', "Ask me again. I'll try to look at you and not the chairs. I'll fail. But I'll try."]],
      [['linnet', "Ten years at the College in Lumenhall. Do you know what they taught me first? That the sky took the villages, and that was that."],
        ['linnet', "I wrote it in my notes. “That was that.” I underlined it. I was very young and very tidy."],
        ['linnet', "Then I spent the next ten years not believing it, in very tidy handwriting."],
        ['narrator', 'The fire settles. She watches it with her chin in her hand.'],
        ['linnet', "It's a relief to talk about it without someone telling me I'm wasting my time."]],
      [['narrator', 'Halfway through supper, Linnet takes off her gloves and lays them on the table beside her plate, side by side, fingers together.'],
        ['linnet', "I don't usually take my gloves off in company. They're there to protect the finds, and I suppose I'm off duty tonight."],
        ['linnet', "Usually by now I've dated the chairs and worked out where the plates came from."],
        ['linnet', "I'd much rather hear what you've been up to."],
        ['linnet', "Start at the beginning, will you? No need to leave out the dull bits. Those are often where I find something interesting."]],
    ],
    stood: [
      "I was at your gate at six. I appraised the gate. It's fine. I'd rather have appraised the supper.",
      "I waited at the gate until nine. I've marked it in pencil. You can redeem yourself with another invitation.",
    ],
  },

  // Walking out with you (data/outings.js COMPANY_LINES shape).
  company: {
    yes: ["Yes. I'll bring the glass. Everything out there is somebody's.", "A walk. Good. I'll look at the ground the whole way; you'll have to look at everything else."],
    no: "Not today. A customer brought me a teapot she's convinced is Old Kingdom. It isn't. I have to break it to her gently.",
    done: "Thank you. I found two buttons and a nail and I had a lovely time. Those aren't unrelated.",
    home: "I'll go back. The ledger wants writing up while it's fresh.",
    town: "Back among things with price tags. I can feel my shoulders go up.",
    forest: "Everything in a wood is somebody's. Leaves excepted. Mostly.",
    deepwood: "These trees are older than any ledger. I've nothing to write. I don't mind as much as I thought.",
    camp: "Charcoal burners. You can tell by the ash in the soil. Good honest work, and nobody's written a word about it.",
    ruin: "Four walls and a hearth. I'd like to know their names. I'd like to know who chipped that step.",
    ford: "People drop things at fords. Coins, rings, shoes. The water's an archive. A wet one.",
    hollow: "This was a wound. It's knitting. I've never seen ground knit before. I'd like to come back and look.",
    hollowBram: "Bram Oakes. Black ink. He came home, in his way.",
    knoll: "You can see the whole wood from here. Somewhere in it is everything I've ever been looking for. Probably.",
    fight: ["Is that the last of them? Good. I'd nearly dropped my glass.", "Remind me to stand a bit farther back next time."],
  },

  romance: {
    // She asks what you would say you are worth, and writes it down (love_interests.md).
    turn: [
      ['narrator', 'Closing time. Linnet has the black ledger open and her pen raised over a clean line.'],
      ['linnet', 'A question, if you don\'t mind. I\'ve spent all day putting prices on things for other people.'],
      ['linnet', 'So. What would you say you\'re worth?'],
      ['player', 'I don\'t know.'],
      ['linnet', 'Nobody does. That\'s why there are appraisers.'],
      ['narrator', 'She writes something, blots it, and tilts the book so you can\'t see.'],
      ['linnet', 'I\'m trying to put a word to what you mean to me. How would you describe us, {name}?'],
    ],
    more: [
      ['linnet', 'More than friends. Good. That\'s what I\'d hoped.'],
      ['narrator', 'She looks at the ledger for a long moment, then rules a new column down the page, very straight.'],
      ['linnet', 'There. A whole column of your own. Now I\'ve got room to say what I meant.'],
    ],
    kin: [
      ['linnet', 'Family. I\'m glad you said that.'],
      ['linnet', 'Hazel kept a column for family in her book. I think it\'s time I started one of my own.'],
    ],
    later: [
      ['linnet', 'You need time? Sensible. Never rush an appraisal. I\'ll leave the column blank till you\'re ready.'],
    ],
    change: {
      more: "I was hoping you might say that. I left a little room beside your name, just in case.",
      kin: "Family, then. That's the one column in my books where nothing has a price.",
    },
    places: [
      { map: 'town', near: 'jory_cart', lines: [
        ['linnet', 'Junk. My favourite word, said properly. Pick something. Anything off the cart.'],
        ['narrator', 'You pick up a dented thimble. She takes it from you as though you\'d handed her a ring.'],
        ['linnet', 'Southreach tin. A seamstress, left-handed, worn through on one side. Somebody sewed a great deal by bad light and was proud of it.'],
        ['linnet', 'Or I\'ve made all that up to impress you. You\'ll never know. That\'s the romance of the trade.'],
      ] },
      { map: 'town', near: 'memorial_front', lines: [
        ['linnet', 'The oldest names on this stone are the hardest to read. Brackenford\'s. Rain\'s had a long time at them.'],
        ['linnet', 'I came here the day I arrived. Before the office, before the inn. I put my hand flat on them like a fool.'],
        ['narrator', 'She puts her hand flat on them now, gloved, and leaves it there. After a moment she takes the glove off.'],
        ['linnet', 'I feel a little less foolish doing this with you here. Thank you for coming.'],
      ] },
      { map: 'forest', lines: [
        ['linnet', 'I bring you to the loveliest places and then I look at the ground. You\'ll forgive me.'],
        ['narrator', 'She crouches and lifts something from the leaf litter: a horn button, dark with age.'],
        ['linnet', 'Old Kingdom. Somebody walked here in a very good coat once. They got home one button short.'],
        ['linnet', '...You\'ve started looking at the ground too. Don\'t. One of us has to see the trees. Tell me about the trees.'],
      ] },
    ],
    supper: [
      [['linnet', 'I\'ve brought wine. It\'s younger than anything I own. I thought we\'d both find that refreshing.'],
        ['narrator', 'She has done her hair differently. She looks at you looking at it and narrows her eyes.'],
        ['linnet', 'New pins. I\'ve been trying to get it to stay up since breakfast. Is it holding?'],
        ['player', "It is. It suits you."],
        ['linnet', 'Thank you. I think I\'ll keep the pins.']],
      [['linnet', 'I put our last supper in the ledger. Don\'t ask which colour.'],
        ['player', 'Which colour?'],
        ['linnet', 'You would ask. ...Green. I bought a whole bottle just to write that entry.'],
        ['narrator', 'She reaches across and straightens your collar, as if it were something small and old and well made.'],
        ['linnet', 'There. Condition excellent. I\'ll stop appraising you at the table. Tomorrow.']],
    ],
    festival: {
      yes: "Yes, I'd like that. I'll leave my purse at home so I'm not tempted to buy anything.",
      no: "I'm sorry, I've promised to help a family sort through an attic. Ask me earlier next time?",
      day: [
        ['linnet', 'I usually spend these days appraising whatever people bring me to sell. How nice to have both hands free.'],
        ['narrator', 'She slips her arm through yours.'],
        ['linnet', 'Hazel celebrated every fair, even when she was on her own. Said it was how a village remembered it was a village.'],
        ['linnet', 'It\'s good to have someone to celebrate with. I wish she\'d had that too.'],
      ],
    },
    // A fourth shard: the one she lets out of her sight (love_interests.md).
    keepsake: {
      name: 'A Glazed Shard',
      spot: 'mantel',
      lines: [
        ['narrator', 'Linnet unfolds a scrap of grey cloth on your mantel. A piece of glazed clay, bracken-brown, a fern along one edge.'],
        ['linnet', 'A fourth piece of the Brackenford bowl. I found it on Jory\'s cart, in another tin of buttons. I\'ll have to check every tin in town now.'],
        ['linnet', 'I keep the others under lock and key. I\'d like you to look after this one.'],
        ['linnet', 'I\'ll need it back when I\'ve found all the pieces. Until then, would you mind if I came by to see it now and then?'],
      ],
      look: [
        "A shard of glazed clay, bracken-brown, a fern painted along one edge. Linnet's.",
        "It's warmer than the mantel. It's always a little warmer than the mantel.",
      ],
    },
    vowed: [
      ['linnet', 'Come here. I want to put our names down together.'],
      ['narrator', 'She rests her hand on yours as the ink dries.'],
      ['linnet', 'I\'ll tell Mira. She\'ll want it in triplicate.'],
    ],
    kinVowed: [
      ['linnet', 'Your name\'s going in the family column under Hazel\'s. In my best black ink.'],
      ['linnet', 'She\'d have made you mind the fire. That was her highest honour. Consider it given.'],
    ],
    wait: "Not yet. Then I'll leave the line open. I've a great deal of patience, and very good ink.",
    home: {
      breakfast: [
        "Toast, and the ledger, and you. I used to have only the ledger. It was very quiet. It didn't pass the butter.",
        "There are plenty of things in this house I'd like to hear the story behind. Yours is the one I want to hear first.",
        "Office at nine. I'll be late. I'm never late. I'm going to be late because I want another cup with you. Write that down.",
      ],
      evening: [
        "I'm home. Wait till you see what turned up at the bottom of the last crate.",
        "Somebody sold me a bent spoon today and told me it was a king's. I bought it. I'll tell you why if you sit down.",
        "I've stopped appraising the furniture. Mostly. That chair still bothers me. Come and sit in it so I'll stop.",
      ],
    },
  },
};

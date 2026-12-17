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
        ['narrator', 'Evening. Linnet is putting her magnifying glass away in its case, one finger at a time, and stops when she sees you.'],
        ['linnet', 'You. Good. Sit. Don\'t touch the tray. It\'s three hundred years old and it bites.'],
        ['linnet', 'I told you I keep a second ledger. You never asked to see it. Everybody else asks. That\'s why you\'re seeing it.'],
        ['narrator', 'A thick book in grey boards. Inside, a hand so small and square it could be type. Most of the entries are black. Some are red.'],
        ['linnet', 'Black is lost. Red is taken. The difference is whether anybody came home to go looking for it.'],
        ['narrator', 'From the back she unfolds a map of the realm, soft as cloth from folding. It is freckled with red dots.'],
        ['linnet', 'Every red entry, where it was found. I started putting them on a map to be tidy. Then they stopped being tidy.'],
        { choice: [
          { label: 'They make a pattern.', then: [
            ['linnet', 'They make several. That\'s the trouble. A pattern is what you see when you\'ve looked too long, and I\'ve looked too long.'],
            ['linnet', 'Still. You saw one. Inside a minute. I\'m going to try not to be pleased about that.'],
          ] },
          { label: 'That\'s a lot of red.', then: [
            ['linnet', 'It was a page, when I started. Now it\'s most of a book. I\'d like it to go back to being a page.'],
          ] },
        ] },
        ['linnet', 'Most appraisers write what a thing is worth. I write where it\'s been. Worth changes. Where it\'s been doesn\'t.'],
        ['narrator', 'She turns to a clean line, dips her pen, and writes your name, today\'s date, and: Brought nothing. Stayed anyway.'],
        ['linnet', 'Black ink. You\'re not lost. Don\'t get ideas about it.'],
      ],
      reward: { power: 15 },
    },
    // 5: Hazel's story, the long version. Not the turn (romance.turn follows it).
    { id: 'linnet_heart5', hearts: 5,
      lines: [
        ['narrator', 'Late, by the fountain. Linnet is sitting on the rim with her gloves off. You have never seen her hands before.'],
        ['linnet', 'I told you about my grandmother. Hazel. I told you the short version. You\'ve earned the long one. That\'s not a compliment. It\'s long.'],
        ['linnet', 'Brackenford was a potters\' village on the edge of the wood. Bracken in the clay, she said, so every bowl came out the colour of autumn.'],
        ['linnet', 'Her sisters took the buckets down to the stream. The little one and the big one. Hazel was told to mind the fire. She was always being told to mind the fire.'],
        ['linnet', 'She said the light went wrong first. Grey, like a window nobody had cleaned. Then the sounds stopped. Then she was standing on the road with the poker still in her hand, and there was no village behind her.'],
        ['linnet', 'Nobody else came out. She walked to the next town carrying a poker. They thought she\'d come to hit somebody.'],
        { choice: [
          { label: 'How did she get out?', then: [
            ['linnet', 'She never knew. She said she minded the fire, and the fire minded her. I trained ten years in Lumenhall and I\'ve nothing better.'],
          ] },
          { label: 'Did she ever go back?', then: [
            ['linnet', 'Every year, to the place the road stops. Two cups of milk on a stone. The birds had them. She said that was all right. The birds were from there too.'],
          ] },
        ] },
        ['linnet', 'She told it every night. Then I cried, and she stopped. Then she died, and there was nobody left to ask for the parts she\'d left out.'],
        ['linnet', 'So I ask everything else. Every relic. Where were you? Who had you? Did you see two girls with buckets?'],
        ['linnet', '...I don\'t say the last one out loud. Usually.'],
        ['narrator', 'She puts her gloves back on, and then, after a moment, takes the left one off again and leaves it off.'],
      ],
      reward: { power: 20 },
    },
    // 7: the Brackenford shards. She has three.
    { id: 'linnet_heart7', hearts: 7,
      lines: [
        ['narrator', 'Linnet unlocks a drawer with a key she wears under her collar, and lifts out a fold of grey cloth as if it might wake.'],
        ['linnet', 'I\'ve never shown these to anybody. Mira thinks I keep brandy in here. I let her.'],
        ['narrator', 'Three pieces of glazed clay, the colour of turning bracken, a brown fern painted along one edge. They nearly fit. There is a great deal of gap.'],
        ['linnet', 'A Hearthday bowl. Brackenford work. You can see the burnt flecks where the bracken was in the clay.'],
        ['linnet', 'The first was in Hazel\'s apron pocket the night she walked out. She\'d chipped it off the rim that morning and was hiding it from her mother. She hid it from her mother for the rest of her life.'],
        ['linnet', 'The second I found in a tray of buttons in Lumenhall, the year I qualified. I nearly fainted on a button-seller.'],
        ['linnet', 'The third came out of a gate. Somebody sold it to me here as scrap. Out of a gate, {name}. Out of somewhere that isn\'t anywhere.'],
        { choice: [
          { label: 'Can I hold one?', then: [
            ['linnet', 'Gloves.'],
            ['narrator', 'She hands you her spare pair. They are much too small. You hold the shard anyway. It is warmer than the room.'],
          ] },
          { label: 'What happens if it\'s ever whole?', then: [
            ['linnet', 'I don\'t know. Nobody\'s ever finished one that I know of. I\'d like to be the first. I\'d like to see.'],
          ] },
        ] },
        ['linnet', 'If you find one, glazed, brown, a bit of fern, bring it to me. Not to Jory. Not to anyone. Me.'],
        ['linnet', 'I\'ve never asked anybody for anything, professionally. I\'m asking.'],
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
            ['linnet', 'That\'s the wrong question. It always was. Hush.'],
          ] },
        ] },
        ['linnet', 'I\'ve appraised ten thousand things. Lovely ones. I have never once wanted to keep one. That\'s the rule. You tell people what a thing is, and you give it back.'],
        ['narrator', 'She opens the black ledger, writes under your name, and turns the book round so that you can read it.'],
        ['linnet', 'Provenance unknown. Condition excellent. Not for sale.'],
        ['linnet', 'I\'d like to be the one who keeps it. If you\'ll be kept. If you\'ll keep me back.'],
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
        ['linnet', 'Hazel kept a column for family. When she died, it had one name left in it. Mine. It\'s been a very short column.'],
        ['narrator', 'She writes under your name and turns the book round.'],
        ['linnet', 'Provenance unknown. Condition excellent. Not for sale. Kept in the family.'],
        ['linnet', 'I\'d like to write you under her. Kin. If you\'ll have the old appraiser.'],
      ],
    },
  ],

  // Supper at your house (_supper.js shape). The private evenings keep Hazel's story and the shards for her events.
  supper: {
    accept: [
      "Supper. Yes. I'll bring nothing; I'd only bring something old and you'd have to admire it.",
      "Six o'clock. I'll be on time. I'm always on time. It's the least interesting thing about me.",
    ],
    busy: [
      "Not tonight. A woman's brought in her mother's whole dresser, drawers and all, and every drawer has a story. Ask again.",
      "I can't. Book club ran over into a second argument. Another night. I'd like another night.",
    ],
    arrive: ["I'm here. I've walked round your gate twice. The hinges are older than the gate. Somebody kept them."],
    seated: ["I've sat in the plain chair. The armchair has a dent in it the exact shape of someone. I don't sit in other people's dents."],
    alone: ["Only me. Good. I'm better at one than at a table. A table's an audience. One is a conversation."],
    taste: {
      love: ["Oh. This is very good. Don't tell me what's in it. I'd rather work it out. I'll be some time."],
      like: ["Good. Honest. Nothing pretending to be anything else. That's my highest praise, for food or people."],
      neutral: ["Thank you. It's warm and I didn't make it. Those are two of my favourite qualities in a meal."],
      dislike: ["It's... I'm going to eat it, and you're going to let me, and we'll value the effort and not the result."],
    },
    private: [
      [['linnet', "Your chair. The one by the fire. Somebody mended the back leg with a nail out of a horseshoe."],
        ['linnet', "That's not a carpenter's mend. That's somebody who loved the chair and owned a horse."],
        ['narrator', 'She runs one gloved finger along the joint, the way someone else might touch a cat.'],
        ['linnet', "Sorry. I do this. I go to people's houses and read their furniture. I've been asked to leave for less."],
        ['linnet', "Ask me again. I'll try to look at you and not the chairs. I'll fail. But I'll try."]],
      [['linnet', "Ten years at the College in Lumenhall. Do you know what they taught me first? That the sky took the villages, and that was that."],
        ['linnet', "I wrote it in my notes. “That was that.” I underlined it. I was very young and very tidy."],
        ['linnet', "Then I spent the next ten years not believing it, in very tidy handwriting."],
        ['narrator', 'The fire settles. She watches it with her chin in her hand.'],
        ['linnet', "Nobody in this house has ever said “that was that” to me. It's restful. It's the most restful room I know."]],
      [['narrator', 'Halfway through supper, Linnet takes off her gloves and lays them on the table beside her plate, side by side, fingers together.'],
        ['linnet', "I don't, usually. In company. The gloves are for the finds. Tonight I don't seem to be working."],
        ['linnet', "You'd think I'd know what that feels like. I don't. I've never had an evening that wasn't a little bit an appraisal."],
        ['linnet', "This one isn't. I checked. Twice. That's a habit."],
        ['linnet', "...Pass the bread. My hands are cold. No. They're not. I just wanted to say something with my hands out."]],
    ],
    stood: [
      "I was at your gate at six. I appraised the gate. It's fine. I'd rather have appraised the supper.",
      "I waited till half past seven. Then I went home and wrote it down. In pencil. Pencil comes out.",
    ],
  },

  // Walking out with you (data/outings.js COMPANY_LINES shape).
  company: {
    yes: ["Yes. I'll bring the glass. Everything out there is somebody's.", "A walk. Good. I'll look at the ground the whole way; you'll have to look at everything else."],
    no: "Not today. There's a woman coming at three with a teapot she says is Old Kingdom. It isn't. I have to be gentle about it.",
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
    fight: ["You fight like someone mending something. Quickly, and as if it mattered.", "That's going to leave a scratch on you. I'll want the story of it."],
  },

  romance: {
    // She asks what you would say you are worth, and writes it down (love_interests.md).
    turn: [
      ['narrator', 'Closing time. Linnet has the black ledger open and her pen raised over a clean line.'],
      ['linnet', 'A professional question. I appraise everything that comes through that door. You\'ve come through it more than anything.'],
      ['linnet', 'So. What would you say you\'re worth?'],
      ['player', 'I don\'t know.'],
      ['linnet', 'Nobody does. That\'s why there are appraisers.'],
      ['narrator', 'She writes something, blots it, and tilts the book so you can\'t see.'],
      ['linnet', 'I\'ve put a figure down. I\'m not telling you it. I need to know one thing first, before I decide which column it goes in.'],
    ],
    more: [
      ['linnet', 'Something more.'],
      ['narrator', 'She looks at the ledger for a long moment, then rules a new column down the page, very straight.'],
      ['linnet', 'I\'ve never needed a new column. Not in all my ledgers. Don\'t look so pleased. ...Look a bit pleased.'],
    ],
    kin: [
      ['linnet', 'Family. Good. That\'s a column I\'ve kept empty a long time.'],
      ['linnet', 'Hazel\'s in it. Now you are. In black, under her. That\'s the best place in the book.'],
    ],
    later: [
      ['linnet', 'Not yet. Sensible. Never appraise in a hurry. I\'ll leave the column blank. I own a great deal of patience.'],
    ],
    change: {
      more: "Something more, after all. I'd left a little room on the line. I always leave a little room.",
      kin: "Family, then. That isn't less. In my books it's the column I'd never sell from.",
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
        ['linnet', 'It\'s less foolish with company. Slightly. Thank you for being the slightly.'],
      ] },
      { map: 'forest', lines: [
        ['linnet', 'I bring you to the loveliest places and then I look at the ground. You\'ll forgive me.'],
        ['narrator', 'She crouches and lifts something from the leaf litter: a horn button, dark with age.'],
        ['linnet', 'Old Kingdom. Somebody walked here in a good coat, once. They were cold and they didn\'t notice they\'d lost it.'],
        ['linnet', '...You\'ve started looking at the ground too. Don\'t. One of us has to see the trees. Tell me about the trees.'],
      ] },
    ],
    supper: [
      [['linnet', 'I\'ve brought wine. It\'s younger than anything I own. I thought we\'d both find that refreshing.'],
        ['narrator', 'She has done her hair differently. She looks at you looking at it and narrows her eyes.'],
        ['linnet', 'It\'s an experiment. Results pending. Don\'t give me data yet.'],
        ['linnet', 'I\'ve never been to supper with someone who wasn\'t also, slightly, a client. It\'s like being outdoors without a coat.'],
        ['linnet', 'I like it. I like it very much. I\'m going to stop saying so before I start sounding like Mira.']],
      [['linnet', 'Second time. I\'ve written the first one in the ledger. Don\'t ask which colour.'],
        ['player', 'Which colour?'],
        ['linnet', 'I said don\'t ask. ...Neither. I bought green ink. It\'s the first new colour since I qualified.'],
        ['narrator', 'She reaches across and straightens your collar, as if it were something small and old and well made.'],
        ['linnet', 'There. Condition excellent. I\'ll stop appraising you at the table. Tomorrow.']],
    ],
    festival: {
      yes: "{fest}. With you. Yes. I'll bring nothing to sell and nothing to buy. I'll be naked without it. Figuratively.",
      no: "Not this {fest}. I've promised the day to a bereaved family's attic. Ask me next time. Ask me first.",
      day: [
        ['linnet', '{fest}. I\'ve kept it before. I\'ve never kept it with anyone. I\'ve only appraised the things other people kept it with.'],
        ['narrator', 'She takes your arm without looking, as if she has done it for years, and then looks, to check that she has.'],
        ['linnet', 'Hazel kept every one. Even alone. She said a fair is how a village remembers it\'s a village.'],
        ['linnet', 'I think it\'s also how two people remember they\'re two people. Don\'t quote me. I\'ll deny it in writing.'],
      ],
    },
    // A fourth shard: the one she lets out of her sight (love_interests.md).
    keepsake: {
      name: 'A Glazed Shard',
      spot: 'mantel',
      lines: [
        ['narrator', 'Linnet unfolds a scrap of grey cloth on your mantel. A piece of glazed clay, bracken-brown, a fern along one edge.'],
        ['linnet', 'A fourth. Jory\'s cart, Sun-day, in a tin of buttons. Buttons again. I\'m starting to think the buttons know something.'],
        ['linnet', 'I\'ve never let one of these out of my sight. I\'d like this one to live here. Where I\'d like to be.'],
        ['linnet', 'When the bowl\'s whole I\'ll need it back. I\'ll come for it. I\'ll probably come for it often, before then.'],
      ],
      look: [
        "A shard of glazed clay, bracken-brown, a fern painted along one edge. Linnet's.",
        "It's warmer than the mantel. It's always a little warmer than the mantel.",
      ],
    },
    vowed: [
      ['linnet', 'Then it\'s binding. I wrote it in ink. I\'ve never once crossed out ink.'],
      ['narrator', 'She closes the ledger, and her hand stays on yours on top of it.'],
      ['linnet', 'Not for sale. Not ever. I\'ll tell Mira. She\'ll want it in triplicate.'],
    ],
    kinVowed: [
      ['linnet', 'Kin. Under Hazel, in black. That\'s the best line in the book.'],
      ['linnet', 'She\'d have made you mind the fire. That was her highest honour. Consider it given.'],
    ],
    wait: "Not yet. Then I'll leave the line open. I've a great deal of patience, and very good ink.",
    home: {
      breakfast: [
        "Toast, and the ledger, and you. I used to have only the ledger. It was very quiet. It didn't pass the butter.",
        "I've left a list of things in this house I'd like the stories of. It's long. You're at the top. I'll start tonight.",
        "Office at nine. I'll be late. I'm never late. I'm going to be late because I want another cup with you. Write that down.",
      ],
      evening: [
        "I said “I'm home” at the door and nobody looked up from a crate of junk to ask what I'd found. I'll tell you anyway.",
        "Somebody sold me a bent spoon today and told me it was a king's. I bought it. I'll tell you why if you sit down.",
        "I've stopped appraising the furniture. Mostly. That chair still bothers me. Come and sit in it so I'll stop.",
      ],
    },
  },
};

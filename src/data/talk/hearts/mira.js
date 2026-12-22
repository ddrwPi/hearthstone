// mira on the romance road (hearts/index.js has the shape). Placeholders for Drew.
// Her 3, 5 and 7 stay in _events.js (the locket, the ledger, the locket opening). Here: the vow at 10, and courting.
// Her supper entry is in _supper.js and her walking-out lines in outings.js, so neither is repeated here.
// Voice: apologetic run-on sentences, Bureau phrases as jokes, sudden flat honesty (story/characters.md).
// Left unsaid on purpose (AUDIT_2026-12-17.md): what the chip in her locket is made of; when she bent the
// Whitlocks' report. No later chapter's names: nothing here is gated past Chapter 1.
export default {
  id: 'mira',
  events: [
    // The Hearthbond: the back of the green ledger, the page headed “Mine”.
    { id: 'mira_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'After supper, the fountain. Mira has the green ledger in her lap and a pen she has plainly been holding for some time.'],
        ['mira', '{name}, come and sit with me. I\'ve drafted this four times. Every draft began with an apology, so I crossed those out. It\'s very short now.'],
        ['narrator', 'She turns to the very back of the green ledger. At the top of a clean page she\'s written “Mine” and underlined it three times.'],
        ['mira', 'The front of the book is full of people I\'ve assessed. I kept the back pages for myself and somehow never wrote a word here.'],
        { choice: [
          { label: 'What goes there?', then: [
            ['mira', 'Well, that\'s what I had so much trouble drafting.'],
          ] },
          { label: 'You\'ve underlined it.', then: [
            ['mira', 'Three times. The third was a slip. I\'m keeping it.'],
          ] },
        ] },
        ['mira', 'For a start, I\'d write about the evening I showed you this book. I was so nervous I could barely turn the pages.'],
        ['mira', 'Then you sat down next to me, and suddenly I wanted to tell you everything in it.'],
        ['mira', 'Would you believe I went looking for a form for this? Hollis found me on the floor of the records room, laughing.'],
        ['narrator', 'She holds the pen out to you nib first, notices, and turns it round.'],
        ['mira', 'I\'d like our names on this page, side by side.'],
        ['mira', '{name}, will you be my Hearthbond?'],
      ],
      reward: { power: 30 },
    },
    // Sworn kin: the same ledger, a column of her own ruling.
    { id: 'mira_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'After supper, the fountain. Mira has the green ledger open at your page, and down its margin she has ruled a new column in red.'],
        ['mira', '{name}! Good, you\'re here. I\'ve made a change to the ledger. Will you have a look before I lose my nerve? You\'re the only person I\'d trust with it.'],
        ['narrator', 'The column has a heading, small and neat: Next of kin.'],
        ['mira', 'Every Bureau form has that box. Mine has said my father since the day I joined. He answers every letter by return. I post one in three. That\'s my fault, not his.'],
        ['mira', 'When you arrived, the box on your file said “none on record”. I kept thinking about who would come for you if you got hurt.'],
        { choice: [
          { label: 'What does next of kin mean?', then: [
            ['mira', 'It\'s the person they send for if anything happens to you. Someone you know will come.'],
          ] },
          { label: 'Who else is in the column?', then: [
            ['mira', 'Nobody yet. Yours is the first page I\'ve added it to.'],
          ] },
        ] },
        ['mira', 'I never had a brother or a sister. On forms I used to put a little dash in that line. I hated the dash.'],
        ['mira', 'I\'m happy with what we are to each other already. I\'d just like to have it in writing somewhere the Bureau has no say.'],
        ['mira', 'May I write my name here as your sworn kin? And put yours down on my page, too?'],
      ],
      reward: { power: 30 },
    },
  ],
  romance: {
    // After her 5-heart event (the ledger at the fountain). love_interests.md: she asks, as a point of procedure,
    // what category you fall under.
    turn: [
      ['narrator', 'The fountain again, a few evenings after the ledger. Mira has brought two honey cakes and is pretending one of them was an accident.'],
      ['mira', 'I keep opening the ledger at your page, even when I\'m looking for somebody else.'],
      ['mira', 'Next to everyone else\'s name I\'ve written a little description. Farmer, porter, grandmother with a wooden sword. I can\'t seem to find the right words for you.'],
      ['mira', 'So, purely for the record, what are we to each other?'],
      ['narrator', 'She has her pen ready. Her hand is not quite steady.'],
    ],
    more: [
      ['mira', 'Oh, good. I was hoping you\'d say that. Give me a moment, I can\'t write a thing till my hand stops shaking.'],
      ['mira', 'There isn\'t a category for it. I\'ll make one. I\'m allowed. It\'s my book.'],
    ],
    kin: [
      ['mira', 'Family. Oh. There aren\'t many of us. It\'s just my father and me, and I don\'t write to him nearly enough.'],
      ['mira', 'I\'ll put that in the ledger in my best ink. Nobody\'s ever chosen to be part of my family before.'],
    ],
    later: [
      ['mira', 'Pending. That\'s allowed. Half my tray is pending. I\'ll leave your line open, in pencil.'],
    ],
    change: {
      more: 'I\'d like that too. I may already have pencilled in an amendment, actually.',
      kin: 'Family, then. I\'m amending it now, in ink. It\'s still the best line in the book.',
    },
    // Sun-day is her one day off (outings.js COMPANY), so these are daytime walks.
    places: [
      { map: 'town', near: 'pond', lines: [
        ['mira', 'I take my lunch at the fountain because it\'s twelve paces from my desk. I counted. The pond is two hundred and six.'],
        ['mira', 'Lio\'s here every morning and every evening. She says the frogs know her. I\'ve never stayed anywhere long enough for a frog to know me.'],
        ['narrator', 'A frog on a lily pad considers Mira, and Mira considers it back, very seriously.'],
        ['mira', 'Hello. Ashdown. Bureau. ...It isn\'t impressed. Good. Neither am I, most days.'],
      ] },
      { map: 'town', near: 'library_front', lines: [
        ['mira', 'Book club meets in there. Three members, two books a year. We\'ve been on chapter four for a while. It\'s a very good chapter four.'],
        ['mira', 'I\'d invite you, but Linnet would ask what you think you\'re worth, and Odessa would set you homework.'],
        ['narrator', 'She takes a book out of her bag, opens it at random and hands it to you.'],
        ['mira', 'Read me a page instead. Any page. I like hearing where other people stop.'],
      ] },
      { map: 'town', near: 'bureau_desk', lines: [
        ['narrator', 'Mira stops in front of the Bureau with her hands in her coat pockets, as if she has never seen it before.'],
        ['mira', 'I don\'t think I\'ve ever stood here on my day off. I keep wanting to pop in and check the post.'],
        ['mira', 'It\'s silly. Here I am on a lovely walk with you, thinking about the post.'],
        ['mira', 'And now I\'m holding your hand in front of the Bureau. ...I\'m keeping hold of it. Let them write me up.'],
      ] },
    ],
    supper: [
      [
        ['narrator', 'Mira sets a honey cake on the table. She bumps her knee on a chair and murmurs a quick apology to it.'],
        ['mira', 'I told Nell it was for a colleague. She said “the same colleague?” and I said yes, and she tied two bows on it.'],
        ['mira', 'I\'ve decided something. I\'m not going to apologise once tonight. If I start, you\'re to stop me.'],
        ['player', 'You just apologised to the chair.'],
        ['mira', 'That was before I made the decision. It doesn\'t count.'],
        ['narrator', 'She laughs, and leaves her fork crooked, and doesn\'t notice she has.'],
        ['mira', 'This is the nicest evening I\'ve ever had that nobody will ask me to account for.'],
      ],
      [
        ['narrator', 'Halfway through supper Mira puts down her fork, takes a deep breath, then picks it up again.'],
        ['mira', 'I wrote to my father about you. Properly. Not “a change in my district\'s figures”. Your name, and what you\'re like.'],
        ['mira', 'It\'s in the post already. Otherwise I\'d still be rewriting it.'],
        ['mira', 'He\'ll ask what you\'re reading. He judges people by their books, and he\'s usually right, which is terribly annoying.'],
        ['narrator', 'Under the table her foot finds yours and stays there.'],
        ['mira', 'So, what shall I tell him you\'re reading? Take your time. I can always say you\'re between books.'],
      ],
    ],
    festival: {
      yes: 'Together? Yes, I\'d love to. I\'ll ask someone else to cover the headcount.',
      no: 'Oh, I\'m sorry, I\'ve left it too late to find anyone else to do the headcount. Will you ask me again for the next one?',
      day: [
        ['narrator', 'The {fest}. Mira has a ribbon in her hair that isn\'t Bureau blue, and keeps touching it as if to check it\'s still allowed.'],
        ['mira', 'I usually spend the whole day counting heads and finding lost children. I keep reaching for my clipboard.'],
        ['mira', 'Quick, take my hand before I start a census out of habit.'],
      ],
    },
    // love_interests.md: a regulation with one clause struck out in red.
    keepsake: {
      name: 'Struck Regulation', spot: 'wall',
      lines: [
        ['narrator', 'Mira comes up the path with a frame under her arm, wrapped in Bureau brown paper and far too much string.'],
        ['mira', 'It\'s a regulation. Don\'t make that face. It\'s a very particular regulation. Section nine, clause four, of the Assessors\' Conduct.'],
        ['narrator', 'Inside the frame is a printed page. One clause has been struck through in red ink, with a ruler, and initialled M.A.'],
        ['mira', '“An assessor shall not form an attachment to any person whose file she keeps.” I\'ve struck it. Only this copy. It\'s for your wall. I\'d like to see it every time I come in.'],
      ],
      look: [
        'A regulation in a frame: section nine, clause four, struck through in red ink with a ruler and initialled M.A.',
        'Under the initials, smaller, in the same red: “Overruled.” It is the neatest thing on the wall.',
      ],
    },
    vowed: [
      ['mira', 'You said yes! Right. I need to write this down before I start crying.'],
      ['narrator', 'Mira opens the green ledger to a page headed “Mine”. She writes your names side by side, blots the ink and looks at them for a long while.'],
      ['mira', 'I\'ll need to tell the Bureau my change of address. There\'s a form. For once I\'m going to enjoy a form.'],
    ],
    kinVowed: [
      ['mira', 'I\'m writing you in as next of kin. Oh, I\'m going to cry on the ledger and the ink\'s going to run, and I don\'t care in the least.'],
      ['mira', 'If you ever need me, send for me. I\'ll be early. I\'ll walk round the plaza twice and still be early.'],
    ],
    wait: 'Pending, then. That\'s all right. I\'ll keep the page clean. I\'m very good at keeping a page clean.',
    home: {
      breakfast: [
        'The desk opens at eight. I leave at quarter to. I\'ve left at quarter to for years. I\'m going to leave at ten to today, and be late, and blame you.',
        'I\'ve made toast. It started out as toast and made its own decisions. Eat it anyway. It\'s a ruling.',
        'I hope the mail wagon\'s late this week. I do like the post, but I\'d much rather have another cup of tea with you.',
        'I\'ve filed your boots by the door. Pairs together. Left on the left. Don\'t look at me like that, it\'s how I show affection.',
      ],
      evening: [
        'Home. I said “home” out loud on the plaza and a man with a cart looked at me. I said it again, to annoy him.',
        'I wrote today\'s page in the ledger. The back one. It says “came home”. That\'s all. That\'s the whole entry. It\'s my favourite.',
        'Sit with me by the fire? I\'ve read the same paragraph four times. I\'d rather read it to you and not take it in at all.',
        'I haven\'t apologised once since I came in. I\'m counting. Don\'t do anything sweet or I\'ll ruin it.',
      ],
    },
  },
};

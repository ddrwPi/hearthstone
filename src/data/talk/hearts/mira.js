// mira on the romance road (hearts/index.js has the shape). Placeholders for Drew.
// Her 3, 5 and 7 stay in _events.js (the locket, the ledger, the locket opening). Here: the vow at 10, and courting.
// Her supper entry is in _supper.js and her walking-out lines in outings.js, so neither is repeated here.
// Voice: apologetic run-on sentences, Bureau phrases as jokes, sudden flat honesty (story/characters.md).
// Left unsaid on purpose (AUDIT_2026-12-17.md): what the chip in her locket is made of; when she bent the
// Whitlocks' report. No later chapter's names: nothing here is gated past Chapter 1.
export default {
  id: 'mira',
  events: [
    // The Hearthbond, in canon words (story/characters.md): the back of the green ledger, the page headed "Mine".
    { id: 'mira_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'After supper, the fountain. Mira has the green ledger in her lap and a pen she has plainly been holding for some time.'],
        ['mira', '{name}, come and sit with me. I\'ve drafted this four times. Every draft began with an apology, so I crossed those out. It\'s very short now.'],
        ['narrator', 'She opens the ledger past your page, past every page, to the very back, where the paper is clean. At the top, in her careful hand, one word: Mine.'],
        ['mira', 'The front of the book is everyone I\'ve ever measured. The back has always been empty. I couldn\'t think what went there. I think I was waiting to find out.'],
        { choice: [
          { label: 'What goes there?', then: [
            ['mira', 'That\'s the question. I\'ve been asking it in triplicate for a month.'],
          ] },
          { label: 'You\'ve underlined it.', then: [
            ['mira', 'Three times. The third was a slip. I\'m keeping it.'],
          ] },
        ] },
        ['mira', 'I spend all day recording people\'s ranks and where they live. Nobody\'s ever asked what I\'d write if I knew I\'d be the only person to read it.'],
        ['mira', 'I\'d write that you came to the fountain when I said it was quiet. Every time. That you let me be wrong about the regulations and right about you.'],
        ['mira', 'There isn\'t a form for this. I looked. I went through the whole cabinet, and then I sat on the floor of the records room and laughed, and Hollis put his head round the door and went away again very quietly.'],
        ['narrator', 'She holds the pen out to you nib first, notices, and turns it round.'],
        ['mira', 'So I\'m not filing it. I\'m asking.'],
        ['mira', 'I\'d like to put you in my ledger. Not the Bureau\'s. Mine.'],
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
        ['mira', 'Yours says “none on record”. I\'ve been looking at that line for months. I hate it. I hate it more than any line I\'ve ever filed.'],
        { choice: [
          { label: 'What does next of kin mean?', then: [
            ['mira', 'It\'s the person they send for if anything happens to you. Someone you know will come.'],
          ] },
          { label: 'Who else is in the column?', then: [
            ['mira', 'Nobody yet. You\'d be the first. It\'s a very exclusive column. I ruled it myself.'],
          ] },
        ] },
        ['mira', 'I never had a brother or a sister. On forms I used to put a little dash in that line. I hated the dash.'],
        ['mira', 'I\'m happy with what we are to each other already. I\'d just like to have it in writing somewhere the Bureau has no say.'],
        ['mira', 'I\'d like to put you in my ledger. Not the Bureau\'s. Mine. Under kin, in ink, where nobody can strike it out.'],
      ],
      reward: { power: 30 },
    },
  ],
  romance: {
    // After her 5-heart event (the ledger at the fountain). love_interests.md: she asks, as a point of procedure,
    // what category you fall under.
    turn: [
      ['narrator', 'The fountain again, a few evenings after the ledger. Mira has brought two honey cakes and is pretending one of them was an accident.'],
      ['mira', 'I\'ve been thinking about the ledger. About your line in it. It\'s the only line in the book I keep going back to, and that\'s a finding, I suppose.'],
      ['mira', 'Everybody in there has a category. Farmer, porter, grandmother with wooden sword... I wrote your name a week ago, and I still haven\'t worked out what to put beside it.'],
      ['mira', 'So, purely for the record, what are we to each other?'],
      ['narrator', 'She has her pen ready. Her hand is not quite steady.'],
    ],
    more: [
      ['mira', 'Something more. Right. Yes. I\'m writing that down. I\'m writing it very neatly so you can\'t see my hand shaking.'],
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
      more: 'You\'d like to amend your category. There\'s a form for amendments. I\'ve had it filled in for a while, actually. Don\'t read into that. Read into it a bit.',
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
        ['mira', 'It\'s shut. I\'ve never once looked at it shut, from the outside. It looks smaller. I feel taller. Is that allowed?'],
        ['mira', 'Every morning I walk up those steps and turn into Assessor Ashdown. Today I\'m just standing here holding your hand.'],
        ['mira', 'Oh. I\'m holding your hand. In front of the Bureau. ...I\'m not letting go. Let them write me up.'],
      ] },
    ],
    supper: [
      [
        ['narrator', 'Supper for two. Mira sets a honey cake on the table with the air of someone presenting evidence.'],
        ['mira', 'I told Nell it was for a colleague. She said “the same colleague?” and I said yes, and she tied two bows on it.'],
        ['mira', 'I\'ve decided something. I\'m not going to apologise once tonight. If I start, you\'re to stop me.'],
        ['player', 'You just apologised to the chair.'],
        ['mira', 'The chair was in my way. That was a ruling, not an apology. ...Fine. It was a bit of an apology.'],
        ['narrator', 'She laughs, and leaves her fork crooked, and doesn\'t notice she has.'],
        ['mira', 'This is the nicest evening I\'ve ever had that nobody will ask me to account for.'],
      ],
      [
        ['narrator', 'The second supper. Mira arrives exactly on time, then admits she walked round the plaza four times to make sure of it.'],
        ['mira', 'I wrote to my father about you. Properly. Not “a change in my district\'s figures”. Your name, and what you\'re like.'],
        ['mira', 'I posted it. I walked it to the post myself so I couldn\'t change my mind on the way.'],
        ['mira', 'He\'ll answer by return. He always does. He\'ll ask what you read. Answer honestly. He judges everyone by it, and he\'s usually right, which is very annoying.'],
        ['narrator', 'Under the table her foot finds yours and stays there, very officially.'],
        ['mira', 'That isn\'t a regulation. That\'s my foot. I\'m told the two are often confused.'],
      ],
    ],
    festival: {
      yes: 'Keep the {fest} with you? Together? In public? ...Yes. I\'ll take the whole day. I\'ve never taken a whole day. I\'ll fill in the form tonight.',
      no: 'Oh, not this time, I\'m so sorry, it\'s too late to move anything and the Bureau has me counting heads at the {fest}. Ask me earlier next time. Much earlier. I like notice.',
      day: [
        ['narrator', 'The {fest}. Mira has a ribbon in her hair that isn\'t Bureau blue, and keeps touching it as if to check it\'s still allowed.'],
        ['mira', 'I\'ve always worked the {fest}. Clipboard, headcount, lost children. This is the first one I\'ve ever just stood in.'],
        ['mira', 'It\'s different from the inside. Nobody told me. Hold my hand, so I don\'t start a census out of habit.'],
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
      ['mira', 'You said it back. You actually— right. Yes. I\'m writing it in. Now, in ink, before either of us can amend it.'],
      ['narrator', 'She writes your name at the top of the clean page, under Mine, and blots it, and looks at it for a long time.'],
      ['mira', 'I\'ll need to tell the Bureau my change of address. There\'s a form. For once I\'m going to enjoy a form.'],
    ],
    kinVowed: [
      ['mira', 'Kin. In ink. Sworn. I\'m going to cry on the ledger and the ink\'s going to run, and I don\'t care in the least.'],
      ['mira', 'If anything ever happens, they\'ll send for me. I\'ll come. I\'ll be early. I\'ll walk round the plaza twice and still be early.'],
    ],
    wait: 'Pending, then. That\'s all right. I\'ll keep the page clean. I\'m very good at keeping a page clean.',
    home: {
      breakfast: [
        'The desk opens at eight. I leave at quarter to. I\'ve left at quarter to for years. I\'m going to leave at ten to today, and be late, and blame you.',
        'I\'ve made toast. It started out as toast and made its own decisions. Eat it anyway. It\'s a ruling.',
        'It\'s Gale-day. I\'ll be short with everyone once the post comes in. You get to see me beforehand, while I\'m still good company.',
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

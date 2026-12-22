// Heart events (TALK_SYSTEM.md §12, step 6): the scenes a bond unlocks at 3, 5, 7 and 10 hearts. Played by
// Bonds.talk (systems/bonds.js) ahead of everything but quest business; tools/talk_lint.mjs checks every one.
//
// A person's list is in heart order. Each event:
//   id     : permanent (saves record it); `<person>_heart<n>`, or with a suffix for a variant
//   hearts : 3, 5, 7 or 10
//   when   : optional facts that must hold (TALK_SYSTEM.md §5); several events with the same hearts are variants,
//            and the first whose `when` holds plays (e.g. before and after a chapter)
//   lines  : the scene, in dialogue format ([speaker, text], choices allowed)
//   reward : optional { item, items, gold, power }
//   locked : instead of lines, what the slot waits for ('Chapter 4', 'hearthbond'): written with that part of the
//            story. A bond waits at a locked slot; nothing after it plays first.
import { HEART_FILES } from './hearts/index.js'; // step 4g: the women on the romance road (merged below)
// Preserve the recorded 3-heart scenes for Mira, Garrick, Lio and Tobin. The voice index uses their exact wording.
// Lines for Chapter 1 people at 3 hearts can play in Chapter 1, so the usual rules of what people know hold.

// Sable at 3 hearts: the flowers. Shared by both ways of finding her (below).
// Percy is in town from the day the High Assessor's wagon comes in, in Chapter 2.
const CH2_PERCY = { 'story.chapter': '>=2', 'flag.coach_arrived': true };
const SABLE_STONE = [
  ['sable', 'I was hoping to be gone by the time anyone got up.'],
  ['sable', 'Well, now you know who leaves the flowers at the Memorial Stone every Moon-day.'],
  { choice: [
    { label: 'Who are they for?', then: [
      ['sable', 'You won\'t find their names on that stone. The Bureau would have to explain how they died.'],
      ['sable', 'I was under orders to leave those people behind. I followed orders. Every time.'],
    ] },
    { label: 'Say nothing.', then: [
      ['narrator', 'You say nothing. Neither does she, for a long moment.'],
      ['sable', '...You\'re very good at keeping quiet. They\'re for people I was ordered to leave behind. Their names aren\'t on that stone.'],
    ] },
  ] },
  ['sable', 'At the Spire they teach us to feed a rift or starve it. They take a good long time getting round to what you feed it.'],
  ['sable', 'I bring flowers here because there\'s nowhere else to take them.'],
  ['sable', 'Keep this between us. If your assessor gives me one of those pitying looks, I\'ll have to leave town.'],
  ['narrator', 'She pushes something into your hand without looking at it: a charm on a cord, light as a feather.'],
  ['sable', 'Spire issue. You could use the extra speed. If you come back next Moon-day, bring the yellow flowers by the pond. They last.'],
];

// Mira's 3-heart scene, recorded. Kept whole and in this order (tools/build_vo_index.mjs numbers its clips by it).
const MIRA3 = [
  ['mira', 'Oh — {name}. Sorry, I was... the capital sent new directives.'],
  ['mira', '"Assessors are reminded that F-rank Awakened are not to be deployed to active rift sites." Signed by the Ascendant Council.'],
  ['player', 'They\'re telling you to keep me away from the rifts?'],
  ['mira', 'They\'re telling me you\'re not worth the risk. I don\'t believe that. I\'ve seen what you\'ve built here.'],
  ['mira', 'Here. My mother\'s locket. It\'s silly, but... it always made me feel less alone. Keep it.'],
  ['system', 'Received: Hearth Locket. The bond resonates — Hearth power rises.'],
];

export const EVENTS = {
  mira: [
    // Seen after Rank E, your own line changes: the directive has come late. Mira's recorded lines are untouched. This
    // variant comes first so it is found first; the scene below has no `when` and is the one the voice index reads.
    { id: 'mira_heart3_late', hearts: 3, when: { 'you.rank': ['E', 'D', 'C', 'B', 'A', 'S'] },
      lines: MIRA3.map((l) => (l[0] === 'player' ? ['player', "Bit late for that. The rift's closed. What are they trying to tell you?"] : l)),
      reward: { item: 'bond_locket', power: 15 },
    },
    { id: 'mira_heart3', hearts: 3,
      lines: MIRA3,
      reward: { item: 'bond_locket', power: 15 },
    },
    { id: 'mira_heart5', hearts: 5,
      lines: [
        ['narrator', 'After supper, you find Mira sitting on the rim of the fountain. A little green book rests in her lap, its corners worn round.'],
        ['mira', 'Oh, {name}! Come and sit with me. I usually end up talking to the fountain.'],
        ['mira', 'Can I show you something? It\'s my own book. I leave the Bureau\'s ledgers at work.'],
        ['narrator', 'She opens the book. Names in her small, careful hand, one to a line, page after page. A date by each, a letter, and a few words more.'],
        ['mira', 'I\'ve kept notes on everyone I\'ve ever assessed. I write down their rank, of course, but also what they said and what they were holding.'],
        ['mira', 'See this woman? All you\'d learn about her from the Bureau is that she\'s F-rank. She brought her grandson\'s wooden sword along so I could measure that too.'],
        ['narrator', 'She turns to your name. Underneath it, two words are underlined twice. “Crystal flickered.”'],
        ['mira', 'I wrote that here the day we met. It took me a while to put it in the official ledger. I settled on a footnote.'],
        { choice: [
          { label: 'Why show me?', then: [
            ['mira', 'Because I saw your face when I told you your rank. I wanted you to know I remembered more than that about you.'],
            ['mira', 'I must say, showing you the book feels a little like getting caught. In a nice way. Mostly.'],
          ] },
          { label: 'What else does it say about me?', then: [
            ['mira', 'Maybe later. I wrote something extremely unprofessional about your hair, and I stand by it.'],
          ] },
        ] },
        ['mira', 'Please don\'t tell anyone. There\'s bound to be a regulation. There\'s a regulation for everything.'],
        ['mira', 'Here, have a honey cake. I told Nell it was for a colleague, so if she asks, we work together.'],
      ],
      reward: { item: 'honey_cake', power: 20 },
    },
    { id: 'mira_heart7', hearts: 7,
      lines: [
        ['narrator', 'Evening, by the fountain. Mira is halfway through a story about a misfiled goat when the locket at your neck clicks open by itself.'],
        ['narrator', 'Inside, the little chip of stone is glowing: a small, steady gold, like a coal somebody has breathed on.'],
        ['mira', '...Oh. It opened. The catch is stiff. I used to need a hairpin.'],
        ['narrator', 'Mira follows your gaze down to the stone.'],
        ['mira', '{name}, why are you staring at it like that? All I can see is an open locket.'],
        ['mira', 'I\'m going to be very calm about this. What do you see that I can\'t?'],
        { choice: [
          { label: 'It\'s glowing. Like a coal.', then: [
            ['mira', 'Glowing.'],
            ['narrator', 'Her pen hovers over the page. Then she puts it away.'],
          ] },
          { label: 'Nothing. It\'s fine.', then: [
            ['mira', 'You\'re a terrible liar. It\'s one of the best things about you. Try again.'],
            ['player', 'It\'s glowing. Like a coal.'],
          ] },
        ] },
        ['mira', 'My mother gave it to me the spring before the sky cracked. I always thought the chip was glass. A bit of a bottle she was fond of.'],
        ['mira', 'I\'ve spent six years measuring people with a crystal. It never occurred to me there might be things I couldn\'t see.'],
        ['mira', 'Will you tell me if it happens again? Every time, I mean. I\'d like to be the one you tell.'],
        ['narrator', 'When you close it, the locket is warm. It stays warm all the way home.'],
      ],
      reward: { power: 25 },
    },
    { id: 'mira_heart10', hearts: 10, locked: 'hearthbond' },
  ],
  garrick: [
    { id: 'garrick_heart3', hearts: 3,
      lines: [
        ['garrick', '...Hah. Didn\'t hear you come in. Look at this.'],
        ['garrick', 'Fragments from the rift at Kestrel Ford. Kept \'em ten years. They hum the same as your Mark does.'],
        ['player', 'You think they\'re connected?'],
        ['garrick', 'I think the Council knows more about Marks than it tells us. And I think you should be ready when it matters.'],
        ['garrick', 'Take this. Iron Sword. On the house. Don\'t tell Tobin, he\'ll want a discount.'],
      ],
      reward: { item: 'iron_sword', power: 15 },
    },
    // Before Chapter 5 he tells only his own letters; whose the others are is Chapter 5's to answer.
    { id: 'garrick_heart5', hearts: 5, when: { 'story.chapter': '<5' },
      lines: [
        ['narrator', 'The forge is dark for the night. Garrick sits on the anvil block, turning a little knife over in his hands.'],
        ['garrick', 'Sit. Or stand. Don\'t hover.'],
        ['garrick', 'You know the mantel over the tavern fire? There are initials carved into it. Somebody\'s put a line through every one.'],
        ['garrick', 'If you look near the left end, you\'ll see a G and a V.'],
        ['garrick', 'Garrick Vane. I carved them with this knife the week I made it. Prouder of those letters than I was of the knife.'],
        ['garrick', 'The week the Bureau struck my name off the registry, a clerk came round with a chisel and a list. He crossed me off the mantel too.'],
        { choice: [
          { label: 'Whose are the others?', then: [
            ['garrick', 'I can\'t tell you that. Not yet.'],
          ] },
          { label: 'Say nothing.', then: [
            ['narrator', 'You say nothing. He nods, as if that was the right answer.'],
          ] },
        ] },
        ['garrick', 'I haven\'t set foot in that tavern in ten years. Hollis thinks it\'s the singing.'],
        ['garrick', 'You\'re the first person I\'ve told why.'],
        ['garrick', 'It\'s late. Get home safe, eh?'],
      ],
      reward: { power: 20 },
    },
    { id: 'garrick_heart5_after', hearts: 5, when: { 'story.chapter': '>=5' }, locked: 'Chapter 5' },
    // Before Chapter 5 he asks you to be there when he goes back to the ford; after it, he thanks you. Both are Chapter 5's.
    { id: 'garrick_heart7', hearts: 7, when: { 'story.chapter': '<5' }, locked: 'Chapter 5' },
    { id: 'garrick_heart7_after', hearts: 7, when: { 'story.chapter': '>=5' }, locked: 'Chapter 5' },
    { id: 'garrick_heart10', hearts: 10, locked: 'hearthbond' },
  ],
  lio: [
    { id: 'lio_heart3', hearts: 3,
      lines: [
        ['lio', '{name}! Look — I grew it! A moonpetal, in daylight!'],
        ['lio', 'I used soil from your homestead. There\'s something in it. Something warm.'],
        ['player', 'Warm?'],
        ['lio', 'Like a hearth. Like... your Mark. I think your power soaks into the places you care about.'],
        ['lio', 'Here, a recipe I\'ve been perfecting. And some tonics. For the brave fool who keeps going into the woods.'],
      ],
      reward: { items: { ether: 3, potion: 3 }, power: 15 },
    },
    { id: 'lio_heart5', hearts: 5,
      lines: [
        ['narrator', 'Before dawn on Root-day you hear a soft knock. Lio stands there with two lamps and a flask tucked into her satchel.'],
        ['lio', 'You\'re up! Oh, I woke you, didn\'t I? Sorry. Will you walk with me? It\'s a bit of a trek, and it\'s still dark out.'],
        ['narrator', 'She walks fast with both lamps held high, past the last fence and down to where the ground goes soft and the reeds begin. The Fens lie grey and flat beyond, further than you can see.'],
        ['narrator', 'A cup sits on a flat stone at the water\'s edge, half full of rain. She tips it out, rinses it and pours in some tea.'],
        ['lio', 'I bring my gran tea every Root-day. I make it nice and strong, just how she liked it. She said weak tea was just hot water with an apology in it.'],
        ['lio', 'The night the sky cracked, she put me somewhere safe and went out. She never came back. That\'s all anybody knows.'],
        ['lio', 'I leave it here in case she\'s come a long way and she\'s thirsty. I know it sounds silly. I\'ve been doing it for ten years.'],
        { choice: [
          { label: 'It isn\'t silly.', then: [
            ['lio', '...Thank you. Don\'t say it again or I\'ll cry, and then the tea will be salty, and she\'d hate that.'],
          ] },
          { label: 'Top the cup up.', then: [
            ['narrator', 'You take the flask and fill the cup to the brim. Lio catches her breath. For a while there\'s only the rustle of the reeds.'],
          ] },
        ] },
        ['lio', 'I\'ve never brought anyone. I walk here in the dark with both lamps lit, and I\'m scared the whole way. Every single week.'],
        ['narrator', 'The sky goes pale over the reeds. Lio blows out one lamp and hands you the other.'],
        ['lio', "Here, you can carry that one back. I don't need both when you're with me. Would you come with me again next week?"],
        ['player', "I will. You bring the tea."],
      ],
      reward: { items: { herb_tea: 2 }, power: 20 },
    },
    // Before Chapter 6 she asks you to come to the Fens; after it, she plants her gran's favourite flower by your door.
    { id: 'lio_heart7', hearts: 7, when: { 'story.chapter': '<6' }, locked: 'Chapter 6' },
    { id: 'lio_heart7_after', hearts: 7, when: { 'story.chapter': '>=6' }, locked: 'Chapter 6' },
    { id: 'lio_heart10', hearts: 10, locked: 'hearthbond' },
  ],
  tobin: [
    { id: 'tobin_heart3', hearts: 3,
      lines: [
        ['tobin', 'Ah, {name}. Sit. Have a turnip. No? Your loss.'],
        ['tobin', 'My grandmother told a story. Before the Bureau, before ranks — the Hearthkeepers. They didn\'t fight rifts. They sealed them.'],
        ['player', 'Sealed them... how?'],
        ['tobin', 'By having something worth protecting, she said. Home. People. Roots. Silly old story. Here — some seeds and coin. Grow something.'],
      ],
      reward: { items: { moon_seed: 2, turnip_seed: 5 }, gold: 300, power: 15 },
    },
    // Bram's board, from the cellar (Chapter 2): it waits until you have brought it up and Tobin knows about Bram.
    { id: 'tobin_heart5', hearts: 5, when: { 'flag.chess_taken': true, 'flag.lantern_returned': true },
      lines: [
        ['narrator', 'On Hearth-day evening, Tobin turns up at your door with his chessboard under one arm and a pot of stew in his other hand.'],
        ['tobin', 'Marten says he\'s got a cold. What he\'s got is a losing streak. Let me in, will you? This pot\'s hot.'],
        ['narrator', 'He stops by Bram\'s chair. The old board stands on the little table where you set it, the game as it was left, and the slip in the lid: Your move, T.'],
        ['tobin', 'It\'s been my move for ten years. I\'m still not making it. Once I do, the game\'s over, and I\'m not ready for that.'],
        ['narrator', 'He sets his own board out on your table instead, and turns it so the white is yours.'],
        ['tobin', 'For forty years Bram opened every game the same way. He\'d move his king\'s pawn up two squares, then bring that knight out to guard it.'],
        ['tobin', 'Then he\'d sit back like a hen on eggs and wait for you to do something daft. I always did something daft.'],
        ['tobin', 'You\'d think I\'d have caught on after forty years.'],
        ['narrator', 'You push your king\'s pawn up two squares. After Tobin replies, you bring out the knight and sit back.'],
        ['tobin', '...Oh, don\'t sit like that. That\'s just how Bram used to sit.'],
        ['tobin', 'He said I never beat him fair and square. Mind you, I did cheat a time or two. He caught me every time.'],
        ['tobin', 'Shall we play on Hearth-days? Here or at the shop, I don\'t mind. Marten can come and lose to the pair of us. Eat your stew.'],
      ],
      reward: { items: { turnip_stew: 2 }, power: 20 },
    },
    { id: 'tobin_heart7', hearts: 7, when: { 'flag.lantern_returned': true },
      lines: [
        ['narrator', 'Evening at the fountain. Garrick has gone home. Tobin hasn\'t, which isn\'t like him.'],
        ['tobin', 'Sit down. There\'s something I want you to hear from me before some clerk shows you the figures.'],
        ['tobin', 'The Bureau kept charging tax on Bram\'s house after he went missing. If nobody paid, they\'d have sold it to the first fellow with a cart and a cousin in the capital.'],
        ['tobin', 'So I paid it every quarter. The money came out of the till, or out of Maisie\'s button tin when we were short.'],
        ['tobin', 'That\'s why there was a ruin up there for you to mend, and not some fellow\'s barn.'],
        ['tobin', 'I told myself the house had to be there when Bram came back. And he did come back, in his way. He came home and found you there.'],
        ['narrator', 'You smile at him. Tobin suddenly finds something of great interest on the toe of his boot.'],
        ['tobin', 'Stop that. Stop looking at me like that. Like I\'m a nice old man. I\'m a stubborn old man with a bad head for sums. Ask Mira.'],
        { choice: [
          { label: 'Thank you, Tobin.', then: [
            ['tobin', 'I did it for him. ...Well, most of it. By the time that last payment came due, you\'d been here a week. That one was for you.'],
          ] },
          { label: 'Keep looking at him like that.', then: [
            ['narrator', 'You go on looking at him exactly like that.'],
            ['tobin', 'Hmph. Stubborn. You\'ll do.'],
          ] },
        ] },
      ],
      reward: { power: 25 },
    },
    { id: 'tobin_heart10', hearts: 10, locked: 'hearthbond' },
  ],
  // Sable is bondable from the end of Chapter 1. The Memorial Stone is in the Gardens; if they aren't open yet you
  // meet her coming back over the wall. The flowers are the early answer story/mysteries.md promises.
  sable: [
    { id: 'sable_heart3', hearts: 3, when: { 'town.open.gardens': true },
      lines: [
        ['narrator', 'Moon-day, before dawn. There is frost on the Gardens path, and one set of footprints in it, going to the Memorial Stone.'],
        ['narrator', 'Sable is crouched at the stone with an armful of field flowers, laying them out one stem at a time. She does not look round.'],
        ...SABLE_STONE,
      ],
      reward: { item: 'swift_charm', power: 15 },
    },
    { id: 'sable_heart3_wall', hearts: 3,
      lines: [
        ['narrator', 'Moon-day, before dawn. By the barred gate to the Gardens you meet Sable dropping down off the wall, frost on her knees and one flower left in her hand.'],
        ['sable', 'The Memorial Stone\'s on the other side. Easier to climb the wall than wake the man with the key.'],
        ...SABLE_STONE,
      ],
      reward: { item: 'swift_charm', power: 15 },
    },
    // Her gloves (5) and "If I forget this" (7) are about what is happening to her, which is Chapter 6's to tell.
    { id: 'sable_heart5', hearts: 5, locked: 'Chapter 6' },
    { id: 'sable_heart7', hearts: 7, locked: 'Chapter 6' },
    { id: 'sable_heart10', hearts: 10, locked: 'hearthbond' },
  ],
  // ---------------------------------------------------------------- Wren, Hollis, Pell (bondable since step 6), Percy and Thessaly (Chapter 2)
  wren: [
    { id: 'wren_heart3', hearts: 3,
      lines: [
        ['narrator', 'Wren has flour to the elbows and a fat notebook held against her front. She shuts it when she sees you. Then she opens it again.'],
        ['wren', "Okay. You can't tell anyone. Not Nell, not Pell, not the hens. Swear on a bun."],
        ['player', 'I swear on a bun.'],
        ['wren', 'This is my Book of Tremors. I\'ve recorded every one since last winter. I write down when it starts, how long it lasts and where I\'m standing. I think that matters.'],
        ['wren', 'I measure the strength of a tremor by how many cups rattle. Sometimes it\'s one or two. Sometimes it\'s the whole shelf. Nell\'s shelf is very scientific.'],
        ['wren', 'I make a neat copy of each page and send it to the Bureau without signing it. Mira pins them up behind her desk. She calls me “our correspondent”.'],
        ['wren', "She doesn't know it's me. I'd hate for her to see a bakery girl with nice handwriting where she used to see a surveyor."],
        ['wren', "The Bureau won't hire me because I'm Unmarked. But they'll take my figures."],
        ['narrator', "She turns to a fresh page, writes today's date, and under it, in small careful letters: witness, {name}."],
        ['wren', "There, now it's official. There are two of us! Have some buns. They're yesterday's, but that's a secret too."],
      ],
      reward: { items: { bread: 3 }, power: 15 },
    },
    { id: 'wren_heart5_before', hearts: 5, when: { 'story.chapter': '<4' },
      lines: [
        ['narrator', "Wren has a letter in her hands. It's been folded so many times it's gone soft, like cloth."],
        ['wren', "My brother Corrie sent this three years ago. It's his last letter. He says he's C-rank now, he's terribly busy and I should give Mum a kiss for him."],
        ['wren', 'He used to write every week, then once a month. We haven\'t heard a word since this one. Mum\'s stopped asking about the post when the wagon comes. I still ask.'],
        ['wren', 'He went to the capital to earn money for us after Dad died. Mum says Corrie held me all the way from Kestrel Ford. I slept through it. I sleep through all the important bits.'],
        ['wren', "You're going places, {name}. Everybody knows it. One day you'll make it to the capital."],
        ['wren', "When you do, would you look for Corrie Ashby? He's tall, he's got my nose and his laugh sounds like a squeaky door. I just want to know he's all right."],
        { choice: [
          { label: "I'll find him.", then: [
            ['wren', "Don't say find. Say look. If you say find, I'll start waiting for it."],
          ] },
          { label: "What if he isn't well?", then: [
            ['wren', "Then he'll need someone there even more. Hang on a minute."],
          ] },
        ] },
        ['narrator', 'Wren tucks his letter away and pulls out a fresh envelope.'],
        ['wren', "I write to him every Gale-day. I never send them. If you see him, will you give him this one?"],
        ['narrator', 'She presses the letter into your hands, and a honey cake on top of it.'],
        ['wren', "The cake's for you. He can buy his own. He's C-rank."],
      ],
      reward: { item: 'honey_cake', power: 20 },
    },
    { id: 'wren_heart5_after', hearts: 5, locked: 'Chapter 4' }, // Corrie's first letter home in three years
    { id: 'wren_heart7', hearts: 7, locked: 'Chapter 5' }, // she learns Garrick saved her family, and bakes him a cake
    { id: 'wren_heart10', hearts: 10, locked: 'hearthbond' }, // an honorary Ashby, chores included
  ],

  hollis: [
    { id: 'hollis_heart3', hearts: 3,
      lines: [
        ['narrator', "Hollis has his shield off his back and face-down across his knees, and he's oiling the straps with a rag."],
        ['hollis', 'This shield\'s been in my family for years. Dad claimed it was older than the town, but he said that about his boots too.'],
        ['narrator', 'He turns it over. In the middle of the face there\'s a round pale scar in the wood and four empty rivet holes, where something used to sit.'],
        ['hollis', "That's where the boss used to be. It's the round bit in the middle that keeps a blade from going through your hand."],
        ['hollis', 'Grandmother said someone had borrowed it. When I asked who, she just said “It\'s on loan” and went back to her knitting.'],
        ['player', 'Garrick could fit you a new one.'],
        ['hollis', "He offered, but I turned him down. I keep thinking there's something in particular that's meant to fit there."],
        ['player', "Then I'd leave it as it is, too."],
        ['hollis', "Would you? Well, that's a relief. I thought you'd think me daft."],
        ['hollis', "Here. Bathhouse cider. The Soakers keep a crate. I'll tell Tobin you earned it. He won't believe me, which is half the fun."],
      ],
      reward: { items: { cider: 2 }, power: 15 },
    },
    { id: 'hollis_heart5', hearts: 5,
      lines: [
        ['narrator', "It's getting on for dark. Hollis is sitting with his back to the fountain and his face to the forest road, his sword across his knees."],
        ['hollis', "Folks think it's my knees that keep me out of the wood after dark. I let them think it."],
        ['hollis', "It isn't the knees."],
        ['hollis', 'Ten years ago I was in the militia at Kestrel Ford. The rift got bigger every night. We held the lane while the carts got away.'],
        ['hollis', "One night the grey swallowed the lane, and suddenly we were inside the rift. Something stood up in front of us. It was tall as a tree and just as still."],
        ['hollis', "That's when my Mark came. I felt a little spark in my hand. F-rank. And there I stood."],
        ['hollis', "I couldn't lift my arms or shout for help. My pike was on the ground and I don't remember dropping it. I just watched that thing come towards me."],
        ['hollis', "Garrick picked me up like a sack of meal and ran. He was bleeding from somewhere. Never told me where. Won't let me ask."],
        ['hollis', "I swore I'd never stand there empty-handed again. That's why I carry the sword. When I feel the grip in my hand, I remember to move."],
        ['hollis', "At night, the trees look just like that thing did. There. Now you know the whole story. You're the first person I've told."],
        ['player', 'Thank you for telling me.'],
        ['hollis', "Here, take my old militia coat. It's leather with scales sewn on. It's been in a trunk for ten years. Wear it into the woods for me, and come home before dark."],
      ],
      reward: { item: 'scale_coat', power: 20 },
    },
    { id: 'hollis_heart7', hearts: 7,
      lines: [
        ['narrator', 'Hollis is at the knight\'s statue in the plaza, rubbing the blank plaque with his thumb the way everybody does, without thinking.'],
        ['hollis', "My grandmother used to sing about a knight who kept a fire burning. I know the second verse and Calder knows the tune. Between us we can just about manage one bad song."],
        ['hollis', "My dad was Hollis, and so was his dad. Every eldest son in the family has been called Hollis as far back as anyone can trace, and nobody knows why."],
        ['hollis', "We've kept the name, half a song and a shield with a hole in it. Somewhere along the way, we forgot why any of them mattered."],
        ['hollis', "I'm fifty. Before I turn sixty, I'd like to find out what at least one of them meant."],
        ['hollis', "You're good at finding things. Folk keep saying so. Will you help me look?"],
        { choice: [
          { label: 'Where do we start?', then: [
            ['hollis', "Mira says the Library keeps the old founding records. I've never been in a library. I'll wipe my feet twice."],
          ] },
          { label: 'Of course I will.', then: [
            ['hollis', "Thanks, {name}. Mira says the Library keeps the old founding records. We'll start there. I'll wipe my feet twice."],
          ] },
        ] },
        ['narrator', 'He takes his thumb off the plaque. There\'s a clean print where it was, in the brass, over nothing.'],
        ['hollis', "Funny. Every time I touch it, it feels like somebody's touched it back. Don't tell the Soakers. They'll run a book on it."],
      ],
      reward: { power: 25 },
    },
    { id: 'hollis_heart10', hearts: 10, locked: 'hearthbond' }, // "Hollis line takes in strays. Always has."
  ],

  pell: [
    { id: 'pell_heart3', hearts: 3,
      lines: [
        ['narrator', "Pell is at the fountain with the sketchbook open, and for once they don't close it when you sit down."],
        ['pell', "Do you want to see? You don't have to. Then again, I've been wanting to show somebody for about a year."],
        ['pell', "That's everybody. The whole town. Nell with her arms crossed. Garrick's nose, which he says isn't that big. Wren, eleven times. Twelve. I did one this morning."],
        ['pell', "That's the knight off the statue. Grandpa remembered what the plaque used to say, sort of, and I drew what he remembered. He says the nose is wrong. He can't say how."],
        ['narrator', "Near the back there's a whole page of sketches of you. In the first you're standing alone at the fountain."],
        ['pell', 'That was the day you came. You looked like somebody waiting for a wagon that had already gone.'],
        ['narrator', "The last one is from this week. You're laughing at something off the edge of the page. You don't remember what."],
        ['pell', "That's the one I like. You look like you live here. I couldn't draw that till you did."],
        ['player', 'Can I have it?'],
        ['pell', "I want to keep everyone together in this book. Tell you what, I'll draw you another one. You can have the second-best you."],
      ],
      reward: { power: 15 },
    },
    // Pell first owns up to the board when it goes down with the grounds (pell_ch2_board), so this waits for that.
    { id: 'pell_heart5', hearts: 5, when: { 'flag.grounds_sank': true },
      lines: [
        ['narrator', 'Pell is writing dates down the margin of a page in very small writing. Spring 10. Spring 27. Summer 13. Summer 28.'],
        ['pell', "All those crossed-out fairs on the board? I was the one who kept writing them back in."],
        ['pell', "Mum and Dad went to the coast for work when I was ten. I stayed with Grandpa. They left on the day of the Harvest Weigh, but all I remember is the cart pulling away."],
        ['pell', "After they left, every day felt the same. Then one morning Grandpa got up early for Seedfair. He'd forgotten they'd cancelled it."],
        ['pell', "So I wrote it back on the board. We had ourselves a Seedfair that day, just me and Grandpa and one seed."],
        ['pell', "After that I did the same for all the other fairs."],
        ['pell', 'Since the board went down the hole, I keep the dates in here.'],
        ['narrator', 'They turn the book round. Under the last date, in the same careful hand, there\'s a new one: Spring 1. The day {name} came.'],
        ['pell', "I thought we could have a little fair on the day you came. Just the two of us. Then again, Wren would never forgive me if I left her out."],
        ['pell', "Either way, it's going on the list."],
      ],
      reward: { power: 20 },
    },
    { id: 'pell_heart7', hearts: 7,
      lines: [
        ['narrator', "Pell is sitting on the fountain's rim with their knees up, not drawing. They've been waiting for you."],
        ['pell', "Grandpa taught me the first verse of the song the fountain sang when he was a boy. He's only ever sung it to me and the fountain."],
        ['pell', "He made me promise to sing it to somebody. He says a song with one listener is just a secret. I picked you. I hope that's all right. Then again—"],
        ['pell', 'No. I picked you.'],
        ['narrator', 'Pell sings it quietly, a little flat on the high part, with their eyes shut.'],
        ['pell', '“Water on the old stone, and stone beneath the square; every road comes home again, and finds the water there. Lay your bucket by the brim and set your burden down; the stone remembers every hand that ever built the town.”'],
        ['narrator', 'A sparrow on the rim stops pecking to listen. When it\'s over it goes back to the crumbs, as if it has heard it before.'],
        ['pell', "That's the only verse he's taught me so far. He says I can have one each season. He's taking his time on purpose."],
        ['pell', "Now you know it too. If I forget, will you sing it back to me? It doesn't matter if you sing it badly. I just did."],
      ],
      reward: { power: 25 },
    },
    { id: 'pell_heart10', hearts: 10, locked: 'hearthbond' }, // a drawing of you in a margin that has never had one
  ],

  percy: [
    { id: 'percy_heart3', hearts: 3, when: CH2_PERCY,
      lines: [
        ['narrator', "Percy is holding a sword in two pieces, one in each hand, as if he's waiting for them to apologise."],
        ['percy', 'Ah. Partner. Before you draw any conclusions, I can explain.'],
        ['percy', 'Yes, the sword\'s broken. But the circumstances are entirely honourable.'],
        ['percy', "Article Two of the Ascendant Code: an Ascendant's blade is an Ascendant's honour. Clean, keen and whole. The Code is quite firm on whole."],
        ['percy', 'I broke it in the line of duty. Defending a civilian. From a threat.'],
        ['player', 'What threat?'],
        ['percy', "...A hen. Tobin's. The large one with opinions. It was going for Kit Whitlock's bun. I swung, the hen went left, and the fence post did not."],
        ['percy', "The Code doesn't cover hens. I looked. I think the honourable thing is to give a full account of what happened."],
        ['percy', "Garrick will mend it. He mended it last week. He says I hold it like a man carrying a fish."],
        ['percy', "You needn't include the incident in your report. Wait, I'm the one who writes those. You don't have to report on me, do you?"],
        ['percy', "Here, take this. It's a witness fee. Perfectly honourable. If I were paying you to keep quiet, that would be a bribe."],
      ],
      reward: { gold: 200, power: 15 },
    },
    // Before Chapter 4 he has never once doubted the crystal; nothing here says he should.
    { id: 'percy_heart5_before', hearts: 5, when: { ...CH2_PERCY, 'story.arc': 1 },
      lines: [
        ['narrator', 'Percy is up before the bakery. His boots are not polished. That has never happened.'],
        ['percy', "Partner. Good morning. I haven't slept. That isn't a complaint. It's a report."],
        ['percy', "I keep dreaming about my Assay. Same dream since I was twelve."],
        ['percy', "I'm back in the hall. The crystal's on its stand and Mother's in the front row in her grey gloves. Aurelian had his Assay the year before. He lit up the ceiling."],
        ['percy', "In the dream I put my hand on it and nothing happens. Nothing at all. And everybody waits. Mother waits. They go on waiting, and I go on standing there with my hand out, like somebody waiting to be asked to dance."],
        ['percy', "It didn't happen that way. At my real Assay, the crystal read D. Mother said “Well,” and then we went to lunch. It's a silly dream. I know that."],
        { choice: [
          { label: 'The crystal flickered for me, and said F.', then: [
            ['percy', "...It did, didn't it? And then you closed a rift. Hm. I'm going to have to think about that. Possibly for years."],
          ] },
          { label: 'Nobody likes being measured.', then: [
            ['percy', "Aurelian does. He'd be measured twice a day if they let him. ...But you're right. About everybody who isn't Aurelian."],
          ] },
        ] },
        ['percy', "Don't tell Sable. Or anyone. Mainly Sable."],
        ['narrator', 'He polishes one boot on the back of the other leg, badly, and looks better for it.'],
      ],
      reward: { power: 20 },
    },
    { id: 'percy_heart5_after', hearts: 5, locked: 'Chapter 4' }, // what the page in his pocket says about his rank
    { id: 'percy_heart7', hearts: 7, when: { ...CH2_PERCY, 'flag.cold_began': true }, // his drafts speak of the drills and the cold: after both have begun
      lines: [
        ['narrator', 'Percy has weighted down six drafts of a letter with stones. A loose page flaps in the breeze.'],
        ['percy', "I missed the Gale-day wagon. I've never missed it before. I couldn't decide which letter to send."],
        ['percy', "Would you read them? I could use a second opinion."],
        ['narrator', 'The first draft takes three pages to describe the drills you\'ve done together, the inspections and, in some detail, the incident with the hen.'],
        ['narrator', 'The second leaves out the hen. In the third he\'s cut your drills down to a sentence. In the fourth he tells her you\'ve been kind to him, then crosses out “kind”.'],
        ['narrator', 'The fifth is a paragraph about you. “My partner has some very odd methods, Mother, but they work. We shared a loaf after drill today.”'],
        ['narrator', 'The sixth is four lines. Dear Mother. I am well. I have a friend here. Yours, Percival.'],
        ['percy', "I always end up writing that last one. And then I send the first one because it's the letter Mother would want."],
        { choice: [
          { label: 'Send the sixth.', then: [
            ['percy', "She'll write back “noted”. But at least she'll know I've made a friend. All right. The sixth."],
          ] },
          { label: 'Send all six.', then: [
            ['percy', "All six? She'll think I've gone west and gone mad. ...She'll read every one, though. She reads everything. All right. All six."],
          ] },
        ] },
        ['percy', "You're in every draft, you know. You're the only thing that's in all six. I hadn't noticed till now."],
      ],
      reward: { power: 25 },
    },
    { id: 'percy_heart10', hearts: 10, locked: 'hearthbond' }, // "Mother can keep the name. I'd rather have the town."
  ],

  thessaly: [
    { id: 'thessaly_heart3', hearts: 3, locked: 'Chapter 4' }, // her list: penance for the lens; what happened to them stays Chapter 6
    { id: 'thessaly_heart5', hearts: 5, locked: 'Chapter 4' }, // she tells Mira about her mother (if Mira's bond is 5+), otherwise you
    { id: 'thessaly_heart7', hearts: 7, locked: 'Chapter 4' }, // she confesses about the lens
    { id: 'thessaly_heart10', hearts: 10, locked: 'hearthbond' }, // her ward chalk
  ],
  // Step 4e: bondable from the day they are placed; their events are written with the love interests (WORLD_PLAN.md 4g).
  // What each slot holds is from story/townsfolk.md.
  linnet: [
    { id: 'linnet_heart3', hearts: 3, locked: 'step 4g' }, // her ledger
    { id: 'linnet_heart5', hearts: 5, locked: 'step 4g' }, // Hazel's story
    { id: 'linnet_heart7', hearts: 7, locked: 'step 4g' }, // the Brackenford shards
    { id: 'linnet_heart10', hearts: 10, locked: 'hearthbond' }, // "Provenance unknown. Condition excellent. Not for sale."
  ],
  // The team (step 4f): their events are story/love_interests.md's; written with step 4g.
  jessamy: [
    { id: 'jessamy_heart3', hearts: 3, locked: 'step 4g' }, // she catches you out past two and walks you home the long way, citing the bylaws
    { id: 'jessamy_heart5', hearts: 5, locked: 'step 4g' }, // the Watch Roll, and the round; you carry the lantern
    { id: 'jessamy_heart7', hearts: 7, locked: 'step 4g' }, // the first order she has ever broken
    { id: 'jessamy_heart10', hearts: 10, locked: 'hearthbond' },
  ],
  rhea: [
    { id: 'rhea_heart3', hearts: 3, locked: 'step 4g' }, // she splits a bounty to the copper
    { id: 'rhea_heart5', hearts: 5, locked: 'step 4g' }, // the account book: one line in your hand
    { id: 'rhea_heart7', hearts: 7, locked: 'Chapter 5' }, // she asks you to hold her pay; after Ch 5, her brother's name
    { id: 'rhea_heart10', hearts: 10, locked: 'hearthbond' },
  ],
  goldie: [
    { id: 'goldie_heart3', hearts: 3, locked: 'step 4g' }, // why she started the shelter
    { id: 'goldie_heart5', hearts: 5, locked: 'step 4g' }, // Tess
    { id: 'goldie_heart7', hearts: 7, locked: 'Chapter 5' }, // she asks you to bring Garrick to dinner
    { id: 'goldie_heart10', hearts: 10, locked: 'hearthbond' }, // a dog of your own
  ],
  calder: [ // kin only: married
    { id: 'calder_heart3', hearts: 3, locked: 'step 4g' }, // a song for you
    { id: 'calder_heart5', hearts: 5, locked: 'step 4g' }, // Merriel
    { id: 'calder_heart7', hearts: 7, locked: 'step 4g' }, // the Quiet House
    { id: 'calder_heart10', hearts: 10, locked: 'hearthbond' }, // a song about you (kin)
  ],
};

// Step 4g: the women on the romance road keep their events in talk/hearts/, one file each. Theirs replace the slots
// above at the same hearts, so a slot here that a heart file writes is only its placeholder.
for (const h of HEART_FILES) if (h.events?.length) {
  const mine = new Set(h.events.map((e) => e.hearts));
  EVENTS[h.id] = [...(EVENTS[h.id] || []).filter((e) => !mine.has(e.hearts)), ...h.events].sort((a, b) => a.hearts - b.hearts);
}

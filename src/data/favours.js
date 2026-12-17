// Favours (WORLD_PLAN.md §6, layer 3, "Favours and letters"; step 4e). Small asks that come out of a person's week,
// apart from the Bureau's bounty board. They are quests (systems/quests.js) of kind 'favour', merged into QUESTS and
// SCENES by data/story.js. A favour is offered by its giver when you talk to them, once `offerIf` holds; on the day
// someone has one to offer they may come and find you (systems/seek.js), and a favour still unoffered goes in the
// letterbox on Gale-day (systems/post.js), so it is never only the warm way of hearing it.
//
// Speakers are talk ids ('nell'); villagers are registered as speakers under their talk id (systems/game.js).
// Every line, ask and reward is a placeholder for Drew.
const talks = (s, id, n) => (s.talk?.n?.[id] || 0) >= n; // conversations had with them
const hearts = (s, id, n) => (s.bonds?.[id]?.pts || 0) >= n * 100;
const day = (s, ...days) => days.includes(['Sun', 'Moon', 'Ember', 'Root', 'Gale', 'Hearth', 'Star'][(s.time.day - 1) % 7]);

export const FAVOURS = {
  fv_nell_berries: {
    title: 'Jam for the Tarts', kind: 'favour', giver: 'nell', offerIf: (s) => talks(s, 'nell', 2), offerScene: 'fv_nell_berries_offer',
    desc: 'Nell needs 5 berries for the Hearth-day jam tarts. The bushes south of the plaza and in the Whisperwood have them.',
    objectives: [{ type: 'have', target: 'berry', count: 5, text: 'Pick berries', consume: true }],
    turnIn: { npc: 'nell', scene: 'fv_nell_berries_done' }, rewards: { gold: 60, items: { bread: 2, berry_jam: 1 } },
  },
  fv_agathe_tea: {
    title: "Tobin's Cough", kind: 'favour', giver: 'agathe', offerIf: (s) => talks(s, 'agathe', 2) && Math.floor((s.time.day - 1) / 30) % 4 === 3, offerScene: 'fv_agathe_tea_offer', // Winter: the cough is a Winter-of-Year-1 beat
    desc: "Mother Agathe wants 3 Mendleaf for a tea for Tobin's cough. He mustn't know it's medicine.",
    objectives: [{ type: 'have', target: 'herb', count: 3, text: 'Gather Mendleaf', consume: true }],
    turnIn: { npc: 'agathe', scene: 'fv_agathe_tea_done' }, rewards: { gold: 80, items: { herb_tea: 2 }, bond: { tobin: 30 } },
  },
  fv_calder_honey: {
    title: 'Honey for the High Notes', kind: 'favour', giver: 'calder', offerIf: (s) => talks(s, 'calder', 2), offerScene: 'fv_calder_honey_offer',
    desc: 'Calder wants 2 honey for his voice before a long night at the tavern.',
    objectives: [{ type: 'have', target: 'honey', count: 2, text: 'Bring honey', consume: true }],
    turnIn: { npc: 'calder', scene: 'fv_calder_honey_done' }, rewards: { gold: 50, bond: { calder: 60 } },
  },
  fv_goldie_minnows: {
    title: 'Supper for the Cats', kind: 'favour', giver: 'goldie', offerIf: (s) => talks(s, 'goldie', 1), offerScene: 'fv_goldie_minnows_offer',
    desc: 'Goldie has more cats than fish. She needs 3 minnows from the pond.',
    objectives: [{ type: 'have', target: 'minnow', count: 3, text: 'Catch minnows', consume: true }],
    turnIn: { npc: 'goldie', scene: 'fv_goldie_minnows_done' }, rewards: { items: { egg: 3 }, bond: { goldie: 60 } },
  },
  fv_linnet_trinket: {
    title: 'Something Old', kind: 'favour', giver: 'linnet', offerIf: (s) => talks(s, 'linnet', 3) && s.rank !== 'F', offerScene: 'fv_linnet_trinket_offer',
    desc: "Linnet wants a Corroded Trinket from a gate, unsold, so she can read where it came from.",
    objectives: [{ type: 'have', target: 'corroded_trinket', count: 1, text: 'Bring a Corroded Trinket', consume: true }],
    turnIn: { npc: 'linnet', scene: 'fv_linnet_trinket_done' }, rewards: { gold: 150, bond: { linnet: 80 } },
  },
  fv_sully_slip: {
    title: "Sully's Betting Slip", kind: 'favour', giver: 'sully', offerIf: (s) => talks(s, 'sully', 1), offerScene: 'fv_sully_slip_offer',
    desc: "Sully wants Tobin's copper on the book, and won't walk over himself. Take him the slip.",
    objectives: [{ type: 'talk', target: 'tobin', text: 'Take the slip to Tobin', scene: 'fv_sully_slip_tobin' }],
    turnIn: { npc: 'sully', scene: 'fv_sully_slip_done' }, rewards: { gold: 40 },
  },
  fv_hale_poem: {
    title: 'A Sealed Report', kind: 'favour', giver: 'hale', offerIf: (s) => talks(s, 'hale', 2) && day(s, 'Hearth', 'Star', 'Sun') && !s.flags?.fork_odessa, offerScene: 'fv_hale_poem_offer',
    desc: 'Sergeant Hale has a sealed "report" for Odessa Finch, and Pell is not about. Deliver it, and do not read it.',
    objectives: [{ type: 'talk', target: 'odessa', text: 'Give Odessa the report', scene: 'fv_hale_poem_odessa' }],
    turnIn: { npc: 'hale', scene: 'fv_hale_poem_done' }, rewards: { gold: 30, bond: { pell: 20 } },
  },
  fv_bastian_salve: {
    title: 'Round the Back', kind: 'favour', giver: 'bastian', offerIf: (s) => talks(s, 'bastian', 1), offerScene: 'fv_bastian_salve_offer', seq: true,
    desc: "Bastian can't be seen fetching salve from Lio for a patient the Bureau won't pay for. Fetch it for him.",
    objectives: [{ type: 'talk', target: 'lio', text: 'Ask Lio for the salve', scene: 'fv_bastian_salve_lio' }],
    turnIn: { npc: 'bastian', scene: 'fv_bastian_salve_done' }, rewards: { gold: 60, items: { potion: 2 }, bond: { lio: 30 } },
  },
  fv_abe_timber: {
    title: 'A Shed for the Cow', kind: 'favour', giver: 'abe', offerIf: (s) => talks(s, 'abe', 1), offerScene: 'fv_abe_timber_offer',
    desc: "Abe's cow needs a shed before the weather turns. He has rocks. He needs 6 Timber.",
    objectives: [{ type: 'have', target: 'wood', count: 6, text: 'Bring Timber', consume: true }],
    turnIn: { npc: 'abe', scene: 'fv_abe_timber_done' }, rewards: { gold: 40, items: { egg: 4 } },
  },
  fv_maddy_trout: {
    title: 'Something for the Stew', kind: 'favour', giver: 'maddy', offerIf: (s) => talks(s, 'maddy', 2), offerScene: 'fv_maddy_trout_offer',
    desc: 'Maddy wants a trout for the inn stew. Gutted, she says. Not gutted is also fine, she says, in the end.',
    objectives: [{ type: 'have', target: 'trout', count: 1, text: 'Catch a trout', consume: true }],
    turnIn: { npc: 'maddy', scene: 'fv_maddy_trout_done' }, rewards: { gold: 70, items: { turnip_stew: 2 } },
  },
  fv_marten_verse: {
    title: 'The Lost Verse', kind: 'favour', giver: 'marten', offerIf: (s) => talks(s, 'marten', 2), offerScene: 'fv_marten_verse_offer',
    desc: "Marten has lost the second verse of a song the fountain used to sing. Calder might know how it goes.",
    objectives: [{ type: 'talk', target: 'calder', text: 'Ask Calder for the verse', scene: 'fv_marten_verse_calder' }],
    turnIn: { npc: 'marten', scene: 'fv_marten_verse_done' }, rewards: { bond: { pell: 50, calder: 30 } },
  },
};

export const FAVOUR_SCENES = {
  fv_nell_berries_offer: [['nell', "You've two hands and nothing in them. Hearth-day's tarts want jam and I'm five berries short."], ['nell', "Bring me five. I'll pay in bread, which is better than money."]],
  fv_nell_berries_done: [['nell', "Look at those. Not a squashed one. You pick like a baker."], ['nell', "Here. Bread, a jar of last week's, and a few coins. Don't tell Wren I paid you more than her."]],
  fv_agathe_tea_offer: [['agathe', "Tobin's cough is worse and he won't see anyone. So I'm making him a tea and telling him it's just tea."], ['agathe', "Three Mendleaf, love. And not a word to him."]],
  fv_agathe_tea_done: [['agathe', "Lovely. He'll drink it because I'll stand there."], ['agathe', "Take a pot for yourself. You're peaky too. Don't argue."]],
  fv_calder_honey_offer: [['calder', "Long night tonight. The Soakers have asked for the one with eleven verses."], ['calder', "Two jars of honey and my voice will last till three. Without, till midnight, and then it's whistling."]],
  fv_calder_honey_done: [['calder', "Bless you. Spoon, warm water, and the high notes come back."], ['calder', "There's a verse tonight with a stranger in it. Come and see if you recognise them."]],
  fv_goldie_minnows_offer: [['goldie', "Okay, so. I have eleven cats and four fish. That's bad maths."], ['goldie', "Three minnows from the pond? They're not fussy. They're cats. They're extremely fussy, but not about this."]],
  fv_goldie_minnows_done: [['goldie', "You absolute hero! They'll love you. They'll pretend not to. That's how you know."], ['goldie', "Here, eggs. The hens are mine too. Don't ask how many hens."]],
  fv_linnet_trinket_offer: [['linnet', "When you're through a gate, there are little corroded things in the dust. Most people sell them for scrap."], ['linnet', "Bring me one. Don't clean it, don't sell it. I want to read where it's been."]],
  fv_linnet_trinket_done: [['linnet', "Ah. Look at the green in the grooves. This was in water once, then in a field, then somewhere very dry."], ['linnet', "That's three places it shouldn't be able to have been. I'll pay you for it. And I'll write it in red."]],
  fv_sully_slip_offer: [['sully', "Tobin owes the book a copper and won't come and put it on. Says it's beneath a shopkeeper."], ['sully', "Take him this slip. If he says no, say Marten's already in. That'll do it."]],
  fv_sully_slip_tobin: [['tobin', "A betting slip! From Sully. ...What's the bet?"], ['tobin', "Garrick in the tavern by midwinter? Never. A copper on never. Tell him Tobin Reed is not a gambling man and he'll have it by Root-day."]],
  fv_sully_slip_done: [['sully', "He's in! Ha! Never, he said? A gambling man always says never."], ['sully', "Here's a little something for the walking. The book thanks you."]],
  fv_hale_poem_offer: [['hale', "You. A delivery. Official. Sealed. For Miss Finch, the schoolteacher."], ['hale', "The Crane youngster usually takes them. The Crane youngster is busy. Do not read it. That is an order. A request. An order."]],
  fv_hale_poem_odessa: [['odessa', "From the sergeant? Sealed, how official."], ['odessa', "...“Your eyes are like a starry sky, / which is very high.” Oh, Brannock."], ['odessa', "Tell him thank you. Tell him the second line wants work. Tell him I said Brannock."]],
  fv_hale_poem_done: [['hale', "Delivered? And she said... what?"], ['hale', "She said my name. My first name. ...That will be all. Thank you. Carry on. Thank you."]],
  fv_bastian_salve_offer: [['bastian', "There's a man in my ward with a cough the Bureau says isn't my department. Lio has a salve that is."], ['bastian', "If I'm seen going round the back of the apothecary again I'll get a letter. Would you? Tell her it's for the miller's lad."]],
  fv_bastian_salve_lio: [['lio', "For the miller's lad? He sent you. Of course he did."], ['lio', "Rub it on his chest, twice a day. And tell Bastian to sleep. He won't, but tell him."]],
  fv_bastian_salve_done: [['bastian', "Thank you. This is a conversation, you understand. With salve."], ['bastian', "Take these. Hospital stock. I'll write it down as spilled."]],
  fv_abe_timber_offer: [['abe', "The cow needs a shed before the weather turns. I've rocks. I've so many rocks."], ['abe', "What I haven't got is wood. Six Timber would see her dry. I can pay a bit. In eggs."]],
  fv_abe_timber_done: [['abe', "That'll do it. She'll have a roof before we do."], ['abe', "Eggs, as promised. And a bit of coin. Don't tell Sunny how much. She'll say it's too little."]],
  fv_maddy_trout_offer: [['maddy', "The stew wants fish and the fishmonger's a day's walk. You've a rod, I've seen it."], ['maddy', "One trout. Gutted. Not gutted. Any trout. I'm past caring."]],
  fv_maddy_trout_done: [['maddy', "There. That'll feed twelve. Eight. Six hungry ones."], ['maddy', "Take two bowls of yesterday's. It's better on the second day. Everything is."]],
  fv_marten_verse_offer: [['marten', "There was a second verse to the fountain's spring song. I had it this morning. It's gone for a walk."], ['marten', "The bard knows a lot of songs. Would you ask him? Hum him this: dum, de-dum, de-dee."]],
  fv_marten_verse_calder: [['calder', "Dum, de-dum, de-dee? ...Oh. Oh, I know that turn. I've heard it hummed in the south, never sung. Nobody I know has the words."], ['calder', "But the shape of it goes like this. “The water wakes, the water warms...” That's mine, not the fountain's. Tell him it's a guess. Tell him I want the real one."]],
  fv_marten_verse_done: [['marten', "“The water wakes, the water warms...” No. No, but it's close. Closer than I've been."], ['marten', "I'll teach it to Pell tonight. They'll pretend they're too old for it, and they'll sing it in the bath."]],
};

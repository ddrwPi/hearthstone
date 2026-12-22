// Favours (WORLD_PLAN.md §6, layer 3, "Favours and letters"; step 4e). Small asks that come out of a person's week,
// apart from the Bureau's bounty board. They are quests (systems/quests.js) of kind 'favour', merged into QUESTS and
// SCENES by data/story.js. A favour is offered by its giver when you talk to them, once `offerIf` holds; on the day
// someone has one to offer they may come and find you (systems/seek.js), and a favour still unoffered goes in the
// letterbox on Gale-day (systems/post.js), so it is never only the warm way of hearing it.
//
// Speakers are talk ids ('nell'); villagers are registered as speakers under their talk id (systems/game.js).
// Every line, ask and reward is a placeholder for Drew.
// A `desc` says straight who needs what and why, in one or two short sentences (story/README.md, "Rules for
// descriptions"; `npm run check:text`). The joke goes in the offer or the thanks; a few words of aside may end a `desc`.
const talks = (s, id, n) => (s.talk?.n?.[id] || 0) >= n; // conversations had with them
const hearts = (s, id, n) => (s.bonds?.[id]?.pts || 0) >= n * 100;
const day = (s, ...days) => days.includes(['Sun', 'Moon', 'Ember', 'Root', 'Gale', 'Hearth', 'Star'][(s.time.day - 1) % 7]);

// Linnet and Hollis both need an appraised relic. Once the player can appraise one, each quest names its own find.
const isRelic = ({ id }) => id === 'relic' || id === 'relic_rift';
export function relicHint(s) {
  if (!s.inv?.some(isRelic)) {
    if (s.home?.chest?.some(isRelic)) return 'Take a relic from your Storage Chest at home';
    if (s.rank === 'F') return 'Hunt Rift Hounds in the Whisperwood for a relic';
    if (s.map === 'gate_e') return 'Defeat every enemy and open the chest for a relic';
    if (s.gates?.day === s.time?.day && s.gates?.cleared?.gate_e) return 'Hunt Rift Hounds in the Whisperwood for relics or retry the E-Rank Gate tomorrow';
    return 'Enter the E-Rank Gate in the Gate Chamber, north-east of the plaza';
  }
  if (!s.town?.artisan) return 'Reopen the Artisan District at the gate beside Vane Forge';
  return null;
}

export const FAVOURS = {
  fv_nell_berries: {
    title: 'Jam for the Tarts', kind: 'favour', giver: 'nell', offerIf: (s) => talks(s, 'nell', 2), offerScene: 'fv_nell_berries_offer',
    desc: 'Nell needs 5 Wild Berries for her jam tarts. Pick them south of the plaza or in the Whisperwood.',
    accept: [['nell', "Thanks. Try the bushes just south of the plaza."]],
    decline: [['nell', "That's all right. I've got plenty of pastry to roll out in the meantime."]],
    objectives: [{ type: 'have', target: 'berry', count: 5, text: 'Pick Wild Berries south of the plaza or in the Whisperwood', consume: true }],
    turnIn: { npc: 'nell', text: 'Bring Nell 5 Wild Berries', scene: 'fv_nell_berries_done' }, rewards: { gold: 60, items: { bread: 2, berry_jam: 1 } },
  },
  fv_agathe_tea: {
    title: "Tobin's Cough", kind: 'favour', giver: 'agathe', offerIf: (s) => talks(s, 'agathe', 2) && Math.floor((s.time.day - 1) / 30) % 4 === 3, offerScene: 'fv_agathe_tea_offer', // Winter: the cough is a Winter-of-Year-1 beat
    desc: "Mother Agathe needs 3 sprigs of Mendleaf for Tobin's cough. Pick them in the Whisperwood or buy them at Fen Apothecary, south-west of the plaza.",
    accept: [['agathe', "Thank you, love. I'll put the kettle on."]],
    decline: [['agathe', "All right, love. I'll give him some plain tea for now."]],
    objectives: [{ type: 'have', target: 'herb', count: 3, text: 'Pick Mendleaf in the Whisperwood or buy it at Fen Apothecary', consume: true }],
    turnIn: { npc: 'agathe', text: 'Bring Mother Agathe 3 sprigs of Mendleaf', scene: 'fv_agathe_tea_done' }, rewards: { gold: 80, items: { herb_tea: 2 }, bond: { tobin: 30 } },
  },
  fv_calder_honey: {
    title: 'Honey for the High Notes', kind: 'favour', giver: 'calder', offerIf: (s) => talks(s, 'calder', 2), offerScene: 'fv_calder_honey_offer',
    desc: "Calder needs 2 jars of Honey for his sore throat. Buy them at Tobin's Provisions east of the plaza or at the bakery in the Market District.",
    accept: [['calder', "You've saved the whole tavern an earful of whistling."]],
    decline: [['calder', "Then I'd better start practising my whistle."]],
    objectives: [{ type: 'have', target: 'honey', count: 2, text: "Buy Honey at Tobin's Provisions east of the plaza", consume: true,
      hint: (s) => s.ch2?.porch != null && s.ch2.porch === s.time.day
        ? (s.town?.market ? 'Buy Honey at the bakery in the Market District' : "Tobin's shop is shut today. Buy Honey there tomorrow.")
        : null }],
    turnIn: { npc: 'calder', text: 'Bring Calder 2 jars of Honey', scene: 'fv_calder_honey_done' }, rewards: { gold: 50, bond: { calder: 60 } },
  },
  fv_goldie_minnows: {
    title: 'Supper for the Cats', kind: 'favour', giver: 'goldie', offerIf: (s) => talks(s, 'goldie', 1), offerScene: 'fv_goldie_minnows_offer',
    desc: 'Goldie needs 3 Silver Minnows to feed her cats. Fish from the dock by Fen Apothecary, south-west of the plaza.',
    accept: [['goldie', "Thank you! I'll try to keep them out of the fish basket until you get back."]],
    decline: [['goldie', "That's all right. I'll cut the pieces a little smaller."]],
    objectives: [{ type: 'have', target: 'minnow', count: 3, text: 'Catch Silver Minnows at the pond south-west of the plaza', consume: true }],
    turnIn: { npc: 'goldie', text: 'Bring Goldie 3 Silver Minnows', scene: 'fv_goldie_minnows_done' }, rewards: { items: { egg: 3 }, bond: { goldie: 60 } },
  },
  fv_linnet_trinket: {
    title: 'Something Old', kind: 'favour', giver: 'linnet', offerIf: (s) => talks(s, 'linnet', 3) && s.rank !== 'F', offerScene: 'fv_linnet_trinket_offer',
    desc: "Linnet wants to know where a Corroded Trinket has been. Have relics from the E-Rank Gate chest appraised at the Artisan District's Appraisal Office until you find one.",
    accept: [['linnet', "Good. I'll get my magnifying glass."]],
    decline: [['linnet', "There's no rush. Keep an eye out next time you're through a gate."]],
    objectives: [{ type: 'have', target: 'corroded_trinket', count: 1, text: 'Find a Corroded Trinket by appraising relics', consume: true,
      hint: (s) => s.home?.chest?.some((i) => i.id === 'corroded_trinket') ? 'Take the Corroded Trinket from your Storage Chest at home'
        : relicHint(s) || 'Check relics for a Corroded Trinket at the Appraisal Office' }],
    turnIn: { npc: 'linnet', text: 'Bring Linnet the Corroded Trinket', scene: 'fv_linnet_trinket_done' }, rewards: { gold: 150, bond: { linnet: 80 } },
  },
  fv_sully_slip: {
    title: "Sully's Betting Slip", kind: 'favour', giver: 'sully', offerIf: (s) => talks(s, 'sully', 1), offerScene: 'fv_sully_slip_offer',
    desc: "Sully wants to know if Tobin will place a bet. Ask Tobin about the betting slip and tell Sully what he says.",
    accept: [['sully', "I'll save him a line in the book."]],
    decline: [['sully', "Fair enough. I wouldn't want to hear his lecture on gambling either."]],
    objectives: [{ type: 'talk', target: 'tobin', text: "Ask Tobin about Sully's betting slip", scene: 'fv_sully_slip_tobin' }],
    turnIn: { npc: 'sully', text: "Tell Sully about Tobin's bet", scene: 'fv_sully_slip_done' }, rewards: { gold: 40 },
  },
  fv_hale_poem: {
    title: 'A Sealed Report', kind: 'favour', giver: 'hale', offerIf: (s) => talks(s, 'hale', 2) && day(s, 'Hearth', 'Star', 'Sun') && !s.flags?.fork_odessa, offerScene: 'fv_hale_poem_offer',
    desc: 'Pell is busy, so Sergeant Hale needs you to deliver a sealed report to Odessa Finch. Bring her reply back to Hale.',
    accept: [['hale', "Thank you. If she has any comments on the report, I'd like to hear them."]],
    decline: [['hale', "Understood. I'll keep it under seal for now."]],
    objectives: [{ type: 'talk', target: 'odessa', text: "Give Sergeant Hale's report to Odessa Finch", scene: 'fv_hale_poem_odessa' }],
    turnIn: { npc: 'hale', text: 'Tell Sergeant Hale what Odessa said', scene: 'fv_hale_poem_done' }, rewards: { gold: 30, bond: { pell: 20 } },
  },
  fv_bastian_salve: {
    title: 'Round the Back', kind: 'favour', giver: 'bastian', offerIf: (s) => talks(s, 'bastian', 1), offerScene: 'fv_bastian_salve_offer', seq: true,
    desc: "The miller's son has a bad cough. Ask Lio for chest salve and take it back to Bastian.",
    accept: [['bastian', "Thank you. I'll stay with him until you get back."]],
    decline: [['bastian', "I understand. If you get a chance later, come and find me."]],
    objectives: [{ type: 'talk', target: 'lio', text: 'Ask Lio for chest salve', scene: 'fv_bastian_salve_lio' }],
    turnIn: { npc: 'bastian', text: 'Take the chest salve to Bastian', scene: 'fv_bastian_salve_done' }, rewards: { gold: 60, items: { potion: 2 }, bond: { lio: 30 } },
  },
  fv_abe_timber: {
    title: 'A Shed for the Cow', kind: 'favour', giver: 'abe', offerIf: (s) => talks(s, 'abe', 1), offerScene: 'fv_abe_timber_offer',
    desc: 'Abe needs 6 pieces of Timber for his cow shed. Chop Old Stumps near your homestead and bring him the wood on Sun-day, Moon-day or Root-day.',
    accept: [['abe', "Much obliged. I'll get started on the walls."]],
    decline: [['abe', "I understand. It's a lot to ask."]],
    objectives: [{ type: 'have', target: 'wood', count: 6, text: 'Chop Old Stumps near your homestead for Timber', consume: true }],
    turnIn: { npc: 'abe', text: 'Bring Abe 6 Timber on Sun-day, Moon-day or Root-day', scene: 'fv_abe_timber_done' }, rewards: { gold: 40, items: { egg: 4 } },
  },
  fv_maddy_trout: {
    title: 'Something for the Stew', kind: 'favour', giver: 'maddy', offerIf: (s) => talks(s, 'maddy', 2), offerScene: 'fv_maddy_trout_offer',
    desc: 'Maddy needs an Ember Trout for her stew. Fish from the dock by Fen Apothecary, south-west of the plaza.',
    accept: [['maddy', "Thanks. I'll keep the broth warm."]],
    decline: [['maddy', "Never mind, love. There's always turnip stew."]],
    objectives: [{ type: 'have', target: 'trout', count: 1, text: 'Catch an Ember Trout at the pond south-west of the plaza', consume: true }],
    turnIn: { npc: 'maddy', text: 'Bring Maddy an Ember Trout', scene: 'fv_maddy_trout_done' }, rewards: { gold: 70, items: { turnip_stew: 2 } },
  },
  fv_marten_verse: {
    title: 'The Lost Verse', kind: 'favour', giver: 'marten', offerIf: (s) => talks(s, 'marten', 2), offerScene: 'fv_marten_verse_offer',
    desc: 'Marten has forgotten the second verse of the fountain song. Ask Calder for the words, then take them back to Marten.',
    accept: [['marten', "Thank you. I'd like to teach it to Pell while I still remember the tune."]],
    decline: [['marten', "That's all right. Sometimes the words come back when I stop trying."]],
    objectives: [{ type: 'talk', target: 'calder', text: 'Ask Calder for the second verse of the fountain song', scene: 'fv_marten_verse_calder' }],
    turnIn: { npc: 'marten', text: 'Tell Marten what Calder remembered', scene: 'fv_marten_verse_done' }, rewards: { bond: { pell: 50, calder: 30 } },
  },
};

export const FAVOUR_SCENES = {
  fv_nell_berries_offer: [
    ['nell', "I'm making jam for the Hearth-day tarts, and I'm five berries short."],
    ['nell', "Could you pick those five for me? I'll save you some bread from the next batch."],
  ],
  fv_nell_berries_done: [
    ['nell', "How did you get these all the way here without squashing a single one? I should send you out more often."],
    ['nell', "Here's your bread, a jar of last week's jam and a few coins. Don't tell Wren I paid you more than I pay her."],
  ],
  fv_agathe_tea_offer: [
    ['agathe', "Tobin's cough is getting worse, and he still won't see a healer. I can at least get him to drink a cup of tea."],
    ['agathe', "Will you bring me three sprigs of Mendleaf, love? He doesn't need to know it's medicine."],
  ],
  fv_agathe_tea_done: [
    ['agathe', "Thank you, love. I'll sit with him and make sure he drinks every drop."],
    ['agathe', "I made some for you, too. You look a bit pale."],
  ],
  fv_calder_honey_offer: [
    ['calder', "The Soakers want to hear that song with eleven verses tonight. My voice usually gives out around verse eight."],
    ['calder', "Could you spare two jars of honey? Otherwise I'll be whistling the last three."],
  ],
  fv_calder_honey_done: [
    ['calder', "Just what I needed. A spoonful of this in warm water and I can hit the high notes again."],
    ['calder', "I've added a verse about a stranger who came to town. Come and see if you recognise them."],
  ],
  fv_goldie_minnows_offer: [
    ['goldie', "I've got eleven cats to feed and four fish to split between them. They're already arguing over the heads."],
    ['goldie', "Could you catch me three minnows from the pond? If I chop them up small enough, there'll be plenty to go round."],
  ],
  fv_goldie_minnows_done: [
    ['goldie', "You absolute hero! If a cat turns its back on you tomorrow, that's one of mine saying thank you."],
    ['goldie', "Here, have some eggs. I keep hens too. Please don't ask me how many."],
  ],
  fv_linnet_trinket_offer: [
    ['linnet', "Have you seen those little corroded trinkets on the other side of the gates? Most people sell them for scrap."],
    ['linnet', "Could you bring me one just as you found it? If you clean it, I won't be able to tell where it's been."],
  ],
  fv_linnet_trinket_done: [
    ['linnet', "There's river silt under the clasp and red clay packed over it. This came a long way."],
    ['linnet', "The nearest red clay is miles from that river. How did it get there? I'll put that in my ledger. Here's your pay."],
  ],
  fv_sully_slip_offer: [
    ['sully', "Tobin says a respectable shopkeeper wouldn't be caught placing a bet. Let's see if he means it."],
    ['sully', "Will you take him this betting slip? If he says no, mention that Marten's already put his money down."],
  ],
  fv_sully_slip_tobin: [
    ['player', "Sully sent you this. He says Marten's already placed his bet."],
    ['tobin', "Will Garrick set foot in the tavern by midwinter? Ha! I'll bet a copper he never does."],
    ['tobin', "Mind you, I'm no gambler. Tell Sully he'll have his copper by Root-day."],
  ],
  fv_sully_slip_done: [
    ['player', "Tobin says he'll give you a copper by Root-day. He also says he's no gambler."],
    ['sully', "Of course he isn't. He just likes guessing things for money."],
    ['sully', "Here, you've earned this for walking all that way."],
  ],
  fv_hale_poem_offer: [
    ['hale', "I have a sealed report for Miss Finch, the schoolteacher. Pell usually delivers these for me."],
    ['hale', "Pell's busy today. Would you take it to her? And please leave the seal intact."],
  ],
  fv_hale_poem_odessa: [
    ['player', "Sergeant Hale asked me to deliver this report."],
    ['odessa', "A seal and everything! Let's see what he's written this time."],
    ['odessa', "“Your eyes are like a starry sky, which is very high.” Oh, Brannock."],
    ['odessa', "Tell Brannock I said thank you, and that the second line needs work. Be sure to use his first name."],
  ],
  fv_hale_poem_done: [
    ['hale', "Well? What did she say?"],
    ['player', "She said, “Tell Brannock I said thank you.” She thinks the second line needs work."],
    ['hale', "She called me Brannock? I see. Well, I'd better get to work on that second line."],
  ],
  fv_bastian_salve_offer: [
    ['bastian', "The miller's son is in my ward with a nasty cough. The Bureau won't pay for his treatment."],
    ['bastian', "Lio makes a salve that could help. The Bureau sent me a warning the last time I went to her back door."],
    ['bastian', "Could you pick up a jar for me? Tell Lio it's for the miller's son."],
  ],
  fv_bastian_salve_lio: [
    ['player', "Bastian asked me to pick up some chest salve for the miller's son."],
    ['lio', "Oh, the poor lad. Tell Bastian to rub this on the boy's chest twice a day."],
    ['lio', "And tell him to get some sleep. Bastian, I mean. I doubt he'll listen, but it's worth a try."],
  ],
  fv_bastian_salve_done: [
    ['player', "Here's the salve. Lio says to use it twice a day, and she wants you to get some sleep."],
    ['bastian', "I'll get some sleep as soon as he does. Thank you for helping us."],
    ['bastian', "Here, take these two draughts. If anyone checks the Hospital stock, I'll say I spilled them."],
  ],
  fv_abe_timber_offer: [
    ['abe', "I'd like to get a shed up for the cow before the weather turns. I've got enough stone for a castle."],
    ['abe', "What I need is wood. Could you bring me six pieces of timber? I can pay you a little, mostly in eggs."],
  ],
  fv_abe_timber_done: [
    ['abe', "That's enough to finish the shed. At this rate she'll have a better roof than we do."],
    ['abe', "Here are the eggs I promised, and a bit of coin. Don't tell Sunny how much. She'll say it's too little."],
  ],
  fv_maddy_trout_offer: [
    ['maddy', "I've got a pot of stew on the go and no trout to put in it. The fishmonger's a day's walk away."],
    ['maddy', "Could you catch one for me? I'd ask you to gut it too, but at this point I'll take what I can get."],
  ],
  fv_maddy_trout_done: [
    ['maddy', "That'll feed twelve if I stretch the broth. Six if Hollis brings his friends."],
    ['maddy', "Take a couple of bowls of yesterday's turnip stew. It's always better on the second day."],
  ],
  fv_marten_verse_offer: [
    ['marten', "I sang the fountain's spring song all the way through this morning. Now I can't remember the second verse."],
    ['marten', "Would you ask Calder if he knows the words? The tune goes dum, de-dum, de-dee."],
  ],
  fv_marten_verse_calder: [
    ['player', "Marten's looking for the second verse of the fountain song. The tune goes dum, de-dum, de-dee."],
    ['calder', "I heard people hum that tune down south, but I never heard anyone sing the words."],
    ['calder', "“The water wakes, the water warms...” That would fit. Tell Marten it's a guess, and I'd love to hear the real thing."],
  ],
  fv_marten_verse_done: [
    ['player', "Calder thinks it might go, “The water wakes, the water warms...” Does that sound right?"],
    ['marten', "That's it! “The water wakes, the water warms, the hearth is kept through all the storms.”"],
    ['marten', "I'll teach it to Pell tonight. They'll say they're too old for it, but I'll hear them singing it in the bath."],
  ],
};

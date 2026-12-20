// Chapter 1's new beats (HOOK_PLAN.md §4 and §11): the words. The chapter's voiced scenes are in data/story.js
// and are not reworded; what is here is text only and every line is a placeholder for Drew.
//
// A beat unlocks by what you have done, never by the date (§11.3): the first meetings open after the assay; the
// roof goes up the morning after your stack is ready; the search begins the morning after the roof is up and both
// meetings are done; the rift opens when the search ends; the hearing is the morning after the rift is closed and
// the petition is whole.
//
// Written to the recorded lines' weight (plain-dialogue): one idea a box, under about 16 words and never over 22,
// plain words, at most one figure of speech a scene, and the last line of a scene says what to do next.
export const CH1_VOUCH = 20;      // bond points to everyone who came to raise the roof
export const TEST_BLOWS = 3;      // clean finishing blows Garrick asks for at the post
export const DARK = 20;           // the hour by which Wren should be home

export const CH1 = {
  // ---- The west gate
  arriveA: [
    ['narrator', 'The east road is shut, so the wagon came the long way round. It set you down a mile back.'],
    ['narrator', 'The road ends at a town gate and an open forge.'],
    { fx: 'music:search' }, { fx: 'shake' },
    ['narrator', 'The ground shakes. Every head in the square turns west, to the trees behind you.'],
  ],
  arriveB: [
    ['kit', "Hollis! HOLLIS! It followed me! I only looked at it!"],
    ['narrator', 'Something purple and faceless comes through the hedge after the boy. Fast.'],
  ],
  arriveC: [
    ['hollis', "Get behind me, Kit. That's it, stay there."],
    ['narrator', 'A big man puts a dented shield in front of the boy. He has no sword. You do.'],
  ],
  arriveTip: 'Chaos Motes. Strike with J. Three blows make a combo.',
  arriveTipTouch: 'Chaos Motes. Tap Attack. Three blows make a combo.',
  arriveAfter: [
    ['hollis', "Well. That's the first one to get as far as the forge."],
    ['kit', "You hit it! With a sword! Hollis, they hit it with a SWORD!"],
    ['hollis', "I saw, lad. I was standing next to it."],
    ['hollis', "I'm Hollis Brand, the town porter. This is Kit, who promised me he wouldn't go past the hedge."],
    ['kit', "I didn't go PAST it."],
    ['hollis', "You must be the new arrival. Mira's expecting you at the Bureau."],
    ['hollis', "Take the steps on the north side of the square. Oh, and have Garrick look at that sword."],
    ['narrator', 'People have come out of their doors. Nobody claps. One woman nods at you, once.'],
  ],
  arriveToast: 'The Bureau of Ascendancy is on the north terrace.',

  // ---- The assay. Before the voiced scene, and after it.
  assayBefore: [
    ['narrator', 'One person is ahead of you at the desk. Her hand is flat on the crystal.'],
    { fx: 'flash' },
    ['narrator', 'The crystal turns a steady green.'],
    ['mira', "Rank D, same as last spring. Thank you, Jessamy. Could you sign here and here, please?"],
    ['jessamy', "Every year I put my hand on that thing and get the same answer."],
    ['jessamy', "You're the one from the west gate. Go on. It doesn't hurt."],
  ],
  assayAfter: (flag) => [
    { fx: 'music:home' },
    ['mira', "Oh, before you go, there's one more form. There's always one more."],
    ['mira', "You're from the Ash Quarter in Lumenhall. There's no family listed here. Should we write to anyone back home?"],
    { choice: [
      { label: 'Three children. Nib, Tansy and Pim.', then: [['mira', "The Bureau won't count them as family, but there's room in the margin for all three names."]] },
      { label: 'Nobody the form would count.', then: [['mira', "I know what you mean. I leave room in the margin for people the Bureau forgets."]] },
    ] },
    { fx: flag },
    ['mira', "If you'd like to send money home, leave it in your letterbox. The post wagon goes east every Gale-day, the long way round."],
    ['mira', "I'm afraid I have to read the rules aloud. I'll make it quick."],
    ['mira', "At Rank F, you may only take contracts from the first column. Your licence excludes the woods."],
    ['mira', "You may not enter the Gate Quarter or sell anything you bring out of a rift."],
    ['mira', "You'll receive the lowest stipend, paid on Star-day each week you complete a contract."],
    ['mira', "The Bureau calls everyone at your rank \"Ash\". I've never liked that name."],
    ['mira', "I've started your petition for Rank E. You'll need proof for each item on the list."],
    ['mira', "Your house is east of the square. Go and see it. Someone is usually at the gate."],
    ['system', 'Petition for Rank E opened. It is on the Rank page of the menu.'],
  ],

  // ---- The ruin, and Tobin at its gate
  ruin: [
    ['narrator', 'Four walls, mostly. A chimney. A gate that still latches.'],
    ['tobin', "This used to be Bram's place. So you're the one the Bureau gave it to."],
    ['tobin', "Don't look at it like that. The chimney's sound and the soil's good. The rest is just work."],
    ['tobin', "I'm Tobin Reed. I run the store on the east side of town. Most days I end up walking past here."],
    ['player', 'Who was Bram?'],
    ['tobin', "A man who kept his gate oiled. Ten years gone, and it still doesn't squeak."],
    ['tobin', "You'll need ten pieces of timber and five stones for the roof. Try the stumps and rocks around the square."],
    ['tobin', "Stack everything by your Home Board. Once it's ready, I'll bring the neighbours round the next morning."],
    ['tobin', "Here, take this loaf. It's yesterday's bread, so don't thank me."],
    ['narrator', 'He leaves before you can. The gate does not squeak behind him.'],
  ],

  // ---- Garrick, the post, and the edge
  garrick: (s) => [
    ['garrick', s?.flags?.roof_raised ? "You held a ridge beam well enough. Now show me what you fought with at my door." : "So you're the one who fought that thing outside my forge."],
    ['garrick', "Let me see the blade."],
    ['narrator', 'He holds your sword up to the forge light. Not for long.'],
    ['garrick', "I can take the rust off, but you swing from the shoulder. Let's fix that before I sharpen it."],
    ['garrick', "Practise on the post in the yard. Keep your elbow in and finish three clean combos, then come back."],
    ['system', "Garrick's test: land the last blow of a full combo on the post, three times."],
  ],
  testCount: (n, of) => `Clean. ${n} of ${of}.`,
  testDone: 'Three clean. Take the sword back to Garrick.',
  edge: [
    ['garrick', "Hm."],
    ['garrick', "That'll do. Keep that elbow in when you're fighting something that hits back."],
    ['narrator', 'He takes the sword to the wheel. It comes back with one bright, clean edge.'],
    ['garrick', "It's still a bad sword. Now it's a bad sword that cuts."],
    ['garrick', "Hollis told me you stepped in front of that boy. I'm glad you were there."],
    ['system', 'Received Honed Shortsword. The petition has its proof of steel.'],
  ],

  // ---- Lio, with Hollis on her bench
  lio: (s) => [
    ['lio', "Hollis, please hold still. Oh, hello! Give me a moment, will you?"],
    ['lio', "That thing at the gate caught him in the ribs, and he didn't tell anyone."],
    ['hollis', "It's a bruise."],
    ['lio', "It's the size of a dinner plate. Sit down, Hollis."],
    ['lio', s?.flags?.roof_raised ? "{name}! I brought tea to your roof and never once asked how you were. Are you hurt? Have you eaten?"
      : "You're {name}, from the gate. I'm Lio. I make the tonics and the tea. Are you hurt? Have you eaten?"],
    { choice: [
      { label: 'Not since the wagon.', then: [['lio', "I thought so. How about some tea to start with?"]] },
      { label: "I'm fine.", then: [['lio', "That's what Hollis said. Look where he's sitting."]] },
    ] },
    ['lio', "Here, take some Mendleaf Tea. It's ready to drink. Come back if anything turns a strange colour."],
    ['hollis', "She's like this with everyone. Half of us wouldn't be here without her."],
    ['system', 'Received Mendleaf Tea ×2.'],
  ],

  // ---- The roof
  roofNeeds: 'Stack ten Timber and five Fieldstone. The neighbours will come the next morning.',
  roofNotYet: 'The Bureau has not signed this house over to you yet.',
  roofTobin: 'Somebody is standing at the gate. Speak to him first.',
  roofTomorrow: 'Your stack is ready. The neighbours come in the morning. Sleep first.',
  stacked: 'Tobin has seen your stack. The neighbours will come to raise the roof in the morning.',
  roofBefore: [
    ['narrator', 'They are at your gate early. Tobin has a list. Garrick has a keg of nails.'],
    ['tobin', "I told the others you'd have everything stacked and ready for us."],
    ['garrick', "Ridge first. I'm not doing this twice."],
    ['lio', "I brought tea. And bandages. Mostly tea."],
    ['hollis', "Kit, you're in charge of the pegs. Let's keep them in the bucket this time, shall we?"],
    ['kit', "I'm on PEGS."],
  ],
  roofAfterA: [
    ['narrator', 'It takes all morning. Nobody asks where you learned to lay a roof.'],
    ['narrator', 'Your hands remember another house, on a street in Lumenhall. You let them.'],
    ['narrator', 'When the last slate is down, Tobin kneels and lights a fire. The hearth has been cold for ten years.'],
    ['tobin', "There. It draws from the north, so mind your eyes."],
    { fx: 'sfx:system' },
  ],
  roofWard: ['system', 'The hearth answers you. Art learned: Hearth Ward.'],
  roofAfterB: [
    ['lio', "It's warm. It's really warm. Oh, I'm going to cry. Don't look."],
    ['garrick', "Roof's a roof."],
    ['hollis', "That means he's pleased."],
    ['tobin', "Once you've had a good night's sleep, you'll have to invite us back for supper."],
    ['system', 'Four neighbours came to raise your roof. Each will speak for you now.'],
  ],

  // ---- Wren
  rootWake: [
    ['narrator', 'From your step you can see the tops of the Whisperwood. This morning they look thin and pale.'],
    ['narrator', 'A note is on your step, under a stone. Mira wants you at the Bureau.'],
  ],
  wrenMissing: [
    ['narrator', 'Someone runs up the steps. It is Lio, still in her apron.'],
    ['lio', "Mira. Wren isn't at the bakery. She went out of the west gate at first light with a bundle of sticks."],
    ['lio', "She's always back by the time the second batch comes out of the oven. That was hours ago."],
    ['mira', "Into the woods? On her own? Why would she..."],
    ['lio', "I'd go. But it will be dark before I find her, and I can't. Not in there. Not in the dark."],
    ['mira', "Protocol again. I can't send anyone past the tree line without a C-rank team. Not even Jessamy."],
    ['narrator', 'She looks at you. Then she looks hard at her ledger.'],
    ['player', 'I was going for a walk anyway.'],
    ['mira', "I'm obliged to remind you that your licence doesn't cover the woods. There, I've done my part."],
    ['lio', "Look for strips of white cloth tied to sticks. Wren leaves them along the trail. Please hurry."],
  ],
  stake1: ['A hazel stake in the grass, with a strip of white cloth tied to it.', 'Someone has pencilled a time and a number on the wood.'],
  stake2: ['Another stake. The pencil is shakier here, and the number is bigger.', 'The grass is trodden flat in a line, heading west and downhill.'],
  wrenSeen: [
    ['narrator', "A girl in a baker's apron stands on a fallen tree, holding a stake like a spear. Motes circle below her."],
    ['wren', "Stay back! Wait, is that a sword? Get over here!"],
  ],
  wrenFound: [
    { fx: 'music:home' },
    ['wren', "I was fine. I had a stick."],
    ['wren', "...I've been on that log since breakfast."],
    ['player', 'What are the stakes for?'],
    ['wren', "I've been measuring the tremors. Please don't tell Mira I'm the one leaving those stakes."],
    ['wren', "The ground shakes harder the further you go, especially in the north-west. I almost got a reading there."],
    ['wren', "Can we go? I'll walk behind you and tell you everything about this town."],
    ['system', 'Wren walks with you. Take her back to the west gate.'],
  ],
  wrenHome: (beforeDark) => [
    ['lio', "WREN."],
    ['narrator', 'Lio runs out to meet Wren before you reach the gate. She checks both arms, then pulls her close.'],
    ['wren', "I'm fine! They had a sword. Lio, you're squeezing me too tight!"],
    ...(beforeDark
      ? [['lio', "You went after her even though you could get in trouble. Thank you for bringing her home."],
        ['wren', "Back before the lamps are lit. Nell won't even have missed me."]]
      : [['lio', "I stood here as it got dark, trying to make myself go in after her."],
        ['lio', "You brought her home. I won't forget that."]]),
    ['narrator', 'Up on the terrace, one window of the Bureau is still lit. Mira is writing her report.'],
  ],
  // You fell on the walk home: she ran for the gate, and both of you were brought in (systems/story1.js).
  wrenHomeFell: [
    ['narrator', 'Wren is sitting on the end of the bed, with a hazel stake across her knees.'],
    ['wren', "You fell down. I ran to the gate and shouted until somebody came."],
    ['wren', "So I'm home, and so are you. Lio says that makes us even."],
    ['wren', "It doesn't. You came in after me. I'm telling everyone."],
  ],
  // You cannot choose to sleep while she is out there; if you drop where you stand, she is found without you.
  noSleep: [['narrator', 'You cannot sleep. Wren is still out in the wood.']],
  missedMorning: [
    { fx: 'music:memory' },
    ['narrator', 'You wake at home. Someone carried you back.'],
    ['lio', "Hollis found her at first light. She's safe. Cold, and cross, but safe."],
    ['lio', "You went in after her. That counts for something. Rest today."],
  ],

  // ---- The report goes east, and the answer is weeks
  report: [
    ['narrator', "Mira's report goes east on the next post wagon. An answer will take weeks."],
    ['narrator', 'The wood cannot wait weeks. The tremors come from the north-west.'],
    ['system', 'Tremor source: north-west, in the Whisperwood. Find it.'],
  ],

  // ---- The hearing
  hearingWaits: [
    ['narrator', 'Mira has your folder ready. Both her hands are flat on it.'],
    ['mira', "The tremors have stopped. Don't tell me why. Not here, not yet."],
    ['mira', "Your hearing is tomorrow morning. Say it there, where the whole town can hear you."],
  ],
  hearingNote: 'Tomorrow morning: your hearing at the Bureau',
  hearingBefore: [
    ['narrator', 'Word got round. Half the square has found a reason to be on the terrace.'],
    ['mira', "{name}. The tremors have stopped, and the whole wood has gone quiet. Tell them what you found."], // in place of the recorded scene's first line, which is not voiced and spoke of "an hour ago"
  ],
  hearingMid: [
    { fx: 'music:title' },
    ['narrator', 'Nobody speaks. Then Hollis starts to clap, alone and badly. Garrick joins him.'],
    ['wren', "It MOVED. I'm telling everyone. I have told everyone."],
    ['tobin', "I've watched that stone for ten years. I've never seen it change anyone's rank."],
  ],
  hearingAfter: [
    ['mira', "Your new licence covers the woods, the Gate Quarter and second-column contracts. You can sell what you bring out now."],
    ['mira', "I've started your folder for Rank D. Don't look at me like that. It's only a folder."],
  ],

  // ---- The letterbox on Gale-day: something sent east
  eastOffer: ['narrator', 'Gale-day. The post wagon goes east this morning. The driver takes packets for Lumenhall.'],
  eastFirst: [
    ['narrator', 'You write three names on the packet, and a street in the Ash Quarter.'],
    ['narrator', 'The driver weighs it in his hand and puts it in the sack.'],
  ],
  eastAgain: [['narrator', 'Three names and a street. Nothing has come back yet.']],
  eastToast: (g) => `${g} gold sent east.`,

  // ---- What is coming, for the tracker
  tease: { q_tremor: 'Word from the Bureau' },
  ch2Waits: 'Use your new licence: clear an E-column contract or the E-Rank Gate',
};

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
    ['kit', "Hollis! HOLLIS! They followed me! I only looked at them!"],
    ['narrator', 'Two purple shapes tear through the hedge after him. Neither has a face.'],
  ],
  arriveC: [
    ['hollis', "Get behind me, Kit. That's it, stay there."],
    ['narrator', 'A big man puts a dented shield in front of the boy. He has no sword. You do.'],
  ],
  arriveTip: 'Chaos Motes. Strike with J. Three blows make a combo.',
  arriveTipTouch: 'Chaos Motes. Tap Attack. Three blows make a combo.',
  arriveAfter: [
    ['hollis', "That's the first time the motes have made it this far into town."],
    ['kit', "Hollis! Did you see what they did with that sword?"],
    ['hollis', "I saw, lad. It went right past my nose."],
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
    ['mira', "You're from the Ash Quarter in Lumenhall. There's no family listed here. Who should we write to if you're hurt?"],
    { choice: [
      { label: 'Three kids I looked after. Nib, Tansy and Pim.', then: [['mira', "There's no box for that. Here, I'll put all three names in the margin."]] },
      { label: 'Nobody the form would count.', then: [['mira', "I know what you mean. I leave room in the margin for people the Bureau forgets."]] },
    ] },
    { fx: flag },
    ['mira', "If you'd like to send money home, leave it in your letterbox. The post wagon goes east every Gale-day, the long way round."],
    ['mira', "I'm afraid I have to read the rules aloud. I'll make it quick."],
    ['mira', "At Rank F, you may only take contracts from the first column. Your licence excludes the woods."],
    ['mira', "You may not enter the Gate Quarter or sell anything you bring out of a rift."],
    ['mira', "You'll receive the lowest stipend, paid on Star-day each week you complete a contract."],
    ['mira', "The Bureau calls every F-rank “Ash”. I wish they'd take the trouble to learn people's names."],
    ['mira', "I've started your petition. It's a list of what you need to do to reach Rank E."],
    ['mira', "Take the lane southeast of the fountain. Tobin said he'd meet you at the Homestead gate, just before you leave town."],
    ['system', 'Open Menu → Rank to see your Rank E checklist. Mira files each proof automatically.'],
  ],

  // ---- The ruin, and Tobin at its gate
  ruin: [
    ['narrator', 'An old man leans on the gate. Across the bridge, a chimney pokes up through the trees.'],
    ['tobin', "So the Bureau finally found someone for Bram's old place."],
    ['tobin', "Don't look at it like that. The chimney's sound and the soil's good. The rest is just work."],
    ['tobin', "I'm Tobin Reed. I run the store on the east side of town. Most days I end up walking past here."],
    ['player', 'Who was Bram?'],
    ['tobin', "An old friend. We played chess every Hearth-day for forty years."],
    ['tobin', "He oiled that gate every week. Ten years gone, and it still doesn't squeak."],
    ['tobin', "Through here, over the bridge. Your cottage is just past the letterbox."],
    ['tobin', "For the roof we'll need ten pieces of timber and five stones. Try the stumps and rocks in the meadow south of the cottage."],
    ['tobin', "Keep the lot handy. I'll bring the neighbours round the morning after you've gathered it."],
    ['tobin', "Here, take these two loaves. Yesterday's bread, so don't thank me."],
    ['narrator', 'He leaves before you can. The gate does not squeak behind him.'],
  ],

  // ---- Garrick, the post, and the edge
  garrick: (s) => [
    ['garrick', s?.flags?.roof_raised ? "Strong arms. I saw you hold that ridge beam. Let's see how you handle a sword." : "So you're the one who fought off those motes at the west gate."],
    ['garrick', "Let me see the blade."],
    ['narrator', 'He holds your sword up to the forge light. Not for long.'],
    ['garrick', "I can take the rust off. First, show me your swing."],
    ['narrator', "Garrick steps back to give you room. Halfway through your first swing, he taps your elbow."],
    ['garrick', "There. You're swinging from the shoulder."],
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
    ['lio', s?.flags?.roof_raised ? "{name}! I meant to ask when we fixed your roof. Did you get hurt at the gate?"
      : "You're {name}, from the gate. I'm Lio, the herbalist. Did you get hurt too?"],
    { choice: [
      { label: "A few scratches. Nothing serious.", then: [['lio', "Let me see. Oh, those should heal nicely."]] },
      { label: "I'm fine.", then: [['lio', "That's what Hollis said. Look where he's sitting."]] },
    ] },
    ['lio', "Here, take some Mendleaf Tea. It's ready to drink. Come back if anything turns a strange colour."],
    ['hollis', "She's like this with everyone. Half of us wouldn't be here without her."],
    ['system', 'Received Mendleaf Tea ×2.'],
  ],

  // ---- The roof
  roofNeeds: 'Gather 10 Timber and 5 Fieldstone in the meadow south of the cottage. Keep them in your bag.',
  roofNotYet: 'The Bureau has not signed this house over to you yet.',
  roofTobin: 'Go back across the bridge and talk to Tobin on the town side of the Homestead gate.',
  roofTomorrow: 'Sleep on the bedroll inside the cottage. Return to this board in the morning to build the Mended Cottage.',
  stacked: 'You have the materials. Sleep on the bedroll inside your cottage, then use the Home Board in the morning.',
  roofBefore: [
    ['narrator', 'The neighbours gather in your yard. Tobin has a list. Garrick has a keg of nails.'],
    ['tobin', "I told the others you'd have everything stacked and ready for us."],
    ['garrick', "Ridge first. I'm not doing this twice."],
    ['lio', "I brought tea. And bandages. Mostly tea."],
    ['hollis', "Kit, you're in charge of the pegs. Let's keep them in the bucket this time, shall we?"],
    ['kit', "I'm on PEGS."],
  ],
  roofAfterA: [
    ['narrator', 'It takes all morning. Nobody asks where you learned to lay a roof.'],
    ['narrator', 'You tied these same knots on a roof back in the Ash Quarter.'],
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
    ['system', 'You need three neighbours to vouch for you. A single chat with any roof helper earns their support.'],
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
    ['lio', "I tried to go after her. I got as far as the trees and... I couldn't go any further."],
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
    ['wren', "I had them cornered."],
    ['wren', "All right, they had me cornered. I've been on that log since breakfast."],
    ['player', 'What are the stakes for?'],
    ['wren', "I've been measuring the tremors. Please don't tell Mira I'm the one leaving those stakes."],
    ['wren', "The ground shakes harder the further you go, especially in the north-west. I almost got a reading there."],
    ['wren', "Can we go? I'll walk behind you and tell you everything about this town."],
    ['system', 'Wren walks with you. Take her back to the west gate.'],
  ],
  wrenHome: (beforeDark) => [
    ['lio', "WREN."],
    ['narrator', 'Lio runs out to meet Wren before you reach the gate. She checks both arms, then pulls her close.'],
    ['wren', "I'm fine! {name} got the motes off me. Lio, you're squeezing me too tight!"],
    ...(beforeDark
      ? [['lio', "You went after her even though you could get in trouble. Thank you for bringing her home."],
        ['wren', "Think Nell will let me back in the bakery if I offer to do the washing up?"]]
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
    ['lio', "Hollis found Wren at first light. She's safe. Cold, and cross, but safe."],
    ['lio', "I was worried about you too. Please, get some rest."],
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
  hearingNote: 'Meet Mira at the Bureau tomorrow morning for your hearing.',
  hearingReady: 'Talk to Mira at the Bureau for your Rank E hearing.',
  hearingBefore: [
    ['narrator', 'Word got round. Half the square has found a reason to be on the terrace.'],
    ['mira', "{name}. The tremors have stopped, and the whole wood has gone quiet. Tell them what you found."], // in place of the recorded scene's first line, which is not voiced and spoke of "an hour ago"
  ],
  hearingMid: [
    { fx: 'music:title' },
    ['narrator', 'Nobody speaks. Then Hollis starts to clap, alone and badly. Garrick joins him.'],
    ['wren', "It MOVED! Nell's going to wish she'd come up here."],
    ['tobin', "I've watched that stone for ten years. I've never seen it change anyone's rank."],
  ],
  hearingAfter: [
    ['mira', "Your new licence covers the woods, the Gate Quarter and second-column contracts. You can sell chaos shards now."],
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
  ch2Waits: 'Finish an E contract from the plaza Bounty Board and collect your pay, or clear the E-Rank Gate in the Gate Chamber north-east of the plaza. Then sleep.',
};

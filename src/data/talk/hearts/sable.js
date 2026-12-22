// sable on the romance road (hearts/index.js has the shape). Placeholders for Drew.
// Her 3 stays in _events.js (the memorial at dawn); her 5 (the gloves) and 7 ("If I forget this") stay locked there
// for Chapter 6, because they are about what is happening to her. So nothing here leans on them: her turn stands on
// its own, her gloves keep their lining to themselves, and nothing goes past what her Chapter 1 and 2 lines already
// let slip. She is in town from the end of Chapter 1 (hideUntilFlag ch1_done); no Chapter 2 names here.
// Her vow: canon has her tell you her name, which is Chapter 8's to tell. This one can be said now. The canon vow
// could come back as a Chapter 8 variant of the 10-heart slot.
// Her supper entry is in _supper.js and her walking-out lines in outings.js. Voice: clipped and dry, insults for
// affection (story/characters.md). Left unsaid (AUDIT_2026-12-17.md): where she stands at dusk besides the gate.
export default {
  id: 'sable',
  events: [
    // The Hearthbond: the gate at eleven, the end of the watch.
    { id: 'sable_heart10', hearts: 10, vow: 'love', when: { 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'The west gate, a little before eleven. The last cart went through an hour ago. Sable has not said a word since.'],
        ['sable', 'My watch ends at eleven. Most nights I go back to a room with one cup in it.'],
        ['sable', 'The Spire picked my rank. The Council picked my post. Nobody ever asked where I wanted to go at the end of a watch.'],
        ['sable', 'I\'d like to choose that for myself.'],
        { choice: [
          { label: 'Choose what?', then: [
            ['sable', 'Where I go when I take this belt off. And who I go home to.'],
          ] },
          { label: 'Say nothing.', then: [
            ['narrator', 'You wait. She glances at you sidelong.'],
            ['sable', 'For once you know when to keep quiet.'],
          ] },
        ] },
        ['sable', 'You know, when I first took this post, everyone went out of their way to avoid me. Except you.'],
        ['sable', 'Now if I look up and you\'re not there, I miss you.'],
        ['narrator', 'She pulls off one glove, folds the lining out of sight and offers you her hand.'],
        ['sable', 'Will you stay by my side, even after my watch ends? I want to wake up with you there too.'],
      ],
      reward: { power: 30 },
    },
    // Sworn kin: the gate at eleven, the word the Spire has for the one at your back.
    { id: 'sable_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'The west gate, at eleven. Sable unbuckles her sword belt, which she never does on the road, and sits on the edge of the trough.'],
        ['sable', 'At the Spire, we called the person who watched your back in a fight your second.'],
        ['sable', 'I had a second once. I\'d have trusted him with my life.'],
        { choice: [
          { label: 'What happened?', then: [
            ['sable', 'We got our orders. I came back alone. That\'s all I\'ll say.'],
          ] },
          { label: 'Sit down beside her.', then: [
            ['narrator', 'You sit on the trough beside her. She shifts over an inch to make room, and doesn\'t look at you.'],
            ['sable', '...Thank you for letting me leave it there.'],
          ] },
        ] },
        ['sable', 'The Spire never asked me for a next of kin. Good thing, too. I\'d have had to leave it blank.'],
        ['sable', 'You\'re the closest thing I\'ve got to family. You have been for a while. I\'d like to make it official.'],
        ['sable', 'Will you be my sworn kin? I\'ll watch your back, and you\'ll watch mine.'],
      ],
      reward: { power: 30 },
    },
  ],
  romance: {
    // Her 5-heart event is locked to Chapter 6, so this plays without it, at 5 hearts. love_interests.md has her
    // take off one glove and show you you're in the list; the list is the 5-heart event, so here she only takes
    // the glove off, and keeps its lining to herself.
    turn: [
      ['narrator', 'The west gate, past ten. The road is empty and the lamps are low. Sable has been quiet so long you begin to wonder if you have been dismissed.'],
      ['sable', 'Spire rule. You don\'t take a glove off on watch. A cold hand\'s no use to anybody.'],
      ['narrator', 'She takes off her right glove. You catch a glimpse of tiny letters inked on the lining before she folds it over and holds out her hand.'],
      ['sable', 'Eyes off the glove. I\'m offering you my hand.'],
      ['sable', 'Most people who come to this gate want something. You come just to see me.'],
      ['sable', 'I\'d like to know what that means to you. What are we, {name}?'],
    ],
    more: [
      ['sable', "Good. I was beginning to think I'd have to spell it out."],
      ['narrator', 'You take her hand. She closes her fingers round yours.'],
      ['sable', 'Your hand\'s freezing. ...I didn\'t say let go.'],
    ],
    kin: [
      ['sable', 'Family. Haven\'t used that word in a long time.'],
      ['sable', 'If we\'re family, you can have the other glove. It\'s cold out here.'],
    ],
    later: [
      ['sable', 'Fair enough. Come and tell me when you know.'],
    ],
    change: {
      more: 'Good. I\'ve been trying to work out how to ask you the same thing.',
      kin: 'Family, then. If you need me, you know where to find me.',
    },
    // She walks out between noon and eight (outings.js COMPANY), before the watch.
    places: [
      { map: 'town', near: 'gate_w', lines: [
        ['narrator', 'The west gate, off watch. Sable stands where she always stands and looks down the road as if she can\'t help it.'],
        ['sable', 'Usually by now someone\'s asked for directions, or tried to talk me out of checking a cart.'],
        ['sable', 'You can stay as long as you like.'],
        ['sable', 'I count the stones when I\'m bored. A hundred and twelve. Today I got as far as six.'],
      ] },
      { map: 'forest', near: 'hollow_edge', lines: [
        ['sable', 'I used to stand here for hours, waiting to see what that rift would do.'],
        ['sable', 'I still catch myself checking the sky. It\'s a relief every time.'],
        ['narrator', 'She sits on a stone at the edge of the hollow. After a moment, she moves over to make room.'],
        ['sable', 'Sit down. My legs need a rest, and I\'m tired of looking up at you.'],
      ] },
      { map: 'town', near: 'memorial_front', lines: [
        ['narrator', 'The Memorial Stone, in daylight. Sable looks at it as if she has never seen the sun on it.'],
        ['sable', 'I usually come before dawn. Easier to read the names in daylight.'],
        ['sable', 'I used to think I\'d have to explain myself if anyone caught me here. I\'m glad it was you.'],
        ['narrator', 'She lays down one yellow flower from by the pond, the kind she once told you to bring. Neither of you mentions it.'],
      ] },
    ],
    supper: [
      [
        ['narrator', 'Sable glances at the door, then pulls her chair round to your side of the table.'],
        ['sable', 'The door can watch itself for one evening.'],
        ['narrator', 'She eats with the same steady attention she gives the road. Then, without looking up, she hooks a boot round the leg of your chair and pulls it an inch closer.'],
        ['sable', 'You were too far away. Tactically.'],
        ['player', 'Should I be guarding the other side?'],
        ['sable', "Stay where you are. I've got it covered."],
      ],
      [
        ['narrator', 'Sable unwraps a loaf of bread and tears it in two. It\'s still warm.'],
        ['sable', 'I queued for this at Nell\'s. People kept turning round to stare at the A-rank buying bread. I stared back. The queue moved fast.'],
        ['sable', 'Most nights I eat standing up at the gate. I could get used to this.'],
        ['narrator', 'The fire burns low. You glance at the door, then at Sable.'],
        ['sable', 'No, I haven\'t checked it once. Say a word and I\'ll start.'],
        ['sable', '...Stay where you are. You\'re blocking the draught. It\'s the most use you\'ve ever been.'],
      ],
    ],
    festival: {
      yes: 'With you? Yes. I\'ll ask for the night off. They\'ll think I\'m ill.',
      no: 'There\'s no time to find cover for my watch now. Give me a little warning next time.',
      day: [
        ['narrator', 'The {fest}. Sable has come without her armour and looks very much as if she misses it.'],
        ['sable', 'I\'m off watch. Everyone keeps looking at me. I keep looking for the gate.'],
        ['sable', 'Stand there. On my left. If anyone asks, you\'re my post tonight.'],
        ['narrator', 'She stays until the very end, which she has never done, and complains about it all the way home.'],
      ],
    },
    // love_interests.md: the geranium, moved to your window.
    keepsake: {
      name: 'Stubborn Geranium', spot: 'sill',
      lines: [
        ['narrator', 'Sable brings you a leggy red geranium in a clay pot.'],
        ['sable', 'I had this in a window facing a brick wall. Look at it. Practically climbed out of the pot to reach the light.'],
        ['sable', 'Give it the window facing the road. It can take the morning watch.'],
        ['narrator', 'She sets it on the sill herself, turns it twice, and goes, without saying who it was for.'],
      ],
      look: [
        'A red geranium in a clay pot, leggy and stubborn, turned to face the road.',
        'Sable waters it when she thinks nobody is watching. It has not once looked like dying since it came here.',
      ],
    },
    vowed: [
      ['sable', 'Good. Settled. Don\'t look at me like that in public.'],
      ['sable', '...Look at me like that at home. I\'ll allow it.'],
      ['narrator', 'She gives your hand a squeeze.'],
    ],
    kinVowed: [
      ['sable', 'Kin. Sworn. Good.'],
      ['sable', 'If anyone comes for you, they go through me first. That\'s a promise.'],
    ],
    wait: 'Not yet. Fine. I\'m good at waiting. It\'s most of a watch.',
    // She stands watch till eleven, so her mornings are late and her evenings later.
    home: {
      breakfast: [
        'Morning. Put the kettle on and give me a minute to remember how to speak.',
        'I sharpened your knife. If you\'re going to cut bread with it, use a board this time.',
        'Gate at four. Before then, I\'m here. That\'s new. I\'m still getting used to it.',
        'You left your tea out. It went cold. I drank it anyway. Tell nobody. I hate cold tea.',
      ],
      evening: [
        'Watch ended. I walked home. Home. I keep saying it on the road to hear how it sounds.',
        'You\'re still up. ...Good. Move over.',
        'The lamp was lit in the window. I could see it from the end of the road. I\'ve stood on a lot of gates. None of them had a light left on for me.',
        'Quiet watch tonight. I like having someone to come home and tell.',
      ],
    },
  },
};

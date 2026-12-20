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
        ['sable', 'The Spire gave me a rank. The Council gave me this gate. The road gave me a hundred and twelve stones to count. I didn\'t choose any of it.'],
        ['sable', 'I\'d like to choose something. Once. Before somebody orders me not to.'],
        { choice: [
          { label: 'Choose what?', then: [
            ['sable', 'Don\'t rush me. I\'ve been rushed since I was twelve. This one I\'m doing at my own pace.'],
          ] },
          { label: 'Say nothing.', then: [
            ['narrator', 'You wait. She glances at you sidelong.'],
            ['sable', 'I thought I was the one who got to go quiet. You keep stealing my tricks.'],
          ] },
        ] },
        ['sable', 'You came to this gate when everyone else went out of their way to avoid it. You\'ve been underfoot ever since.'],
        ['sable', 'I told you once I didn\'t need help. I meant it. But when I look up and you\'re not there, I miss you.'],
        ['narrator', 'She pulls off one glove, lining folded in, out of sight, and holds out her bare hand palm up, the way you would hand someone a blade.'],
        ['sable', 'Will you stay by my side, even after my watch ends? I want to wake up with you there too.'],
      ],
      reward: { power: 30 },
    },
    // Sworn kin: the gate at eleven, the word the Spire has for the one at your back.
    { id: 'sable_heart10_kin', hearts: 10, vow: 'kin',
      lines: [
        ['narrator', 'The west gate, at eleven. Sable unbuckles her sword belt, which she never does on the road, and sits on the edge of the trough.'],
        ['sable', 'At the Spire, we called the person who watched your back in a fight your second.'],
        ['sable', 'I had one, once. I\'m not telling you about it. I\'m telling you I know what it\'s worth.'],
        { choice: [
          { label: 'What happened?', then: [
            ['sable', 'An order. That\'s all you get. It\'s all I got.'],
          ] },
          { label: 'Sit down beside her.', then: [
            ['narrator', 'You sit on the trough beside her. She shifts over an inch to make room, and doesn\'t look at you.'],
            ['sable', '...Yes. That. You\'re good at that.'],
          ] },
        ] },
        ['sable', 'I don\'t have family. The Spire doesn\'t issue it. I\'ve never minded. I\'m told I should.'],
        ['sable', 'You\'re the closest thing I\'ve got to family. You have been for a while. I\'d like to make it official.'],
        ['sable', 'Will you be my sworn kin? You\'ll watch my back and I\'ll watch yours. Don\'t mistake this for friendship. It\'s a great deal worse.'],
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
      ['narrator', 'She pulls off her right glove anyway, a finger at a time. There is ink on the lining, very small; she folds it inward before you can read a word, and holds out the bare hand.'],
      ['sable', 'Eyes off the glove. That\'s private. ...I\'m offering you my hand.'],
      ['sable', 'People ask me things all day. Orders, reports, ranks. Nobody asks what I\'d say off watch. I\'m never off watch.'],
      ['sable', 'So I\'ll ask you. What are we to each other? Give me a straight answer. I\'ll know if you don\'t.'],
    ],
    more: [
      ['sable', '...Fine. Good. That\'s the answer I\'d have filed.'],
      ['sable', 'Don\'t look pleased. Your hand\'s cold. Put it— no. Leave it there.'],
    ],
    kin: [
      ['sable', 'Family. I\'ve never had a use for the word. The Spire gave me a rank instead.'],
      ['sable', '...I\'ll find a use for it. Don\'t mistake this for friendship. It\'s worse. It\'s permanent.'],
    ],
    later: [
      ['sable', 'You\'re not sure? At least you\'re honest. That\'s rarer than you\'d think. I\'ll ask again when I\'m ready.'],
    ],
    change: {
      more: 'You\'ve changed your answer. Good. The first one was wrong. I didn\'t say so. I\'m saying so.',
      kin: 'Family, then. Fine. It\'s the harder one to walk away from. I noticed you chose it.',
    },
    // She walks out between noon and eight (outings.js COMPANY), before the watch.
    places: [
      { map: 'town', near: 'gate_w', lines: [
        ['narrator', 'The west gate, off watch. Sable stands where she always stands and looks down the road as if she can\'t help it.'],
        ['sable', 'I\'ve stood here every night since I came. I\'ve never once stood here with someone who wasn\'t asking me for something.'],
        ['sable', 'You\'re not asking for anything. It\'s unsettling. Keep doing it.'],
        ['sable', 'A hundred and twelve stones on that road. Now there\'s a hundred and twelve and you. Better number.'],
      ] },
      { map: 'forest', near: 'hollow_edge', lines: [
        ['sable', 'I watched the sky from here for a long time. Waiting for the rift to do something. Now I watch it do nothing.'],
        ['sable', 'Nothing\'s better. I didn\'t know that. Nobody at the Spire mentioned it.'],
        ['narrator', 'She sits on a stone at the edge, and after a moment moves over to leave you room. You have never seen her sit down in front of anyone.'],
        ['sable', 'Don\'t make it a thing. Legs get tired. Even mine.'],
      ] },
      { map: 'town', near: 'memorial_front', lines: [
        ['narrator', 'The Memorial Stone, in daylight. Sable looks at it as if she has never seen the sun on it.'],
        ['sable', 'I come before dawn. I\'ve never seen it in the light. It\'s smaller. The names are sharper. Still not the ones I\'d cut.'],
        ['sable', 'You\'re the only one who knows why I come. Keep it that way. It\'s the only secret I\'ve got that I like.'],
        ['narrator', 'She lays down one yellow flower from by the pond, the kind she once told you to bring. Neither of you mentions it.'],
      ] },
    ],
    supper: [
      [
        ['narrator', 'Supper for two. Sable arrives on the minute, takes the seat facing the door, looks at it, and moves to the one beside you.'],
        ['sable', 'The door can watch itself. I\'ve decided. Don\'t make a thing of it.'],
        ['sable', 'You remembered what I eat. I never said. ...You watched. Watching\'s my job. Don\'t take my job.'],
        ['narrator', 'She eats with the same steady attention she gives the road. Then, without looking up, she hooks a boot round the leg of your chair and pulls it an inch closer.'],
        ['sable', 'You were too far away. Tactically.'],
        ['sable', 'Don\'t laugh. ...Fine. Laugh. Quietly.'],
      ],
      [
        ['narrator', 'The second supper. Sable sets something wrapped in a cloth on the table without a word: a loaf, still warm.'],
        ['sable', 'Bakery. I stood in the queue. People stared. An A-rank in a bread queue. I stared back. The queue moved very fast.'],
        ['sable', 'I\'ve eaten at a lot of tables. Mess halls. Briefings. Standing up at a gate. This is the only one I\'d come back to.'],
        ['narrator', 'The fire burns down. She does not look at the door once all evening; you notice, and she notices you noticing.'],
        ['sable', 'Yes. I know. I haven\'t checked it. Say one word and I\'ll start.'],
        ['sable', '...Stay where you are. You\'re blocking the draught. It\'s the most use you\'ve ever been.'],
      ],
    ],
    festival: {
      yes: 'The {fest}. With you. ...I\'ll ask for the night off the gate. I\'ve never asked. They\'ll think I\'m ill. Let them.',
      no: 'I can\'t. It\'s too late to find someone to cover my watch for the {fest}. Ask me early next time. Earlier than that.',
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
        ['narrator', 'Sable turns up at your door at noon with a clay pot under one arm: a geranium, red, leggy, and very much alive.'],
        ['sable', 'The window at my lodging faces a wall. It\'s been dying in protest since I got it. I\'ve watched it try.'],
        ['sable', 'Your window faces the road. It\'ll want that. It\'s stubborn. It needs something to look at.'],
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
      ['narrator', 'She puts her glove back on slowly, as if she is in no hurry to be armed again.'],
    ],
    kinVowed: [
      ['sable', 'Kin. Sworn. Good.'],
      ['sable', 'Anyone comes for you, they come through me. That isn\'t affection. It\'s tactics. ...It\'s affection.'],
    ],
    wait: 'Not yet. Fine. I\'m good at waiting. It\'s most of a watch.',
    // She stands watch till eleven, so her mornings are late and her evenings later.
    home: {
      breakfast: [
        'Morning. It\'s noon. That\'s my morning. Don\'t comment on it.',
        'I sharpened your knife again. You use it on bread. Stop it.',
        'Gate at four. Before then, I\'m here. That\'s new. I\'m still getting used to it.',
        'You left your tea out. It went cold. I drank it anyway. Tell nobody. I hate cold tea.',
      ],
      evening: [
        'Watch ended. I walked home. Home. I keep saying it on the road to hear how it sounds.',
        'You waited up. I told you not to. ...Good.',
        'The lamp was lit in the window. I could see it from the end of the road. I\'ve stood on a lot of gates. None of them had a light left on for me.',
        'Nothing came through the gate tonight. Nothing ever does. I like coming home to say so.',
      ],
    },
  },
};

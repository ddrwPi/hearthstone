// Commander Ysra Calloway on the romance road (hearts/index.js has the shape; story/love_interests.md, "Ysra Calloway").
// In town only from Chapter 2 (hideUntilFlag coach_arrived), so her scenes may use Chapter 2 names; her supper lines
// and keepsake look-ats may not (they are not gated). No fork. Brisa's father is not in the canon: she does not
// discuss it. Her 5-heart event is her turn; canon puts it after the Academy Cup, which is not in the game yet, and
// Drew ruled the road does not wait for it. Never Brisa's rank (AUDIT item 20). Text only; placeholders for Drew.
// Her events carry story.chapter >= 2 (always true once she is in town) so the lint lets them say her name.
const CH2 = { 'story.chapter': '>=2' };
export default {
  id: 'calloway',
  events: [
    // 3: she spars with you and does not go easy.
    { id: 'calloway_heart3', hearts: 3, when: CH2,
      lines: [
        ['narrator', 'The Academy yard, after drills. Everyone else has gone. Calloway is racking practice blades, and holds one out to you without turning round.'],
        ['calloway', "Take it. Guard up. I won't go easy on you."],
        ['narrator', 'She does not go easy. You are on the sand before you have finished finding your feet.'],
        ['calloway', 'Up.'],
        ['narrator', 'You get up. You go down. You get up.'],
        { choice: [
          { label: 'Again.', then: [
            ['calloway', "Good. Don't wait for me to tell you to get up."],
            ['narrator', 'On the next pass you catch her sleeve with the tip of your blade. She looks at it for a long moment.'],
          ] },
          { label: 'Was that necessary?', then: [
            ['calloway', "Yes. Nothing out there goes easy. If I go easy, I'm teaching you a lie."],
            ['narrator', 'On the next pass, more out of temper than skill, you catch her sleeve. She looks at it for a long moment.'],
          ] },
        ] },
        ['calloway', "My sleeve. That's further than Lyle's got. Don't tell him. He'll want a certificate."],
        ['calloway', "I trained my daughter Brisa like this before she went to the Spire. She hated me every evening for a year. She's still standing. I'll take the hate."],
        ['calloway', "Same time next week. Bring your own water. I'm not your quartermaster."],
      ],
    },
    // 5, her turn: she says she does not do this, and then explains her terms like a deployment.
    { id: 'calloway_heart5', hearts: 5, turn: true, when: CH2,
      lines: [
        ['narrator', 'The trial ring after hours. The stakes are pulled, the sand is raked, and Calloway stands in the middle of it with her hands behind her back, as if about to inspect it.'],
        ['calloway', 'Stand there. No. There. Good.'],
        ['calloway', "I don't usually do this. Let's get that on the record first."],
        ['calloway', "I've been posted all over the realm. I never know how long I'll be anywhere, so I keep my distance. It's easier on everyone."],
        ['calloway', "Then you came along. Every bout, I'd watch you get back on your feet. Now I catch myself looking for you at the stakes before the gong sounds."],
        ['calloway', "So. I've drawn up terms. Hear them out."],
        ['calloway', "One, I need Ember-day at noon to myself. Two, if the Council posts me elsewhere, I go. You'll hear it from me first."],
        ['calloway', "Three, keep your guard up. That one applies wherever you go."],
        { choice: [
          { label: 'Is there a four?', then: [
            ['calloway', "Four. No flowers. The last time anyone gave me flowers, they came in a wreath with a medal pinned to it."],
          ] },
          { label: 'Those are terms for a deployment.', then: [
            ['calloway', "They're the only terms I know how to write. I've drawn up a great many deployments. I've never drawn up one of these."],
          ] },
        ] },
        ['calloway', "That's what you can expect if we grow closer. What I need to know is how you feel about me."],
        ['narrator', 'She waits, at ease, the way she waits for a bout to begin. Her hands, behind her back, are not quite still.'],
        ['calloway', 'Well, {name}? I\'m listening.'],
      ],
    },
    // 7: the letter from Brisa that is only a list. She does not run drills. You are let in.
    { id: 'calloway_heart7', hearts: 7, when: CH2,
      lines: [
        ['narrator', 'Ember-day, and the Academy yard is empty at seven. No drills. Lyle sits on the gate looking lost: the Commander told him to take the day, and she has never once told him to take the day.'],
        ['narrator', 'By noon the Academy door is unbarred. Inside, Calloway sits at the long table with a single sheet in front of her. You remember the rule about noon.'],
        ['calloway', "Come in, {name}. The rule about noon can wait."],
        ['calloway', "It's a letter from Brisa. Go on, read it. It won't take long. That's what worries me."],
        ['narrator', 'It\'s a list. Up at dawn. Drills. Breakfast. Lessons. Drills. Supper. Bed. Then her name. Nothing else on the page.'],
        ['calloway', "Usually it's four pages about the porridge, a girl who snores, a tutor whose moustache has a name. I read every letter three times."],
        ['calloway', "This time there's nothing to read between the lines. Just a list of what she did all day. I'd like to know how she felt about it."],
        ['calloway', "I've seen good officers stop writing about the little things. I never thought I'd see it in a letter from my daughter."],
        { choice: [
          { label: 'Write back. Tonight.', then: [
            ['calloway', "And say what? “Tell me about the porridge”? ...Yes. That. Exactly that."],
          ] },
          { label: 'Sit with her, and say nothing.', then: [
            ['narrator', 'You sit. After a while she lays her hand flat on the letter, the way you would hold down something that might blow away.'],
            ['calloway', "I've been sitting with that page since six. It's good to have some company."],
          ] },
        ] },
        ['narrator', 'She takes a fresh sheet and writes, numbering as she goes. Halfway down she turns it so you can see.'],
        ['calloway', "One, eat your porridge. Two, tell me if it's any better. Three, how's the girl who snores? Four... What do I put for four?"],
        ['player', 'Four. Your mother cancelled drills today.'],
        ['calloway', "...She'll know what that means. Good. She should know. Seal it before I take it out."],
      ],
    },
    // 10: the Commander makes a request she can't give as an order.
    { id: 'calloway_heart10', hearts: 10, vow: 'love', when: { ...CH2, 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'The trial ring after hours. The gong, the stakes, the raked sand. Calloway has her red cloak off and folded on the rail, which you have never once seen.'],
        ['calloway', "I've sent Lyle to count the arrows in the armoury. He'll be there for hours. We've got the ring to ourselves."],
        ['calloway', "No terms tonight. I tried to write some. I got as far as “one” and sat looking at it for an hour."],
        ['calloway', "I've spent most of my life letting the uniform speak for me. People see an A-rank in a red cloak and wait for orders."],
        ['calloway', "This evening all I can think about is how much I want you to stay."],
        { choice: [
          { label: 'Take her hand.', then: [
            ['narrator', 'She looks down at your hand with the same surprise she showed the first time your blade brushed her sleeve.'],
          ] },
          { label: 'Wait.', then: [
            ['narrator', 'You wait. She taught you to. She notices, and very nearly smiles.'],
          ] },
        ] },
        ['calloway', "I've tried half a dozen ways of saying this and they all came out as orders."],
        ['narrator', 'She steps forward across the sand, out of her own guard, and stands there, open.'],
        ['calloway', "So I'll ask. Will you spend your life with me, {name}?"],
      ],
    },
    { id: 'calloway_heart10_kin', hearts: 10, vow: 'kin', when: CH2,
      lines: [
        ['narrator', 'The trial ring after hours. Calloway is at the roll board with a stick of chalk, and Lyle is hovering.'],
        ['percy', "Commander? Should I—"],
        ['calloway', 'Armoury, Lyle.'],
        ['narrator', 'He goes. She waits until the gate has shut behind him.'],
        ['calloway', "I keep a list. I've never told anyone. Names I'd cross the realm for without waiting for orders."],
        ['calloway', "For fourteen years there's been one name on it. Brisa's. Last night I added a second."],
        { choice: [
          { label: 'Whose name?', then: [
            ['calloway', "Yours. I thought you knew."],
          ] },
          { label: 'Say nothing, and wait.', then: [
            ['narrator', 'She writes your name beside Brisa\'s on the board.'],
          ] },
        ] },
        ['calloway', "If you need me, I'll come. Wherever I'm posted."],
        ['calloway', "Will you make me the same promise, {name}? As family?"],
      ],
    },
  ],

  // Supper at your house as a guest (systems/supper.js). Not gated, so no reveal words (not even her own name).
  supper: {
    accept: [
      "Yes. I'll be at your gate at six.",
      "Yes. I eat standing up at the inn. I'd like to try a chair.",
    ],
    busy: [
      "Not tonight. Night drills. Lyle thinks it's a punishment. It is, slightly.",
      "Can't. Reports to the Council. They don't write themselves, and I'd not trust them if they did.",
    ],
    arrive: ["I got here four minutes early. Walked round the block so I wouldn't keep you from your preparations."],
    seated: ["I always sit with my back to the wall. Old habit. Your house is fine."],
    alone: ["Just the two of us? Good. I'm better company that way."],
    taste: {
      love: ["...This is very good. I'm going to finish it, and then I'm going to ask for the method. In writing."],
      like: ["Good. I'd be pleased to see this in a field kitchen."],
      neutral: ["Adequate. That's a compliment. Ask anyone I've trained."],
      dislike: ["I've eaten worse on campaign. Not much worse. I'll finish it. Waste is a discipline problem."],
    },
    private: [
      [['calloway', "I keep expecting you to pull out a map."],
        ['narrator', 'She makes a quick survey of the table, then settles back in her chair.'],
        ['calloway', "Most evenings when someone invites me to supper, there's a briefing before I've even sat down."],
        ['calloway', "Lyle eats with the other lodgers. They talk about rank all night. If I'm there, they want to know mine."]],
      [['calloway', "My daughter writes every week. Four pages. Did I tell you? Four pages of nothing."],
        ['calloway', "I read them standing at the window. I don't know why. As if I'll see her coming up the road if I'm quick enough."],
        ['narrator', 'She turns her cup a quarter-turn on the table, then back.'],
        ['calloway', "She'd like it here. She'd hate the hens. ...She'd like you. That isn't a small thing. She likes nobody I know."]],
      [['calloway', "I've been posted a lot of places. I've never once unpacked properly. Everything in the trunk, ready."],
        ['calloway', "Last week I took my good boots out and put them under the bed. Like a person who lives somewhere."],
        ['narrator', 'She says it as if reporting a breach of security.'],
        ['calloway', "I don't know what to do about that. I'm going to do nothing, and see what happens. That isn't my training at all."],
        ['calloway', "Pass the bread. And don't smile like that. It's very bad for discipline."]],
    ],
    stood: [
      "I came at six. You never showed. If your plans change, send word next time.",
      "You missed supper. I've written it up. Nobody will read it. I'll know.",
    ],
  },

  // Walking out (data/outings.js COMPANY_LINES; she had none). She walks out only from Chapter 2.
  company: {
    yes: ["Lead. I'll watch your flank.", "A patrol. Good. I'll bring water. You won't."],
    no: "Not today. I've a ring to run and a roster that won't fix itself.",
    done: "Good patrol. Thank you for the company.",
    home: "Back to the Academy. I've got tomorrow's drills to prepare.",
    town: "Walls. Good. I like a town that can see who's coming.",
    forest: "Keep to the edge of the path. Not the middle. The middle's where things wait.",
    deepwood: "Old wood. Bad sightlines. I'd have an outpost here inside a week.",
    camp: "Somebody kept a proper fire here. Dug in. Banked. I'd have promoted them.",
    ruin: "Left in a hurry. Door open. You can always tell.",
    ford: "Watch your footing. We'll cross together, where we can see the bottom.",
    hollow: "Something held a line here once. You can feel it. Like a parade ground after the parade.",
    hollowBram: "Ten years. One man. I've had whole squads break in a week. ...Rest, soldier.",
    knoll: "Good ground. I'd put a watch here. You can see every road in.",
    fight: ["Clean. Again, faster.", "You dropped your shoulder. You also won. I'll allow it, this once."],
  },

  romance: {
    more: [
      ['calloway', "I'd like that, too. ...Give me a minute, {name}. Stand easy."],
      ['calloway', "If Lyle asks why I'm smiling, I'm not. If he asks twice, he's running laps."],
    ],
    kin: [
      ['calloway', "Family. I don't use that word lightly. I'm glad you did."],
      ['calloway', "The terms stand. Especially three. Guard up, {name}. Always."],
    ],
      later: [['calloway', "Fair enough. Take your time. Come and find me when you're sure."]],
    change: {
      more: "I was hoping you'd come back and say that. Yes, {name}. I'd like that too.",
      kin: "Family, then. The terms still stand. Especially the one about your guard.",
    },
    places: [
      { map: 'town', near: 'ring_watch', lines: [
        ['narrator', 'The trial ring is empty. All around you the sand has been raked smooth.'],
        ['calloway', "Every bout, I watch from that rail. I don't miss a thing."],
        ['calloway', "Usually when I step into the ring I'm watching the other person's feet. I hardly notice the place itself."],
        ['calloway', "Walk round it with me. Slowly. I'm off duty."],
      ] },
      { map: 'town', near: 'academy_yard', lines: [
        ['narrator', 'The Academy yard at dusk, the practice blades racked, the chalk lines half rubbed out by the day.'],
        ['calloway', "This yard was weeds when I came. Lyle swept it. Badly. Then again, better. That's the whole Academy, really."],
        ['calloway', "I'd like Brisa to train somewhere like this one day. Somewhere she can hear the hens over the drill sergeant."],
        ['calloway', "...I expect she'd have something to say about the hens."],
      ] },
    ],
    supper: [
      [['narrator', 'The Commander breaks a loaf of bread in two and hands you half.'],
        ['calloway', "From Nell's. I can drill a company before breakfast. I can't bake to save my life."],
        ['calloway', "I'm used to eating on my feet at the inn. Maddy's given up trying to get me to sit down."],
        ['narrator', 'She leans back in her chair and stretches her legs under the table.'],
        ['calloway', "I think I'll tell her I'm coming round to the idea."]],
      [['calloway', "I brought a bottle this time. Bought it from the grocer. I have the receipt if you'd care to inspect it."],
        ['narrator', 'She holds out the receipt, quite straight-faced.'],
        ['player', 'Everything appears to be in order, Commander.'],
        ['calloway', "Good. Now help me with a letter. My daughter keeps asking whether I've made friends here."],
        ['calloway', "I usually tell her one or two. I think it's time she heard about you, by name."]],
    ],
    festival: {
      yes: "{fest}. With you. ...Yes. I'll put it on the roster so I can't back out.",
      no: "Not this {fest}. Somebody has to watch the town while it enjoys itself. The next one. That's a commitment, not a hope.",
      day: [
        ['narrator', 'The Commander wears her red cloak for {fest}. She stands apart from the others and watches the crowd out of habit.'],
        ['calloway', "I'm not on duty. I keep forgetting. My eyes don't know."],
        ['narrator', 'Halfway through, she stops watching the crowd and watches only you, and does not seem to notice that she has.'],
        ['calloway', "...There. That's what off duty is. I see why people like it."],
      ],
    },
    keepsake: {
      name: "Ysra's Practice Sword", spot: 'wall',
      lines: [
        ['calloway', "For your wall. It's ash. My first. I learnt on it before I had a rank, and I've carried it through every posting."],
        ['calloway', "It's been in a trunk twenty years. A thing that taught you should be somewhere it can be seen."],
        ['calloway', "Hang it at the height of a guard. Not for show. So you remember to keep yours up."],
      ],
      look: [
        'A practice sword of ash, notched at the guard, hung at exactly the height of a raised blade.',
        'Ysra learnt on it before she had a rank. She checks it is level every time she passes. It always is.',
      ],
    },
    vowed: [
      ['calloway', "Acknowledged. ...No. That's not right. That's the word for orders."],
      ['calloway', "Yes. That's the word. Yes."],
      ['calloway', "When I move in, I'll need a wall for my swords. Most of what I own is swords."],
    ],
    kinVowed: [
      ['calloway', "Done. I'll put your name in ink beside Brisa's."],
      ['calloway', "Brisa will want to meet you. She'll test your guard. Keep it up."],
    ],
    wait: "Not yet. Understood. I'll hold the line. I'm good at it.",
    home: {
      breakfast: [
        "I've oiled two blades and the door hinge already. It squeaked. It doesn't now.",
        "Eat. Then go. I'm at the yard till six. If you need me I'll know before you get there.",
        "When Brisa's next letter comes, I'd like to read it with you. You can help me work out what to say about the porridge.",
      ],
      evening: [
        "Home. Boots off. That isn't an order. ...It's slightly an order.",
        "Lyle asked me today if I was happy. I said “adequate”. He wrote it down. I've never seen him so pleased.",
        "Sit with me. Don't talk. Ten minutes of nobody needing an order. Then you can talk.",
      ],
    },
  },
};

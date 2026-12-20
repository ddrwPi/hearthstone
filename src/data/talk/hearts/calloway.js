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
        ['calloway', "Take it. Guard up. I'm not going to go easy, and I'm not going to say so twice."],
        ['narrator', 'She does not go easy. You are on the sand before you have finished finding your feet.'],
        ['calloway', 'Up.'],
        ['narrator', 'You get up. You go down. You get up.'],
        { choice: [
          { label: 'Again.', then: [
            ['calloway', "Good. That's the only right answer, and most people only give it once."],
            ['narrator', 'The fourth time, you touch her sleeve. Only the sleeve. She looks at it for a long moment.'],
          ] },
          { label: 'Was that necessary?', then: [
            ['calloway', "Yes. Nothing out there goes easy. If I go easy, I'm teaching you a lie."],
            ['narrator', 'The fourth time, more out of temper than skill, you touch her sleeve. She looks at it for a long moment.'],
          ] },
        ] },
        ['calloway', "Sleeve. That's further than Lyle has got in a month. Don't tell him. He'll want a certificate."],
        ['calloway', "I sparred like this with my daughter, before the Spire had her. She hated me every evening for a year. She's still standing. I'll take the hate."],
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
        ['calloway', "One. I don't talk at noon on Ember-day. That isn't about you. Two. If the Council posts me, I go, and you hear it from me, never off a board. Three. You keep your guard up. That isn't about this either. It's about everything."],
        { choice: [
          { label: 'Is there a four?', then: [
            ['calloway', "Four. I don't do flowers. I was given flowers once. It was a wreath, with a medal on it. That's the joke. It isn't a very good one."],
          ] },
          { label: 'Those are terms for a deployment.', then: [
            ['calloway', "They're the only terms I know how to write. I've drawn up a great many deployments. I've never drawn up one of these."],
          ] },
        ] },
        ['calloway', "I don't know what we are to each other yet. Whatever you decide, those terms stand."],
        ['narrator', 'She waits, at ease, the way she waits for a bout to begin. Her hands, behind her back, are not quite still.'],
        ['calloway', 'Well, {name}? Report.'],
      ],
    },
    // 7: the letter from Brisa that is only a list. She does not run drills. You are let in.
    { id: 'calloway_heart7', hearts: 7, when: CH2,
      lines: [
        ['narrator', 'Ember-day, and the Academy yard is empty at seven. No drills. Lyle sits on the gate looking lost: the Commander told him to take the day, and she has never once told him to take the day.'],
        ['narrator', 'By noon the Academy door is unbarred. Inside, Calloway sits at the long table with a single sheet in front of her. You remember the rule about noon.'],
        ['calloway', "Come in. ...I said come in. You're let in. Today you're let in."],
        ['calloway', "Brisa's letter. Read it. Go on. It won't take long. That's the trouble."],
        ['narrator', 'It is a list. Rose. Drills. Breakfast. Lessons. Drills. Supper. Bed. Then her name. Nothing else on the page.'],
        ['calloway', "Four pages, every week, since she went. The porridge. A girl who snores. A tutor with a moustache she gave a name. Four pages of nothing, and I read the gaps three times."],
        ['calloway', "This time there's nothing to read between the lines. Just a list of what she did all day. I'd like to know how she felt about it."],
        ['calloway', "I know what it can mean when they stop telling you about the porridge. I've seen it in grown officers. I have never once let myself think it about her."],
        { choice: [
          { label: 'Write back. Tonight.', then: [
            ['calloway', "And say what? “Tell me about the porridge”? ...Yes. That. Exactly that."],
          ] },
          { label: 'Sit with her, and say nothing.', then: [
            ['narrator', 'You sit. After a while she lays her hand flat on the letter, the way you would hold down something that might blow away.'],
            ['calloway', "I've been talking to that page since six. It doesn't answer. You don't either, but you're warmer."],
          ] },
        ] },
        ['narrator', 'She takes a fresh sheet and writes, numbering as she goes. Halfway down she turns it so you can see.'],
        ['calloway', "One. Eat the porridge. Two. Tell me about the porridge. Three. Tell me about the girl who snores. Four. ...What's four?"],
        ['player', 'Four. Your mother cancelled drills today.'],
        ['calloway', "...She'll know what that means. Good. She should know. Seal it before I take it out."],
      ],
    },
    // 10: the Hearthbond. "Rank is what the crystal says. This is what I do when it isn't looking."
    { id: 'calloway_heart10', hearts: 10, vow: 'love', when: { ...CH2, 'npc.turn': 'more', 'you.partner': '!' },
      lines: [
        ['narrator', 'The trial ring after hours. The gong, the stakes, the raked sand. Calloway has her red cloak off and folded on the rail, which you have never once seen.'],
        ['calloway', "Lyle isn't here. I've sent him to count the arrows in the armoury. There are no arrows in the armoury. He'll be hours."],
        ['calloway', "No terms tonight. I tried to write some. I got as far as “one” and sat looking at it for an hour."],
        ['calloway', "The crystal put an A by my name a long time ago. I've let it do my talking since. Commander. Council officer. A-rank. It saves a great deal of conversation."],
        ['calloway', "It never said anything about this. About standing in a ring at night, wanting somebody to stay."],
        { choice: [
          { label: 'Take her hand.', then: [
            ['narrator', 'She looks down at it the way she looked at her sleeve the first time you touched it: a thing that should not have been possible, and was.'],
          ] },
          { label: 'Wait.', then: [
            ['narrator', 'You wait. She taught you to. She notices, and very nearly smiles.'],
          ] },
        ] },
        ['calloway', "Every way I tried to say it came out as an order. So I'll say it the once, and you'll know it isn't one."],
        ['narrator', 'She steps forward across the sand, out of her own guard, and stands there, open.'],
        ['calloway', "Rank is what the crystal says. This is what I do when it isn't looking."],
      ],
    },
    { id: 'calloway_heart10_kin', hearts: 10, vow: 'kin', when: CH2,
      lines: [
        ['narrator', 'The trial ring after hours. Calloway is at the roll board with a stick of chalk, and Lyle is hovering.'],
        ['percy', "Commander? Should I—"],
        ['calloway', 'Armoury, Lyle.'],
        ['narrator', 'He goes. She waits until the gate has shut behind him.'],
        ['calloway', "I keep a list. I've never told anyone. Names I'd cross the realm for without waiting for orders."],
        ['calloway', "Brisa's at the top. It's been a list of one for fourteen years. I wrote a second name on it last night, so it's official. I don't un-write things."],
        { choice: [
          { label: 'Whose name?', then: [
            ['calloway', "Don't be slow. You're not slow. You're stalling. ...It's yours."],
          ] },
          { label: 'Say nothing, and wait.', then: [
            ['narrator', 'She holds out the chalk. Under her own name on the board there is a space, about the length of yours.'],
          ] },
        ] },
        ['calloway', "Rank is what the crystal says. Family's who you'd break ranks for."],
        ['calloway', "Those are my terms, {name}. They're short. Will you have them?"],
      ],
    },
  ],

  // Supper at your house as a guest (systems/supper.js). Not gated, so no reveal words (not even her own name).
  supper: {
    accept: [
      "Supper. Six. I'll be on time. I'm always on time. Don't take it personally.",
      "Yes. I eat standing up at the inn. I'd like to try a chair.",
    ],
    busy: [
      "Not tonight. Night drills. Lyle thinks it's a punishment. It is, slightly.",
      "Can't. Reports to the Council. They don't write themselves, and I'd not trust them if they did.",
    ],
    arrive: ["Six. On the dot. I waited at your gate four minutes so as not to be early."],
    seated: ["I always sit with my back to the wall. Old habit. Your house is fine."],
    alone: ["Just the two of us? Good. I'm better company that way."],
    taste: {
      love: ["...This is very good. I'm going to finish it, and then I'm going to ask for the method. In writing."],
      like: ["Plain and hot. That's how a field kitchen ought to serve it. They rarely do."],
      neutral: ["Adequate. That's a compliment. Ask anyone I've trained."],
      dislike: ["I've eaten worse on campaign. Not much worse. I'll finish it. Waste is a discipline problem."],
    },
    private: [
      [['calloway', "One guest. You've invited one guest. ...I'm assessing whether this is a briefing."],
        ['narrator', 'She checks the room, the door and the window, and then, satisfied, the bread.'],
        ['calloway', "It isn't a briefing. Good. I don't get many evenings that aren't."],
        ['calloway', "Lyle eats with the other lodgers. They talk about rank all night. I take mine upstairs. It's quieter, and nobody asks me mine."]],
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
      "I came at six. Your gate was shut. I stood there four minutes, then ten. I don't stand anywhere ten minutes.",
      "You missed supper. I've written it up. Nobody will read it. I'll know.",
    ],
  },

  // Walking out (data/outings.js COMPANY_LINES; she had none). She walks out only from Chapter 2.
  company: {
    yes: ["Lead. I'll watch your flank.", "A patrol. Good. I'll bring water. You won't."],
    no: "Not today. I've a ring to run and a roster that won't fix itself.",
    done: "Good patrol. You kept your guard up twice. Better than last time.",
    home: "Back to the yard. Drills don't wait, and neither does Lyle, unfortunately.",
    town: "Walls. Good. I like a town that can see who's coming.",
    forest: "Keep to the edge of the path. Not the middle. The middle's where things wait.",
    deepwood: "Old wood. Bad sightlines. I'd have an outpost here inside a week.",
    camp: "Somebody kept a proper fire here. Dug in. Banked. I'd have promoted them.",
    ruin: "Left in a hurry. Door open. You can always tell.",
    ford: "Cross where the water's loud. It's shallowest there. Most people do it backwards.",
    hollow: "Something held a line here once. You can feel it. Like a parade ground after the parade.",
    hollowBram: "Ten years. One man. I've had whole squads break in a week. ...Rest, soldier.",
    knoll: "Good ground. I'd put a watch here. You can see every road in.",
    fight: ["Clean. Again, faster.", "You dropped your shoulder. You also won. I'll allow it, this once."],
  },

  romance: {
    more: [
      ['calloway', "Understood. ...Understood. I'll need a minute. Not a long one. Stand easy."],
      ['calloway', "If Lyle asks why I'm smiling, I'm not. If he asks twice, he's running laps."],
    ],
    kin: [
      ['calloway', "Family. Understood. That's a word I can carry."],
      ['calloway', "The terms stand. Especially three. Guard up, {name}. Always."],
    ],
    later: [['calloway', "You don't know yet? Fair enough. Report back when you do. I'm patient. Ask the smith."]],
    change: {
      more: "You've revised your report. ...So had I. I was waiting to see who'd file first.",
      kin: "Family, then. Noted. Nothing in the terms changes. Nothing in me does either.",
    },
    places: [
      { map: 'town', near: 'ring_watch', lines: [
        ['narrator', 'The trial ring after hours. The lamps are out but one, the sand is raked smooth, and for once nobody is watching.'],
        ['calloway', "Every bout, I watch from that rail. I don't miss a thing."],
        ['calloway', "I've never once stood in here at night with nobody to watch. It's smaller than it looks from the rail. Most things are."],
        ['calloway', "Walk the edge with me. Slowly. I'm not inspecting it. I'm told that's allowed."],
      ] },
      { map: 'town', near: 'academy_yard', lines: [
        ['narrator', 'The Academy yard at dusk, the practice blades racked, the chalk lines half rubbed out by the day.'],
        ['calloway', "This yard was weeds when I came. Lyle swept it. Badly. Then again, better. That's the whole Academy, really."],
        ['calloway', "When Brisa's older I'd like her to see a yard like this. Not the Spire. A yard in a town that keeps its own hens."],
        ['calloway', "...Strike “hens” from the record."],
      ] },
    ],
    supper: [
      [['narrator', 'The Commander arrives exactly at six. You know it is exactly six because she says so at the door, before hello.'],
        ['calloway', "Six on the dot. I brought bread from the bakery. Let's be clear about who baked it."],
        ['calloway', "I don't know how this goes. I eat standing up at the inn. The cook has given up on me."],
        ['narrator', 'She sits. She sits very straight. After a while, and a second helping, she sits less straight.'],
        ['calloway', "This is good. ...I'm out of practice at saying things are good. I mostly say “adequate”. This isn't adequate."]],
      [['calloway', "Second time. I didn't bring bread. I brought a bottle. I can account for it. I bought it off the grocer, and I have the receipt."],
        ['narrator', 'She shows you the receipt. She is, you realise, joking.'],
        ['calloway', "That was a joke. I'm told I should signal them. Consider it signalled."],
        ['calloway', "Brisa asks in every letter if I've made friends. I write “one or two”. I've never said what the second one is."],
        ['calloway', "...Pass the salt. And don't look at me like that, or it's laps."]],
    ],
    festival: {
      yes: "{fest}. With you. ...Yes. I'll put it on the roster so I can't back out.",
      no: "Not this {fest}. Somebody has to watch the town while it enjoys itself. The next one. That's a commitment, not a hope.",
      day: [
        ['narrator', 'The Commander keeps the {fest} with you in her red cloak, a little apart from everyone, watching the crowd out of habit.'],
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
      ['calloway', "I'll move my things in on Hearth-day. I don't own much. Most of it is swords. I'll need a wall."],
    ],
    kinVowed: [
      ['calloway', "Done. You're on the list. In chalk and in ink, and I don't un-write things."],
      ['calloway', "Brisa will want to meet you. She'll test your guard. Keep it up."],
    ],
    wait: "Not yet. Understood. I'll hold the line. I'm good at it.",
    home: {
      breakfast: [
        "Up. It's six. I've been up since five. I've oiled two blades and your door hinge. It squeaked. It doesn't now.",
        "Eat. Then go. I'm at the yard till six. If you need me I'll know before you get there.",
        "Ember-day. I won't be home at noon. You know why. Leave the door unbarred tonight. ...I'll want to tell you about the porridge.",
      ],
      evening: [
        "Home. Boots off. That isn't an order. ...It's slightly an order.",
        "Lyle asked me today if I was happy. I said “adequate”. He wrote it down. I've never seen him so pleased.",
        "Sit with me. Don't talk. Ten minutes of nobody needing an order. Then you can talk.",
      ],
    },
  },
};

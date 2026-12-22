// Commander Ysra Calloway, 44, A-rank, Combat Academy: came on the capital wagon with the High Assessor and opened
// the Academy; the trial ring is hers now and she watches every bout. Bondable from step 4g (heart events, supper,
// courting in hearts/calloway.js); her older lines open with the story and with how often you stop to talk. Her daughter Brisa, fourteen, is training at the Spire;
// Calloway reads her letters on Ember-day and runs drills the same day. She asked Garrick to teach and he said no.
// Voice: terse, honourable, respects strength that's earned (story/townsfolk.md). She speaks as v_calloway.
// Every line is gated to Chapter 2 or later (she names people the lint keeps back until then).
// Format and rules: TALK_SYSTEM.md §6 and §13. Ids are permanent once shipped; change the words, never the id.
const CH2 = { 'story.chapter': '>=2' };
const ACADEMY = ['active', 'done']; // quest.q2_lessons: the Academy has opened

export default {
  id: 'calloway',
  gossipDelay: 2, // days before news reaches them (TALK_SYSTEM.md §9)
  temper: { bright: 1, fine: 6, low: 1, busy: 3 }, // the morning mood's leanings (systems/life.js, TALK_SYSTEM.md §9)

  beats: [
    { id: 'calloway_registered', gate: { ...CH2, 'quest.q2_lessons': 'done' },
      say: "You're registered, so you can join us for drills on Ember-day. Bring your own water.",
      more: [
        ["Who else comes to drills?", "Lyle comes to drills too. Watch his feet if you want to know what to avoid."],
        ["What do you look for in the ring?", "I watch every bout in that ring. When the time comes to pick a squad, I need to know who I can count on."],
      ],
      bark: "Bring your own water." },
    { id: 'calloway_vane', gate: { ...CH2, 'quest.q2_lessons': 'done', 'npc.talks': '>=2' },
      say: "I asked Garrick Vane to teach at the Academy. He turned me down, as I expected.",
      more: [
        ["Why did you expect Garrick to refuse?", "I've read the file on Kestrel Ford. Even with half the story missing, I can see why Vane wouldn't trust anyone in a red cloak."],
        ["Will you ask him again?", "The post's his if he wants it. I'll give him a few months, then ask again."],
      ],
      bark: "I still need a second instructor." },
    { id: 'calloway_brisa', gate: { ...CH2, 'quest.q2_lessons': ACADEMY, 'npc.talks': '>=3' },
      say: "My daughter Brisa's fourteen and training at the Spire. She writes me a long letter every week and tells me next to nothing.",
      more: [
        ["What does Brisa write about?", "“Training is going well. The food is adequate.” Four pages of that. I read each letter twice, then a third time to see what she's left out."],
        ["What do you wish she'd tell you?", "I wish she'd tell me if she's happy there. Keep that to yourself."],
      ],
      bark: "Four pages from Brisa this week." },
    { id: 'calloway_fed', gate: { ...CH2, 'quest.q2_cold': 'done' },
      say: "Lisle has the authority to feed that rift. I've held the rope myself while one was fed. It kept the rift from spreading.",
      more: [
        ["Do you agree with Lisle's order?", "I've seen what they feed a rift. I'd give a great deal for another way to stop one."],
        ["What if I can close this rift?", "You closed the one in the Whisperwood. If you can do the same here, I'll keep the Council off your back as long as I can."],
      ],
      bark: "A fed rift holds." },
    { id: 'calloway_birthday', opens: { yearly: 'Autumn 14' }, closes: { days: 1 }, when: CH2,
      say: "It's my birthday. Lyle found out somehow. He sang. Lyle cannot sing.",
      more: [
        ["Any birthday post?", "I'm waiting for a card from my daughter Brisa. She sends one every year. I've kept them all, in order."],
        ["What would you like for your birthday?", "If you're set on giving me something, I could use some iron ore."],
      ],
      missed: "Lyle sang for my birthday the other day. I'm told he meant well. I've recovered.",
      bark: "Don't sing." },
  ],

  react: [
    { id: 'calloway_react_trial', when: { ...CH2, 'npc.knows.trial': ['saw', 'heard'] }, cooldown: 7,
      say: "A word about the ring. Keep your shoulder up when you dodge or they'll see it coming." },
    { id: 'calloway_react_gate', when: { ...CH2, 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 10,
      say: "Take someone you trust when you go through a gate. If you get hurt out there, you'll need a way back." },
    { id: 'calloway_react_faint', when: { ...CH2, 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 10,
      say: "Heard they had to carry you home. Next time, pull back while you can still walk." },
    { id: 'calloway_react_bram', when: { ...CH2, 'npc.knows.bram': ['saw', 'heard'] }, once: true,
      say: "The Warden was a local man, they tell me. Ten years holding a line alone. I'd have liked to shake his hand." },
  ],

  situational: [
    { id: 'calloway_ember', when: { ...CH2, 'quest.q2_lessons': ACADEMY, 'time.weekday': 'Ember', 'time.hour': '<12' },
      say: "Ember-day. Drills at seven, letters at noon. Don't talk to me at noon." },
    { id: 'calloway_ember_letter', when: { ...CH2, 'time.weekday': 'Ember', 'time.hour': '>=12' },
      say: "Not now. I'm reading a letter." },
    { id: 'calloway_ember_evening', when: { ...CH2, 'quest.q2_lessons': ACADEMY, 'time.weekday': 'Ember', 'time.hour': '>=18' },
      say: "Drills went well and I've read my letter. That's all you're getting out of me today." },
    { id: 'calloway_gale', when: { ...CH2, 'quest.q2_lessons': ACADEMY, 'time.weekday': 'Gale' },
      say: "Brisa's letter comes on Gale-day. I wait until Ember-day to open it. Takes me that long to work up the nerve." },
    { id: 'calloway_hearth', when: { ...CH2, 'time.weekday': 'Hearth' },
      say: "Hearth-day. Rest day. I rest by oiling every blade in the rack. It's restful for the blades." },
    { id: 'calloway_ring', when: { ...CH2, 'quest.q2_lessons': ACADEMY, 'place.spot': 'ring_watch' },
      say: "I watch every bout here. If I need a squad in a hurry, I want to know who'll hold their ground." },
    { id: 'calloway_cold', when: { ...CH2, 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "Cold drills. Good. Rifts don't wait for the weather." },
    { id: 'calloway_rain', when: { ...CH2, 'time.weather': 'rain' },
      say: "Drills go ahead in the rain. Lyle asked if we'd cancel. He's running laps now." },
    { id: 'calloway_rusty', when: { ...CH2, 'you.weapon': 'rusty_sword' },
      say: "If that much rust has come through, the edge won't hold. Take it to Vane." },
    { id: 'calloway_hurt', when: { ...CH2, 'you.hpPct': '<0.35' },
      say: "You're hurt. Go and see a healer. That's an order." },
  ],

  greet: [
    { id: 'calloway_greet_first', when: { ...CH2, 'npc.met': '!' }, say: "Good to see you again. Calloway, from the Academy." },
    { id: 'calloway_greet_late', when: { ...CH2, 'time.hour': '>=20' }, say: "I'm off duty, but I'm listening." },
    { id: 'calloway_greet_again', when: { ...CH2, 'npc.saidToday': true }, cooldown: 2, say: "Again. Make it quick." },
    // Today's mood (TALK_SYSTEM.md §9). Weight 0.5 lets the first, late and "again" greetings win when they apply.
    { id: 'calloway_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Good. You're here. Drills went clean today. I'm in a generous mood. Don't test it." },
    { id: 'calloway_greet_bright_2', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Stand easy. We can leave the salutes for drills." },
    { id: 'calloway_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Talk. I'll listen. I may not answer." },
    { id: 'calloway_greet_low_2', mood: 'low', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "I'm poor company today. Stay anyway." },
    { id: 'calloway_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Walk with me. I've a ring to check and a roster to fix." },
    { id: 'calloway_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Go on. I'm marking out the ring. I can chalk and listen." },
  ],

  smalltalk: [
    { id: 'calloway_chat_earned', when: CH2, say: "I've seen recruits with splendid ranks freeze in their first fight. I'll take the one who trained every morning." },
    { id: 'calloway_chat_lyle', when: CH2, say: "Lyle's got heart. Now he needs to work on his footwork." },
    { id: 'calloway_chat_gong', when: CH2, say: "For ten years, a handful of volunteers ran this ring with nothing but a gong. It's a good gong. I've kept it." },
    { id: 'calloway_chat_wine', when: { ...CH2, 'quest.q2_price': ['active', 'done'] }, say: "The Guildmaster sent the Academy a case of wine. I sent it straight back. I can't afford to owe that man a favour." },
    // After she's told you about Brisa (calloway_brisa opens at three talks).
    { id: 'calloway_low_1', mood: 'low', when: { ...CH2, 'quest.q2_lessons': ACADEMY, 'npc.talks': '>=4' }, say: "Brisa's letter came. Three pages. It's usually four.",
      more: [
        ["Are you worried about Brisa?", "For all I know, Brisa just ran out of ink. I've spent the whole day trying to believe that."],
      ] },
    // Courting, partner, kin, living with you (step 4g)
    { id: 'calloway_court_1', when: { ...CH2, 'npc.courting': true }, say: "I told Lyle to knock before coming in after six. He's taken to knocking on the gatepost even when the yard's empty." },
    { id: 'calloway_court_2', when: { ...CH2, 'npc.courting': true }, say: "I caught myself looking for you at the stakes today. Twice. I'm going to have to put myself on laps." },
    { id: 'calloway_partner_1', when: { ...CH2, 'npc.vow': 'love' }, say: "Maddy says I go soft when you're around. I ought to put her on laps for that, but she's right." },
    { id: 'calloway_partner_2', when: { ...CH2, 'npc.vow': 'love' }, say: "Brisa wrote to ask if you were strong. I told her you earned every bit of it." },
    { id: 'calloway_kin_1', when: { ...CH2, 'npc.vow': 'kin' }, say: "Your name's still there beside Brisa's on my list. I'd cross the realm for either of you." },
    { id: 'calloway_lives_1', when: { ...CH2, 'npc.livesWithYou': true }, say: "I keep calling it your house. Remind me it's ours next time I do that." },
  ],

  topicNames: { brisa: 'Brisa' },

  about: {
    percy: [{ id: 'calloway_about_percy', when: CH2, say: "Lyle. Brave, when he forgets to be frightened. He forgets a little more every week." }],
    garrick: [{ id: 'calloway_about_garrick', when: CH2, say: "Vane. The best sword arm in the west, and he won't pick one up. I understand it. I don't accept it." }],
    sable: [{ id: 'calloway_about_sable', when: CH2, say: "Sable and I nod. We went through the Spire in the same years. We learned things we'd both like to unlearn." }],
    lisle: [{ id: 'calloway_about_lisle', when: CH2, say: "Lisle wants a head count before a fight. I want one after. Between us we usually get everyone home." }],
    gaunt: [{ id: 'calloway_about_gaunt', when: { ...CH2, 'quest.q2_price': ['active', 'done'] }, say: "I wouldn't take a gift from Gaunt. He'll remember what you owe him long after you've forgotten." }],
    thessaly: [{ id: 'calloway_about_thessaly', when: { 'flag.ch2_done': true }, say: "The old woman called my guard “adequate for killing things”. I asked what else a guard was for. She shut the door." }],
    maddy: [{ id: 'calloway_about_maddy', when: CH2, say: "The cook puts a bowl in my hand every morning and walks off before I can refuse. I've been outflanked for weeks." }],
    brisa: [{ id: 'calloway_about_brisa', when: { ...CH2, 'npc.talks': '>=3' }, say: "Brisa's fourteen and she's already better than I was at her age. Sometimes I wish she weren't. The best ones get sent out first." }],
  },

  barks: [
    { id: 'calloway_bark_guard', when: CH2, say: "Guard up." },
    { id: 'calloway_bark_again', when: CH2, say: "Again." },
    { id: 'calloway_bark_ember', when: { ...CH2, 'quest.q2_lessons': ACADEMY, 'time.weekday': 'Ember' }, say: "Drills. Seven sharp." },
  ],
};

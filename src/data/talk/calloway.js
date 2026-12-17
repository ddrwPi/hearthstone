// Commander Ysra Calloway, 44, A-rank, Combat Academy: came on the Gale-day coach with the High Assessor and opened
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
      say: "Ember-day drills are open to you. Registered means registered. Bring your own water.",
      more: ["Lyle will be there. Don't copy his feet.",
        "I watch every bout in that ring. Not to judge. To know who I'll need, when it comes."],
      bark: "Bring your own water." },
    { id: 'calloway_vane', gate: { ...CH2, 'quest.q2_lessons': 'done', 'npc.talks': '>=2' },
      say: "The smith said no. I'd have thought less of him if he'd said yes the first time.",
      more: ["Kestrel Ford. I've read the file. Files leave a great deal out. He's right not to trust a red cloak.",
        "I'll ask again in the autumn. And the winter. I'm patient. He's stubborn. Patient wins."],
      bark: "He'll say no. I'll ask." },
    { id: 'calloway_brisa', gate: { ...CH2, 'quest.q2_lessons': ACADEMY, 'npc.talks': '>=3' },
      say: "My daughter's at the Spire. Fourteen. She writes every week. Long letters. Nothing in them.",
      more: ["“Training is going well. The food is adequate.” Four pages of that. I read them twice. I read the gaps three times.",
        "Don't mention it. I don't know why I did."],
      bark: "Four pages. Nothing in them." },
    { id: 'calloway_fed', gate: { ...CH2, 'quest.q2_cold': 'done' },
      say: "The High Assessor is within her rights. A fed rift holds. I've seen it done. I've held the rope for it.",
      more: ["I've also seen what they're fed. I'd like this one to go hungry, if there's another way. I don't know one. Neither does Lisle.",
        "If you find another way, I'll stand behind you. Not in front. I'm not a fool."],
      bark: "A fed rift holds." },
    { id: 'calloway_birthday', opens: { yearly: 'Autumn 14' }, closes: { days: 1 }, when: CH2,
      say: "It's my birthday. Lyle found out somehow. He sang. Lyle cannot sing.",
      more: ["Brisa sends a card every year. It always comes late, the coach being the coach. I keep them in order.",
        "No, you needn't buy me anything. ...Iron ore. If you must. It's useful."],
      missed: "It was my birthday while you were off. Lyle sang. I'm told it was meant kindly. I've recovered.",
      bark: "Don't sing." },
  ],

  react: [
    { id: 'calloway_react_trial', when: { ...CH2, 'npc.knows.trial': ['saw', 'heard'] }, cooldown: 7,
      say: "Saw your bout. Shoulder's still dropping. Less. Again." },
    { id: 'calloway_react_gate', when: { ...CH2, 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 10,
      say: "You went into a gate alone. Next time take someone. Even Lyle. Lyle is someone. Technically." },
    { id: 'calloway_react_faint', when: { ...CH2, 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 10,
      say: "Carried home. It happens. It happens less if you stop when you're tired, not after." },
    { id: 'calloway_react_bram', when: { ...CH2, 'npc.knows.bram': ['saw', 'heard'] }, once: true,
      say: "The Warden was a local man, they tell me. Ten years holding a line alone. I know what that costs for one day. I'd have liked to shake his hand." },
  ],

  situational: [
    { id: 'calloway_ember', when: { ...CH2, 'quest.q2_lessons': ACADEMY, 'time.weekday': 'Ember', 'time.hour': '<12' },
      say: "Ember-day. Drills at seven, letters at noon. Don't talk to me at noon." },
    { id: 'calloway_ember_letter', when: { ...CH2, 'time.weekday': 'Ember', 'time.hour': '>=12' },
      say: "Not now. Letter." },
    { id: 'calloway_ember_evening', when: { ...CH2, 'quest.q2_lessons': ACADEMY, 'time.weekday': 'Ember', 'time.hour': '>=18' },
      say: "Drills done. Letter read. Both went well enough. Don't ask me for more than that today." },
    { id: 'calloway_gale', when: { ...CH2, 'quest.q2_lessons': ACADEMY, 'time.weekday': 'Gale' },
      say: "Gale-day. Brisa's letter comes on the coach. I don't open it till Ember-day. Two days to get ready for four pages of nothing." },
    { id: 'calloway_hearth', when: { ...CH2, 'time.weekday': 'Hearth' },
      say: "Hearth-day. Rest day. I rest by oiling every blade in the rack. It's restful for the blades." },
    { id: 'calloway_ring', when: { ...CH2, 'quest.q2_lessons': ACADEMY, 'place.spot': 'ring_watch' },
      say: "Every bout. Every one. You learn a town by who it sends into the ring." },
    { id: 'calloway_cold', when: { ...CH2, 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "Cold drills. Good. Rifts don't wait for the weather." },
    { id: 'calloway_rain', when: { ...CH2, 'time.weather': 'rain' },
      say: "Rain. Drills stand. Lyle asked if we'd cancel. Lyle is now running laps." },
    { id: 'calloway_rusty', when: { ...CH2, 'you.weapon': 'rusty_sword' },
      say: "That isn't a sword. That's a warning. Go and see the smith." },
    { id: 'calloway_hurt', when: { ...CH2, 'you.hpPct': '<0.35' },
      say: "You're hurt. Off the field. That's an order, not a kindness." },
  ],

  greet: [
    { id: 'calloway_greet_first', when: { ...CH2, 'npc.met': '!' }, say: "Calloway. We've met. You'll remember next time." },
    { id: 'calloway_greet_late', when: { ...CH2, 'time.hour': '>=20' }, say: "Off duty. Still listening." },
    { id: 'calloway_greet_again', when: { ...CH2, 'npc.saidToday': true }, cooldown: 2, say: "Again. Make it quick." },
    // Today's mood (TALK_SYSTEM.md §9). Weight 0.5 lets the first, late and "again" greetings win when they apply.
    { id: 'calloway_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Good. You're here. Drills went clean today. I'm in a generous mood. Don't test it." },
    { id: 'calloway_greet_bright_2', mood: 'bright', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Stand easy. That's not an order. Today it's a suggestion." },
    { id: 'calloway_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Talk. I'll listen. I may not answer." },
    { id: 'calloway_greet_low_2', mood: 'low', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Not a good day for conversation. Have one anyway." },
    { id: 'calloway_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Walk with me. I've a ring to check and a roster to fix." },
    { id: 'calloway_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, when: { ...CH2 }, say: "Go on. I'm marking out the ring. I can chalk and listen." },
  ],

  smalltalk: [
    { id: 'calloway_chat_earned', when: CH2, say: "Strength you earn stays. Strength you're handed, somebody can take back." },
    { id: 'calloway_chat_lyle', when: CH2, say: "Lyle has heart. Heart is a start. It isn't a finish." },
    { id: 'calloway_chat_gong', when: CH2, say: "This ring was run by volunteers and a gong for ten years. The gong's good. I've kept the gong." },
    { id: 'calloway_chat_wine', when: { ...CH2, 'quest.q2_price': ['active', 'done'] }, say: "The Guildmaster sent the Academy a case of wine. I've sent it back. I don't drink what I can't account for." },
    // After she's told you about Brisa (calloway_brisa opens at three talks).
    { id: 'calloway_low_1', mood: 'low', when: { ...CH2, 'quest.q2_lessons': ACADEMY, 'npc.talks': '>=4' }, say: "Brisa's letter came. Three pages. It's usually four.",
      more: ["Don't read anything into it. I've already read everything into it. There's nothing left to read."] },
    // Courting, partner, kin, living with you (step 4g)
    { id: 'calloway_court_1', when: { ...CH2, 'npc.courting': true }, say: "I've told Lyle to knock before he comes into the yard after six. He asked why. I said “drills”. He's been knocking on an empty yard all week." },
    { id: 'calloway_court_2', when: { ...CH2, 'npc.courting': true }, say: "I caught myself looking for you at the stakes today. Twice. I'm going to have to put myself on laps." },
    { id: 'calloway_partner_1', when: { ...CH2, 'npc.vow': 'love' }, say: "The town has opinions about us. I've heard four. Three are wrong. The fourth was the cook's, and she's right." },
    { id: 'calloway_partner_2', when: { ...CH2, 'npc.vow': 'love' }, say: "Brisa wrote back. She asked if you were strong. I wrote “earned”. She'll know what I mean." },
    { id: 'calloway_kin_1', when: { ...CH2, 'npc.vow': 'kin' }, say: "You're on the list. I check it every night. It's a short list. It takes no time at all, and I take a long time over it." },
    { id: 'calloway_lives_1', when: { ...CH2, 'npc.livesWithYou': true }, say: "Your house. Our house. I keep saying “your”. Correct me. I'll want correcting." },
  ],

  topicNames: { brisa: 'Brisa' },

  about: {
    percy: [{ id: 'calloway_about_percy', when: CH2, say: "Lyle. Brave, when he forgets to be frightened. He forgets a little more every week." }],
    garrick: [{ id: 'calloway_about_garrick', when: CH2, say: "Vane. The best sword arm in the west, and he won't pick one up. I understand it. I don't accept it." }],
    sable: [{ id: 'calloway_about_sable', when: CH2, say: "Sable and I nod. We went through the Spire in the same years, different floors, and learned the same things. Some of them we'd both like to unlearn." }],
    lisle: [{ id: 'calloway_about_lisle', when: CH2, say: "Lisle counts. I fight. Between us we're very nearly a Council." }],
    gaunt: [{ id: 'calloway_about_gaunt', when: { ...CH2, 'quest.q2_price': ['active', 'done'] }, say: "I don't like men who smile while they count." }],
    thessaly: [{ id: 'calloway_about_thessaly', when: { 'flag.ch2_done': true }, say: "The old woman told me my guard was “adequate for killing things”. I asked what else a guard was for. She shut the door." }],
    maddy: [{ id: 'calloway_about_maddy', when: CH2, say: "The cook puts a bowl in my hand every morning and walks off before I can refuse it. I've been outflanked for weeks." }],
    brisa: [{ id: 'calloway_about_brisa', when: { ...CH2, 'npc.talks': '>=3' }, say: "Brisa. Fourteen. Better than I was. Some days I'd like her to be less good. Less useful. Useful gets you sent." }],
  },

  barks: [
    { id: 'calloway_bark_guard', when: CH2, say: "Guard up." },
    { id: 'calloway_bark_again', when: CH2, say: "Again." },
    { id: 'calloway_bark_ember', when: { ...CH2, 'quest.q2_lessons': ACADEMY, 'time.weekday': 'Ember' }, say: "Drills. Seven sharp." },
  ],
};

// Maddy Ashby, 42, cook at the inn; Wren and Corrie's mother, widowed (Joss) in the refugee winter. Practical, tired and
// funny; the best cook in town and won't be thanked. Her story is waiting for her son and not knowing what to say when he
// comes (story/townsfolk.md). Bondable from step 4g (her heart events, supper and courting are in hearts/maddy.js).
// Speaks as v_maddy. Steps 4e and 4g: every line is a placeholder for Drew.
// Her week (story/world.md): Sun-day Jory's cart, Moon-day a lamp in the kitchen window, Ember-day Garrick at the back
// door, Gale-day Wren at the wagon, Hearth-day supper with Wren, Star-day the assay crowd. Ungated lines are Chapter 1 safe.
const CH2 = { 'story.chapter': '>=2', 'flag.coach_arrived': true };
export default {
  id: 'maddy',
  gossipDelay: 1, // Wren, over supper
  temper: { bright: 1, fine: 5, low: 3, busy: 5 },

  beats: [
    { id: 'maddy_corrie', gate: { 'npc.talks': '>=4' },
      say: "My boy Corrie's in the capital. He sends money, but he never writes. I'd send it all back for one letter.",
      more: [
        ["Does Wren hear from Corrie?", "Not a word. She meets the wagon every Gale-day. I stay here. It's hard enough watching her come back disappointed."],
        ["Was Corrie always so quiet?", "Quiet? When he was little he'd sit on the flour sacks and tell me every last thing he'd done that day. I'd settle for a line of it now."],
      ],
      bark: "Any post from the capital?" },
    { id: 'maddy_rift', size: 3, opens: { flag: 'warden_defeated', days: 0 }, closes: { days: 3 },
      say: "When that rift shut, half the town came into the inn. I made soup for forty. Nobody ordered any, but they all ate.",
      more: [
        ["How did you make soup for forty?", "My big pot takes two of us to lift. When something shakes people up, I put it on. Gives them a reason to stay together a while."],
        ["Any of that soup left?", "They scraped the pot clean. If I'd known when you'd be back, I'd have saved you a bowl and a seat by the stove."],
      ],
      missed: "I made soup for forty when the rift shut. Half the town came in just to hear you were all right.",
      bark: "Soup for forty!" },
    { id: 'maddy_birthday', opens: { yearly: 'Winter 19' }, closes: { days: 1 }, feel: 'bright',
      say: "It's my birthday, and before you start, Wren's already baked me a cake at Nell's. It leans a little. I'm going to eat every crumb.",
      more: [
        ["Did Wren make the cake on her own?", "She did. Only one who dares bake for me. She offered to cut the high side off so it'd sit level. I told her that's my bit."],
        ["Any time off for your birthday?", "Agathe's given me the evening off. I keep trying to think of something I'd like to do besides cook."],
      ],
      missed: "Wren baked me a birthday cake. It leaned to the left and I ate every crumb.",
      bark: "Birthday. Don't fuss." },
    // Courting (step 4g): Wren notices. Sets the flag Wren's lines about it wait on (wren.js).
    { id: 'maddy_courting', gate: { 'npc.courting': true }, sets: 'maddy_courted',
      say: "Wren's figured out there's something between us. You probably heard her from the other end of town.",
      more: [
        ["What did Wren say about us?", "She asked me what your intentions were. I said “to eat”. She said that wasn't funny. It was a bit funny."],
        ["Did Wren let you off that easily?", "I had to tell her it's none of her business. She said everything is her business. She gets that from me."],
      ],
      bark: "Wren's noticed." },
  ],

  react: [
    { id: 'maddy_react_faint', when: { 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 7,
      say: "I heard they had to carry you home. Get a meal in you before you go out again, love." },
    { id: 'maddy_react_catch', when: { 'npc.knows.catch': ['saw', 'heard'] }, cooldown: 7,
      say: "Caught a fish, did you? If you ever bring one to my kitchen, gut it first. I'm not a saint." },
    { id: 'maddy_react_home', when: { 'npc.knows.home': ['saw', 'heard'] }, once: true,
      say: "I hear there's smoke coming out of Bram's old chimney again. If you're wondering what to cook on that fire, come and ask me." },
    { id: 'maddy_react_supper', when: { 'npc.knows.supper': 'heard' }, cooldown: 10,
      say: "I hear you cooked for company. What did you make? I'd have gone with turnip stew. Hard to get that wrong." },
    { id: 'maddy_react_bram', when: { 'npc.knows.bram': ['saw', 'heard'] }, once: true,
      say: "The Warden was a man of this town, Tobin says. I came the autumn after he went. Ten years I've fed this town and never once fed him. That sits badly." },
    { id: 'maddy_react_collapse', when: { 'npc.knows.collapse': ['saw', 'heard'] }, cooldown: 10,
      say: "I hear you passed out at two in the morning. Next time, get yourself home while you can still walk." },
    { id: 'maddy_react_vow', when: { 'npc.knows.vow': ['saw', 'heard'], 'you.partner': '!=maddy', 'npc.vow': '!' }, once: true,
      say: "I hear you've sworn a Hearthbond. If there's a celebration, I want first claim on the cooking." },
  ],

  situational: [
    { id: 'maddy_ch2_coach', when: { 'flag.coach_arrived': true, 'flag.ch2_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "Two more at breakfast, and one of them sends his compliments to the kitchen. In writing. I've pinned it up." },
    { id: 'maddy_ch2_shut', when: { 'flag.leisure_shut': true, 'flag.ch3_done': '!' }, cooldown: 3, // Chapter 2 (audit 2026-12-17); placeholder
      say: "With the tavern shut, the whole town eats here. I've stopped counting bowls. I count the hours till bed." },
    { id: 'maddy_morning', when: { 'time.hour': '<10' },
      say: "Porridge for twelve, eggs for nine, and one lodger who wants toast cut in triangles. He gets squares." },
    { id: 'maddy_shopping', when: { 'place.spot': 'store_front' },
      say: "Tobin's onions are dear this week. I told him. He told me about the weather. That's how he loses an argument." },
    { id: 'maddy_hearth', when: { 'time.weekday': 'Hearth', 'time.hour': '>=16' },
      say: "I usually have supper with Wren on Hearth-days. She talks the whole way through. I wouldn't change a word of it." },
    { id: 'maddy_evening', when: { 'time.hour': '>=18' },
      say: "I've had the stew on since noon. The meat's so tender you could cut it with a spoon." },
    { id: 'maddy_sunday', when: { 'time.weekday': 'Sun' },
      say: "Jory's got pepper on his cart this Sun-day. I don't ask where he gets it. I just buy the pepper." },
    { id: 'maddy_moonday', when: { 'time.weekday': 'Moon', 'time.hour': '>=15' },
      say: "Moon-day. Wren's out lighting lanterns with Pell. I put one in the kitchen window. Custom. That's all it is." },
    { id: 'maddy_emberday', when: { 'time.weekday': 'Ember' },
      say: "Garrick gets so busy at the big forge on Ember-days he forgets to eat. I keep a bowl ready in case Tobin wants to take it over." },
    { id: 'maddy_galeday', when: { 'time.weekday': 'Gale' },
      say: "Wren waits for a letter from her brother every Gale-day. I can tell from her face when she comes in whether I ought to ask." },
    { id: 'maddy_starday', when: { 'time.weekday': 'Star' },
      say: "Half the town queues at the Bureau on Star-day, then comes here to eat. Whether they got the promotion or missed out, they all need a hot meal." },
    { id: 'maddy_rain', when: { 'time.weather': 'rain' },
      say: "When it rains, everyone comes in here to ask for soup and drip on Agathe's floor. I've got three pots on. I'll need four." },
    { id: 'maddy_ch2_cold', when: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "I lit the stove at four and the stock's still barely warm. There's nothing wrong with the wood. I checked." },
  ],

  greet: [
    { id: 'maddy_greet_first', when: { 'npc.met': '!' }, say: "You must be the one Wren keeps talking about. I'm Maddy, the cook at the inn. You look like you skip meals." },
    { id: 'maddy_greet_late', when: { 'time.hour': '>=19' }, say: "Kitchen's closing. If you're hungry, say so now, not at midnight." },
    { id: 'maddy_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Again? Either you like me or you smell the stew." },
    { id: 'maddy_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Make it quick, love. I've got a pot about to boil over." },
    { id: 'maddy_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Hello, love. Sorry if I'm quiet. I'm tired, and a good night's sleep won't fix it." },
    { id: 'maddy_greet_away', when: { 'npc.awayDays': '>=5' }, say: "There you are! You've lost weight. I can see it from here. Sit down and let me feed you." },
    { id: 'maddy_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Bread's in, hens laid, nobody's complained about breakfast yet. Don't you start." },
  ],

  smalltalk: [
    { id: 'maddy_chat_eat', say: "Eat first. Talk after. That's the whole of my wisdom, and I give it away free." },
    { id: 'maddy_chat_thanks', say: "Don't thank me for the food. It's food. Thank me by coming back hungry." },
    { id: 'maddy_chat_wren', say: "Wren gets up at five for the bakery. She got that from her father. Joss was up before the birds. Couldn't cook an egg." },
    { id: 'maddy_chat_agathe', say: "Mother Agathe pays me more every season and pretends she hasn't. I pretend I haven't noticed. It works for both of us." },
    { id: 'maddy_chat_salt', say: "Give your stew a bit of time before you put more salt in. You can always add some later." },
    { id: 'maddy_low_1', mood: 'low', say: "Some days I set a bowl for my boy without thinking. Then I eat it myself. Waste not." },
    { id: 'maddy_busy_1', mood: 'busy', say: "Twenty at breakfast and the hens have gone on strike. If you see an egg, it's mine." },
    // By hearts
    { id: 'maddy_heart0_1', when: { 'npc.hearts': [0, 1] }, say: "If you're hungry, say so. I can feed you a lot faster than I can read your mind." },
    { id: 'maddy_heart2_1', when: { 'npc.hearts': [2, 3] }, say: "I know about what time to expect you now. I try to keep a bowl warm." },
    { id: 'maddy_heart4_1', when: { 'npc.hearts': [4, 5, 6] }, say: "Wren says you're the best thing to happen to this town in ten years. She says it about pie, too. She means it about you." },
    { id: 'maddy_heart7_1', when: { 'npc.hearts': '>=7' }, say: "I don't say this often, so listen. I'm glad you came up that road. Now eat before it gets cold." },
    // Courting, partner, kin, living with you (step 4g)
    { id: 'maddy_court_1', when: { 'npc.courting': true }, say: "Agathe's started leaving the two of us the last of the pie. She thinks she's subtle. She's as subtle as a dropped pan." },
    { id: 'maddy_court_2', when: { 'npc.courting': true }, say: "I caught myself planning supper round what you like. Didn't even look at the price of the meat till I'd bought it." },
    { id: 'maddy_court_3', when: { 'npc.courting': true }, say: "Wren asked if I'd brushed my hair. I always brush my hair. I brushed it twice. She noticed. She notices everything." },
    { id: 'maddy_partner_1', when: { 'npc.vow': 'love' }, say: "The town's got opinions. Agathe's is that it's about time. Tobin's is that you look well fed. Both right." },
    { id: 'maddy_partner_2', when: { 'npc.vow': 'love' }, say: "I set out two bowls this morning without thinking. Then I remembered there were two of us for breakfast. I could get used to that." },
    { id: 'maddy_kin_1', when: { 'npc.vow': 'kin' }, say: "Wren still dusts the peg with your name on it by the kitchen door. She'll deny it." },
    { id: 'maddy_lives_1', when: { 'npc.livesWithYou': true }, say: "Your kitchen's mine now. Don't argue. You can have the shed." },
    { id: 'maddy_lives_2', when: { 'npc.livesWithYou': true }, say: "I walk to the inn at five and home at eight, and the walk home is the best part of the day. It never used to be." },
  ],

  about: {
    wren: [{ id: 'maddy_about_wren', say: "My girl's going to be something. I don't know what. Something with a lot of talking in it." }],
    agathe: [{ id: 'maddy_about_agathe', say: "Agathe took us in when we came off the cart with nothing. She'll tell you she needed a cook. She didn't. She had one." }],
    corrie: [{ id: 'maddy_about_corrie', when: { 'story.chapter': '<=4' }, say: "My boy. He sends money on the wagon. Never a letter. I keep the money in a tin. I've not spent a coin of it." }],
    // After her turn (5 hearts), where she tells you about him.
    joss: [{ id: 'maddy_about_joss', when: { 'npc.turn': ['more', 'kin', 'later'] }, say: "Joss was up before the birds and couldn't boil an egg. He carried my stockpot the whole way here because he knew how much I'd miss it." }],
    nell: [{ id: 'maddy_about_nell', say: "Nell and I have an arrangement. She doesn't make soup, I don't make bread. Kept the peace ten years. She's good to my girl. Better than good." }],
    hollis: [{ id: 'maddy_about_hollis', say: "Hollis came west the same autumn we did. On the days neither of us wants to talk about it, we give the weather a good going-over." }],
    calloway: [{ id: 'maddy_about_calloway', when: CH2, say: "The Commander eats standing up at my kitchen door, like a horse. I put a stool out. She looks at it as if it's insubordinate." }],
  },
  topicNames: { agathe: 'Mother Agathe', corrie: 'Corrie', joss: 'Joss' },

  barks: [
    { id: 'maddy_bark_eat', say: "Eat something." },
    { id: 'maddy_bark_pot', say: "Mind, hot pot." },
  ],
};

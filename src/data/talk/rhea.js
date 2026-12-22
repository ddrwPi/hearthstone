// Rhea Voss, 27, C-rank rift-hunter from Gullhaven in the Southreach; lance. Works alone, counts her pay twice, sends it
// south in Jory's cart. Keeps an account book: sums one side, facts the other, because she has started to forget
// (that word for it is kept back until its chapter). Met at the Deepwood's wild rift; on the team once you close it
// together (data/team.js). Heart events and the romance road are in talk/hearts/rhea.js (4g). Every line is a placeholder for Drew.
export default {
  id: 'rhea',
  gossipDelay: 2,
  temper: { bright: 1, fine: 5, low: 3, busy: 4 },

  beats: [
    { id: 'rhea_south', gate: { 'npc.talks': '>=3' },
      say: "My family's from Gullhaven, south of the ford. We make nets. I came north with a cargo of salt fish the week the sky broke.",
      more: [
        ["When did you last see your family?", "Ten years ago, the day I left. They barred the south road before I could get back."],
        ["Can you get anything through to them?", "Jory's cart has a false bottom. My pay goes south in there. Haven't had word back in three years. I keep sending it."],
      ],
      bark: "South of the ford." },
    { id: 'rhea_book', gate: { 'npc.talks': '>=6', 'npc.hearts': '>=2' },
      say: "I keep two columns in my account book. Sums on the left, things I need to remember on the right.",
      more: [
        ["What do you write on the right?", "My mother's name is Anwen. Our boat's the Good Margaret. I don't like eels. That sort of thing."],
        ["Why write down that you hate eels?", "I know I shouldn't need a reminder about the eels. I'd rather leave it at that."],
      ],
      bark: "Sums one side. Facts the other." },
    { id: 'rhea_birthday', opens: { yearly: 'Winter 8' }, closes: { days: 1 },
      say: "Eighth of winter. According to the front page of my book, it's my birthday.",
      more: [
        ["How do you celebrate in Gullhaven?", "At home they boil a crab and hang the shell on your door. Bad luck to anyone who knocks. Nobody knocks on a birthday in Gullhaven."],
        ["Can we celebrate here?", "I don't usually celebrate. A quiet drink with you wouldn't hurt, though."],
      ],
      missed: "Agathe hung a crab shell on my door for my birthday. That's what we do back home. I must've told her once.",
      bark: "My birthday, according to the book." },
    // ---- Chapter 2: the wagon, and the thing over the grounds
    { id: 'rhea_ch2_coach', opens: { flag: 'coach_arrived', days: 0 }, closes: { days: 4 }, when: { 'story.chapter': '>=2' },
      say: "Three passengers on the wagon from the capital, a pile of luggage and a crate of Bureau paper. No post from the south.",
      more: [
        ["Hoping for a letter on the wagon?", "I stopped expecting letters years ago. Still watched them unload every last bag."],
        ["Did you speak to anyone who got off?", "The boy with the gloves asked me the way to the inn. I pointed. He thanked me twice. I've written him down as harmless."],
      ],
      missed: "Nothing from the south on that wagon from the capital. I checked every bag as they took it down.",
      bark: "Nothing from the south." },
    { id: 'rhea_ch2_fed', gate: { 'story.chapter': '>=2', 'flag.leisure_shut': true },
      say: "They want to feed the rift over the grounds. Hunters like me make a living off open rifts. There's a bounty on every beast that gets through.",
      more: [
        ["Do you know what a rift eats?", "In ten years of collecting bounties I never thought to ask what the Bureau feeds those rifts. I wish I had."],
        ["I'd rather find a way to close it.", "I'd sooner see that rift shut, even if I never earn another copper off it. You showed me it could be done."],
      ],
      bark: "What does a rift eat?" },
  ],

  react: [
    { id: 'rhea_react_kill', when: { 'npc.knows.kill': ['saw', 'heard'] }, cooldown: 7,
      say: "Heard about your fight. Put it in your tally while it's fresh. The Bureau's very good at forgetting what it owes you." },
    { id: 'rhea_react_gate', when: { 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 7,
      say: "I hear you cleared a gate. Keep track of what you spend on supplies. It's easy to come out poorer than you went in." },
    { id: 'rhea_react_faint', when: { 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 7,
      say: "I hear they had to carry you home. You pushed yourself too hard. I know that look. I see it in the mirror most weeks." },
    { id: 'rhea_react_supper_came', when: { 'npc.knows.supper': 'saw' }, cooldown: 6,
      say: "I wrote down what we ate at your place the other night. It was good. I'd like to remember it." },
    { id: 'rhea_react_bram', when: { 'npc.knows.bram': ['saw', 'heard'] }, once: true,
      say: "The Warden used to play chess with the old grocer. I'd have taken the bounty and never known. I'm glad you were the one who went in." },
    { id: 'rhea_react_vow', when: { 'npc.knows.vow': ['saw', 'heard'], 'npc.vow': '!' }, once: true,
      say: "I heard you swore a Hearthbond. I've put it in the book, right there under good news." },
    { id: 'rhea_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'] }, cooldown: 7,
      say: "Another rank for you. I've been stuck at C for years. Good to see somebody moving up." },
  ],

  situational: [
    { id: 'rhea_sun', when: { 'time.weekday': 'Sun' },
      say: "Sun-day. A purse into Jory's cart. He's never once looked inside. That's why it's Jory." },
    { id: 'rhea_gale', when: { 'time.weekday': 'Gale' },
      say: "I always check the post on Gale-day. Three years without a letter and I still get there early." },
    { id: 'rhea_evening', when: { 'time.hour': '>=18' },
      say: "Evenings I do the sums. Then the facts. Then the sums again." },
    { id: 'rhea_rain', when: { 'time.weather': 'rain' },
      say: "Rain's good for tracking. Everything leaves a print. Even things that shouldn't." },
    { id: 'rhea_back', when: { 'time.hour': '>=15', 'npc.hearts': '>=1' },
      say: "I'm back by four, then I clean my lance and count the bounty. After supper I do the books. A routine like that keeps me steady." },
    { id: 'rhea_ch2_table', when: { 'story.chapter': '>=2', 'flag.leisure_shut': true, 'flag.ch3_done': '!' }, cooldown: 4,
      say: "Now the tavern's shut I do my accounts on the inn step. Harder to make the figures come out right without a candle." },
    { id: 'rhea_ch2_cold', when: { 'story.chapter': '>=2', 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "I grew up on the coast. I know what a cold wind feels like. Something else is making the plaza this cold." },
  ],

  greet: [
    { id: 'rhea_greet_first', when: { 'npc.met': '!' }, say: "Good to see you again. I could still use a partner who can keep up like you did in the Deepwood." },
    { id: 'rhea_greet_late', when: { 'time.hour': '>=21' }, say: "Late. I don't sleep much. You?" },
    { id: 'rhea_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Twice in a day. Writing that down." },
    { id: 'rhea_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Give me a moment to finish counting. ...Now I've lost my place. What did you need?" },
    { id: 'rhea_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "I found something in my own handwriting today that I don't remember writing. It's been bothering me." },
    { id: 'rhea_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Good bounty this morning. Even after I put half aside for home, there's enough for a decent supper." },
    { id: 'rhea_greet_away', when: { 'npc.awayDays': '>=5' }, say: "You've been gone a while. Five days at least. Yes, I counted." },
    { id: 'rhea_greet_courting', when: { 'npc.courting': true }, weight: 0.8, cooldown: 2, say: "Good, you're here. ...I was hoping you'd come. Sit with me." },
  ],

  smalltalk: [
    { id: 'rhea_chat_alone', say: "I used to hunt alone. Hard to find someone who could keep up." },
    { id: 'rhea_chat_count', say: "When I split a bounty I always ask the other hunter to check my figures. I'm happy to be wrong if it's in their favour." },
    { id: 'rhea_chat_agathe', say: "Agathe stopped charging me for tea. I leave money on the tray. She leaves it there. We've been doing this for a year." },
    { id: 'rhea_chat_lio', say: "Lio keeps handing me tea 'to try'. I keep trying it. Neither of us has said why." },
    { id: 'rhea_chat_sable', say: "Sable and I can stand watch together without either of us saying a word. I like that about her." },
    { id: 'rhea_chat_heart', when: { 'npc.hearts': '>=3' }, say: "You kept up, at the rift. I wrote that down. It's on the facts side." },
    { id: 'rhea_low_1', mood: 'low', say: "Some mornings I have to look in my book to remember what I did the day before. Used to be I only needed it for the sums." },
    { id: 'rhea_heart0_1', when: { 'npc.hearts': [0, 1] }, say: "If we're hunting together in the Deepwood, step where I step. Some of that ground won't take your weight." },
    { id: 'rhea_heart4_1', when: { 'npc.hearts': [4, 5, 6] }, say: "When there's an odd copper left after a split, I've started putting it on your side. Never used to do that." },
    { id: 'rhea_heart8_1', when: { 'npc.hearts': '>=8' }, say: "Some mornings I think of you before I open the book. That's a better order. I'm keeping it." },
    // Courting (you said something more at her turn), and after the vow (step 4g)
    { id: 'rhea_courting_1', when: { 'npc.courting': true }, say: "We're walking out. Agathe's started bringing two cups. I've stopped telling her not to." },
    { id: 'rhea_courting_2', when: { 'npc.courting': true }, say: "I've been hunting closer to town. It means less pay, but I get to spend more time with you. I've done the sums. It's worth it." },
    { id: 'rhea_partner_1', when: { 'npc.vow': 'love' }, say: "Jory asked if I still send money south now that I've got a home here. Of course I do. They're still my family." },
    { id: 'rhea_partner_2', when: { 'npc.vow': 'love' }, say: "I'll split the bounty down to the last copper, but you can have the bigger share of the blankets." },
    { id: 'rhea_kin_1', when: { 'npc.vow': 'kin' }, say: "You're on the front page now, with the family. I read it every morning. You're the line I never have to check." },
    { id: 'rhea_home_1', when: { 'npc.livesWithYou': true }, say: "Agathe sent my things round from the cottage. Folded. She's never folded them before. She cried a bit. She says it was onions." },
    { id: 'rhea_home_2', when: { 'npc.livesWithYou': true }, say: "I've a nail by the door for the lance. Our door. Ten years renting that cottage from Agathe and I never put a nail in anything." },
  ],

  about: {
    jory: [{ id: 'rhea_about_jory', say: "Jory carries the purse south. Never looked inside. Never asked. I'd trust him with my life. I trust him with more than that." }],
    sable: [{ id: 'rhea_about_sable', say: "She checks the notes on her gloves more often than I check my book. I don't like thinking about what that means." }],
    garrick: [{ id: 'rhea_about_garrick', say: "Garrick takes a good long look at my hands whenever I bring my lance in. I've never had the nerve to ask him why." }],
    agathe: [{ id: 'rhea_about_agathe', say: "Agathe won't take money for the tea, and now not for the room either. I pay anyway. She keeps it in a jar marked “Rhea, going home”. I'm not meant to know." }],
    jessamy: [{ id: 'rhea_about_jessamy', say: "The warden at the arch signs me back in every afternoon because I never do. “Sixteen hundred, Voss, returned.” I like knowing someone notices I made it back." }],
    tobin: [{ id: 'rhea_about_tobin', say: "The old grocer gave me a turnip. I said I don't eat turnips. He gave me another, free. I've got eleven. I still don't eat turnips." }],
    lisle: [{ id: 'rhea_about_lisle', when: { 'story.chapter': '>=2', 'flag.reassayed': true }, say: "The High Assessor asked for my bounty ledgers. Said they were the only honest accounts in the district. Then she looked at the other side of the page. I shut the book." }],
  },
  topicNames: { jory: 'Jory Tallow', agathe: 'Mother Agathe' },

  barks: [
    { id: 'rhea_bark_count', say: "I'll count that again." },
    { id: 'rhea_bark_hm', say: "Hm. Written down." },
    { id: 'rhea_bark_south', say: "South's that way." },
    { id: 'rhea_bark_half', say: "Half the bounty goes home." },
  ],
};

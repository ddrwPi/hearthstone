// Wren Ashby, 17: the bakery mornings and the town's ears. Not bondable yet (no hearts), so her story moves on
// with the days and with how often you stop to talk. Chapter 1 and after: tremors timed to the minute, Nell's
// birthday and her own, the rift, wagons with no lamps, wanting to be a surveyor.
// Voice: quick, cheerful, always first with the news (story/townsfolk.md).
// Her two old lines were barks; they moved to small talk with the same ids.
// Format and rules: TALK_SYSTEM.md §6 and §13. Ids are permanent once shipped; change the words, never the id.
export default {
  id: 'wren',
  gossipDelay: 1, // days before news reaches them (TALK_SYSTEM.md §9)

  beats: [
    { id: 'wren_nell_birthday', opens: { day: 2 }, closes: { days: 1 },
      say: "It's Nell's birthday! She's forty, and she's baking her own cake because nobody else does it right. She's right. Don't tell her.",
      more: ["She let me ice one corner. One corner. I've been promoted.",
        "Rusk from the tavern came in for a bun and stood there for ages and then bought a bun. That's all. Bought a bun. Hm."],
      missed: "You missed Nell's birthday! Forty. She baked her own cake and then sold slices of it. That's Nell.",
      bark: "Nell's forty! Shh!" },
    { id: 'wren_tremor_times', gate: { 'quest.q_faces': 'done', 'flag.warden_defeated': '!' },
      say: "Last night's tremor was at eleven minutes past two. It lasted about as long as saying “oh no” three times.",
      more: ["How do I know? I just know! I'm awake a lot. Bakery hours.",
        "That's the fourth this week. No, fifth. The fifth was small. Small ones count."],
      bark: "Eleven past two!" },
    { id: 'wren_birthday', opens: { day: 6 }, closes: { days: 1 },
      say: "It's my birthday! Nell gave me the morning off, which means I came in at seven instead of six.",
      more: ["Supper at the inn with my mother tonight. My brother's in the capital. C-rank. Very busy. Letters from the capital are slow.",
        "You don't have to get me anything. Old coins are nice. I'm just saying things. I say a lot of things."],
      missed: "It was my birthday while you were off! Nothing came on the coach. It's fine. The coach is slow.",
      bark: "Birthday! Bring buns!" },
    { id: 'wren_rift_closed', opens: { flag: 'warden_defeated', days: 0 }, closes: { days: 3 },
      say: "Did you hear— you were THERE. Okay. Tell me everything. Start with the bit where it closed. Then the rest. Then that bit again.",
      more: ["The whole town knew within the hour. I'm very proud of the hour.",
        "No more tremors. I still wake up at two anyway, waiting for one. Like a clock that stopped and I didn't."],
      missed: "I've been waiting days to hear it from you! The whole town knows you closed the rift. I want your version. For accuracy.",
      bark: "You were THERE." },
    { id: 'wren_wagons', gate: { 'flag.ch1_done': true, 'npc.talks': '>=4' },
      say: "Want to hear something odd? Last winter there were wagons in the lane by the Festival Grounds at night. Big ones. No lamps.",
      more: ["Nobody drives a wagon at night without lamps unless they don't want to be seen. Or they're very bad at wagons.",
        "I told the watch. The watch said “go to bed, Wren”. I did not go to bed, Wren."],
      bark: "Wagons. No lamps." },
    { id: 'wren_surveyor', gate: { 'npc.talks': '>=6' },
      say: "If I could be anything, I'd be a surveyor. Maps. Measuring. Knowing where everything is, and why.",
      more: ["The Bureau doesn't take the Unmarked. I asked. They have a form for saying no. Mira was very kind about the form.",
        "So I measure things anyway. For nobody. It's practice, for nobody."],
      bark: "Maps! Someday." },
  ],

  react: [
    { id: 'wren_react_dice_win', when: { 'npc.knows.dice_win': ['saw', 'heard'] }, cooldown: 7,
      say: "You won at dice! I heard before you'd left the tavern. That's a record, even for me." },
    { id: 'wren_react_dice_loss', when: { 'npc.knows.dice_loss': ['saw', 'heard'] }, cooldown: 10,
      say: "You lost at dice! Don't worry, I've only told six people. Seven. Hollis counts double." },
    { id: 'wren_react_koi', when: { 'npc.knows.koi': ['saw', 'heard'] }, once: true,
      say: "A pale koi! At night! Pell wants to draw it. Have you still got it? You ate it. You ate it, didn't you." },
    { id: 'wren_react_faint', when: { 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 7,
      say: "Everyone's saying you got carried home. I'm telling them you were “resting heroically”. You're welcome." },
    { id: 'wren_react_collapse', when: { 'npc.knows.collapse': ['saw', 'heard'] }, cooldown: 10,
      say: "You fell asleep in the lane at two in the morning! Nell found you on her way to the ovens and fetched Hollis to carry you home." },
    { id: 'wren_react_home', when: { 'npc.knows.home': ['saw', 'heard'] }, once: true,
      say: "Did you hear? Smoke out of Bram's chimney! ...That was you. You did that. I'm telling you anyway." },
    { id: 'wren_react_trial', when: { 'npc.knows.trial': ['saw', 'heard'] }, cooldown: 10,
      say: "Your name's chalked up at the ring! I copied it into my notebook. For records. Normal records." },
    { id: 'wren_react_gate', when: { 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 10,
      say: "You went through a gate! What's it like inside? Is it rooms? Is it weather? Draw me a map. Pell will draw it better, but you'll draw it true." },
    { id: 'wren_react_pet', when: { 'npc.knows.pet': ['saw', 'heard'] }, once: true,
      say: "You adopted! What's its name? Doesn't matter, I've already told everyone a name. You can change it. They won't." },
    { id: 'wren_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'], 'you.rank': '!=E' },
      say: "The crystal moved AGAIN? I'm keeping a list. You're my favourite thing on it." },
    { id: 'wren_react_find', when: { 'npc.knows.find': ['saw', 'heard'] }, cooldown: 10,
      say: "Linnet nearly dropped her magnifying glass over something you brought in. I saw through the window. By accident. Twice." },
    // Supper at the house (systems/supper.js): the town hears who came.
    { id: 'wren_react_supper', when: { 'npc.knows.supper': 'heard' }, cooldown: 10,
      say: "Supper at your place! I knew who was going before they did. Who sat where? Don't tell me. Tell me." },
  ],

  situational: [
    { id: 'wren_sunday', when: { 'time.weekday': 'Sun' }, say: "Sun-day! Jory's cart. He trades me news for buns, and I always win." },
    { id: 'wren_galeday', when: { 'time.weekday': 'Gale' },
      say: "Gale-day. The coach comes at noon. I'm not waiting for it. I just happen to stand where it stops." },
    { id: 'wren_moonday', when: { 'time.weekday': 'Moon', 'time.hour': '>=15' },
      say: "Lantern night! Pell and I light every window on the square. Pell does the high ones. I do the talking." },
    { id: 'wren_hearthday', when: { 'time.weekday': 'Hearth' },
      say: "Supper with my mother at the inn tonight. She cooks for everyone all week, so on Hearth-day I cut the bread. Badly." },
    { id: 'wren_early', when: { 'time.hour': '<9' }, say: "I've been up since five. Bakery. I'm awake, I'm just awake in a floury way." },
    { id: 'wren_cloud', when: { 'time.weather': 'cloud' }, say: "Cloudy. Good for gossip. People stand closer under clouds." },
  ],

  greet: [
    { id: 'wren_greet_first', when: { 'npc.met': '!' },
      say: "You're the new one! I'm Wren. I already knew your name. Everyone knows your name. Sorry. Welcome!" },
    { id: 'wren_greet_away', when: { 'npc.awayDays': '>=5' }, say: "Where've you BEEN? No, don't tell me. I'll find out. I always find out." },
    { id: 'wren_greet_again_1', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back already? Good. Something's happened since. Probably. Give me a minute." },
    { id: 'wren_greet_again_2', when: { 'npc.saidToday': true }, cooldown: 2, say: "Hello again! Nothing new. Nothing new in a whole hour. It's unbearable." },
  ],

  smalltalk: [
    { id: 'wren_bark_1', when: { 'flag.warden_defeated': '!' }, say: "Did you hear? Another tremor last night." },
    { id: 'wren_bark_2', say: "My brother is C-rank. He never visits anymore." },
    { id: 'wren_chat_bakery', say: "The bakery smells best at six. By seven it's just bread. By eight it's just me, smelling of bread." },
    { id: 'wren_chat_cart', say: "Did you hear? ...You didn't. Okay. Jory's cart has a squeaky wheel and he won't fix it. He says it's “character”." },
    { id: 'wren_chat_kestrel', say: "My family came from Kestrel Ford. On the last cart out. I was seven and asleep, so I missed the exciting part." },
    { id: 'wren_chat_nell', say: "Nell says gossip is just news that hasn't put its boots on yet. I say that's the best kind." },
    { id: 'wren_chat_room7', say: "Agathe's inn has a Room 7 that nobody's ever allowed to stay in. I've asked. Everyone's asked." },
  ],

  about: {
    pell: [{ id: 'wren_about_pell', say: "Pell's my best friend. They draw everybody in town. I'm in the sketchbook eleven times. I counted. Accidentally." }],
    garrick: [{ id: 'wren_about_garrick', say: "Garrick buys a bun every morning and says “mm”. That's a whole conversation, for Garrick." }],
    mira: [{ id: 'wren_about_mira', say: "Mira's lovely. She apologises to the post. I've seen her do it." }],
    tobin: [{ id: 'wren_about_tobin', say: "Tobin gives me the bruised apples free and says they're “for the pigs”. He hasn't got pigs." }],
    hollis: [{ id: 'wren_about_hollis', say: "Hollis carried my mother's trunk all the way from the coach and wouldn't take a coin. He took a bun. He took four buns." }],
  },

  barks: [
    { id: 'wren_bark_hear', say: "Did you hear?" },
    { id: 'wren_bark_buns', when: { 'time.hour': '<11' }, say: "Buns at six! Gone by seven!" },
    { id: 'wren_bark_coach', when: { 'time.weekday': 'Gale' }, say: "Coach at noon. Not that I'm waiting." },
    { id: 'wren_bark_know', say: "I know something you don't." },
  ],
};

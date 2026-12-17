// Maddy Ashby, 42, cook at the inn; Wren and Corrie's mother, widowed (Joss) in the refugee winter. Practical, tired and
// funny; the best cook in town and won't be thanked. Her story is waiting for her son and not knowing what to say when he
// comes (story/townsfolk.md). Not bondable. Speaks as v_maddy. Step 4e: every line is a placeholder for Drew.
export default {
  id: 'maddy',
  gossipDelay: 1, // Wren, over supper
  temper: { bright: 1, fine: 5, low: 3, busy: 5 },

  beats: [
    { id: 'maddy_corrie', gate: { 'npc.talks': '>=4' },
      say: "My boy's in the capital. Corrie. He sends money. He doesn't send letters. I'd send the money back for one letter.",
      more: ["Wren meets the coach every Gale-day. I don't. One of us has to not be disappointed.",
        "Eat your soup. I didn't say any of that."],
      bark: "Eat your soup." },
  ],

  react: [
    { id: 'maddy_react_faint', when: { 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 7,
      say: "You fell over in the wood, I'm told. Eat first. Talk after. Cry if you need to, but eat first." },
    { id: 'maddy_react_catch', when: { 'npc.knows.catch': ['saw', 'heard'] }, cooldown: 7,
      say: "Caught fish, did you? Bring me the next one. Gutted. I'm not a saint." },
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
      say: "Hearth-day. My girl eats with me tonight. She talks the whole way through. I'd not change a word of it." },
    { id: 'maddy_evening', when: { 'time.hour': '>=18' },
      say: "Stew's on. It's been on since noon. It'll be on till the pot gives up." },
  ],

  greet: [
    { id: 'maddy_greet_first', when: { 'npc.met': '!' }, say: "You'll be the one Wren won't stop on about. Maddy. I cook at the inn. You've the look of someone who skips meals." },
    { id: 'maddy_greet_late', when: { 'time.hour': '>=19' }, say: "Kitchen's closing. If you're hungry, say so now, not at midnight." },
    { id: 'maddy_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Again? Either you like me or you smell the stew." },
    { id: 'maddy_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Pot's boiling over somewhere. Quick." },
    { id: 'maddy_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Hello. Sorry. Tired. The kind sleep doesn't fix." },
  ],

  smalltalk: [
    { id: 'maddy_chat_eat', say: "Eat first. Talk after. That's the whole of my wisdom, and I give it away free." },
    { id: 'maddy_chat_thanks', say: "Don't thank me for the food. It's food. Thank me by coming back hungry." },
    { id: 'maddy_chat_wren', say: "Wren gets up at five for the bakery. She got that from her father. Joss was up before the birds. Couldn't cook an egg." },
    { id: 'maddy_chat_agathe', say: "Mother Agathe pays me more every season and pretends she hasn't. I pretend I haven't noticed. It works for both of us." },
    { id: 'maddy_chat_salt', say: "Most cooking is salt and patience. Most people have one of the two." },
    { id: 'maddy_low_1', mood: 'low', say: "Some days I set a bowl for my boy without thinking. Then I eat it myself. Waste not." },
    { id: 'maddy_busy_1', mood: 'busy', say: "Twenty at breakfast and the hens have gone on strike. If you see an egg, it's mine." },
  ],

  about: {
    wren: [{ id: 'maddy_about_wren', say: "My girl's going to be something. I don't know what. Something with a lot of talking in it." }],
    agathe: [{ id: 'maddy_about_agathe', say: "Agathe took us in when we came off the cart with nothing. She'll tell you she needed a cook. She didn't. She had one." }],
  },
  topicNames: { agathe: 'Mother Agathe' },

  barks: [
    { id: 'maddy_bark_eat', say: "Eat something." },
    { id: 'maddy_bark_pot', say: "Mind, hot pot." },
  ],
};

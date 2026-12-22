// Jory Tallow, 28, pedlar. Cheerful; restocks every Sun-day. His cart has a false bottom: for ten years he has carried
// refugees and animals through the barred south road, and letters to and from Bryn, his sweetheart in the Southreach.
// Hale suspects (story/townsfolk.md). Gale-day he is away. Not bondable. Speaks as v_jory. Step 4e: placeholders for Drew.
export default {
  id: 'jory',
  gossipDelay: 0, // he and Wren run the news like a business
  temper: { bright: 6, fine: 4, low: 1, busy: 2 },

  beats: [
    { id: 'jory_bryn', gate: { 'npc.talks': '>=6' },
      say: "Have you ever loved somebody on the other side of a barred road? I'm asking hypothetically, of course.",
      more: [
        ["A sweetheart down south, Jory?", "Suppose I did have a sweetheart across the south road. How would I get a letter through without the guards reading it?"],
        ["I'm guessing you found a way.", "I'd be obliged if you kept that guess to yourself. Now, can I interest you in some honey?"],
      ],
      bark: "Any post for me?" },
    // ---- Chapter 2: the cold
    { id: 'jory_ch2_cold', gate: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "I've sold every blanket on the cart, and two that were mine. Cold's good for trade. I don't like saying so.",
      more: [
        ["Have you felt the cold in the plaza?", "The cold in the plaza froze my axle grease solid. By the time I reached the gate it was soft again."],
        ["Any idea what's causing it?", "Wren and I have heard six explanations for the cold, and for once neither of us started any of them."],
      ],
      bark: "Sold my last blanket." },
  ],

  react: [
    { id: 'jory_react_find', when: { 'npc.knows.find': ['saw', 'heard'] }, cooldown: 7,
      say: "Heard the appraiser spotted something rare in your haul. If you ever fancy selling it, come and find me." },
    { id: 'jory_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'] }, cooldown: 10,
      say: "Up a rank! I'll put the price of everything up to match. Joking. Mostly." },
  ],

  situational: [
    { id: 'jory_sunday', when: { 'time.weekday': 'Sun' },
      say: "Sun-day! Restocked to the axles. Pans, pins, honey, string, and a very good pan. I said pan twice. It's that good." },
    { id: 'jory_hale', when: { 'place.spot': ['plaza_e', 'jory_cart'], 'time.hour': '<13' },
      say: "Don't look now, but the sergeant's watching my cart. He watches it every week. It's a very ordinary cart. Wave at him." },
    { id: 'jory_rain', when: { 'time.weather': 'rain' },
      say: "Rain's good for selling oilcloth and bad for everything else. I sell a lot of oilcloth." },
    { id: 'jory_evening', when: { 'time.hour': '>=17' },
      say: "I've covered the cart for the night. You can take my word for it that there's nothing interesting under there." },
  ],

  greet: [
    { id: 'jory_greet_first', when: { 'npc.met': '!' }, say: "A new face! I'm Jory Tallow, the pedlar. What can I get you? Before you say “nothing”, everybody needs string." },
    { id: 'jory_greet_late', when: { 'time.hour': '>=20' }, say: "We're shut, friend. Unless it's honey. It's always honey." },
    { id: 'jory_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back so soon! Have I shown you my best pan yet?" },
    { id: 'jory_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "There they are! Fine day, fine cart, finer company." },
    { id: 'jory_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Still no post this week. If you see anyone coming up the south road, give me a shout." },
  ],

  smalltalk: [
    { id: 'jory_chat_cart', say: "Everything's for sale except the cart. Don't ask about the cart." },
    { id: 'jory_chat_wren', say: "Wren and I trade news on Sun-days. She knows who's been talking and I know who's been buying. By noon we've got the whole story." },
    { id: 'jory_chat_honey', say: "This honey's from a hive past the south road. How'd it get here? Bees. Very determined bees." },
    { id: 'jory_chat_goldie', say: "Goldie at the shelter's my oldest friend in town. We have an arrangement about strays. She takes them. I find them. Don't ask where." },
    { id: 'jory_chat_road', say: "I've walked every road in the north twice. Except the barred one, of course. I've only heard stories about that one." },
    { id: 'jory_low_1', mood: 'low', say: "Some weeks you walk for miles and come home empty-handed. That's life on the road, I suppose." },
  ],

  about: {
    wren: [{ id: 'jory_about_wren', say: "Wren's my business partner. She doesn't know it's a business. She'd want a cut." }],
    hale: [{ id: 'jory_about_hale', say: "Sergeant Hale's sure I'm up to something. I am. I'm up to selling pans. He's welcome to buy one." }],
    goldie: [{ id: 'jory_about_goldie', say: "Goldie and I both pick up strays. Her problem's finding room for them. Mine's getting them past the gate." }],
  },
  topicNames: { hale: 'Sergeant Hale' },

  barks: [
    { id: 'jory_bark_pan', say: "Very good pan!" },
    { id: 'jory_bark_honey', say: "Honey, fresh as Sun-day!" },
    { id: 'jory_bark_cart', say: "Mind the cart!" },
  ],
};

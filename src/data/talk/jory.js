// Jory Tallow, 28, pedlar. Cheerful; restocks every Sun-day. His cart has a false bottom: for ten years he has carried
// refugees and animals through the barred south road, and letters to and from Bryn, his sweetheart in the Southreach.
// Hale suspects (story/townsfolk.md). Gale-day he is away. Not bondable. Speaks as v_jory. Step 4e: placeholders for Drew.
export default {
  id: 'jory',
  gossipDelay: 0, // he and Wren run the news like a business
  temper: { bright: 6, fine: 4, low: 1, busy: 2 },

  beats: [
    { id: 'jory_bryn', gate: { 'npc.talks': '>=6' },
      say: "Ever loved somebody on the far side of a barred road? Course you haven't. Nobody has. Hypothetically.",
      more: ["Hypothetically you'd write. Hypothetically the letters would have to go somewhere they didn't get read.",
        "Hypothetically I'd be very grateful if you forgot I said any of that. Honey?"],
      bark: "Hypothetically." },
  ],

  react: [
    { id: 'jory_react_find', when: { 'npc.knows.find': ['saw', 'heard'] }, cooldown: 7,
      say: "Found something good, I hear! If the appraiser turns her nose up, you know where my cart is. I turn my nose up for less." },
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
      say: "Cart's covered for the night. What's under the cover is cart. Just cart." },
  ],

  greet: [
    { id: 'jory_greet_first', when: { 'npc.met': '!' }, say: "A new face! Jory Tallow, pedlar, purveyor, cart. What do you need? Don't say nothing. Everybody needs string." },
    { id: 'jory_greet_late', when: { 'time.hour': '>=20' }, say: "We're shut, friend. Unless it's honey. It's always honey." },
    { id: 'jory_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back so soon! You've thought about the pan." },
    { id: 'jory_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "There they are! Fine day, fine cart, finer company." },
    { id: 'jory_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "Oh, hullo. No post this week. Not that I'm waiting for any. Hullo." },
  ],

  smalltalk: [
    { id: 'jory_chat_cart', say: "Everything's for sale except the cart. Don't ask about the cart." },
    { id: 'jory_chat_wren', say: "Wren and I trade news on Sun-days. She brings what's said, I bring what's sold. Between us there's nothing this town does we don't know by noon." },
    { id: 'jory_chat_honey', say: "This honey's from a hive past the south road. How'd it get here? Bees. Very determined bees." },
    { id: 'jory_chat_goldie', say: "Goldie at the shelter's my oldest friend in town. We have an arrangement about strays. She takes them. I find them. Don't ask where." },
    { id: 'jory_chat_road', say: "I've walked every road in the north twice. The barred one I've only heard of. Heard of a lot." },
    { id: 'jory_low_1', mood: 'low', say: "Some weeks the road gives you nothing back. You keep walking it anyway. That's pedlaring." },
  ],

  about: {
    wren: [{ id: 'jory_about_wren', say: "Wren's my business partner. She doesn't know it's a business. She'd want a cut." }],
    hale: [{ id: 'jory_about_hale', say: "Sergeant Hale's sure I'm up to something. I am. I'm up to selling pans. He's welcome to buy one." }],
    goldie: [{ id: 'jory_about_goldie', say: "Goldie? Loudest woman in the north and the softest. If an animal's left behind, she goes and gets it. So do I. Different roads." }],
  },
  topicNames: { hale: 'Sergeant Hale' },

  barks: [
    { id: 'jory_bark_pan', say: "Very good pan!" },
    { id: 'jory_bark_honey', say: "Honey, fresh as Sun-day!" },
    { id: 'jory_bark_cart', say: "Mind the cart!" },
  ],
};

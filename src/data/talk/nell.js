// Nell Wicker, 40, the baker. A widow (Tom, fever, 3 A.S.). Warm, fiercely competitive at the Harvest Weigh, the only
// person who out-argues Tobin. Employs Wren. In love with Rusk, as everyone knows but Rusk and Nell (story/townsfolk.md).
// Bondable from step 4g (her heart events and courting are in talk/hearts/nell.js). She speaks as v_nell. Step 4e: every line is a placeholder for Drew.
// "Rusk and Nell" is a canon fork in story/love_interests.md: lines after it are gated on flag.nell_spoken (Rusk asked
// at the Harvest Weigh and she said yes) or flag.fork_nell (you said something more first). No wedding or baby here.
// Format and rules: TALK_SYSTEM.md §6 and §13. Ids are permanent once shipped; change the words, never the id.
export default {
  id: 'nell',
  gossipDelay: 1, // Wren tells her everything before the ovens are hot
  temper: { bright: 4, fine: 5, low: 1, busy: 4 },

  beats: [
    { id: 'nell_weigh', gate: { 'npc.talks': '>=3' },
      say: "I've taken the pumpkin prize at the Harvest Weigh six years running. Tobin puts it down to the soil. Shows what he knows.",
      more: [
        ["What's your secret with pumpkins?", "I talk to my pumpkin every morning. It likes to know it's wanted."],
        ["Does Tobin know your secret?", "He thinks it's the soil, and I'd like to keep it that way. Don't go telling him, love."],
      ],
      bark: "Six pumpkin prizes in a row!" },
    { id: 'nell_recipes', gate: { 'npc.talks': '>=6' },
      say: "My mother came up from the Southreach. She had a whole book of recipes. It's somewhere south of the barred road now.",
      more: [
        ["Do you remember any of the recipes?", "I know exactly how Mum's honey loaf ought to smell. If only I could remember how much honey went in it."],
        ["Would you go back to the Southreach?", "One day they'll open that road, and I'll be first through it with a basket."],
      ],
      bark: "Was it half a cup of honey?" },
    { id: 'nell_birthday', opens: { yearly: 'Spring 2' }, closes: { days: 1 }, feel: 'bright',
      say: "It's my birthday! I baked my own cake because nobody else does it right. Don't tell Wren I've had a slice for breakfast. She thinks it's for later.",
      more: [
        ["Did Wren get to help with the cake?", "I let her ice one petal on one rose, and it's the best rose on the cake."],
        ["Do you always bake your own birthday cake?", "Every year I say I'll not make a fuss. Every year I make a cake the size of a cartwheel. I like a fuss, love. I just like to be the one making it."],
      ],
      missed: "I baked my own birthday cake the other day. By the afternoon I was selling slices. Waste not.",
      bark: "Birthday cake. Hands off." },
    // ---- Chapter 2: the cold
    { id: 'nell_ch2_ovens', gate: { 'story.chapter': '>=2', 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "My ovens won't hold their heat. That's never happened in all my years of baking. I've put in twice the usual wood and the bread still comes out pale as Tobin's flour.",
      more: [
        ["Have you tried anything besides wood?", "Garrick brought me a shovelful of coals. Didn't say a word, just tipped them in. They held long enough for one good batch."],
        ["Will you keep the bakery open?", "I'll keep baking. When it's this cold, people need a hot loaf more than ever."],
      ],
      bark: "Bread's coming out pale again." },
    // ---- The Harvest Weigh, Year 1 (story/love_interests.md, Nell: the fork). Only when she said yes to Rusk.
    { id: 'nell_spoken_news', opens: { flag: 'nell_spoken', days: 0 }, closes: { days: 6 }, size: 2,
      say: "Rusk asked me to marry him at the Harvest Weigh! He entered a pie in my name. Awful pie. I said yes.",
      more: [
        ["How bad was Rusk's pie?", "He burnt the bottom, left the top raw and used salt instead of sugar. Tobin weighed it with a straight face. How he managed that, I'll never know."],
        ["Have you and Rusk picked a wedding date?", "We're thinking of getting married at the Frost Market. Tobin says if it isn't back by then, we'll put up a stall and hold our own. I'd marry Rusk at a stall."],
      ],
      missed: "Rusk asked me to marry him at the Harvest Weigh. Worst pie in the north and I said yes before I'd even swallowed.",
      bark: "I'm marrying Rusk!" },
  ],

  react: [
    { id: 'nell_react_faint', when: { 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 7,
      say: "I heard they had to carry you home. Take it easy for a day or two, love, and get a good meal in you." },
    { id: 'nell_react_home', when: { 'npc.knows.home': ['saw', 'heard'] }, cooldown: 10,
      say: "It's good to see smoke coming out of that chimney. I'll bet the whole place smells sweeter now it's dry." },
    { id: 'nell_react_gift', when: { 'npc.knows.gift': ['saw', 'heard'] }, cooldown: 10,
      say: "Been handing out presents, have you? Good. We could do with more of that round here." },
    { id: 'nell_react_kill', when: { 'npc.knows.kill': ['saw', 'heard'] }, once: true,
      say: "Wren came running in before I'd got the ovens hot to tell me you'd won a fight. I was just glad you came home." },
    { id: 'nell_react_bram', when: { 'npc.knows.bram': ['saw', 'heard'] }, once: true,
      say: "Bram Oakes. He bought the heel every Hearth-day, and then one week he didn't. I never knew why. I put one by for him for a month. ...Poor love." },
    { id: 'nell_react_supper_came', when: { 'npc.knows.supper': 'saw' }, cooldown: 6,
      say: "Thank you for supper, love. Do you know how long it's been since I sat down to a meal I didn't have to make?" },
    { id: 'nell_react_vow', when: { 'npc.knows.vow': ['saw', 'heard'], 'npc.vow': '!' }, once: true,
      say: "I heard about your Hearthbond! I'm trying to decide what sort of cake would do it justice." },
  ],

  situational: [
    { id: 'nell_dawn', when: { 'time.hour': '<9' },
      say: "I've been up since four. I like to have the first loaves ready before the town wakes up." },
    { id: 'nell_hearth', when: { 'time.weekday': 'Hearth' },
      say: "Hearth-day. Pies from the window. Turnip and mutton, apple, and one I'm not telling anybody about." },
    { id: 'nell_rain', when: { 'time.weather': 'rain' },
      say: "Rain's good for the crust and bad for the queue. Funny how folk will brave a downpour for a pie, though." },
    { id: 'nell_basket', when: { 'town.open.market': '!' },
      say: "The bakery's behind that gate, and the gate's shut, so it's a basket on the Bureau steps. I've sold from worse." },
    { id: 'nell_evening', when: { 'time.hour': '>=18' },
      say: "The ovens are out and I'm ready to put my feet up. Been on them since four." },
    { id: 'nell_sunday', when: { 'time.weekday': 'Sun', 'time.hour': '<12' },
      say: "Jory brings honey to the Sun-day market. I might have to elbow my way through the crowd, but I always get the first jar." },
    { id: 'nell_moonday', when: { 'time.weekday': 'Moon' },
      say: "Moon-day. Flour comes in from Tobin's, and I tell him it's pale, and he tells me it's good, and then we've both had our exercise." },
    { id: 'nell_galeday', when: { 'time.weekday': 'Gale', 'time.hour': '>=12' },
      say: "Wren's gone to watch the Gale-day wagon come in. She's always quiet when she gets back, so I give her a warm bun and leave her be." },
    { id: 'nell_starday', when: { 'time.weekday': 'Star' },
      say: "Star-day. Pastry for tomorrow's pies. If you see me with my sleeves rolled and my hair up, walk on, love. I'm at war." },
    { id: 'nell_weigh_day', when: { 'time.festival': 'harvest_weigh' },
      say: "Weigh day. My pumpkin's on the scale and Tobin's looking at it like it owes him money. Stand behind me. Look big." },
  ],

  greet: [
    { id: 'nell_greet_first', when: { 'npc.met': '!' }, say: "You're the one who moved into the old house past the plaza, aren't you? I'm Nell. I run the bakery." },
    { id: 'nell_greet_late', when: { 'time.hour': '>=21' }, say: "It's late, love. I'm up at four. Make it quick." },
    { id: 'nell_greet_again', when: { 'npc.saidToday': true }, cooldown: 2, say: "Back again? You've the look of someone who forgot to buy a loaf." },
    { id: 'nell_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "The last batch came out perfect. I'm going to be unbearable about it all day." },
    { id: 'nell_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Walk with me, love. I've got forty loaves to get out of the oven." },
    { id: 'nell_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, say: "I've got two minutes. Wren's minding the counter, unless there's any good gossip going round." },
    { id: 'nell_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "I've been thinking about my Tom today. I miss hearing him sing while I work." },
    { id: 'nell_greet_away', when: { 'npc.awayDays': '>=5' }, say: "There you are! I've been putting a bun by for you every day. The birds have done very well out of it." },
    { id: 'nell_greet_courting', when: { 'npc.courting': true }, weight: 0.8, cooldown: 3, say: "Oh, it's you. Good. I've got flour on my nose, haven't I? Leave it." },
  ],

  smalltalk: [
    { id: 'nell_chat_bread', say: "Bread's just flour that somebody bothered about." },
    { id: 'nell_chat_wren', say: "Wren's the best help I've ever had. I just wish she could keep her hands off the buns till they've cooled." },
    { id: 'nell_chat_tobin', say: "Tobin says my rye's too dark. Tobin's flour is too pale. We've had this argument for nine years and neither of us is losing." },
    { id: 'nell_chat_tavern', when: { 'flag.fork_nell': '!', 'flag.nell_spoken': '!' }, say: "I bake the bread for the tavern. Every Sun-day, Rusk comes in to pay me, then stands at the counter like there's something else he wants to say." },
    { id: 'nell_chat_dough', say: "Sore hands after kneading? Put your shoulders into it and let them do the work." },
    { id: 'nell_chat_tom', when: { 'npc.talks': '>=4' }, say: "My Tom used to sing to the dough. Awful voice. Best bread I ever made was the week after he went, and I've never forgiven it." },
    { id: 'nell_low_1', mood: 'low', say: "I burnt a whole tray this morning. I was standing right there, too. I don't know where my mind was." },
    { id: 'nell_bright_1', mood: 'bright', say: "Last time we sold out by ten, Wren did a little dance. I might've joined in for a step or two." },
    { id: 'nell_heart6_1', when: { 'npc.hearts': '>=6' }, say: "I put your loaf by before anyone's now. Don't tell the queue. The queue would riot." },
    { id: 'nell_court_1', when: { 'npc.courting': true }, say: "Wren's guessed about us. She's been humming love songs at the counter all week, and she can't hum." },
    { id: 'nell_court_2', when: { 'npc.courting': true }, say: "Sully's opened a new page in his book. I've seen it. I've told him if he writes my name in it again I'll put salt in his buns." },
    { id: 'nell_partner_1', when: { 'npc.vow': 'love' }, say: "Folk come in for bread and stay to look at me. I'm putting the price up. Looking's a ha'penny." },
    { id: 'nell_partner_2', when: { 'npc.vow': 'love' }, say: "Tobin said, “About time, Nell.” Then he said my rye was still too dark. I could've kissed him. I didn't. I've a reputation." },
    { id: 'nell_kin_1', when: { 'npc.vow': 'kin' }, say: "Your loaf goes on the family shelf now, love. I like seeing it up there with the others." },
    { id: 'nell_home_1', when: { 'npc.livesWithYou': true }, say: "I've moved the starter into your kitchen, and the big bowl and my good knife. The rest of the house is yours. The kitchen's mine. That's fair." },
    { id: 'nell_home_2', when: { 'npc.livesWithYou': true }, say: "I'm up at four and you're asleep, and I stand in the door a minute before I go. Don't tell anyone. I'm meant to be in a hurry." },
    { id: 'nell_spoken_1', when: { 'flag.nell_spoken': true }, say: "Rusk's taken to coming in to watch me knead. Says he's learning. He's not learning. He's standing there. I don't mind." },
    { id: 'nell_spoken_2', when: { 'flag.nell_spoken': true, 'time.season': 'Winter' }, say: "Wren's making me a veil for the Frost Market. It's mostly flour sack. I'm going to wear it anyway." },
  ],

  about: {
    wren: [{ id: 'nell_about_wren', say: "That girl hears a rumour before it's said. I don't know how. I've stopped asking." }],
    rusk: [{ id: 'nell_about_rusk', when: { 'flag.fork_nell': '!', 'flag.nell_spoken': '!' }, say: "Rusk pays on time and walks his customers home if they've had one too many. I like that in a man." },
      { id: 'nell_about_rusk_spoken', when: { 'flag.nell_spoken': true }, say: "Rusk? My Rusk, I'm meant to say now. It sounds daft. I say it anyway, when nobody's listening. I say it to the dough." },
      { id: 'nell_about_rusk_fork', when: { 'flag.fork_nell': true }, say: "Rusk's a good man, love. I know this hasn't been easy for him. Be kind to him, will you?" }],
    tobin: [{ id: 'nell_about_tobin', say: "Tobin's the only man in town who'll argue with me properly. I'd miss it terribly. Don't tell him." }],
    maddy: [{ id: 'nell_about_maddy', say: "Maddy's the one person in town I'd happily hand my kitchen over to. I'd still do the bread, mind." }],
    mira: [{ id: 'nell_about_mira', say: "Mira always told me the honey cake was for a colleague. I started tying a bow on it just to see her blush." }],
    garrick: [{ id: 'nell_about_garrick', say: "Garrick's coals light my ovens better than anybody's. He won't take money. I leave a loaf on his anvil. He eats it standing up, like a horse." }],
  },
  topicNames: { rusk: 'Rusk Marlow', maddy: 'Maddy Ashby' },

  barks: [
    { id: 'nell_bark_fresh', say: "Fresh out!" },
    { id: 'nell_bark_mind', say: "Mind the tray, love." },
    { id: 'nell_bark_buns', when: { 'time.hour': '<11' }, say: "Buns, still warm!" },
    { id: 'nell_bark_heel', say: "Heel's the best bit." },
  ],
};

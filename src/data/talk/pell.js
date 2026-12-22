// Pell Crane, 16, they/them: the daydreamer by the fountain, Unmarked, keeper of the festival board. Not bondable
// yet (no hearts), so their story moves on with the days and with how often you stop to talk. Chapter 1 and
// after: wishing they'd Awakened, Marten humming the fountain's tune, the Seedfair nobody holds, the board.
// Voice: "Then again, maybe not. Then again—" (story/townsfolk.md)
// Their two old lines were barks; they moved to small talk with the same ids.
// Format and rules: TALK_SYSTEM.md §6 and §13. Ids are permanent once shipped; change the words, never the id.
export default {
  id: 'pell',
  gossipDelay: 2, // days before news reaches them (TALK_SYSTEM.md §9)
  temper: { bright: 2, fine: 5, low: 2, busy: 1, cloud: 'bright' }, // morning mood (systems/life.js); clouds make good drawing light

  beats: [
    { id: 'pell_wish', gate: { 'npc.talks': '>=1' },
      say: "Do you ever wish you hadn't Awakened? Sometimes I wish I'd got a Mark. Then again, maybe I like things as they are.",
      more: [
        ["What sort of Mark would you want?", "If I had a Mark, I'd want a little one that did something useful, like warming up my tea or finding lost socks."],
        ["Is your grandpa glad you're Unmarked?", "He says I'm lucky. I can still choose what I want to be. The Bureau never got to choose for me."],
      ],
      bark: "What would my Mark do?" },
    { id: 'pell_hum', gate: { 'npc.talks': '>=3' },
      say: "Grandpa hums by the fountain when he thinks nobody's listening. Always the same tune. He says the fountain taught it to him.",
      more: [
        ["What did the fountain sound like?", "Grandpa's eighty-eight now. He says when he was a boy the fountain sang like a happy kettle. I'd love to hear that."],
        ["How do you remember the fountain tune?", "I draw birds on the page to help me remember the tune. The high notes go up in the branches and the low ones sit on the ground."],
      ],
      bark: "Grandpa's humming the fountain song." },
    { id: 'pell_seedfair', opens: { yearly: 'Spring 10' }, closes: { days: 1 }, when: { 'flag.ch2_started': '!' },
      say: "Today used to be the Seedfair. Everyone swapped seeds and lied about their gardens. Grandpa won “best liar” three years running.",
      more: [
        ["When was the last Seedfair?", "We haven't had a proper one since I was little. Grandpa and I did trade seeds in the kitchen this morning. One each."],
        ["I'd count that as a Seedfair.", "Really? Maybe next year we could get a few more people to join in."],
      ],
      missed: "Grandpa and I had our own little Seedfair in the kitchen. Two people, one seed apiece.",
      bark: "Seedfair! A small one." },
    { id: 'pell_board', gate: { 'npc.talks': '>=5', 'flag.grounds_sank': '!' },
      say: "Have you seen the board at the Festival Grounds? Someone's crossed out every fair, and someone's written them all back in.",
      more: [
        ["How often do the fairs get crossed out?", "Every week it's the same. Someone crosses out the names and someone else puts them back. I wonder who'll give up first."],
        ["Who keeps putting the fairs back?", "Well... whoever it is, their handwriting's getting better every week."],
      ],
      bark: "The fairs are back on the board!" },
    // ---- Chapter 2: drawing the arrivals, the board going down with the grounds, a new board
    { id: 'pell_ch2_accurate', feel: 'bright', opens: { flag: 'reassayed', days: 0 }, closes: { days: 3 },
      say: "I drew everyone who got off the wagon. The Commander was easy because she stood still. The High Assessor called my drawing “accurate”. What a lovely word!",
      more: [
        ["Did Lyle sit still for his portrait?", "Not for a second. He kept fidgeting, so I drew his cloak flapping out behind him like a flag."],
        ["Did Marten like your wagon sketches?", "He said the last time the capital sent officers, nobody wanted to remember their faces. He wouldn't tell me why."],
      ],
      missed: "I drew everybody off the wagon, you know. The High Assessor looked and said “accurate”. I've been glowing for days.",
      bark: "She liked my drawing!" },
    { id: 'pell_ch2_board', size: 3, feel: 'low', opens: { flag: 'grounds_sank', days: 0 }, closes: { days: 3 },
      say: "The festival board went down with the grounds. Every last fair went with it.",
      more: [
        ["Did you help keep the festival board?", "Every week someone crossed out all the fairs. I'd wait till they were gone and write the names right back in."],
        ["Will you put up another festival list?", "I know people have bigger things to worry about now. I still want to find somewhere to put the list."],
      ],
      missed: "The festival board went down with the grounds. I used to write the fairs back on it every week. I miss doing that.",
      bark: "We lost the festival board." },
    // The fountain is dead for one day, the day after the cold begins (Story2.fountainDead).
    { id: 'pell_ch2_fountain_cold', feel: 'low', opens: { flag: 'cold_began', days: 1 }, closes: { days: 1 },
      say: "Grandpa put his hand on the fountain rim today and went quiet. Usually he'd be halfway through telling me how it used to sing.",
      more: [
        ["How did the fountain feel to you?", "I put my hand on the stone too. It was cold. For the first time in my life it felt like any other fountain."],
        ["Will you stay by the cold fountain?", "I'd like to wait until the stone warms up, but I'd better get Grandpa something hot to eat first."],
      ],
      missed: "The fountain went cold for a whole day. Grandpa sat beside it without humming once.",
      bark: "Even Grandpa's gone quiet." },
    { id: 'pell_ch2_paper_board', gate: { 'quest.q2_cold': 'done', 'npc.talks': '>=2' },
      say: "I've pinned a new festival list to the fountain. Wren says a fountain isn't a noticeboard. It is now.",
      more: [
        ["Which fairs made the new list?", "I wrote down every fair I could remember, even the ones we haven't held in years. I left room in case Grandpa remembers more."],
        ["Has anyone crossed a fair off the list?", "I keep going back to check the list. So far nobody's crossed out a single fair."],
      ],
      bark: "Have you seen my new board?" },
  ],

  react: [
    { id: 'pell_react_koi', when: { 'npc.knows.koi': ['saw', 'heard'] }, once: true,
      say: "You caught a Moon Koi! Tell me exactly what it looked like. I want to get the fins right." },
    { id: 'pell_react_home', when: { 'npc.knows.home': ['saw', 'heard'] }, once: true,
      say: "Bram's house has smoke coming out of it! I drew it this morning. With the smoke. Finally, with the smoke." },
    { id: 'pell_react_pet', when: { 'npc.knows.pet': ['saw', 'heard'] }, once: true,
      say: "Your animal sat with me by the fountain for an hour. We didn't talk. It was nice." },
    { id: 'pell_react_gate', when: { 'npc.knows.gate': ['saw', 'heard'] }, cooldown: 10,
      say: "What's it like inside a gate? Grandpa says don't ask. I'm asking you, not him." },
    { id: 'pell_react_rank', when: { 'npc.knows.rank': ['saw', 'heard'], 'you.rank': '!=E' },
      say: "What does it feel like when the crystal changes your rank? I wouldn't know what it feels like to put a hand on one." },
    { id: 'pell_react_faint', when: { 'npc.knows.faint': ['saw', 'heard'] }, cooldown: 7,
      say: "Wren says they had to carry you home. Are you feeling any better?",
      more: [["Better now, thanks.", "Good. Wren gave me three different versions. In one of them you were dead."]] },
    { id: 'pell_react_trial', when: { 'npc.knows.trial': ['saw', 'heard'] }, cooldown: 10,
      say: "I saw your name on the board at the ring. Somebody's drawn a little sword beside it. That might've been me." },
    // Supper at the house (systems/supper.js): the town hears who came.
    { id: 'pell_react_supper', when: { 'npc.knows.supper': 'heard' }, cooldown: 10,
      say: "I drew your house the night you had people over. I could hear everyone laughing all the way down the lane." },
    { id: 'pell_react_bram', when: { 'npc.knows.bram': ['saw', 'heard'] }, once: true,
      say: "I used to draw Bram's house with an empty window. Now I put him in it, the way Tobin remembers him. I haven't got his face quite right yet." },
  ],

  situational: [
    { id: 'pell_starday', when: { 'time.weekday': 'Star', 'time.hour': '>=15' },
      say: "Star-day! Stories on Tobin's porch after dark. He tells them wrong and I don't correct him. Much." },
    { id: 'pell_hearthday', when: { 'time.weekday': 'Hearth' },
      say: "I cook for Grandpa on Hearth-days. He says my suppers are as unpredictable as the weather, but he always cleans his plate." },
    { id: 'pell_moonday', when: { 'time.weekday': 'Moon', 'time.hour': '>=15' },
      say: "Lantern night with Wren. If the high windows light up, that was me. If they don't, that was also me." },
    { id: 'pell_lunch', when: { 'time.hour': 12 }, say: "Mira eats lunch by the fountain at twelve. She always says hello to the fountain first. I think that's polite." },
    { id: 'pell_morning', when: { 'time.hour': '<10' }, say: "I like drawing people first thing in the morning, before they're awake enough to pose." },
    { id: 'pell_night', when: { 'time.hour': '>=20' }, say: "Grandpa'll want his tea soon. He says nights are too quiet without the fountain. He says it every night." },
    { id: 'pell_cloud', when: { 'time.weather': 'cloud' }, say: "Clouds today. Good for drawing. Nothing has a shadow to argue with." },
    { id: 'pell_ch2_seedfair', when: { 'story.chapter': '>=2', 'flag.ch3_done': '!', 'time.season': 'Spring', 'time.day': 10, 'time.festival': '!' },
      say: "Today would've been the Seedfair. Grandpa and I wanted to swap seeds again. Everybody else was busy, so we swapped two to make up for it." },
    { id: 'pell_ch2_charcoal', when: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' },
      say: "My charcoal's gone brittle. Too cold. Everything I draw this week has cracks in it. Then again, maybe that's right." },
    { id: 'pell_ch2_starday', when: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!', 'time.weekday': 'Star', 'time.hour': '>=15' },
      say: "Everyone's coming to hear Tobin's Star-day stories, even the people who hate stories. He's got the warmest porch in town." },
  ],

  greet: [
    { id: 'pell_greet_first', when: { 'npc.met': '!' },
      say: "Oh, hello! I'm Pell. If you're looking for me, I'm usually the one drawing by the fountain." },
    { id: 'pell_greet_away', when: { 'npc.awayDays': '>=5' }, say: "You've been gone a while. The fountain didn't say anything. It never does. I noticed, though." },
    { id: 'pell_greet_again_1', when: { 'npc.saidToday': true }, cooldown: 2,
      say: "Hello again! I was just thinking about how I'd draw you. That sounds a bit odd when I say it out loud." },
    { id: 'pell_greet_again_2', when: { 'npc.saidToday': true }, cooldown: 2, say: "You're back! The fountain and I were enjoying a bit of peace and quiet. Come and join us." },
    { id: 'pell_greet_ch2_cold', when: { 'flag.grounds_sank': true, 'flag.ch3_done': '!', 'place.spot': 'fountain_side' }, say: "Hello. Come sit with me. The stone's cold, but there's plenty of room." },
    // Today's mood (TALK_SYSTEM.md §9). Weight 0.5 lets the first, away and "again" greetings win when they apply.
    { id: 'pell_greet_bright_1', mood: 'bright', weight: 0.5, cooldown: 3, say: "Wait, right there! The light's perfect. I can sketch while we talk, can't I?" },
    { id: 'pell_greet_bright_2', mood: 'bright', weight: 0.5, cooldown: 3, say: "Oh, it's you! I've drawn six people today and they all looked happy. Then again, I was drawing them happy." },
    { id: 'pell_greet_low_1', mood: 'low', weight: 0.5, cooldown: 3, say: "I'm giving the sketchbook a rest today. Would you sit with me for a bit?" },
    { id: 'pell_greet_low_2', mood: 'low', weight: 0.5, cooldown: 3, say: "Oh. Hi. Sorry, I was somewhere else. Somewhere a bit further off than usual." },
    { id: 'pell_greet_busy_1', mood: 'busy', weight: 0.5, cooldown: 3, say: "Hold still a second... There! Sorry, the light caught your nose just right and I had to draw it." },
    { id: 'pell_greet_busy_2', mood: 'busy', weight: 0.5, cooldown: 3, say: "Hello! I'm minding Kit. Kit's minding a spoon. Talk quickly, before one of them moves." },
  ],

  smalltalk: [
    { id: 'pell_bark_1', say: "I wish I'd Awakened. Then again, maybe not." },
    { id: 'pell_bark_2', say: "The fountain used to sing before the Sundering. Grandpa swears it." },
    { id: 'pell_chat_fishing', say: "I sit here because everybody passes the fountain eventually. It's like fishing, but for people." },
    { id: 'pell_chat_songs', say: "Calder's taught me four songs so far. Well, one song and three different endings." },
    { id: 'pell_chat_kit', say: "I mind Kit Whitlock sometimes. He's six. He steals spoons. I've never found where he keeps them." },
    { id: 'pell_chat_bell', say: "Grandpa was the bell-ringer when he was a boy. He still wakes at five to ring a bell that isn't there." },
    { id: 'pell_ch2_sorry', when: { 'story.chapter': '>=2', 'flag.reassayed': true }, say: "Percy asked what rank I am. I said I haven't got one. He said “oh, I'm so sorry”. I said don't be. He was anyway. He's nice." },
    { id: 'pell_ch2_pages', when: { 'story.chapter': '>=2', 'quest.q2_price': ['active', 'done'] }, say: "The Guildmaster offered to buy my whole sketchbook. He wasn't interested in the drawings, just the names under them. I keep it under my pillow now." },
    { id: 'pell_ch2_spelt', when: { 'flag.ch2_done': true }, say: "The woman from the tower read my list of fairs twice. She said I'd spelt Lanternfall correctly. I think that's high praise." },
    { id: 'pell_ch2_soot', when: { 'story.chapter': '>=2', 'flag.lantern_returned': true }, say: "Tobin says that black cat on your step is Soot, the one from the cottage windowsill. I've tried to draw her nine times. She always leaves halfway through." },
    { id: 'pell_low_1', mood: 'low', say: "I tried to draw the fountain singing. You can't draw a sound. I've used up four pages finding that out.",
      more: [
        ["Could you draw a bird singing instead?", "Oh! Maybe I could draw the birds round the fountain. You can almost hear them if you get the beaks right."],
      ] },
  ],

  topicNames: { marten: 'Marten' },

  about: {
    wren: [{ id: 'pell_about_wren', say: "Wren's my best friend. I draw the faces and she tells me everyone's name, birthday and favourite bun." }],
    tobin: [{ id: 'pell_about_tobin', say: "Tobin tells the same stories every Star-day. They change a little every time. I think that's how stories stay alive." }],
    mira: [{ id: 'pell_about_mira', say: "Mira asked if I'd ever been assessed. I said no. She said “good”. Then she said “sorry”. Then she bought me a bun." }],
    garrick: [{ id: 'pell_about_garrick', say: "I drew Garrick. He said his nose isn't that big. I said it's that big in real life too. He laughed, I think. It sounded like a cough." }],
    marten: [{ id: 'pell_about_marten', say: "Grandpa's eighty-eight. He plays chess with Tobin every Hearth-day and loses. He's much better than that. I've played him." }],
    percy: [{ id: 'pell_about_percy', when: { 'story.chapter': '>=2', 'flag.reassayed': true }, say: "I drew Percy. He asked me to make his chin stronger. I left it the same. He said “that's much better”. People don't look at drawings very hard." }],
    lisle: [{ id: 'pell_about_lisle', when: { 'story.chapter': '>=2', 'flag.reassayed': true }, say: "She's Unmarked like me, and she went all the way to the capital and became High Assessor. I keep wondering what I could do." }],
    calloway: [{ id: 'pell_about_calloway', when: { 'story.chapter': '>=2', 'quest.q2_lessons': ['active', 'done'] }, say: "The Commander let me draw the ring from the stakes. She said I've a steady hand and I'm wasting it on pictures. Then she looked at the picture for a long time." }],
    thessaly: [{ id: 'pell_about_thessaly', when: { 'flag.ch2_done': true }, say: "Grandpa says he saw lights in the tower every night for years. When I asked why he never told me, he said I'd never asked." }],
  },

  barks: [
    { id: 'pell_bark_again', say: "Where'd I put my charcoal?" },
    { id: 'pell_bark_still', say: "Hold still. Drawing you." },
    { id: 'pell_bark_fountain', say: "Sing, fountain. Go on." },
    { id: 'pell_bark_hello', say: "Hello, passer-by." },
    { id: 'pell_bark_ch2_board', when: { 'quest.q2_cold': 'done', 'flag.ch3_done': '!' }, say: "Come read my new festival list!" },
    { id: 'pell_bark_ch2_charcoal', when: { 'quest.q2_cold': ['active', 'done'], 'flag.ch3_done': '!' }, say: "Cold hands. Cracked charcoal." },
  ],
};

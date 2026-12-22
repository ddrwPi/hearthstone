// Two to four lines between townsfolk standing together (TALK_SYSTEM.md §6, §10). They play as speech above their
// heads (src/systems/voices.js) when everyone who speaks is standing at `where`, `when` holds (tested against the
// first speaker's facts) and you are within 6 tiles: one exchange per pair a day, each with a cooldown (default 5
// days, field `cooldown`); the most specific `when` wins. The lint checks that the schedules in npcs.js (and `week`)
// really put them there at those hours, and that anyone who comes with a flag (`hideUntilFlag`) is waited for.
// Where people meet. Chapter 1: the fountain from 19:00 (Garrick and Pell) and 20:00 (Tobin too); the fountain at
// noon (Mira and Pell); the west end of the plaza at noon (Garrick and Hollis). Chapter 2 adds: the fountain at noon
// (Lisle daily; Percy on Sun-, Moon- and Root-day, and Gale-day from ten); the east plaza at noon (Tobin and Gaunt);
// Percy's Hearth-day round (Tobin's at ten, the forge at one, the apothecary at three); the Academy yard on
// Ember-day (Percy and Calloway); the inn front at dawn and from six (Percy, Lisle, Calloway, Gaunt). Thessaly, at
// the Artisan gate, shares her spot with nobody yet. The week (npcs.js `week`) adds: the pond at eight on Hearth-day
// (Garrick and Lio); the plaza market on Sun-day (Tobin all day, Garrick at eleven, Wren from one); the Bureau desk at
// eleven on Gale-day (Wren and Mira); Wren and Pell's lantern round on Moon-day nights (the west plaza at seven with
// Hollis, the south plaza at eight, Tobin's at nine); Tobin's at ten on Hearth-day (Pell); the south plaza at one on
// Hearth-day (Mira and Lio); Tobin's porch on Star-day from seven (Pell); the pond on Root-day afternoons while the
// bathhouse is shut (Tobin and Hollis); the west gate at dusk on Moon-day (Lio and Sable). Meetings inside a district
// (the bathhouse, the tavern, Jory's cart, the wagon) wait for it to open, and the lint only counts the fallback.
const COACH = { 'story.chapter': '>=2', 'flag.coach_arrived': true }; // Percy, Lisle and Calloway have come
const GAUNT = { 'story.chapter': '>=2', 'flag.gaunt_arrived': true }; // and the Guildmaster
const ACADEMY = ['active', 'done']; // quest.q2_lessons: the Academy has opened
const BRAM = ['saw', 'heard']; // npc.knows.bram: the news of who the Warden was has reached the first speaker

export default [
  // Garrick and Tobin, the fountain, 20:00
  { id: 'x_fountain_eaten', who: ['garrick', 'tobin'], where: 'fountain_side', when: { 'time.hour': '>=20' },
    lines: [['tobin', "Have you eaten today?"], ['garrick', "Yes."], ['tobin', "Liar."], ['garrick', "...Is there stew?"]] },
  { id: 'x_fountain_breeze', who: ['garrick', 'tobin'], where: 'fountain_side', when: { 'time.hour': '>=20' },
    lines: [['tobin', "Nice evening."], ['garrick', "Mm."], ['tobin', "Bit of a breeze."], ['garrick', "Mm."]] },
  { id: 'x_fountain_forge_day', who: ['garrick', 'tobin'], where: 'fountain_side', when: { 'time.hour': '>=20', 'time.weekday': 'Ember' },
    lines: [['tobin', "Ember-day, forge-day. My grandmother used to say that."], ['garrick', "Your grandmother said everything."], ['tobin', "She did. Mostly true, too."]] },
  { id: 'x_fountain_rain', who: ['garrick', 'tobin'], where: 'fountain_side', when: { 'time.hour': '>=20', 'time.weather': 'rain' },
    lines: [['tobin', "Rain."], ['garrick', "Rain."], ['tobin', "Good for turnips."], ['garrick', "According to you, everything's good for turnips."]] },
  { id: 'x_fountain_tremor', who: ['garrick', 'tobin'], where: 'fountain_side', when: { 'time.hour': '>=20', 'quest.q_faces': 'done', 'flag.warden_defeated': '!' },
    lines: [['tobin', "I felt that last tremor in my teeth."], ['garrick', "It knocked my tongs off the wall."], ['tobin', "Something's waking in that wood."], ['garrick', "Something's always waking in that wood."]] },
  { id: 'x_fountain_chimney', who: ['garrick', 'tobin', 'pell'], where: 'fountain_side', when: { 'time.hour': '>=20', 'you.home': '>=1' },
    lines: [['pell', "Do you think the fountain will ever sing again?"], ['tobin', "Stranger things have happened."], ['garrick', "Name one."], ['tobin', "Smoke out of Bram's chimney."]] },
  // Pell and Tobin, the fountain, 20:00
  { id: 'x_fountain_kettle', who: ['pell', 'tobin'], where: 'fountain_side', when: { 'time.hour': '>=20' },
    lines: [['pell', "Tell the one about the kettle."], ['tobin', "Which kettle?"], ['pell', "The fountain one."], ['tobin', "Ask your grandfather. He tells it better. Don't tell him I said so."]] },
  // Pell and Garrick, the fountain, 19:00
  { id: 'x_fountain_hands', who: ['pell', 'garrick'], where: 'fountain_side', when: { 'time.hour': 19 },
    lines: [['pell', "Can I draw your hands?"], ['garrick', "No."], ['pell', "I already did."], ['garrick', "...Show me."]] },
  // Mira and Pell, the fountain at noon
  { id: 'x_fountain_hello', who: ['mira', 'pell'], where: 'fountain_side', when: { 'time.hour': 12 },
    lines: [['mira', "Good afternoon, fountain."], ['pell', "It says hello back."], ['mira', "Does it?"], ['pell', "Not out loud. It's shy."]] },
  { id: 'x_fountain_measured', who: ['mira', 'pell'], where: 'fountain_side', when: { 'time.hour': 12 },
    lines: [['pell', "Could the crystal measure me?"], ['mira', "It only measures Marks."], ['pell', "So I'd come out blank?"], ['mira', "It'd stay dark, Pell. It can't tell me a thing about you."]] },
  { id: 'x_fountain_post', who: ['mira', 'pell'], where: 'fountain_side', when: { 'time.hour': 12, 'time.weekday': 'Gale' },
    lines: [['pell', "Bad news in the post?"], ['mira', "A whole week's worth."], ['pell', "Do you want half my bun?"], ['mira', "...Yes. Thank you. Yes."]] },
  // Garrick and Hollis, the west end of the plaza at noon
  { id: 'x_plaza_tavern', who: ['hollis', 'garrick'], where: 'plaza_w', when: { 'time.hour': 12, 'flag.leisure_shut': '!' }, // not once the tavern is roped off
    lines: [['hollis', "Fancy a drink at the tavern on Hearth-day?"], ['garrick', "No."], ['hollis', "Next Hearth-day?"], ['garrick', "Also no."]] },
  { id: 'x_plaza_thanks', who: ['hollis', 'garrick'], where: 'plaza_w', when: { 'time.hour': 12 },
    lines: [['hollis', "Garrick, about the day you carried me out..."], ['garrick', "You've thanked me."], ['hollis', "Properly, though?"], ['garrick', "Every day. Stop."]] },
  { id: 'x_plaza_hinge', who: ['hollis', 'garrick'], where: 'plaza_w', when: { 'time.hour': 12 },
    lines: [['hollis', "Can you fix this squeaky hinge?"], ['garrick', "When did you last oil it? Ten years ago?"], ['hollis', "I've been busy!"], ['garrick', "Hmph. Leave it."]] },
  // ---- Chapter 2 ----
  // Mira and Lisle, the fountain at noon (luncheon)
  { id: 'x_fountain_pen', who: ['lisle', 'mira'], where: 'fountain_side', when: { ...COACH, 'time.hour': 12 },
    lines: [['lisle', "We agreed not to discuss work, Ashdown."], ['mira', "I haven't said a word."], ['lisle', "You've been holding your pen for nine minutes."], ['mira', "...It's a lunch pen."]] },
  { id: 'x_fountain_egg', who: ['mira', 'lisle'], where: 'fountain_side', when: { ...COACH, 'time.hour': 12 },
    lines: [['mira', "Do you always have a boiled egg for lunch?"], ['lisle', "Six minutes in boiling water. Perfect every time."], ['mira', "I've never heard you speak so fondly of anything."], ['lisle', "I trust that won't go in your report."]] },
  // Lisle and Pell, the fountain at noon
  { id: 'x_fountain_stairs', who: ['pell', 'lisle'], where: 'fountain_side', when: { ...COACH, 'time.hour': 12 },
    lines: [['pell', "Is it true you haven't got a Mark?"], ['lisle', "Quite true. I climbed the steps to the Bureau anyway."], ['pell', "All the way up?"], ['lisle', "Four hundred and twelve of them. I counted."]] },
  // Mira and Percy, the fountain at noon (his Sun-, Moon- and Root-days)
  { id: 'x_fountain_motto', who: ['percy', 'mira'], where: 'fountain_side', when: { ...COACH, 'time.hour': 12 },
    lines: [['percy', "Assessor! I've had the motto of House Lyle translated."], ['mira', "Oh! What does it say?"], ['percy', "Apparently it means 'Mind the step.'"], ['mira', "Sound advice. I tripped coming out of the Bureau this morning."]] },
  { id: 'x_fountain_gap', who: ['percy', 'mira'], where: 'fountain_side', when: { ...COACH, 'flag.lantern_returned': true, 'npc.knows.bram': BRAM, 'time.hour': 12 },
    lines: [['percy', "I couldn't bring myself to call Bram a monster in my report."], ['mira', "I couldn't either. I crossed out 'absent' in his file."], ['percy', "What did you put instead?"], ['mira', "'Here.' He was here the whole time."]] },
  // Percy and Pell, the fountain on Gale-day morning (the letter home)
  { id: 'x_fountain_drafts', who: ['pell', 'percy'], where: 'fountain_side', when: { ...COACH, 'time.weekday': 'Gale', 'time.hour': '<12' },
    lines: [['pell', "What are you writing?"], ['percy', "My fourth draft of a letter to Mother. It says I'm doing well."], ['pell', "What did the first three say?"], ['percy', "The same thing, in considerably more words."]] },
  // Percy's Hearth-day inspection: Tobin's at ten, the forge at one, the apothecary at three
  { id: 'x_store_ink', who: ['percy', 'tobin'], where: 'store_front', when: { ...COACH, 'time.weekday': 'Hearth', 'time.hour': 10 },
    lines: [['percy', "I've written my verdict on your turnips in purple ink, sir."], ['tobin', "Did you know they make that ink out of turnips?"], ['percy', "They most certainly do not!"], ['tobin', "Then why's the bottom of my stewpot purple?"]] },
  { id: 'x_forge_post', who: ['percy', 'garrick'], where: 'forge_front', when: { ...COACH, 'time.weekday': 'Hearth', 'time.hour': 13 },
    lines: [['percy', "There's a tiny chip in my sword. Hardly worth your time."], ['garrick', "What'd you hit?"], ['percy', "A fence post. It moved."], ['garrick', "Posts don't move. Leave the sword here. Keep that elbow in next time."]] },
  { id: 'x_apoth_honey', who: ['lio', 'percy'], where: 'apoth_front', when: { ...COACH, 'time.weekday': 'Hearth', 'time.hour': 15 },
    lines: [['lio', "Here for the inspection? Want some tea? It's mostly honey."], ['percy', "Mostly? What else is in it?"], ['lio', "Mendleaf. It'll settle your nerves."], ['percy', "Are my hands shaking that badly?"]] },
  // Tobin and Gaunt, the east plaza at noon (market)
  { id: 'x_plaza_barrow', who: ['gaunt', 'tobin'], where: 'plaza_e', when: { ...GAUNT, 'time.hour': 12 },
    lines: [['gaunt', "How much for the whole barrow, friend? Turnips and all."], ['tobin', "Not for sale."], ['gaunt', "Everything's for sale, Mr Reed."], ['tobin', "Then buy a “no”. I've got plenty of those."]] },
  { id: 'x_plaza_goat', who: ['tobin', 'gaunt'], where: 'plaza_e', when: { ...GAUNT, 'time.weekday': 'Sun', 'time.hour': 12 },
    lines: [['tobin', "That your goat?"], ['gaunt', "Bought her this morning. A bargain, too."], ['tobin', "She's eating your hat."], ['gaunt', "Ah. That was an expensive hat."]] },
  // Percy and Calloway, the Academy yard on Ember-day (drills, then her letter)
  { id: 'x_academy_feet', who: ['calloway', 'percy'], where: 'academy_yard', when: { ...COACH, 'quest.q2_lessons': ACADEMY, 'time.weekday': 'Ember', 'time.hour': '<12' },
    lines: [['calloway', "Lyle. Feet."], ['percy', "They're both here, Commander."], ['calloway', "That's the trouble. One of them goes forward."], ['percy', "...Which one?"]] },
  { id: 'x_academy_letter', who: ['percy', 'calloway'], where: 'academy_yard', when: { ...COACH, 'quest.q2_lessons': ACADEMY, 'time.weekday': 'Ember', 'time.hour': '>=12' },
    lines: [['percy', "Commander, is that a letter from your daughter?"], ['calloway', "Laps."], ['percy', "I only wanted to ask if she's well."], ['calloway', "She's well. ...Thank you. Laps."]] },
  // The inn front in the evening: the lodgers
  { id: 'x_inn_bowl', who: ['gaunt', 'percy'], where: 'inn_front', when: { ...GAUNT, 'time.hour': '>=18' },
    lines: [['gaunt', "Young Lyle! Did Mother Agathe give you the large bowl?"], ['percy', "Two of them. She says I'm peaky."], ['gaunt', "I offered her a silver for the large bowl. She said it wasn't for sale."], ['percy', "Perhaps try being peaky."]] },
  { id: 'x_inn_column', who: ['calloway', 'lisle'], where: 'inn_front', when: { ...COACH, 'npc.knows.bram': BRAM, 'time.hour': '>=18' },
    lines: [['calloway', "They say the Warden was a local man."], ['lisle', "Bram Oakes. I've added a column for his service to the town."], ['calloway', "What's in it?"], ['lisle', "Ten years. I left the space for his rank blank."]] },
  // The old hands on the new arrivals: the fountain at 20:00, the west plaza at noon
  { id: 'x_fountain_bread', who: ['tobin', 'garrick'], where: 'fountain_side', when: { ...COACH, 'time.hour': '>=20' },
    lines: [['tobin', "Three new mouths to feed and none of them will touch a turnip."], ['garrick', "The boy ate one."], ['tobin', "He did?"], ['garrick', "He ate the bread you hid it in. You should've seen his face."]] },
  { id: 'x_plaza_asking', who: ['hollis', 'garrick'], where: 'plaza_w', when: { ...COACH, 'quest.q2_lessons': ACADEMY, 'time.hour': 12 },
    lines: [['hollis', "The Commander was asking after you again."], ['garrick', "No."], ['hollis', "She hasn't even asked you for anything yet."], ['garrick', "She will. The answer's still no."]] },
  // ---- The week ----
  // Hearth-day: Garrick fishing, Lio at the pond at dawn
  { id: 'x_pond_whisper', who: ['lio', 'garrick'], where: 'pond', when: { 'time.weekday': 'Hearth', 'time.hour': 8 },
    lines: [['lio', "Morning! Anything biting?"], ['garrick', "They were, till you started talking."], ['lio', "Fish can't hear. ...Can they? I'll whisper."], ['garrick', "Whisper further off."]] },
  // Root-day: the Soakers, with the bathhouse shut
  { id: 'x_pond_soakers', who: ['hollis', 'tobin'], where: 'pond', when: { 'time.weekday': 'Root', 'time.hour': '>=14' },
    lines: [['hollis', "Sully not coming?"], ['tobin', "Says a pond's beneath a bathhouse keeper."], ['hollis', "There's a frog on my foot."], ['tobin', "Then it's a Soaker now. Hush and soak."]] },
  // Sun-day: the plaza market
  { id: 'x_market_ore', who: ['tobin', 'garrick'], where: 'plaza_e', when: { 'time.weekday': 'Sun', 'time.hour': 11 },
    lines: [['tobin', "Did you buy that ore from Jory?"], ['garrick', "He wanted double."], ['tobin', "I bet you talked him down."], ['garrick', "I paid double. His cart needs a new wheel. Keep it to yourself."]] },
  { id: 'x_market_news', who: ['wren', 'tobin'], where: 'plaza_e', when: { 'time.weekday': 'Sun', 'time.hour': '>=13' },
    lines: [['wren', "Did you hear what happened at Jory's cart?"], ['tobin', "He sold something?"], ['wren', "He gave something away!"], ['tobin', "Now that I don't believe."]] },
  // Gale-day: the post, sorted at the Bureau desk
  { id: 'x_bureau_ashby', who: ['wren', 'mira'], where: 'bureau_desk', when: { 'time.weekday': 'Gale', 'time.hour': 11 },
    lines: [['wren', "Any post for the Ashbys?"], ['mira', "I'm sorry, Wren. I checked twice."], ['wren', "He's busy. The capital's very busy."], ['mira', "...I'll look a third time. Letters stick together."]] },
  // Moon-day night: Wren and Pell light the window lanterns
  { id: 'x_plaza_ladder', who: ['wren', 'hollis', 'pell'], where: 'plaza_w', when: { 'time.weekday': 'Moon', 'time.hour': 19 },
    lines: [['wren', "Hollis! Hold the ladder?"], ['hollis', "I'll hold it. I won't go up it."], ['pell', "Nobody asked you to go up it."], ['hollis', "Good. The lantern looks lovely from down here."]] },
  { id: 'x_plaza_lanterns', who: ['pell', 'wren'], where: 'plaza_s', when: { 'time.weekday': 'Moon', 'time.hour': 20 },
    lines: [['pell', "Why do we light the window lanterns?"], ['wren', "So people can find their way home."], ['pell', "Everyone's already home."], ['wren', "Then it's working."]] },
  { id: 'x_store_window', who: ['wren', 'tobin', 'pell'], where: 'store_front', when: { 'time.weekday': 'Moon', 'time.hour': 21 },
    lines: [['wren', "Which window gets the lantern, Tobin?"], ['tobin', "The top one. That was Maisie's. She liked the view of the plaza."], ['pell', "We always do the top one."], ['tobin', "I know. Thank you."]] },
  // Hearth-day: Pell shopping for Grandpa's supper; Mira's baking, read about in the plaza
  { id: 'x_store_supper', who: ['pell', 'tobin'], where: 'store_front', when: { 'time.weekday': 'Hearth', 'time.hour': 10 },
    lines: [['pell', "What can I cook for Grandpa that's hard to ruin?"], ['tobin', "Turnips."], ['pell', "I've ruined turnips."], ['tobin', "Nobody ruins turnips. ...Show me what you did."]] },
  { id: 'x_plaza_loaf', who: ['lio', 'mira'], where: 'plaza_s', when: { 'time.weekday': 'Hearth', 'time.hour': 13 },
    lines: [['lio', "Is that... bread?"], ['mira', "It was supposed to be."], ['lio', "Can I have some? For the birds! Well, mostly for me."], ['mira', "Take the lot. I'm going back to my book. At least I can't burn that."]] },
  // Star-day: stories on Tobin's porch
  { id: 'x_porch_doors', who: ['pell', 'tobin'], where: 'store_porch', when: { 'time.weekday': 'Star', 'time.hour': '>=19' },
    lines: [['pell', "Tell the one with the three doors."], ['tobin', "I told you that one last Star-day."], ['pell', "Tell it again, but get it all wrong. I'll draw it."], ['tobin', "Oh, I can do that. Sit down."]] },
  // Moon-day dusk: Lio out foraging past Sable's gate (Chapter 2)
  { id: 'x_gate_goat', who: ['sable', 'lio'], where: 'gate_w', when: { 'story.chapter': '>=2', 'time.weekday': 'Moon', 'time.hour': [17, 18] },
    lines: [['sable', "Out gathering herbs again?"], ['lio', "Moonpetals open at dusk! I'll be back before dark. I always am!"], ['sable', "I know. You crash about like a lost goat. I listen for it."], ['lio', "...That's nearly nice."]] },

  // ---- Step 4e: the townsfolk placed in town meet where their weeks cross (story/townsfolk.md, "Who's close to whom").
  // Placeholders for Drew. Where the meeting is inside a shut-by-default district, the fallback spot is the one used.
  { id: 'x_nell_wren_tray', who: ['nell', 'wren'], where: 'plaza_n', when: { 'time.hour': '<11' },
    lines: [['nell', "Hands off the cooling rack."], ['wren', "I only took one bun!"], ['nell', "You took two."], ['wren', "One for each hand."]] },
  { id: 'x_nell_wren_rusk', who: ['nell', 'wren'], where: 'plaza_n', when: { 'time.hour': '<11', 'time.weekday': 'Sun' },
    lines: [['wren', "Rusk'll be in for his bun soon."], ['nell', "Rusk buys bread for the tavern."], ['wren', "He buys a bun as well. And stands there."], ['nell', "Sweep the step, Wren."]] },
  { id: 'x_marten_pell_verse', who: ['marten', 'pell'], where: 'fountain_side', when: { 'time.hour': '<12' },
    lines: [['marten', "How did the spring verse go? Dum, de-dum..."], ['pell', "You sang it yesterday, Grandpa."], ['marten', "Did I? Sing it back to me, then."], ['pell', "...Dum, de-dum."]] },
  { id: 'x_marten_pell_lunch', who: ['marten', 'pell'], where: 'fountain_side', when: { 'time.hour': '>=14' },
    lines: [['pell', "Did you eat the lunch I left?"], ['marten', "Every bite."], ['pell', "It's still in your pocket."], ['marten', "Oh. Then I'd better get started."]] },
  { id: 'x_marten_tobin_chess', who: ['marten', 'tobin'], where: 'store_porch', when: { 'time.weekday': 'Hearth' },
    lines: [['tobin', "Check."], ['marten', "Oh, dear. Oh, dear me."], ['tobin', "You could've taken my bishop last turn."], ['marten', "Could I? I never saw it."]] },
  { id: 'x_hollis_kit_nails', who: ['hollis', 'kit'], where: 'plaza_w',
    lines: [['hollis', "Pass me a nail, Kit."], ['kit', "Long one or short one?"], ['hollis', "Short one. Where's the rest of the box?"], ['kit', "How many does it take to build a frog house?"]] },
  { id: 'x_hale_pell_letter', who: ['hale', 'pell'], where: 'fountain_side', when: { 'time.hour': '>=17' },
    lines: [['hale', "Crane, I need you to deliver a sealed message. Official business."], ['pell', "For Miss Finch?"], ['hale', "For... the appropriate party."], ['pell', "I'll give it to Miss Finch."]] },
  { id: 'x_mira_tilly_desk', who: ['mira', 'tilly'], where: 'bureau_desk', when: { 'time.weekday': 'Sun' },
    lines: [['tilly', "Why do you write it twice?"], ['mira', "Once for the Bureau and once for me."], ['tilly', "Which one's true?"], ['mira', "...The second one. Don't tell anyone."]] },
  { id: 'x_garrick_goldie_pond', who: ['garrick', 'goldie'], where: 'pond', when: { 'time.weekday': 'Hearth' },
    lines: [['goldie', "Morning!"], ['garrick', "Mm."], ['goldie', "Lovely day for it."], ['garrick', "...I've left something at the forge."]] },
  { id: 'x_calder_pell_song', who: ['calder', 'pell'], where: 'fountain_side',
    lines: [['calder', "Again, from the turn. Higher."], ['pell', "I can't go any higher!"], ['calder', "That last word was the note. Try singing it."]] },
  { id: 'x_soakers_pond', who: ['sully', 'tobin', 'hollis'], where: 'pond', when: { 'time.weekday': 'Root' },
    lines: [['sully', "Book's open. Garrick in the tavern by midwinter?"], ['tobin', "I'll bet a copper he stays home."], ['hollis', "I won't bet against a friend."], ['sully', "Then bet on the weather, like always."]] },
  { id: 'x_agathe_tobin_doctor', who: ['agathe', 'tobin'], where: 'store_front', when: { 'time.season': 'Winter' }, // canon: Tobin's cough is Winter
    lines: [['agathe', "That cough's no better."], ['tobin', "It's a seasonal cough."], ['agathe', "Which season?"], ['tobin', "...This one."]] },
  { id: 'x_jory_wren_news', who: ['jory', 'wren'], where: 'plaza_e', when: { 'time.weekday': 'Sun' },
    lines: [['wren', "What've you got?"], ['jory', "Honey's up a copper. Hale's been eyeing my cart again."], ['wren', "Rusk stood outside the bakery for twenty minutes."], ['jory', "Twenty? That's a record."]] },
  { id: 'x_hale_jory_cart', who: ['hale', 'jory'], where: 'plaza_e', when: { 'time.weekday': 'Sun' },
    lines: [['hale', "Tallow. That cart looks heavier."], ['jory', "It's pans, Sergeant. Pans are heavy."], ['hale', "Hm."], ['jory', "I could sell you a good one, if you're interested."]] },
  { id: 'x_abe_tobin_seed', who: ['abe', 'tobin'], where: 'store_front',
    lines: [['abe', "I can pay for the seed on Gale-day."], ['tobin', "Pay me after the harvest."], ['abe', "That's what you said last year."], ['tobin', "Aye, and I can wait again."]] },
  { id: 'x_bastian_lio_patient', who: ['bastian', 'lio'], where: 'apoth_front',
    lines: [['bastian', "My patient has a bad cough. The Bureau won't pay for his treatment."], ['lio', "Send him round the back."], ['bastian', "He's already there."], ['lio', "Of course he is."]] },
  { id: 'x_goldie_lio_ferret', who: ['goldie', 'lio'], where: 'apoth_front', when: { 'time.weekday': 'Root' },
    lines: [['goldie', "My ferret's gone off his food."], ['lio', "Looks like he's swallowed a button."], ['goldie', "Whose button?"], ['lio', "Probably yours."]] },
  { id: 'x_linnet_jory_junk', who: ['linnet', 'jory'], where: 'plaza_e', when: { 'time.weekday': 'Sun' },
    lines: [['jory', "Rare spoon! Very old!"], ['linnet', "It's last year's. The date's on the handle."], ['jory', "Very old for a spoon."], ['linnet', "I'll give you a copper for it."]] },
];
